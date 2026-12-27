import { drawOnWater, FOUND, GREYS } from './night.js'
import { LETTER, textDots } from './pixelText.js'

// What the pictures in blocks of CyberKit and BreachKit have in common. Everything is placed in units on a stage: at = { x, y, zoom } turns
// units into blocks. CyberKit's hero has its own (siteTour.js).
const { floor, max, min, round } = Math
export { FOUND, GREYS }
export const ease = (n) => { const k = min(1, max(0, n)); return k * k * (3 - 2 * k) }
export const mix = (a, b, k) => a + (b - a) * k

// A stage of wide by high units, as big as fits, in the middle.
export function stageAt(w, h, wide, high) {
  const zoom = min(w / wide, h / high)
  return { x: (w - wide * zoom) / 2, y: (h - high * zoom) / 2, zoom }
}
// The view of part of a stage: view = [middle x, middle y, how many units wide].
export function look(at, [cx, cy, across], wide, tall) {
  const zoom = (at.zoom * wide) / across
  return { x: at.x + (wide / 2) * at.zoom - cx * zoom, y: at.y + (tall / 2) * at.zoom - cy * zoom, zoom }
}
export const between = (a, b, k) => a.map((n, i) => mix(n, b[i], ease(k)))

export const box = (p, { x, y, zoom }, l, t, w, h, tone, ramp) => p.rect(x + l * zoom, y + t * zoom, x + (l + w) * zoom, y + (t + h) * zoom, tone, ramp)
// size: units for one dot of a letter. A line of blocks when that's too small to read. middle: l is the middle.
export function words(p, { x, y, zoom }, l, t, size, text, tone, ramp, middle = false) {
  const dot = zoom * size
  const px = max(1, floor(dot + 0.25))
  const long = text.length * LETTER * (dot < 0.75 ? dot : px)
  const [left, top] = [round(x + l * zoom - (middle ? long / 2 : 0)), round(y + t * zoom)]
  if (dot < 0.75) p.rect(left, top + dot, left + long, top + dot * 6, tone * 0.7, ramp)
  else textDots(text, (i, j) => p.rect(left + i * px, top + j * px, left + (i + 1) * px, top + (j + 1) * px, tone, ramp))
}
export function corners(p, { x, y, zoom }, l, t, w, h, tone = 1, ramp = GREYS) {
  const thick = max(1, min(3, round(zoom * 0.9)))
  p.corners(x + l * zoom, y + t * zoom, x + (l + w) * zoom, y + (t + h) * zoom, thick * 4, thick, tone, ramp)
}
// A tick, seven dots wide and five high.
export function tick(p, at, l, t, size, tone = 1, ramp = GREYS, k = 1) {
  const dots = [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]]
  for (const [i, j] of dots.slice(0, Math.ceil(dots.length * k))) box(p, at, l + i * size, t + (j - 0.5) * size, size * 1.1, size * 1.9, tone, ramp)
}
// Eight by eight, a row to a number, the left dot first.
const pictures = {
  image: [0xff, 0x81, 0xb1, 0xb1, 0x85, 0x8f, 0xdf, 0xff], person: [0x3c, 0x3c, 0x3c, 0x18, 0x7e, 0xff, 0xff, 0xff], lock: [0x3c, 0x66, 0x66, 0xff, 0xff, 0xe7, 0xff, 0xff], cart: [0xc0, 0x7f, 0x7f, 0x7e, 0x3e, 0x00, 0x36, 0x36],
  key: [0x70, 0xd8, 0x88, 0xdf, 0x7f, 0x05, 0x05, 0x00], chart: [0x03, 0x03, 0x1b, 0x1b, 0xdb, 0xdb, 0xdb, 0xdb], mail: [0xff, 0xc3, 0xa5, 0x99, 0x81, 0x81, 0xff, 0x00], bell: [0x18, 0x3c, 0x7e, 0x7e, 0x7e, 0xff, 0x00, 0x18], chat: [0x7e, 0xff, 0xdb, 0xff, 0xff, 0x7e, 0x30, 0x20], screen: [0xff, 0x81, 0x81, 0x81, 0xff, 0x18, 0x18, 0x7e], code: [0x24, 0x66, 0xc3, 0x81, 0xc3, 0x66, 0x24, 0x00], parcel: [0xff, 0x99, 0x99, 0xff, 0x81, 0x81, 0x81, 0xff], gear: [0x5a, 0xff, 0x66, 0xc3, 0xc3, 0x66, 0xff, 0x5a], down: [0x18, 0x18, 0x18, 0x7e, 0x3c, 0x18, 0x00, 0xff],
}
export const names = ['person', 'cart', 'image', 'mail', 'chart', 'lock', 'bell', 'chat']
export function picture(p, at, name, l, t, size, tone, ramp) {
  pictures[name].forEach((row, j) => { for (let i = 0; i < 8; i++) if ((row >> (7 - i)) & 1) box(p, at, l + i * size, t + j * size, size, size, tone, ramp) })
}
// A window with its bar, dots and name.
export function windowFrame(p, at, l, t, w, h, name) {
  box(p, at, l, t, w, h, 1)
  box(p, at, l + 1.2, t + 1.2, w - 2.4, 7, 0.3)
  box(p, at, l + 1.2, t + 9, w - 2.4, h - 10.2, 0.1)
  for (let n = 0; n < 3; n++) box(p, at, l + 3.2 + n * 3.4, t + 3.8, 1.9, 1.9, 1)
  if (at.zoom >= 1.4) words(p, at, l + w / 2, t + 2.9, 0.5, name, 0.9, GREYS, true)
}
// Draws inside a box of the stage only.
export function inside(p, { x, y, zoom }, l, t, w, h, paint) {
  const all = p.clip
  const [a, b, c, d] = all ?? [0, 0, Infinity, Infinity]
  p.clip = [max(a, round(x + l * zoom)), max(b, round(y + t * zoom)), min(c, round(x + (l + w) * zoom)), min(d, round(y + (t + h) * zoom))]
  if (p.clip[2] > p.clip[0] && p.clip[3] > p.clip[1]) paint()
  p.clip = all
}
// A letter with two lines that goes into its envelope, and a lock on it.
export function letter(p, at, k, lines) {
  const into = ease((k - 0.42) / 0.22)
  const shut = ease((k - 0.62) / 0.12)
  const flap = (down) => {
    for (let n = 0; n < 24; n++) {
      const half = 35 * (1 - n / 24)
      const y = down ? 38 + n : 38 - n
      box(p, at, 50 - half, y, half * 2, 1.05, down ? 0.96 : 0.35)
      if (down && n < 23) { box(p, at, 50 - half - 1, y, 2.6, 1.05, 0); box(p, at, 50 + half - 1.6, y, 2.6, 1.05, 0) }
    }
  }
  box(p, at, 14, 37, 72, 43.5, 0.3)
  if (!shut) flap(false)
  const y = mix(8, 40, into)
  box(p, at, 22, y, 56, 44, 1)
  words(p, at, 27, y + 5, 0.5, lines[0], 0)
  words(p, at, 27, y + 10.5, 0.5, lines[1], 0)
  box(p, at, 27, y + 18, 30, 3, 0.85, FOUND)
  for (let n = 0; n < 3; n++) box(p, at, 27, y + 24 + n * 4, 44 - n * 8, 1.8, 0.45)
  // The front of the envelope, higher at its sides.
  for (let n = 0; n < 36; n++) { const top = 38 + 22 * (1 - Math.abs(n - 17.5) / 17.5) ** 0.9; box(p, at, 14 + n * 2, top, 2.05, 80.5 - top, 0.86); box(p, at, 14 + n * 2, top - 0.6, 2.05, 1.3, 0) }
  if (shut) flap(true)
  const seal = ease((k - 0.72) / 0.08)
  if (seal) {
    box(p, at, 50 - 9 * seal, 58 - 9 * seal, 18 * seal, 18 * seal, 0)
    box(p, at, 50 - 7.6 * seal, 58 - 7.6 * seal, 15.2 * seal, 15.2 * seal, 0.9, FOUND)
    if (seal === 1) picture(p, at, 'lock', 45.2, 53.2, 1.2, 0, FOUND)
  }
}

// The stage under a section that scrolls is 100 by 100, and the water starts here.
export const GROUND = 80
function onStage(ctx, w, h, now, paint) {
  const at = stageAt(w, h, 100, 100)
  const ground = round(at.y + GROUND * at.zoom)
  drawOnWater(ctx, w, h, now, ground, (p) => { p.clip = [0, 0, w, ground]; paint(p, (down) => ({ ...at, y: at.y + down * at.zoom })) })
}
// One picture for each step of "Did we contact you?": scene(p, at, k, now). It sinks, and the next one comes up in front of it.
export const onePerStep = (scenes) => (ctx, w, h, step, k, now) => onStage(ctx, w, h, now, (p, at) => {
  if (step && k < 0.28) scenes[step - 1](p, at(76 * ease(k / 0.28)), 1, now)
  scenes[step](p, at(76 * (1 - ease(step ? (k - 0.02) / 0.3 : k / 0.12))), max(0, k), now)
})
// The same pictures as a hero's: each comes up out of the water, plays, and goes under for the next.
export const standing = (scenes, each = 7) => ({
  width: 100,
  height: 84,
  paint(p, { ground, middle, scale }, now) {
    const t = now % each
    const under = 84 * (scenes.length > 1 ? 1 - ease(t / 0.8) + ease((t - each + 0.6) / 0.6) : 0)
    p.clip = [0, 0, Infinity, ground]
    scenes[Math.floor(now / each) % scenes.length](p, { x: middle - 50 * scale, y: ground + (under - GROUND) * scale, zoom: scale }, min(1, t / 3.6), now)
    p.clip = null
  },
})
// One picture that starts when it is first drawn, and with `again` plays once more after that many seconds.
export function playing(scene, again) {
  let began = null
  return {
    aside: true,
    width: 100,
    height: 84,
    paint(p, { ground, middle, scale }, now) {
      began ??= window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : now
      const t = now - began
      p.clip = [0, 0, Infinity, ground]
      const top = max(ground - GROUND * scale, 2 - 10 * scale) // never past the top
      scene(p, { x: middle - 50 * scale, y: top, zoom: scale }, min(1, (again ? t % again : t) / 3.6), now)
      p.clip = null
    },
  }
}
// Stories of four steps each: story(p, at, step, k, now). m: how far one is under and the next is up.
export const inTurn = (stories) => (ctx, w, h, story, step, k, m, now) => onStage(ctx, w, h, now, (p, at) => {
  if (m < 0.75) stories[story](p, at(84 * ease(m / 0.75)), step, k, now)
  if (m > 0.1) stories[story + 1](p, at(84 * (1 - ease((m - 0.1) / 0.75))), 0, 0, now)
})
