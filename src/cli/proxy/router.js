import { openDatabase } from '../storage/client.js'

// Decides whether a prompt needs the project's earlier work before it goes on,
// with the same router logic as log's prompt router: example phrases per route
// embedded with the local MiniLM model, the prompt scored in overlapping word
// windows, meaning and shared words blended, and a route chosen only when it is
// clearly ahead. Anything unclear or slow returns null and the local rules decide.

export const routes = {
  context: [
    'do the same for the other page',
    'fix that one too',
    'keep going with what we were doing',
    'continue where we left off',
    'now wire it into the thing we built earlier',
    'make it work like it did before',
    'go through and make it so it works',
    'basically make it so we are able to then have it work',
    'apply the same logic here',
    'finish the feature we started',
    'use the approach we decided on',
    'it is still broken, fix it',
    'update the rest of the files the same way',
    'merge that work in like we did last time',
  ],
  direct: [
    'thanks',
    'what does this error mean',
    'explain how promises work in javascript',
    'what is the difference between let and const',
    'run the tests',
    'show me the git status',
    'rename the variable foo to bar in src/index.js',
    'add a unit test for parseDate in src/date.ts that covers leap years',
    'write a python function that reverses a string',
    'what time is it in tokyo',
    'summarize this article for me',
    'convert this json to yaml',
  ],
}

export const topK = 5
export const denseWeight = 0.7
export const windowWords = 14
export const windowStep = 7
// Calibrated on routerGolden.json (14 prompts each way, real MiniLM): every
// context prompt leads by at least 0.10, and direct ones lead the other way or
// sit in the middle, where the local rules decide as before. Rerun the check in
// router.test.ts after changing the phrases.
export const minScore = 0.18
export const ambiguityBand = 0.08
export const budgetMs = 150
// log's typo gate: a prompt whose words are mostly unknown to the session index
// cannot be matched by meaning, and is exactly the kind that needs a rewrite.
export const typoMinWords = 6
export const typoHeavyShare = 0.4

const stopWords = new Set('a an and are as at be but by can do for from go have i if in is it its make me my now of on or our so that the then this to up us we what with you your just basically able there here'.split(' '))

export const contentWords = (text) => (String(text).toLowerCase().match(/[a-z0-9_./-]+/g) || []).filter((word) => word.length > 1 && !stopWords.has(word))

export function windowsOf(text, size = windowWords, step = windowStep) {
  const words = String(text).split(/\s+/).filter(Boolean)
  if (words.length <= size) return [words.join(' ')]
  const out = []
  for (let start = 0; start < words.length; start += step) {
    out.push(words.slice(start, start + size).join(' '))
    if (start + size >= words.length) break
  }
  return out
}

const dot = (a, b) => { let sum = 0; for (let i = 0; i < a.length; i++) sum += a[i] * b[i]; return sum }

// Per route: the mean of its best matches among the top K, averaged with its single best.
export function denseScores(promptVectors, index, k = topK) {
  const best = index.vectors.map((vector) => Math.max(...promptVectors.map((prompt) => dot(prompt, vector))))
  const ranked = best.map((score, i) => ({ score, i })).sort((a, b) => b.score - a.score).slice(0, k)
  const byRoute = new Map()
  for (const { score, i } of ranked) {
    const { route, text } = index.utterances[i]
    const entry = byRoute.get(route) || { sum: 0, n: 0, top: 0, text: '' }
    entry.sum += score
    entry.n += 1
    if (score > entry.top) Object.assign(entry, { top: score, text })
    byRoute.set(route, entry)
  }
  return new Map([...byRoute].map(([route, entry]) => [route, { score: (entry.sum / entry.n + entry.top) / 2, text: entry.text }]))
}

export function sparseScores(prompt, utterances) {
  const words = new Set(contentWords(prompt))
  const out = new Map()
  for (const { route, text } of utterances) {
    const phrase = contentWords(text)
    const score = phrase.length ? phrase.filter((word) => words.has(word)).length / phrase.length : 0
    if (score > (out.get(route)?.score ?? 0)) out.set(route, { score, text })
  }
  return out
}

export function decide(prompt, dense, utterances) {
  const sparse = sparseScores(prompt, utterances)
  const scored = Object.keys(routes).map((route) => ({
    route,
    score: denseWeight * (dense.get(route)?.score ?? 0) + (1 - denseWeight) * (sparse.get(route)?.score ?? 0),
    phrase: dense.get(route)?.text ?? sparse.get(route)?.text ?? '',
  })).sort((a, b) => b.score - a.score)
  const [top, second] = scored
  const clear = top.score >= minScore && (!second || top.score - second.score >= ambiguityBand)
  return { route: clear ? top.route : null, score: top.score, lead: second ? top.score - second.score : top.score, phrase: top.phrase }
}

export function typoShare(prompt, known) {
  const words = [...new Set(String(prompt).toLowerCase().match(/[a-z]{3,}/g) || [])]
  if (words.length < typoMinWords) return 0
  const seen = known(words)
  return words.filter((word) => !seen.has(word)).length / words.length
}

// known(words) returns the subset of words the local index has seen often enough;
// without it, or before the index is large, the typo gate stays off.
export function createRouter(embed, known = null) {
  const utterances = Object.entries(routes).flatMap(([route, phrases]) => phrases.map((text) => ({ route, text })))
  let index = null
  const ready = () => (index ??= embed(utterances.map((u) => u.text)).then((vectors) => ({ utterances, vectors })).catch((error) => { index = null; throw error }))
  async function route(prompt) {
    const words = contentWords(prompt)
    if (!words.length) return { route: null, reason: 'no content words' }
    const share = known ? typoShare(prompt, known) : 0
    if (share >= typoHeavyShare) return { route: 'context', reason: 'typos', score: share, lead: share, phrase: '' }
    const built = await ready()
    const vectors = await embed(windowsOf(String(prompt).replace(/https?:\/\/\S+/g, ' ')))
    return decide(prompt, denseScores(vectors, built), utterances)
  }
  return {
    warm: () => ready().then(() => true, () => false),
    // The proxy never waits longer than the budget; a slow or failed route is no route.
    async routeWithin(prompt, ms = budgetMs) {
      let timer
      const late = new Promise((resolve) => { timer = setTimeout(() => resolve({ route: null, reason: 'router over budget' }), ms) })
      try { return await Promise.race([route(prompt).catch((error) => ({ route: null, reason: `router failed: ${error.message}` })), late]) }
      finally { clearTimeout(timer) }
    },
  }
}

// The proxy's router: the same MiniLM model search uses, and the session index's
// own vocabulary for the typo gate (words seen in at least five indexed windows,
// once the index holds enough of them to judge by).
export function createDefaultRouter(dbPath, minDocs = 5, minTerms = 2000) {
  let termCount = null
  const known = (words) => {
    const db = openDatabase(dbPath)
    try {
      termCount ??= db.prepare('SELECT count(*) AS n FROM searchChunksVocab WHERE doc>=?').get(minDocs).n
      if (termCount < minTerms) return new Set(words)
      return new Set(db.prepare('SELECT term FROM searchChunksVocab WHERE doc>=? AND term IN (SELECT value FROM json_each(?))').all(minDocs, JSON.stringify(words)).map((row) => row.term))
    } finally { db.close() }
  }
  const embed = async (texts) => (await import('../search/client.js')).localEmbed(texts)
  return createRouter(embed, known)
}
