import { ASH, GREEN as ACCENT, hash, PAPER, STEEL } from '../components/dither.js'
import { createStories, ease } from '../components/stories.js'

// BreachKit's three scroll stories, told with one set of 26 blocks: your team, the leaked record that
// matches one of them, and the lock that shuts it out. Each story has four steps: `step` is which one
// and `k` how far through it (0 to 1). Between stories the blocks fly from one shape to the next.
const { abs, floor, sin } = Math
const HIDDEN = { x: 0, y: -0.92, z: 0, a: 0.02, b: 0.02, c: 0.02, tone: STEEL, glow: 0 }
const floorBlock = (a, c) => ({ x: 0, y: -0.98, z: 0, a, b: 0.05, c, tone: STEEL, glow: 0.5 })

// 1. Twelve people. risk: how much of theirs has leaked, which is how high they end up.
const RISK = { 1: 0.22, 7: 0.4, 10: 0.85 }
const TOP = 10
const people = Array.from({ length: 12 }, (_, n) => ({ x: ((n % 4) - 1.5) * 0.78, z: (floor(n / 4) - 1) * 0.82, risk: RISK[n] || 0 }))
function team(step, k, now) {
  const line = step ? 9 : -2 + ease(k * 1.15) * 4
  const scan = step === 1 ? -2 + ease(k * 1.15) * 4 : step ? 9 : -9
  const rise = step === 2 ? ease(k * 1.4) : step === 3 ? 1 : 0
  const blocks = people.flatMap(({ x, z, risk }, n) => {
    const known = x < line
    const exposed = risk > 0 && x < scan
    const first = step === 3 && n === TOP
    const tone = exposed ? ACCENT : known ? PAPER : ASH
    const near = abs(x - scan) < 0.2 || abs(x - line) < 0.2 ? 0.35 : 0
    const glow = (exposed ? 1.15 : known ? 0.62 : 0.3) * (step === 3 && !first ? 0.55 : 1) + near + (first ? 0.15 * sin(now * 5) : 0)
    const up = risk * rise
    return [
      { x, y: -0.66 + up, z, a: 0.23, b: 0.26, c: 0.13, tone, glow },
      { x, y: -0.22 + up + sin(now * 1.4 + n) * 0.012, z, a: 0.14, b: 0.14, c: 0.13, tone, glow },
    ]
  })
  return [...blocks, floorBlock(1.62, 1.25), HIDDEN]
}

// 2. Stacks of leaked records. One matches, comes out, and is covered before we keep it.
const MATCH = 17
const records = Array.from({ length: 24 }, (_, n) => ({ x: (floor(n / 6) - 1.5) * 0.78, y: -0.82 + (n % 6) * 0.2, z: (hash(n, 5) - 0.5) * 0.12 }))
function match(step, k, now) {
  const line = step ? -9 : 9
  const scan = step === 1 ? 0.6 - ease(k * 1.15) * 1.8 : step ? -9 : line
  const out = step === 2 ? ease(k * 1.4) : step === 3 ? 1 : 0
  const blocks = records.map(({ x, y, z }, n) => {
    const it = n === MATCH
    const found = it && step > 0 && (step > 1 || k > 0.25)
    const near = abs(y - scan) < 0.12 ? 0.6 : 0
    return {
      x: x + (it ? out * -0.4 : 0), y: y + (it ? out * 0.62 : 0), z: z + (it ? out * 0.35 : 0),
      a: 0.33 + (it ? out * 0.42 : 0), b: 0.075, c: 0.5 + (it ? out * 0.08 : 0),
      tone: found ? ACCENT : n % 5 === 2 ? PAPER : ASH,
      glow: found ? 1.1 + (step === 1 ? 0.2 * sin(now * 6) : 0) : (step > 1 ? 0.36 : 0.62 + 0.2 * hash(n, floor(now * 2))) + near,
      cover: it && step === 3 ? ease(k * 1.6) : 0,
    }
  })
  return [...blocks, floorBlock(1.62, 0.8), HIDDEN]
}

// 3. A padlock: open, shut, given a second step, then checked all over.
const CELL = 0.27
const lockBody = Array.from({ length: 15 }, (_, n) => ({ x: ((n % 5) - 2) * CELL, y: -0.78 + floor(n / 5) * CELL, hole: n === 7 }))
const shackle = [[-1.5, 3], [-1.5, 4], [1.5, 3], [1.5, 4], [-0.75, 5], [0, 5], [0.75, 5]].map(([i, j]) => ({ x: i * CELL, y: -0.78 + j * CELL }))
function lock(step, k, now) {
  const shut = step === 0 ? 0 : step === 1 ? ease(k * 1.8) : 1
  const second = step < 2 ? 0 : step === 2 ? ease(k * 1.6) : 1
  const scan = step === 3 ? -1.2 + ease(k * 1.15) * 2.6 : -9
  const side = second * -0.34
  const of = (block, own) => ({ a: CELL * 0.47, b: CELL * 0.47, c: CELL * 0.75, z: 0, ...block, x: block.x + side, tone: scan > block.y || own ? ACCENT : PAPER, glow: (own || scan > block.y ? 1.05 : 0.66) + (abs(scan - block.y) < 0.14 ? 0.4 : 0) })
  return [
    ...lockBody.map((n) => (n.hole ? { ...of(n), tone: STEEL, glow: 0.35 } : of(n, false))),
    ...shackle.map((n) => of({ ...n, x: n.x + (1 - shut) * 0.22, y: n.y + (1 - shut) * (0.36 + sin(now * 2) * 0.02) }, step > 0 && k + step > 1.4)),
    // The phone that has to say yes as well.
    { x: 1.05, y: -0.5 + (1 - second) * 1.3, z: 0.2, a: 0.24 * second + 0.01, b: 0.42 * second + 0.01, c: 0.06, tone: PAPER, glow: 0.75 * second },
    { x: 1.05, y: -0.46 + (1 - second) * 1.3, z: 0.27, a: 0.17 * second + 0.01, b: 0.27 * second + 0.01, c: 0.02, tone: ACCENT, glow: (1.1 + 0.2 * sin(now * 4)) * second },
    floorBlock(1.62, 0.7), HIDDEN,
  ]
}

const paint = (n, light, p, out, face) => {
  out.tone = n.tone
  // Bars across the record's private lines.
  if (n.cover && face === 1) {
    const row = ((p.z - n.z) / n.c + 1) * 2.5
    if (row % 1 > 0.3 && row % 1 < 0.8 && (p.x - n.x) / n.a < -0.82 + n.cover * 1.6 && (p.x - n.x) / n.a > -0.82) return 0
  }
  return light * n.glow
}

const { drawStory, project } = createStories([team, match, lock], [0.52, 0.46, 0.25, [0.3, 0.95, 0.66]], paint)
export const drawTeam = drawStory
// When each card row fills, by story and step: as the line passes that column, as the record comes out,
// or as the lock shuts. [card appears, row 1, row 2, ...]
export const times = [
  [[0.06, 0.38, 0.49, 0.61], [0.06, 0.49, 0.61], [0.06, 0.3, 0.5, 0.71], [0.06, 0.15, 0.4]],
  [[0.06, 0.2, 0.45], [0.06, 0.12, 0.27], [0.06, 0.3, 0.5, 0.71], [0.06, 0.3, 0.62]],
  [[0.06, 0.2, 0.4], [0.06, 0.56, 0.75], [0.06, 0.62, 0.8], [0.06, 0.3, 0.54]],
]

const first = people[TOP]
export const points = {
  first: project([first.x, -0.08 + RISK[TOP], first.z]),
  exposed: project([first.x, -0.08, first.z]),
  record: project([records[MATCH].x - 0.4, records[MATCH].y + 0.7, 0.35]),
  shackle: project([0.22, -0.78 + 5.5 * CELL + 0.36, 0]),
  phone: project([1.05, -0.08, 0.2]),
}
