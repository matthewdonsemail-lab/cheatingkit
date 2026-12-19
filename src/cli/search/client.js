import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pipeline, env } from '@huggingface/transformers'
import { models } from '../models/client.js'
import { loadConfig, expandPath } from '../config/client.js'
import { bayesFusion } from './fuse.js'

const embedModel = models.find((model) => model.key === 'minilm')
const modelId = `${embedModel.id}@${embedModel.revision}`
let extractor

function textOf(raw) {
  if (!raw) return ''
  let value = raw
  try { value = JSON.parse(raw) } catch {}
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) return value.map((part) => part?.text || part?.content || '').filter((part) => typeof part === 'string').join(' ').trim()
  return ''
}

export async function localEmbed(texts) {
  if (!extractor) {
    const config = loadConfig()
    const cacheDir = expandPath(config.models.embedding.cachePath)
    const pinned = join(cacheDir, embedModel.id, embedModel.revision)
    const cached = ['config.json', 'tokenizer.json', 'tokenizer_config.json', join('onnx', 'model_quantized.onnx')].every((file) => existsSync(join(pinned, file)))
    env.cacheDir = cacheDir
    env.allowRemoteModels = !cached
    extractor = await pipeline('feature-extraction', cached ? pinned : embedModel.id, { revision: embedModel.revision, dtype: 'q8', device: 'cpu' })
  }
  const output = await extractor(texts, { pooling: 'mean', normalize: true })
  const width = output.dims.at(-1)
  return texts.map((_, index) => Float32Array.from(output.data.slice(index * width, (index + 1) * width)))
}

function chunksOf(rows) {
  const messages = rows.map((row) => ({ ...row, text: textOf(row.body).slice(0, 1200) })).filter((row) => row.text)
  const chunks = []
  for (let start = 0; start < messages.length; start += 3) {
    const window = messages.slice(start, start + 4)
    const text = window.map((row) => `${row.role}: ${row.text.replace(/\s+/g, ' ')}`).join('\n')
    chunks.push({ chunkStart: start, text, messageIds: window.map((row) => row.sourceId), textHash: createHash('sha256').update(text).digest('hex') })
    if (start + 4 >= messages.length) break
  }
  return chunks
}

function vectorBytes(vector) { return Buffer.from(vector.buffer, vector.byteOffset, vector.byteLength) }

export async function indexSessions(db, report = () => {}, embed = localEmbed) {
  const sessions = db.prepare('SELECT harness,sessionId FROM sessions ORDER BY harness,sessionId').all()
  const selectRows = db.prepare("SELECT sourceId,role,body FROM messages WHERE harness=? AND sessionId=? AND role IN ('user','assistant') ORDER BY sourcePosition,sourceId")
  const selectHeld = db.prepare('SELECT id,chunkStart,textHash,modelId,vector FROM searchChunks WHERE harness=? AND sessionId=?')
  const upsert = db.prepare(`INSERT INTO searchChunks(harness,sessionId,chunkStart,messageIds,text,textHash,modelId,vector)
    VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(harness,sessionId,chunkStart) DO UPDATE SET messageIds=excluded.messageIds,text=excluded.text,textHash=excluded.textHash,modelId=excluded.modelId,vector=excluded.vector`)
  const idOf = db.prepare('SELECT id FROM searchChunks WHERE harness=? AND sessionId=? AND chunkStart=?')
  const deleteFts = db.prepare('DELETE FROM searchChunksFts WHERE rowid=?')
  const putFts = db.prepare('INSERT INTO searchChunksFts(rowid,text) VALUES(?,?)')
  const deleteChunk = db.prepare('DELETE FROM searchChunks WHERE id=?')
  let embedded = 0
  let total = 0
  for (const session of sessions) {
    const chunks = chunksOf(selectRows.all(session.harness, session.sessionId))
    const held = new Map(selectHeld.all(session.harness, session.sessionId).map((row) => [row.chunkStart, row]))
    const changed = chunks.filter((chunk) => {
      const old = held.get(chunk.chunkStart)
      return !old || old.textHash !== chunk.textHash || old.modelId !== modelId
    })
    const vectors = []
    for (let start = 0; start < changed.length; start += 24) vectors.push(...await embed(changed.slice(start, start + 24).map((chunk) => chunk.text)))
    db.exec('BEGIN IMMEDIATE')
    try {
      for (const [index, chunk] of changed.entries()) {
        const old = held.get(chunk.chunkStart)
        if (old) deleteFts.run(old.id)
        upsert.run(session.harness, session.sessionId, chunk.chunkStart, JSON.stringify(chunk.messageIds), chunk.text, chunk.textHash, modelId, vectorBytes(vectors[index]))
        const id = idOf.get(session.harness, session.sessionId, chunk.chunkStart).id
        putFts.run(id, chunk.text)
      }
      const starts = new Set(chunks.map((chunk) => chunk.chunkStart))
      for (const old of held.values()) {
        if (starts.has(old.chunkStart)) continue
        deleteFts.run(old.id)
        deleteChunk.run(old.id)
      }
      db.exec('COMMIT')
    } catch (error) { db.exec('ROLLBACK'); throw error }
    total += chunks.length
    embedded += changed.length
    if (changed.length) report(`${session.harness}/${session.sessionId}: indexed ${changed.length} changed windows`)
  }
  db.prepare('INSERT INTO indexState(stage,modelId,indexedAt,chunks) VALUES(?,?,?,?) ON CONFLICT(stage) DO UPDATE SET modelId=excluded.modelId,indexedAt=excluded.indexedAt,chunks=excluded.chunks')
    .run('search', modelId, new Date().toISOString(), total)
  return { sessions: sessions.length, chunks: total, embedded }
}

function reciprocalRankFusion(lists) {
  const scores = new Map()
  for (const list of lists) for (const [rank, id] of list.entries()) scores.set(id, (scores.get(id) || 0) + 1 / (60 + rank + 1))
  return [...scores].map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score)
}

function cosine(a, b) {
  let sum = 0
  for (let i = 0; i < Math.min(a.length, b.length); i++) sum += a[i] * b[i]
  return sum
}

// The current prompt weighs most; recent turns of the same conversation steer the
// meaning search so a short follow-up ("do the same for the other page") still
// finds the earlier work (contextual retrieval, arXiv 2509.19700).
const promptWeight = 0.7
const namesTrust = 0.5

function blend(prompt, history) {
  const out = new Float32Array(prompt.length)
  let norm = 0
  for (let i = 0; i < prompt.length; i++) { out[i] = promptWeight * prompt[i] + (1 - promptWeight) * history[i]; norm += out[i] ** 2 }
  norm = Math.sqrt(norm) || 1
  for (let i = 0; i < out.length; i++) out[i] /= norm
  return out
}

export async function searchSessions(db, query, options = {}, embed = localEmbed) {
  const tokens = [...new Set(query.match(/[\p{L}\p{N}_]+/gu) || [])].slice(0, 16)
  const termQuery = tokens.map((token) => `"${token.replaceAll('"', '')}"`).join(' OR ')
  const keywordRows = termQuery ? db.prepare('SELECT rowid,bm25(searchChunksFts) AS rank FROM searchChunksFts WHERE searchChunksFts MATCH ? ORDER BY rank LIMIT 50').all(termQuery) : []
  const rows = db.prepare(`SELECT c.*,s.cwd FROM searchChunks c JOIN sessions s ON s.harness=c.harness AND s.sessionId=c.sessionId
    WHERE (? IS NULL OR c.harness=?) AND (? IS NULL OR s.cwd=?)`).all(options.harness || null, options.harness || null, options.cwd || null, options.cwd || null)
  const history = (options.history || []).filter((text) => typeof text === 'string' && text.trim()).join('\n').slice(-1500)
  const [promptVector, historyVector] = await embed(history ? [query, history] : [query])
  const queryVector = historyVector ? blend(promptVector, historyVector) : promptVector
  const byId = new Map(rows.map((row) => [row.id, row]))
  const vector = rows.map((row) => ({ id: row.id, score: cosine(queryVector, new Float32Array(row.vector.buffer.slice(row.vector.byteOffset, row.vector.byteOffset + row.vector.byteLength))) }))
    .filter((item) => item.score >= 0.3).sort((a, b) => b.score - a.score).slice(0, 50)
  // bm25() is lower for better matches; flip it so a higher score is better.
  const keyword = keywordRows.filter((row) => byId.has(row.rowid)).map((row) => ({ id: row.rowid, score: -row.rank }))
  const lists = [keyword, vector]
  const fusionOptions = { missed: ['weakNo', 'weakNo'], probability: [false, false], trust: [undefined, undefined] }
  if (options.fusion !== 'rrf') {
    // A third retriever votes for chunks whose messages name the same files,
    // functions or libraries as the conversation. It abstains when none match.
    const { sharedNames } = await import('../tasks/client.js')
    const shared = sharedNames(db, [query, history].join('\n'), options.cwd || null)
    if (shared.size) {
      const names = []
      for (const row of rows) {
        const count = JSON.parse(row.messageIds).reduce((sum, id) => sum + (shared.get(`${row.harness}/${row.sessionId}#${id}`) || 0), 0)
        if (count) names.push({ id: row.id, score: 1 - Math.exp(-0.5 * count) })
      }
      lists.push(names)
      fusionOptions.missed.push('ignorance')
      fusionOptions.probability.push(true)
      fusionOptions.trust.push(namesTrust)
    }
  }
  const fused = options.fusion === 'rrf'
    ? reciprocalRankFusion(lists.map((list) => list.map((item) => item.id)))
    : bayesFusion(lists, fusionOptions)
  return fused.slice(0, options.limit || 5).map(({ id, score }) => {
    const row = byId.get(id)
    return { harness: row.harness, sessionId: row.sessionId, cwd: row.cwd, messageIds: JSON.parse(row.messageIds), text: row.text, score }
  })
}

export async function contextFor(db, query, options = {}, embed = localEmbed) {
  const hits = await searchSessions(db, query, options, embed)
  return hits.length ? hits.map((hit, index) => `[${index + 1}] ${hit.harness}/${hit.sessionId} messages ${hit.messageIds.join(', ')}\n${hit.text}`).join('\n\n').slice(0, options.maxChars || 7000) : ''
}
