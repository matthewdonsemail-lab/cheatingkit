import { ASH, ditherRamps, GREEN as ACCENT, hash, INK, PAPER, shadeTable, STEEL } from './dither.js'

// A picture in blocks: a night sky, something of ours standing in it, and its reflection in still water. A light drifts
// over. Black, white and greys, with the accent only on what was found.
// The thing itself is a product's own (cyber/siteTour.js): paint(painter, place, seconds) puts it in, and width and height
// say how much room it wants. Its places are in units from the middle of the waterline, up is positive.
const { exp, floor, max, min, PI, round, sin } = Math
const CARD = 62 // blocks kept free under the waterline for the card
export const BLOCK = 3 // screen pixels
export const [GREYS, FOUND] = [0, 1] // ramps

const smooth = (n) => n * n * (3 - 2 * n)
function noise(x, y) {
  const [i, j] = [floor(x), floor(y)]
  const [u, v] = [smooth(x - i), smooth(y - j)]
  const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u
  return top * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
}

// Where everything goes, in blocks. Beside the words when there's room, under them when there isn't.
// art.aside: the picture of a wizard. The words stand to its right, or under it on a phone, and its card
// covers part of it. With little room on a phone it stays big enough to see, and its foot is under water.
export function placeAt(wide, high, art) {
  if (art.aside) {
    const beside = wide > high
    const strip = wide < 200
    const room = strip ? wide : wide * 0.476
    const ground = round(strip ? high * 0.8 : min(high * 0.7, high - CARD))
    const scale = min(3.6, (room * 0.92) / art.width, (ground - (strip ? 2 : 27)) / art.height)
    return { wide, high, ground, scale: strip ? max(0.62, scale) : scale, middle: round(room / 2), beside: beside && !strip, side: -1 }
  }
  const beside = wide > 320
  const ground = round(min(high * 0.7, high - CARD))
  const scale = min(3.6, (beside ? wide * 0.62 - 76 : wide * 0.92) / art.width, (ground - (beside ? 27 : 4)) / art.height)
  return { wide, high, ground, scale, middle: round(wide * (beside ? 0.735 : 0.5)), beside, side: 1 }
}

const buffers = new WeakMap()
const PARTS = 5 // the sky moves slowly, so each picture works out one row in five again
const FAR = 1e9 // where the light is when there is none
let table = null
const makeTable = () => {
  const part = (k) => INK.map((n, i) => round(n + (ACCENT[i] - n) * k))
  return shadeTable([[INK, [26, 26, 26], [44, 44, 44], STEEL, ASH, [211, 211, 211], PAPER], [INK, part(0.45), ACCENT, ACCENT]])
}
function bufferFor(ctx, wide, high) {
  const count = wide * high
  let one = buffers.get(ctx)
  if (one?.value.length !== count || one.wide !== wide) {
    one = { wide, turn: -1, sky: new Uint8ClampedArray(count), value: new Uint8ClampedArray(count), ramp: new Uint8Array(count) }
    buffers.set(ctx, one)
  }
  return one
}
export function drawNight(ctx, wide, high, now, art) {
  table ??= makeTable()
  const one = bufferFor(ctx, wide, high)
  const { value, ramp } = one
  const place = placeAt(wide, high, art)
  const lampX = art.width * 0.6 * sin(((now - 4) / 24) * 2 * PI + 0.55)
  skyRows(one, place, art, now, lampX)
  value.set(one.sky)
  ramp.fill(GREYS)
  art.paint(painter(value, ramp, wide), place, now)
  water(value, ramp, place, now, lampX)
  ditherRamps(ctx, wide, high, value, ramp, table)
}

// The same blocks without the sky: something standing in still water, on the page's own black. ground: the waterline, in blocks.
export function drawOnWater(ctx, wide, high, now, ground, paint) {
  table ??= makeTable()
  const { value, ramp } = bufferFor(ctx, wide, high)
  value.fill(0)
  ramp.fill(GREYS)
  paint(painter(value, ramp, wide))
  water(value, ramp, { wide, high, ground, middle: wide / 2, scale: 1 }, now, FAR)
  ditherRamps(ctx, wide, high, value, ramp, table)
}

// The sky, in blocks twice the size: light on the horizon, clouds that drift, and more of both near the light.
function skyRows(one, { wide, ground, middle, scale, beside, side: way }, art, now, lampX) {
  const { sky } = one
  const columns = Array.from({ length: Math.ceil(wide / 2) }, (_, n) => {
    const x = (n * 2 - middle) / scale
    return [exp(-(((x - lampX) / 46) ** 2)), beside ? min(1, max(0.25, (x * way + art.width * 1.1) / (art.width * 0.7))) : 1]
  })
  const all = one.turn < 0
  one.turn = (one.turn + 1) % PARTS
  for (let j = all ? 0 : one.turn * 2; j < ground; j += all ? 2 : PARTS * 2) {
    const rise = (j + 1) / ground // 0 at the top of the sky, 1 at the water
    const low = 0.04 + 0.46 * rise ** 2.2
    for (let i = 0; i < wide; i += 2) {
      const [near, side] = columns[i >> 1]
      const cloud = noise(i * 0.015 + now * 0.06, j * 0.05) * 0.65 + noise(i * 0.04 - now * 0.08, j * 0.12 + 9) * 0.35
      let v = (low + max(0, cloud - 0.4) * (0.8 + near) * (0.45 + 0.55 * rise)) * side
      if (v < 0.3 && side > 0.5 && hash(i, j) > 0.996) v = 0.45 + 0.4 * sin(now * (0.6 + hash(j, i) * 2) + i)
      const at = j * wide + i
      sky[at] = v * 255
      if (i + 1 < wide) sky[at + 1] = sky[at]
    }
    if (j + 1 < ground) sky.copyWithin((j + 1) * wide, j * wide, (j + 1) * wide)
  }
}

// The water: what's above it, upside down and broken into strips that slide.
function water(value, ramp, { wide, high, ground, middle, scale }, now, lampX) {
  for (let j = ground; j < high; j++) {
    const deep = (j - ground) >> 1
    const from = max(0, ground - 1 - floor((j - ground) * 1.3)) * wide
    const slide = 2 * round(sin(deep * 0.9 + now * 1.6) * (0.7 + deep * 0.08) + (hash(deep, floor(now * 1.5)) - 0.5) * 2)
    const fade = 0.85 - ((j - ground) / (high - ground)) * 0.45
    const shift = hash(deep, 3) * 9
    const spread = 5 + deep * 0.35
    // Eight blocks at a time: how dark the strip is here, and whether the light catches it.
    for (let start = 0; start < wide; start += 8) {
      const x = (start + 4 - middle) / scale
      const shine = exp(-(((x - lampX) / spread) ** 2))
      const lit = shine > 0.1 && hash(start >> 3, deep * 7 + floor(now * 2 + hash(start >> 3, deep) * 3)) < shine * 0.3
      const dim = fade * (hash(floor(start / 18 + shift), deep) > 0.7 ? 0.3 : 1)
      for (let i = start; i < min(wide, start + 8); i++) {
        const at = j * wide + i
        const source = from + min(wide - 1, max(0, i + slide))
        ramp[at] = lit ? GREYS : ramp[source]
        value[at] = lit ? (0.6 + shine * 0.4) * 255 : value[source] * dim
      }
    }
  }
}

// Fills whole blocks, inside `clip` ([left, top, right, bottom]) when there is one.
function painter(value, ramp, wide) {
  const high = value.length / wide
  const p = {
    clip: null,
    rect(left, top, right, bottom, tone, from = GREYS) {
      const [l, t, r, b] = p.clip ?? [0, 0, wide, high]
      const [x0, y0, x1, y1] = [max(0, l, round(left)), max(0, t, round(top)), min(wide, r, round(right)), min(high, b, round(bottom))]
      for (let y = y0; y < y1; y++) for (let at = y * wide + x0, end = y * wide + x1; at < end; at++) { value[at] = tone * 255; ramp[at] = from }
    },
    disc(x, y, r, tone, from) {
      for (let dy = floor(-r); dy <= r; dy++) {
        const half = Math.sqrt(max(0, r * r - dy * dy))
        p.rect(x - half, y + dy, x + half, y + dy + 1, tone, from)
      }
    },
    // The four corners of a box, `long` blocks each way.
    corners(left, top, right, bottom, long, thick, tone, from) {
      for (const [x, dx] of [[left, 1], [right, -1]]) {
        for (const [y, dy] of [[top, 1], [bottom, -1]]) {
          p.rect(min(x, x + dx * long), min(y, y + dy * thick), max(x, x + dx * long), max(y, y + dy * thick), tone, from)
          p.rect(min(x, x + dx * thick), min(y, y + dy * long), max(x, x + dx * thick), max(y, y + dy * long), tone, from)
        }
      }
    },
  }
  return p
}
