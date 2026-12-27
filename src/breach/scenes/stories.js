import { hash } from '../../components/dither.js'
import { between, box, corners, ease, FOUND, GREYS, GROUND, inTurn, inside, look, mix, names, picture, tick, windowFrame, words } from '../../components/blockArt.js'

// BreachKit's scroll stories in blocks, standing in still water: your team on a wall of badges, a list of leaked records, and
// the lock on an account. Blue is always what leaked. Each story has four steps, and k goes from 0 to 1 in each.
const { floor, max, min, sin } = Math

// 1. Twelve badges. Three people are in a breach, and they end up on steps, the worst highest.
const [WIDE, TALL] = [18, 22]
const LEAKED = [1, 7, 10]
const TOP = 10
const wall = (n) => [9 + (n % 4) * 21.4, 4 + floor(n / 4) * 25.4]
const steps = { 1: [12, 9, '3'], 7: [70, 25, '2'], 10: [41, 47, '1'] } // left, how high it stands, its place
function badge(p, at, n, x, y, tone, bad = false) {
  const ramp = bad ? FOUND : GREYS
  const ink = bad ? 0 : 0.95
  box(p, at, x + 6, y - 2, 6, 3, bad ? 0.95 : tone + 0.2, ramp)
  box(p, at, x, y, WIDE, TALL, bad ? 0.92 : tone, ramp)
  box(p, at, x + 7, y + 1.4, 4, 1.2, 0, ramp)
  picture(p, at, 'person', x + 3.8, y + 4.4, 1.3, ink, ramp)
  box(p, at, x + 3, y + 16.4, 12 - hash(n, 2) * 3, 1.8, bad ? 0 : 0.75, ramp)
  box(p, at, x + 3, y + 19, 8 - hash(n, 6) * 3, 1.2, bad ? 0 : 0.45, ramp)
}
export function team(p, stage, step, k, now) {
  const close = step === 3 ? k / 0.4 : 0
  const at = look(stage, close ? between([50, 40, 100], [50, 30, 62], close) : [50, 40, 100], 100, GROUND)
  const line = step === 0 ? mix(-4, 106, ease((k - 0.1) / 0.75)) : step === 1 ? mix(-4, 106, ease((k - 0.05) / 0.7)) : 200
  const up = step === 2 ? ease((k - 0.12) / 0.45) : step === 3 ? 1 : 0
  for (let n = 0; n < 12; n++) {
    const [x, y] = wall(n)
    const passed = line > x + WIDE / 2
    const bad = LEAKED.includes(n) && step > 0 && passed
    if (bad && step > 1) continue
    if (step === 3) continue
    const under = up * (100 + hash(n, 1) * 30)
    badge(p, at, n, x, y + under, step === 0 && !passed ? 0.12 : 0.27, bad)
    if (step === 1 && passed && !bad) { box(p, at, x + WIDE - 7, y + TALL - 6.4, 8.4, 6.6, 0); tick(p, at, x + WIDE - 6, y + TALL - 4.6, 0.85) }
  }
  if (line < 100) { box(p, at, line - 0.6, 0, 1.2, GROUND, 1); box(p, at, line - 3.4, 0, 2, GROUND, 0.25) }
  if (step === 1 && k > 0.78) LEAKED.forEach((n) => { const [x, y] = wall(n); corners(p, at, x - 1.8, y - 3.4, WIDE + 3.6, TALL + 5.2 + 0.4 * sin(now * 4)) })
  if (step < 2) return
  for (const n of LEAKED) {
    const [x, y] = wall(n)
    const [left, high, rank] = steps[n]
    const quiet = step === 3 && n !== TOP
    const tall = high * up
    box(p, at, left - 2.4, GROUND - tall, 22.8, tall + 1, 0.9 * (quiet ? 0.5 : 1))
    box(p, at, left - 1.4, GROUND - tall + 1, 20.8, tall, 0.16)
    if (tall > 8.4) words(p, at, left + 9.3, GROUND - tall + 2.4, high > 12 ? 1 : 0.7, rank, quiet ? 0.5 : 1, GREYS, true)
    badge(p, at, n, mix(x, left, up), mix(y, GROUND - high - TALL, up), 0.4, !quiet)
  }
  if (step === 3 && k > 0.3) corners(p, at, steps[TOP][0] - 2, GROUND - steps[TOP][1] - TALL - 3.4, WIDE + 4, TALL + 5 + 0.3 * sin(now * 4))
}

// 2. A long list of leaked records. One is from your team: it comes out of the list, and its private lines are covered.
const MATCH = 4
const ROW = 7.6
const record = (p, at, y, seed, tone) => {
  box(p, at, 13, y, 5, 5, tone * 0.8)
  let x = 21
  for (let n = 0; n < 4; n++) { const long = 6 + hash(seed, n) * 13; box(p, at, x, y + 1.3, min(long, 86 - x), 2.4, n % 2 ? tone * 0.6 : tone); x += long + 3; if (x > 82) return }
}
const secret = (p, at, x, y, n, tone, ramp) => { for (let i = 0; i < n; i++) box(p, at, x + i * 3.4, y + (hash(i, n) > 0.5 ? 0.8 : 0), 2.4, hash(i, n + 3) > 0.4 ? 3.6 : 2.4, tone, ramp) }
export function match(p, at, step, k, now) {
  windowFrame(p, at, 7, 3, 86, 78, 'leaked list')
  const out = step === 2 ? ease((k - 0.05) / 0.35) : step === 3 ? 1 : 0
  const at4 = 15 + MATCH * ROW
  const found = step > 1 || (step === 1 && k > 0.42)
  const quiet = step > 1 ? 1 - out * 0.6 : 1
  inside(p, at, 8.2, 12.2, 83.6, 68, () => {
    if (step === 0) {
      const run = (1 - ease(k)) * 14 // the list runs, slows down and stops
      for (let n = -1; n < 10; n++) record(p, at, 15 + (n + (run % 1)) * ROW, n - floor(run) === MATCH ? MATCH : n - floor(run), 0.5 + 0.2 * hash(n, floor(now * 2)))
      return
    }
    for (let n = 0; n < 9; n++) if (n !== MATCH || !found) record(p, at, 15 + n * ROW, n, 0.55 * quiet)
  })
  if (step === 1) {
    const go = ease((k - 0.05) / 0.4)
    if (found) { box(p, at, 10, at4 - 1.6, 80, 8.2, 0.92, FOUND); inside(p, at, 10, at4 - 1.6, 80, 8.2, () => { box(p, at, 13, at4, 5, 5, 0, FOUND); let x = 21; for (let n = 0; n < 3; n++) { const long = 8 + hash(MATCH, n) * 12; box(p, at, x, at4 + 1.3, long, 2.4, 0, FOUND); x += long + 3 } }) }
    corners(p, at, 8.6, mix(12, at4 - 3, go), 82.8, 11 + 0.4 * sin(now * 4))
  }
  if (!out) return
  // The record, open.
  const [l, t, w, h] = [mix(10, 5, out), mix(at4 - 1.6, 17, out), mix(80, 90, out), mix(8.2, 52, out)]
  box(p, at, l - 1.4, t - 1.4, w + 2.8, h + 2.8, 0)
  box(p, at, l, t, w, h, 0.92, FOUND)
  if (out < 0.6) return
  box(p, at, l + 1.4, t + 11.4, w - 2.8, h - 12.8, 1)
  words(p, at, l + 5, t + 2.6, 1, 'one of yours', 0, FOUND)
  const covered = (n) => (step === 3 ? ease((k - 0.12 - n * 0.22) / 0.18) : 0)
  const line = (n, name, paint, cover) => {
    const y = t + 16.4 + n * 12
    if (at.zoom >= 1) words(p, at, l + 5, y, at.zoom >= 1.6 ? 0.6 : 1, name, 0.35)
    else box(p, at, l + 5, y + 1, 20, 3, 0.35)
    paint(l + 36, y)
    if (cover) { box(p, at, l + 34, y - 1.6, 50 * cover, 7.6, 0.92, FOUND); if (cover < 1) box(p, at, l + 34 + 50 * cover, y - 2.6, 1, 9.6, 0) }
  }
  line(0, 'when', (x, y) => words(p, at, x, y, at.zoom >= 1.6 ? 0.6 : 1, 'march', 0))
  line(1, 'email', (x, y) => secret(p, at, x, y + 0.6, 13, 0.1), covered(0))
  line(2, 'pass', (x, y) => secret(p, at, x, y + 0.6, 10, 0.1), covered(1))
  if (step === 3 && k > 0.55) { box(p, at, 80, 58, 18, 16, 0); box(p, at, 81.4, 59.4, 15.2, 13.2, 1); picture(p, at, 'lock', 85, 62, 1, 0) }
}

// 3. The account: its lock is open for whoever has the old password. It shuts, a phone has to agree, and then what it opens is gone through.
const tools = ['cart', 'mail', 'chart', 'chat', 'person', 'image', 'bell', 'lock']
const DROP = [0, 3, 6]
const tool = (n) => [10 + (n % 4) * 20.8, 24 + floor(n / 4) * 27]
export function lock(p, at, step, k, now) {
  const away = step === 3 ? ease(k / 0.24) : 0
  const second = step === 2 ? ease((k - 0.08) / 0.3) : step === 3 ? 1 : 0
  if (away < 1) {
    const it = { ...at, x: at.x - second * 21 * at.zoom, y: at.y + away * 90 * at.zoom }
    const shut = step === 0 ? 0 : step === 1 ? ease((k - 0.5) / 0.14) : 1
    const lift = (1 - shut) * (9 + 0.6 * sin(now * 2))
    // The bow, then the body in front of it.
    box(p, it, 33, 18 - lift, 7, 18 + lift, 0.95); box(p, it, 60, 18 - lift, 7, shut === 1 ? 18 : 10, 0.95)
    box(p, it, 33, 15 - lift, 34, 7, 0.95); box(p, it, 36, 12 - lift, 28, 5, 0.95)
    if (shut === 1) box(p, it, 24, 34, 52, 47, 0)
    box(p, it, 25.4, 35.4, 49.2, 46, 0.95)
    box(p, it, 27, 37, 46, 44, 0.2)
    // The password on its front: the old one goes, a new one comes.
    const gone = step === 0 ? 0 : step === 1 ? ease((k - 0.05) / 0.3) : 1
    const label = (y, old) => {
      box(p, it, 18.6, y - 1.4, 62.8, 17.8, 0); box(p, it, 20, y, 60, 15, old ? 0.92 : 1, old ? FOUND : GREYS)
      for (let n = 0; n < 8; n++) box(p, it, 26.6 + n * 6, y + 5.4, 4.2, 4.2, 0, old ? FOUND : GREYS)
    }
    if (gone < 1) label(50 + gone * gone * 46, true)
    if (gone > 0.5) label(mix(-26, 50, step === 1 ? ease((k - 0.26) / 0.24) : 1), false)
    if (step === 0 && k > 0.3) corners(p, it, 28.4, 8.4 - lift, 43.2, 25 + 0.6 * sin(now * 4))
  }
  if (second) {
    const y = mix(84, 14, second) + away * 90
    box(p, at, 63, y - 1.4, 32, 69, 0); box(p, at, 64.4, y, 29.2, 68, 1); box(p, at, 66.4, y + 6, 25.2, 51, 0.12); box(p, at, 74, y + 2.4, 10, 1.6, 0); box(p, at, 75.6, y + 59, 6.8, 5, 0.2)
    const yes = step === 3 || k > 0.6
    picture(p, at, 'person', 74.6, y + 12, 1.1, 0.95)
    box(p, at, 70.4, y + 25, 17.2, 2, 0.6); box(p, at, 72.4, y + 29, 13.2, 2, 0.4)
    box(p, at, 69, y + 38, 20, 13, yes ? 0.92 : 0.45, yes ? FOUND : GREYS)
    tick(p, at, 73.6, y + 41, 1.6, yes ? 0 : 1, yes ? FOUND : GREYS)
    if (step === 2 && k > 0.6) corners(p, at, 60.6, y - 4, 36.8, 73 + 0.5 * sin(now * 4))
  }
  if (away < 0.4) return
  // What the account opens. What isn't needed any more goes.
  const rise = (1 - ease((k - 0.1) / 0.22)) * 90
  const grid = { ...at, y: at.y + rise * at.zoom }
  windowFrame(p, grid, 5, 8, 90, 73, 'can open')
  tools.forEach((name, n) => {
    const [x, y] = tool(n)
    const drop = DROP.indexOf(n)
    const fall = drop < 0 ? 0 : max(0, (k - 0.5 - drop * 0.09) / 0.2)
    const marked = drop >= 0 && k > 0.38 + drop * 0.05
    if (drop >= 0) corners(p, grid, x + 1, y + 1, 15.6, 20, 0.3)
    if (fall < 3) {
      const down = max(0, fall - 0.2) ** 2 * 60
      box(p, grid, x, y + down, 17.6, 22, marked ? 0.92 : 0.26, marked ? FOUND : GREYS)
      picture(p, grid, name, x + 3.6, y + 3.6 + down, 1.3, marked ? 0 : 0.95, marked ? FOUND : GREYS)
      box(p, grid, x + 3.6, y + 17.4 + down, 9, 1.8, marked ? 0 : 0.5, marked ? FOUND : GREYS)
    }
    if (drop < 0 && k > 0.7 + n * 0.02) { box(p, grid, x + 9.4, y + 15, 9.6, 8, 0); tick(p, grid, x + 10.6, y + 17, 1) }
  })
}

export const drawTeam = inTurn([team, match, lock])
// When each card row fills, by story and step. [card appears, row 1, row 2, ...]
export const times = [
  [[0.06, 0.3, 0.5, 0.7], [0.06, 0.4, 0.78], [0.06, 0.2, 0.38, 0.55], [0.06, 0.3, 0.5]],
  [[0.06, 0.3, 0.6], [0.06, 0.2, 0.45], [0.06, 0.3, 0.45, 0.6], [0.06, 0.28, 0.52]],
  [[0.06, 0.3, 0.5], [0.06, 0.3, 0.62], [0.06, 0.6, 0.75], [0.06, 0.4, 0.72]],
]
// Where the notes point, in hundredths of the stage.
export const points = { first: [60, 22], exposed: [61, 52], record: [80, 21], shackle: [64, 32], phone: [79, 22] }
