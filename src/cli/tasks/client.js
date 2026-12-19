import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { models, modelPath } from '../models/client.js'
import { userText } from '../context/client.js'

// GLiNER 2.5 labels each stored user message with what it does for the task
// (goal, task, constraint, correction, decision) and the files and names in it.
// It runs while indexing, never while the proxy waits: the model takes most of a
// minute to load and about 80 ms a message after that.

export const screenPath = fileURLToPath(new URL('./screen.py', import.meta.url))
export const schemaVersion = 1
export const briefKinds = ['goal', 'constraint', 'correction', 'decision']
const glinerModel = models.find((model) => model.key === 'gliner')
export const screenModelId = `${glinerModel.id}@${glinerModel.revision}`
const minChars = 12
// The goal of a prompt is almost always near its start, and GLiNER's cost grows with length.
const screenChars = 800
const batchSize = 16
const startMs = 180_000
const askMs = 120_000
const briefFloor = 0.45
const entityLabels = new Set(['file path', 'function', 'command', 'repository', 'library', 'error', 'feature'])

export function screenModelDir(env = process.env) {
  if (env.CHEATINGKIT_GLINER_DIR) return env.CHEATINGKIT_GLINER_DIR
  const dir = modelPath(glinerModel, env)
  return existsSync(join(dir, 'model.safetensors')) ? dir : null
}

// One long-lived Python worker, asked one batch at a time.
export function glinerScreener(env = process.env, launch = spawn) {
  const python = env.CHEATINGKIT_PYTHON || 'python'
  let child = null
  let starting = null
  let buffer = ''
  let stderr = ''
  const waiting = []
  const nextLine = (ms) => new Promise((resolve, reject) => {
    const onLine = (line) => { clearTimeout(timer); resolve(line) }
    const timer = setTimeout(() => {
      const at = waiting.indexOf(onLine)
      if (at >= 0) waiting.splice(at, 1)
      reject(new Error(`task screen gave no answer in ${Math.round(ms / 1000)} s`))
    }, ms)
    waiting.push(onLine)
  })
  const stop = () => {
    if (!child) return
    const old = child
    child = null
    starting = null
    old.stdin.end()
    old.kill()
  }
  const start = () => (starting ??= (async () => {
    const dir = screenModelDir(env)
    if (!dir) throw new Error('the GLiNER model is not downloaded; run ck models --fetch or set CHEATINGKIT_GLINER_DIR')
    const spawned = launch(python, [screenPath, dir], { windowsHide: true, env: { ...env, PYTHONIOENCODING: 'utf-8' } })
    child = spawned
    spawned.stdout.setEncoding('utf8')
    spawned.stdout.on('data', (chunk) => {
      buffer += chunk
      let at = buffer.indexOf('\n')
      while (at >= 0) {
        const line = buffer.slice(0, at).trim()
        buffer = buffer.slice(at + 1)
        if (line.startsWith('{')) waiting.shift()?.(line)
        at = buffer.indexOf('\n')
      }
    })
    spawned.stderr.setEncoding('utf8')
    spawned.stderr.on('data', (chunk) => { stderr = (stderr + chunk).slice(-4000) })
    const failed = (why) => { while (waiting.length) waiting.shift()(JSON.stringify({ ok: false, error: why })) }
    spawned.on('error', (error) => failed(`could not start ${python}: ${error.message}`))
    spawned.on('exit', (code) => { if (child === spawned) { child = null; starting = null } failed(`task screen stopped (code ${code}): ${stderr.trim().split('\n').slice(-3).join(' | ')}`) })
    const ready = JSON.parse(await nextLine(startMs))
    if (!ready.ok) { stop(); throw new Error(`task screen did not load: ${ready.error}; check that gliner2 is installed for ${python} (CHEATINGKIT_PYTHON)`) }
  })())
  return {
    async screen(texts) {
      if (!texts.length) return []
      await start()
      const asked = nextLine(askMs)
      child.stdin.write(`${JSON.stringify({ texts, batchSize })}\n`)
      const answer = JSON.parse(await asked)
      if (!answer.ok || !Array.isArray(answer.marks)) throw new Error(`task screen failed: ${answer.error || 'no marks'}`)
      return answer.marks
    },
    stop,
  }
}

// Labels every user message not yet labeled with this model and schema.
export async function screenTasks(db, report = () => {}, screener = glinerScreener()) {
  const pending = db.prepare(`SELECT m.harness,m.sessionId,m.sourceId,m.body FROM messages m
    LEFT JOIN taskMarks t ON t.harness=m.harness AND t.sessionId=m.sessionId AND t.sourceId=m.sourceId AND t.modelId=? AND t.schemaVersion=?
    WHERE m.role='user' AND t.sourceId IS NULL ORDER BY m.harness,m.sessionId,m.sourcePosition`).all(screenModelId, schemaVersion)
  const save = db.prepare(`INSERT INTO taskMarks(harness,sessionId,sourceId,modelId,schemaVersion,kind,confidence,entities,markedAt) VALUES(?,?,?,?,?,?,?,?,?)
    ON CONFLICT(harness,sessionId,sourceId) DO UPDATE SET modelId=excluded.modelId,schemaVersion=excluded.schemaVersion,kind=excluded.kind,confidence=excluded.confidence,entities=excluded.entities,markedAt=excluded.markedAt`)
  const rows = pending.map((row) => ({ ...row, text: userText(row.body).slice(0, screenChars) }))
  let screened = 0
  try {
    for (let at = 0; at < rows.length; at += batchSize) {
      const batch = rows.slice(at, at + batchSize)
      const asked = batch.filter((row) => row.text.length >= minChars)
      const marks = asked.length ? await screener.screen(asked.map((row) => row.text)) : []
      const byRow = new Map(asked.map((row, index) => [row, marks[index]]))
      const now = new Date().toISOString()
      db.exec('BEGIN IMMEDIATE')
      try {
        for (const row of batch) {
          const mark = byRow.get(row) || { kind: 'none', confidence: 0, entities: [] }
          const entities = (mark.entities || []).filter((entity) => entityLabels.has(entity.label) && typeof entity.text === 'string')
          save.run(row.harness, row.sessionId, row.sourceId, screenModelId, schemaVersion, mark.kind || 'none', Number(mark.confidence) || 0, JSON.stringify(entities), now)
        }
        db.exec('COMMIT')
      } catch (error) { db.exec('ROLLBACK'); throw error }
      screened += asked.length
      report(`Labeled ${Math.min(at + batch.length, rows.length)}/${rows.length} user messages`)
    }
  } finally { screener.stop() }
  return { pending: rows.length, screened }
}

const excerpt = (text, limit) => JSON.stringify(text.replace(/\s+/g, ' ').slice(0, limit))

// What this project's earlier sessions say it is for: the newest goal, later
// corrections, standing constraints and decisions, each with its source and the
// transcript it came from. Built locally from the labels; newest wins.
export function projectBrief(db, cwd, options = {}) {
  const empty = { text: '', sourceIds: [], transcripts: [] }
  if (!cwd) return empty
  const rows = db.prepare(`SELECT t.kind,t.confidence,m.sourceId,m.body,m.timestamp,s.harness,s.sessionId,s.sourcePath FROM taskMarks t
    JOIN messages m ON m.harness=t.harness AND m.sessionId=t.sessionId AND m.sourceId=t.sourceId
    JOIN sessions s ON s.harness=t.harness AND s.sessionId=t.sessionId
    WHERE s.cwd=? AND t.kind IN ('goal','constraint','correction','decision') AND t.confidence>=?
    ORDER BY m.timestamp DESC, m.sourcePosition DESC LIMIT 300`).all(cwd, options.floor ?? briefFloor)
  const transcripts = db.prepare('SELECT sourcePath FROM sessions WHERE cwd=? ORDER BY updatedAt DESC LIMIT ?').all(cwd, options.transcripts ?? 5).map((row) => row.sourcePath)
  const seen = new Set()
  const pick = (kind, limit, after = null) => rows.filter((row) => row.kind === kind && (!after || String(row.timestamp) > String(after))).map((row) => ({ ...row, text: userText(row.body) }))
    .filter((row) => row.text && !seen.has(row.text) && seen.add(row.text)).slice(0, limit)
  const [goal] = pick('goal', 1)
  const corrections = pick('correction', 3, goal?.timestamp)
  const constraints = pick('constraint', 5)
  const decisions = pick('decision', 3)
  const line = (label, row, limit) => `- ${label} [${row.harness}/${row.sessionId}#${row.sourceId}]: ${excerpt(row.text, limit)}`
  const lines = [
    ...(goal ? [line('Goal', goal, 400)] : []),
    ...corrections.map((row) => line('Later correction', row, 300)),
    ...constraints.map((row) => line('Constraint', row, 240)),
    ...decisions.map((row) => line('Decision', row, 240)),
  ]
  if (!lines.length && !transcripts.length) return empty
  const used = [goal, ...corrections, ...constraints, ...decisions].filter(Boolean)
  return { text: lines.join('\n'), sourceIds: used.map((row) => `${row.harness}/${row.sessionId}#${row.sourceId}`), transcripts }
}

const wordy = (text) => /[a-z0-9]/i.test(text) && text.length >= 3
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// A whole name only: "sqlite" does not match inside "bun:sqlite", but a sentence's
// closing full stop after "src/auth.ts" does not stop a match.
const named = (lower, name) => new RegExp(`(?:^|[\\s"'\`(\\[])${escaped(name)}(?=$|[\\s"'\`)\\],;!?]|[.:](?:\\s|$))`).test(lower)

// Messages that name the same files, functions, commands or libraries as the
// current text, keyed harness/sessionId#sourceId with the number of shared names.
export function sharedNames(db, text, cwd = null) {
  const lower = String(text || '').toLowerCase()
  if (!lower.trim()) return new Map()
  const rows = db.prepare(`SELECT t.harness,t.sessionId,t.sourceId,t.entities FROM taskMarks t JOIN sessions s ON s.harness=t.harness AND s.sessionId=t.sessionId
    WHERE t.entities!='[]' AND (? IS NULL OR s.cwd=?)`).all(cwd, cwd)
  const out = new Map()
  for (const row of rows) {
    let names
    try { names = JSON.parse(row.entities) } catch { continue }
    const hits = new Set(names.map((entity) => entity.text.toLowerCase().trim()).filter((name) => wordy(name) && named(lower, name)))
    if (hits.size) out.set(`${row.harness}/${row.sessionId}#${row.sourceId}`, hits.size)
  }
  return out
}
