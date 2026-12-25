import { ASH, GREEN as ACCENT, hash, PAPER, STEEL } from '../../components/dither.js'
import { createStories, ease } from '../../components/stories.js'

// CyberKit's scroll stories, told with one set of 25 blocks: a rack of packages, an app split into
// layers, and a belt that carries one fix through. Orange is always the problem.
const { abs, floor, sin } = Math
const COUNT = 25
const hidden = { x: 0, y: -0.9, z: 0, a: 0.01, b: 0.01, c: 0.01, tone: STEEL, glow: 0 }
const full = (blocks) => [...blocks, ...Array.from({ length: COUNT - blocks.length }, () => ({ ...hidden }))]

// 1. The packages in your app, on a rack. One is out of date, so it comes out and a new one goes in.
const OLD = 6
const crates = Array.from({ length: 12 }, (_, n) => ({ x: ((n % 4) - 1.5) * 0.72, y: 0.72 - floor(n / 4) * 0.68, wide: 0.22 + hash(n, 3) * 0.09, tall: 0.17 + hash(n, 9) * 0.08 }))
function rack(step, k, now) {
  const scan = step === 0 ? -1.7 + ease(k * 1.15) * 3.4 : 9
  const out = step === 1 ? ease(k * 1.5) : step === 2 ? 1 - ease((k - 0.62) / 0.35) : 0
  const swap = step === 2 ? ease(k / 0.55) : step === 3 ? 1 : 0
  const size = step === 2 ? abs(swap - 0.5) * 2 : 1
  const check = step === 3 ? -1.7 + ease(k * 1.15) * 3.4 : -9
  return full([
    ...crates.map(({ x, y, wide, tall }, n) => {
      const it = n === OLD
      const bad = it && swap < 0.5 && (step > 0 || x < scan)
      const near = abs(x - scan) < 0.16 || abs(x - check) < 0.16 ? 0.5 : 0
      return {
        x, y: y - 0.25 + tall, z: it ? out * 0.95 : 0, a: (it ? 0.29 : wide) * size, b: (it ? 0.23 : tall) * size, c: 0.24 * size,
        tone: bad ? ACCENT : it || (n * 5) % 7 < 2 ? PAPER : ASH,
        glow: bad ? 1.1 + 0.15 * sin(now * 5) : it && step > 1 ? 1.1 : (x < scan ? 0.7 : 0.35) * (step === 1 || step === 2 ? 0.55 : 1) + near,
      }
    }),
    ...[0.44, -0.24, -0.92].map((y) => ({ x: 0, y, z: 0, a: 1.5, b: 0.03, c: 0.34, tone: STEEL, glow: 0.8 })),
    ...[[-1.5, -0.32], [1.5, -0.32], [-1.5, 0.32], [1.5, 0.32]].map(([x, z]) => ({ x, y: 0.05, z, a: 0.03, b: 1, c: 0.03, tone: ASH, glow: 0.7 })),
  ])
}

// 2. One app, closed. It opens into layers, each is read, and a key falls out of one of them.
const KEYED = 3
function layers(step, k, now) {
  const open = step === 0 ? 0 : step === 1 ? ease(k * 1.15) : 1
  const read = step === 2 ? 1.2 - ease(k * 1.15) * 2.5 : step === 3 ? -9 : 9
  const out = step === 3 ? ease(k * 1.7) : 0
  const place = (n) => (2 - n) * (0.2 + open * 0.24) + open * sin(now * 1.2 + n) * 0.012
  const tiles = Array.from({ length: 20 }, (_, n) => {
    const layer = floor(n / 4)
    const y = place(layer)
    const gap = 0.37 + open * 0.015
    const done = y > read || step === 3
    return {
      x: (n % 2 ? gap : -gap), y, z: (n % 4 > 1 ? gap : -gap), a: 0.36, b: 0.09, c: 0.36, layer,
      tone: done ? PAPER : layer % 2 ? ASH : PAPER,
      glow: (step === 3 ? 0.42 : done && step === 2 ? 0.85 : 0.6 - layer * 0.05) + (abs(y - read) < 0.12 ? 0.6 : 0),
    }
  })
  const [y, z] = [place(KEYED), out * 1.25]
  const key = { tone: ACCENT, glow: out ? 1.15 + 0.12 * sin(now * 5) : 0.4 }
  return full([...tiles,
    { ...key, x: -0.32, y, z, a: 0.2, b: 0.07, c: 0.2 },
    { ...key, x: 0.12, y, z, a: 0.32, b: 0.07, c: 0.07 },
    { ...key, x: 0.24, y, z: z + 0.11, a: 0.045, b: 0.05, c: 0.09 },
    { ...key, x: 0.37, y, z: z + 0.13, a: 0.045, b: 0.05, c: 0.11 },
  ])
}

// 3. One fix, on a belt: the app arrives, the bad piece is lifted out, a new one drops in, and it
// leaves through the check.
const BAD = 7
function belt(step, k, now) {
  const x0 = step === 0 ? -1.5 + ease(k * 1.4) * 1.1 : step === 3 ? -0.4 + ease(k * 1.1) * 1.6 : -0.4
  const lift = step === 1 ? ease(k * 1.4) : step > 1 ? 1 : 0
  const drop = step === 2 ? ease(k * 1.4) : step > 2 ? 1 : 0
  const found = step > 0 || k > 0.6
  const moving = step === 0 || step === 3 ? now * 1.2 : 0
  const cube = (n) => ({ x: x0 + (n % 2 ? 0.21 : -0.21), y: -0.42 + (floor(n / 2) % 2) * 0.42, z: n > 3 ? 0.21 : -0.21, a: 0.2, b: 0.2, c: 0.2 })
  const spot = cube(BAD)
  return full([
    ...Array.from({ length: 7 }, (_, n) => ({ ...cube(n), tone: PAPER, glow: step === 1 || step === 2 ? 0.5 : 0.85 })),
    { ...spot, y: spot.y + lift * 0.85 + drop * 0.5, a: 0.2 * (1 - drop), b: 0.2 * (1 - drop), c: 0.2 * (1 - drop), tone: found ? ACCENT : PAPER, glow: found ? 1.1 + 0.15 * sin(now * 5) : 0.85 },
    { ...spot, y: spot.y + (1 - drop) * 1.1, a: 0.2 * drop, b: 0.2 * drop, c: 0.2 * drop, tone: PAPER, glow: 1.15 },
    { x: 0, y: -0.72, z: 0, a: 1.75, b: 0.06, c: 0.55, tone: STEEL, glow: 0.9 },
    ...Array.from({ length: 8 }, (_, n) => ({ x: ((n * 0.44 + moving) % 3.5) - 1.75, y: -0.65, z: 0, a: 0.03, b: 0.015, c: 0.55, tone: ASH, glow: 0.8 })),
    ...[[0.95, 0, -0.62, 0.07, 0.7, 0.06], [0.95, 0, 0.62, 0.07, 0.7, 0.06], [0.95, 0.76, 0, 0.07, 0.07, 0.68]].map(([x, y, z, a, b, c]) => ({ x, y, z, a, b, c, tone: PAPER, glow: step === 3 && k > 0.35 ? 1.1 : 0.45 })),
  ])
}

const paint = (n, light, p, out) => { out.tone = n.tone; return light * n.glow }
const { drawStory, project } = createStories([rack, layers, belt], [0.6, 0.42, 0.235, [0.34, 0.95, 0.66]], paint)
export { drawStory }
// When each card row fills, by story and step: as the line passes that crate, as that layer is read, or
// as the piece lands. [card appears, row 1, row 2, ...]
export const times = [
  [[0.06, 0.23, 0.64], [0.06, 0.35, 0.67], [0.06, 0.28, 0.85], [0.06, 0.5, 0.64]],
  [[0.06, 0.25, 0.5], [0.06, 0.5, 0.85], [0.06, 0.19, 0.32, 0.53], [0.06, 0.3, 0.59]],
  [[0.06, 0.35, 0.6], [0.06, 0.35, 0.71], [0.06, 0.6, 0.75], [0.06, 0.69, 0.9]],
]
export const points = { old: project([crates[OLD].x, 0.35, 0.95]), key: project([-0.3, -0.14, 1.3]) }
