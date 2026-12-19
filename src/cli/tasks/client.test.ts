import { expect, test } from 'bun:test'
import { openDatabase } from '../storage/client.js'
import { projectBrief, screenTasks, sharedNames } from './client.js'

function seed() {
  const db = openDatabase(':memory:')
  const session = db.prepare('INSERT INTO sessions(harness,sessionId,sourcePath,startedAt,updatedAt,cwd) VALUES(?,?,?,?,?,?)')
  session.run('codex', 'old', 'C:/sessions/old.jsonl', '2026-12-01', '2026-12-01', '/work/app')
  session.run('codex', 'new', 'C:/sessions/new.jsonl', '2026-12-10', '2026-12-10', '/work/app')
  session.run('codex', 'other', 'C:/sessions/other.jsonl', '2026-12-11', '2026-12-11', '/work/elsewhere')
  const message = db.prepare('INSERT INTO messages(harness,sessionId,sourceId,sourcePosition,timestamp,role,body) VALUES(?,?,?,?,?,?,?)')
  message.run('codex', 'old', 'm1', 1, '2026-12-01T10:00:00Z', 'user', JSON.stringify('Build a CLI that imports Codex sessions into SQLite'))
  message.run('codex', 'old', 'm2', 2, '2026-12-01T10:05:00Z', 'user', JSON.stringify('Do not change the database file name'))
  message.run('codex', 'new', 'm1', 1, '2026-12-10T09:00:00Z', 'user', JSON.stringify('Actually use bun:sqlite instead of better-sqlite3'))
  message.run('codex', 'new', 'm2', 2, '2026-12-10T09:01:00Z', 'user', JSON.stringify('ok'))
  message.run('codex', 'new', 'm3', 3, '2026-12-10T09:02:00Z', 'assistant', JSON.stringify('Done.'))
  message.run('codex', 'other', 'm1', 1, '2026-12-11T09:00:00Z', 'user', JSON.stringify('Build a different thing entirely'))
  return db
}

const marks: Record<string, any> = {
  'Build a CLI that imports Codex sessions into SQLite': { kind: 'goal', confidence: 0.7, entities: [{ label: 'library', text: 'SQLite' }] },
  'Do not change the database file name': { kind: 'constraint', confidence: 0.65, entities: [] },
  'Actually use bun:sqlite instead of better-sqlite3': { kind: 'correction', confidence: 0.8, entities: [{ label: 'library', text: 'bun:sqlite' }, { label: 'person', text: 'ignored' }] },
  'Build a different thing entirely': { kind: 'goal', confidence: 0.9, entities: [] },
}

const fakeScreener = () => {
  const asked: string[][] = []
  return { asked, screener: { screen: async (texts: string[]) => { asked.push(texts); return texts.map((text) => marks[text]) }, stop: () => {} } }
}

test('user messages are labeled once; short replies are stored without asking the model', async () => {
  const db = seed()
  const { asked, screener } = fakeScreener()
  expect(await screenTasks(db, () => {}, screener)).toEqual({ pending: 5, screened: 4 })
  expect(asked.flat()).not.toContain('ok')
  expect(db.prepare("SELECT kind FROM taskMarks WHERE sessionId='new' AND sourceId='m2'").get()).toEqual({ kind: 'none' })
  expect(JSON.parse(db.prepare("SELECT entities FROM taskMarks WHERE sessionId='new' AND sourceId='m1'").get().entities)).toEqual([{ label: 'library', text: 'bun:sqlite' }])
  expect(await screenTasks(db, () => {}, screener)).toEqual({ pending: 0, screened: 0 })
})

test('the brief names this folder’s goal, later corrections and limits, with sources and transcripts', async () => {
  const db = seed()
  await screenTasks(db, () => {}, fakeScreener().screener)
  const brief = projectBrief(db, '/work/app')
  expect(brief.text).toContain('Goal [codex/old#m1]')
  expect(brief.text).toContain('Later correction [codex/new#m1]')
  expect(brief.text).toContain('Constraint [codex/old#m2]')
  expect(brief.text).not.toContain('different thing')
  expect(brief.transcripts).toEqual(['C:/sessions/new.jsonl', 'C:/sessions/old.jsonl'])
  expect(brief.sourceIds).toContain('codex/new#m1')
  expect(projectBrief(db, null).text).toBe('')
})

test('messages that name the same files or libraries are found, within the same folder', async () => {
  const db = seed()
  await screenTasks(db, () => {}, fakeScreener().screener)
  expect(sharedNames(db, 'switch the bun:sqlite import back', '/work/app')).toEqual(new Map([['codex/new#m1', 1]]))
  expect(sharedNames(db, 'switch the bun:sqlite import back', '/work/elsewhere').size).toBe(0)
})

test('text the harness stored as a user turn is never labeled as the user’s goal', async () => {
  const db = seed()
  const message = db.prepare('INSERT INTO messages(harness,sessionId,sourceId,sourcePosition,timestamp,role,body) VALUES(?,?,?,?,?,?,?)')
  message.run('codex', 'new', 'm4', 4, '2026-12-10T09:03:00Z', 'user', JSON.stringify('<command-name>/model</command-name> <command-message>model</command-message>'))
  message.run('codex', 'new', 'm5', 5, '2026-12-10T09:04:00Z', 'user', JSON.stringify('Base directory for this skill: C:\\skills\\wayfinder A loose idea has arrived'))
  message.run('codex', 'new', 'm6', 6, '2026-12-10T09:05:00Z', 'user', JSON.stringify('<bash-input>git push origin main</bash-input>'))
  message.run('codex', 'new', 'm7', 7, '2026-12-10T09:06:00Z', 'user', JSON.stringify('[Image: original 2400x1890, displayed at 2000x1575.]'))
  const { asked, screener } = fakeScreener()
  await screenTasks(db, () => {}, screener)
  expect(asked.flat().some((text) => text.includes('command-name') || text.startsWith('Base directory') || text.startsWith('<bash-input>') || text.startsWith('[Image'))).toBe(false)
})
