import { expect, test } from 'bun:test'
import { createRouter, decide, routes, typoShare, windowsOf } from './router.js'

const utterances = Object.entries(routes).flatMap(([route, phrases]) => phrases.map((text) => ({ route, text })))

// A stand-in embedder: one dimension per route, from a few telling words.
const cues = { context: ['same', 'that', 'before', 'again', 'still', 'earlier'], direct: ['what', 'explain', 'convert', 'write', 'thanks'] }
const fakeEmbed = async (texts: string[]) => texts.map((text) => {
  const words = text.toLowerCase().split(/\W+/)
  const vector = Float32Array.from(Object.values(cues).map((list) => list.filter((word) => words.includes(word)).length + 0.01))
  const norm = Math.hypot(...vector)
  return vector.map((value) => value / norm)
})

test('a route is chosen only when it clearly leads', () => {
  expect(decide('keep going', new Map([['context', { score: 0.6, text: '' }], ['direct', { score: 0.1, text: '' }]]), utterances).route).toBe('context')
  expect(decide('hmm', new Map([['context', { score: 0.3, text: '' }], ['direct', { score: 0.29, text: '' }]]), utterances).route).toBe(null)
  expect(decide('hmm', new Map([['context', { score: 0.1, text: '' }]]), utterances).route).toBe(null)
})

test('long prompts are read in overlapping windows', () => {
  const words = Array.from({ length: 30 }, (_, i) => `w${i}`).join(' ')
  const windows = windowsOf(words)
  expect(windows[0].split(' ')).toHaveLength(14)
  expect(windows[1].startsWith('w7 ')).toBe(true)
  expect(windows.at(-1)?.endsWith('w29')).toBe(true)
})

test('the router sends follow-ups to the context pipeline and plain questions straight on', async () => {
  const router = createRouter(fakeEmbed)
  expect((await router.routeWithin('do the same thing as before for the other page', 5000)).route).toBe('context')
  expect((await router.routeWithin('convert this json to yaml', 5000)).route).toBe('direct')
})

test('a prompt the index mostly does not recognise goes to the rewrite', async () => {
  const known = (words: string[]) => new Set(words.filter((word) => ['make', 'work', 'then', 'that'].includes(word)))
  expect(typoShare('osw enene throguha scually oawh abel tothen', known)).toBeGreaterThan(0.4)
  const routed = await createRouter(fakeEmbed, known).routeWithin('osw enene throguha scually oawh abel tothen', 5000)
  expect(routed).toMatchObject({ route: 'context', reason: 'typos' })
})

test('a slow or failing router returns no route instead of holding the request', async () => {
  const slow = createRouter(async (texts: string[]) => { await Bun.sleep(200); return fakeEmbed(texts) })
  expect(await slow.routeWithin('do the same as before', 20)).toMatchObject({ route: null, reason: 'router over budget' })
  const broken = createRouter(async () => { throw new Error('model missing') })
  expect((await broken.routeWithin('do the same as before', 1000)).route).toBe(null)
})
