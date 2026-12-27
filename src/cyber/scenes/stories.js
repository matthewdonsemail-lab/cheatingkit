import { hash } from '../../components/dither.js'
import { drawOnWater } from '../../components/night.js'
import { between, box, corners, ease, FOUND, inside, look, mix, names, picture, stageAt, tick, windowFrame, words } from './draw.js'

// CyberKit's scroll stories in blocks, standing in still water: the packages on a shelf, an app that opens into its parts,
// and one fix from start to finish. Orange is always the problem. Each story has four steps, and k goes from 0 to 1 in each.
const { floor, max, min, round, sin } = Math
const GROUND = 80

// 1. The packages in your app, on a shelf. One is out of date, so it goes out and the new one comes in.
const OLD = 5
const parcels = ['chart', 'login', 'maps', 'fonts', 'video', 'images', 'forms', 'mail', 'icons', 'dates', 'chat', 'sound']
const [WIDE, TALL] = [19.6, 17]
const place = (n) => [8 + (n % 4) * 21.4, 8 + floor(n / 4) * 25]
const ALL = [50, 40, 100]
const CLOSE = [39.4, 41.5, 47]
const HALF = [42, 42, 82]
function parcel(p, at, n, x, y, tone, ramp = 0) {
  const dark = ramp === FOUND ? 0 : 0.05
  box(p, at, x, y, WIDE, TALL, tone, ramp)
  box(p, at, x, y, WIDE, 1.2, min(1, tone + 0.25), ramp)
  box(p, at, x + WIDE / 2 - 1.6, y, 3.2, 3.6, ramp === FOUND ? 0.45 : tone * 0.55, ramp)
  box(p, at, x, y + TALL - 0.8, WIDE, 0.8, tone * 0.5, ramp)
  box(p, at, x + 0.4, y + 4.8, WIDE - 0.8, 6, ramp === FOUND ? 0 : 0.95, ramp)
  words(p, at, x + WIDE / 2 + 0.2, y + 6, 0.45, parcels[n], ramp === FOUND ? 1 : dark, ramp, true)
}
const checked = (p, at, x, y, ramp) => { box(p, at, x + WIDE - 8, y + 11.4, 8.6, 6.2, 0); tick(p, at, x + WIDE - 6.8, y + 12.8, 0.8, 1, ramp) }
function shelf(p, stage, step, k, now) {
  const view = step === 0 ? ALL : step === 1 ? between(ALL, CLOSE, k / 0.4) : step === 2 ? between(CLOSE, HALF, k / 0.25) : between(HALF, ALL, k / 0.3)
  const at = look(stage, view, 100, GROUND)
  const seen = step === 0 || step === 3 ? ease((k - (step ? 0.2 : 0.05)) / 0.6) * 12 : 0
  for (const x of [4, 93.4]) box(p, at, x, 0, 2.6, 81, 0.6)
  for (let n = 0; n < 3; n++) { box(p, at, 4, 25 + n * 25, 92, 2, 0.75); box(p, at, 4, 27 + n * 25, 92, 0.9, 0.25) }
  parcels.forEach((_, n) => {
    const [x, y] = place(n)
    const quiet = step === 1 || step === 2 ? 0.55 : 1
    if (n !== OLD) parcel(p, at, n, x, y, (0.34 + hash(n, 3) * 0.24) * quiet)
    const read = step === 3 ? n < seen : step === 0 && n < seen - 0.5 && n !== OLD
    if (read && n !== OLD) checked(p, at, x, y)
  })
  const [x, y] = place(OLD)
  if (step === 0) parcel(p, at, OLD, x, y, 0.5)
  if (step === 1) parcel(p, at, OLD, x, y, k > 0.22 ? 0.85 : 0.5, k > 0.22 ? FOUND : 0)
  if (step === 2) {
    const out = k / 0.45
    const drop = max(0, out - 0.25)
    corners(p, at, x - 1, y - 1, WIDE + 2, TALL + 2, 0.6)
    if (out < 1.3) parcel(p, at, OLD, x + ease(out) * 3, y - ease(out * 3) * 3 + drop * drop * 95, 0.85, FOUND)
    // The new one hangs from a line, and is let down into the gap.
    const down = ease((k - 0.45) / 0.35)
    if (down) {
      const top = mix(-32, y, down)
      const away = ease((k - 0.86) / 0.14)
      box(p, at, x + WIDE / 2 - 0.4, -60, 0.8, 60 + top - 3 - away * 60, 0.8)
      box(p, at, x + WIDE / 2 - 3, top - 3 - away * 60, 6, 1.4, 1)
      parcel(p, at, OLD, x, top, 0.95)
    }
  }
  if (step === 3) parcel(p, at, OLD, x, y, 0.95)
  if (step === 3 && seen > OLD) checked(p, at, x, y, FOUND)
  // The corners go from one to the next.
  if (step === 1) { const go = ease(k / 0.3); corners(p, at, mix(place(11)[0], x, go) - 1.6, mix(place(11)[1], y, go) - 1.6, WIDE + 3.2, TALL + 3.2 + 0.3 * sin(now * 4)) }
  else if (step !== 2 && seen < 12) {
    const n = min(11, floor(seen))
    const [a, b] = [place(n), place(min(11, n + 1))]
    const go = ease((seen % 1) * 1.6 - 0.6)
    corners(p, at, mix(a[0], b[0], go) - 1.4, mix(a[1], b[1], go) - 1.4, WIDE + 2.8, TALL + 2.8)
  }
}

// 2. One app, closed. It opens into its parts, each is read, and a key is left in one of them.
const KEYED = 3
const layers = [['screens', 'screen'], ['code', 'code'], ['packages', 'parcel'], ['settings', 'gear'], ['images', 'image']]
function app(p, at, step, k, now) {
  const open = step === 0 ? 0 : step === 1 ? ease((k - 0.05) / 0.6) : 1
  const deep = step === 3 ? ease(k / 0.35) : 0
  const read = step === 2 ? ease((k - 0.08) / 0.72) * 5 : step === 3 ? 5 : -1
  let top = mix(20, 2, open)
  layers.forEach(([name, icon], n) => {
    const it = n === KEYED
    const high = mix(mix(12, 13.6, open), it ? 40 : 7, deep)
    const [l, wide] = [mix(16, 7, open), mix(68, 86, open)]
    const [near, lit] = [read >= n && read < n + 1, read >= n + 0.6]
    const found = it && lit
    box(p, at, l, top, wide, high + (open < 0.02 ? 0.3 : 0), near ? 1 : mix(0.34, deep && !it ? 0.35 : 0.75, open))
    if (open > 0.02) box(p, at, l + 1, top + 1, wide - 2, high - 2, 0.12)
    if (open > 0.3 && high > 9) {
      picture(p, at, icon, l + 3.5, top + 2.9, 1, found ? 0.95 : lit || near ? 1 : 0.6, found ? FOUND : 0)
      words(p, at, l + 16, top + 3.6, at.zoom < 1.5 ? 0.8 : 0.5, name, lit || near ? 1 : 0.75)
      if (!it || deep < 0.05) for (let i = 0; i < 3; i++) box(p, at, l + 45 + i * 9.5, top + 5.6, 4 + hash(n, i) * 4, 2.2, near ? 0.8 : 0.34)
      if (lit && !it) tick(p, at, l + wide - 11, top + 4.6, 1.05, 1)
      if (found && !deep) { box(p, at, l + wide - 9.4, top + 3, 2.6, 4.6, 0.95, FOUND); box(p, at, l + wide - 9.4, top + 8.6, 2.6, 2.4, 0.95, FOUND) }
    }
    if (it && deep) {
      // Inside the settings: the line with the key.
      inside(p, at, l + 1, top + 12, wide - 2, high - 13, () => {
        for (let i = 0; i < 4; i++) if (i !== 1) box(p, at, l + 7, top + 13.6 + i * 7.2, 20 + hash(i, 8) * 40, 2.2, 0.36)
        words(p, at, l + 9, top + 19.8, 1, 'key = "8f3"', 1)
        const cover = ease((k - 0.32) / 0.22)
        inside(p, at, l + 4, top + 16.8, 78 * cover, 13, () => { box(p, at, l + 4, top + 16.8, 78, 13, 0.9, FOUND); words(p, at, l + 9, top + 19.8, 1, 'key = "8f3"', 0, FOUND) })
      })
      if (k > 0.45) corners(p, at, l + 1.6, top + 14.4, 82.8, 17.8 + 0.4 * sin(now * 4))
    }
    top += high + mix(0, 2, open)
  })
  // Closed: one box, taped up, with what to press on it.
  const shut = 1 - ease(open * 4)
  if (shut) {
    const lid = (1 - shut) * 26
    inside(p, at, 0, -30, 100, 110, () => {
      box(p, at, 14, 14 - lid, 72, 67 * shut, 1)
      box(p, at, 15.4, 15.4 - lid, 69.2, 66 * shut, 0.2)
      if (shut > 0.5) {
        box(p, at, 15.4, 15.4 - lid, 69.2, 8, 0.36)
        box(p, at, 43, 14 - lid, 14, 15, 0.7)
        box(p, at, 37, 35, 26, 26, 0)
        box(p, at, 38.4, 36.4, 23.2, 23.2, 1)
        picture(p, at, 'down', 42, 40 + (step === 0 ? round(sin(now * 3)) * 0.5 : 0), 2, 0)
        words(p, at, 50, 67, at.zoom < 1.5 ? 0.8 : 0.5, 'yourapp.exe', 1, 0, true)
      }
    })
  }
}

// 3. One fix, in the app itself: it comes in and is checked part by part, the bad one opens up, its line changes, and the
// same check goes over all of it again. On a wide stage.
const [ACROSS, DOWN] = [150, 92]
const FLOOR = 76
const BAD = 2
const cell = (n) => [27 + (n % 4) * 23.5, 21 + floor(n / 4) * 26]
const FULL = [75, 38, 150]
const NEAR = [cell(BAD)[0] + 10, cell(BAD)[1] + 11, 44]
const LINE = [13.4, 5] // the changed line, in a part's own code
function fix(p, stage, step, k, now) {
  const view = step === 0 ? FULL : step === 1 ? between(FULL, NEAR, k / 0.35) : step === 2 ? NEAR : between(NEAR, FULL, k / 0.3)
  const at = look(stage, view, ACROSS, FLOOR)
  if (step === 0) at.x -= (1 - ease(k / 0.25)) * 130 * at.zoom
  windowFrame(p, at, 21, 6, 102, 71, 'yourapp')
  const found = step === 0 && k > 0.62
  const seen = step === 0 ? ease((k - 0.25) / 0.35) * (BAD + 1) - 0.4 : -1
  const line = step === 3 ? mix(15, 78, ease((k - 0.3) / 0.45)) : -1
  for (let n = 0; n < 8; n++) {
    const [x, y] = cell(n)
    const bad = n === BAD && (found || step === 1 || (step === 2 && k < 0.55))
    box(p, at, x, y, 20, 22, bad ? 0.88 : 0.24, bad ? FOUND : 0)
    picture(p, at, names[n], x + 4.4, y + 3, 1.4, bad ? 0 : step === 0 && n > seen ? 0.55 : 0.95, bad ? FOUND : 0)
    box(p, at, x + 4.4, y + 17, 11, 1.9, bad ? 0 : 0.5, bad ? FOUND : 0)
    if (line > y + 20) { box(p, at, x + 11.4, y + 14.6, 9.6, 8.4, 0); tick(p, at, x + 12.8, y + 17, 1, 1, n === BAD ? FOUND : 0) }
  }
  const [x, y] = cell(BAD)
  if (step === 0 && k > 0.25) {
    const n = min(BAD, floor(max(0, seen + 0.4)))
    const [a] = cell(n)
    const next = n < BAD ? cell(n + 1)[0] : a
    corners(p, at, mix(a, next, ease(((seen + 0.4) % 1) * 2 - 1)) - 2, y - 2, 24, 26 + (found ? 0.5 * sin(now * 4) : 0))
  }
  if (line > 15 && line < 77) box(p, at, 22.4, line, 99.2, 1.2, 1)
  // The bad part, open: its code, and the line with the version.
  const open = step === 1 ? ease((k - 0.28) / 0.22) : step === 2 ? 1 : step === 3 ? 1 - ease(k / 0.2) : 0
  if (!open) return
  inside(p, at, x - 12, y - 2, 44 * open, 26, () => {
    box(p, at, x - 12, y - 2, 44, 26, 0.06)
    for (let n = 0; n < 7; n++) if (n < 1 || n > 4) for (let i = 0, l = x - 8 + (n % 3) * 2; i < 4; i++) { const long = 3 + hash(n, i) * 6; box(p, at, l, y + n * 3.4, long, 1.1, i % 2 ? 0.5 : 0.32); l += long + 1.2 }
    words(p, at, x - 8, y + 6.6, 0.3, 'app/lib', 0.75)
    const [top, high] = [y + LINE[0] - 3.2, LINE[1]]
    const shown = (text, tone, ramp, ink) => { box(p, at, x - 9.5, top, 33, high, tone, ramp); words(p, at, x - 8, top + 1.4, 0.35, text, ink, ramp) }
    const lit = step === 1 ? ease((k - 0.5) / 0.15) : 1
    words(p, at, x - 8, top + 1.4, 0.35, 'images 4.2', 1)
    const gone = step === 2 ? ease((k - 0.2) / 0.3) : step === 3 ? 1 : 0
    inside(p, at, x - 9.5 + 33 * gone, top, 33 * (lit - gone), high, () => shown('images 4.2', 0.9, FOUND, 0))
    if (gone) inside(p, at, x - 9.5, top, 33 * gone, high, () => shown('images 4.3', 1, 0, 0))
    if (gone > 0 && gone < 1) box(p, at, x - 9.5 + 33 * gone, top - 1, 0.6, high + 2, 1)
    if (step === 1 ? k > 0.62 : step === 2) corners(p, at, x - 10.6, top - 1.1, 35.2, high + 2.2 + 0.15 * sin(now * 4), 1)
  })
}

const stories = [shelf, app]
export function drawStory(ctx, w, h, story, step, k, m, now) {
  if (story === 2) {
    const at = stageAt(w, h, ACROSS, DOWN)
    const ground = round(at.y + FLOOR * at.zoom)
    return drawOnWater(ctx, w, h, now, ground, (p) => { p.clip = [0, 0, w, ground]; fix(p, at, step, k, now) })
  }
  const at = stageAt(w, h, 100, 100)
  const ground = round(at.y + GROUND * at.zoom)
  // Between two stories one goes under and the next comes up.
  const under = (n) => ({ ...at, y: at.y + n * 84 * at.zoom })
  return drawOnWater(ctx, w, h, now, ground, (p) => {
    p.clip = [0, 0, w, ground]
    if (m < 0.75) stories[story](p, under(ease(m / 0.75)), step, k, now)
    if (m > 0.1) stories[story + 1](p, under(1 - ease((m - 0.1) / 0.75)), 0, 0, now)
  })
}
// When each card row fills, by story and step. [card appears, row 1, row 2, ...]
export const times = [
  [[0.06, 0.2, 0.64], [0.06, 0.3, 0.6], [0.06, 0.4, 0.8], [0.06, 0.5, 0.78]],
  [[0.06, 0.25, 0.5], [0.06, 0.5, 0.8], [0.06, 0.22, 0.36, 0.62], [0.06, 0.45, 0.7]],
  [[0.06, 0.35, 0.65], [0.06, 0.6, 0.8], [0.06, 0.5, 0.75], [0.06, 0.72, 0.9]],
]
// Where the notes point, in hundredths of the stage.
export const points = { old: [50, 25], key: [72, 46] }
