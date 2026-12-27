import { hash } from '../components/dither.js'
import { BLOCK, FOUND, GREYS, placeAt } from '../components/night.js'
import { LETTER, textDots } from '../components/pixelText.js'

// CyberKit's picture: a trip through somebody's website, in a window over still water. The view falls into one part of the
// page, the part opens into its code, and a highlighter runs over the line that needs fixing. Then on to the next.
// The page is 100 by 51, and so is the code inside each part, so a part fills the window when the view gets there.
const { floor, max, min, PI, round, sin } = Math
const [W, H, BAR, UP] = [42, 25, 7, 30] // the window: half its width and height, its bar, and how far up its middle is
const [WIDE, HIGH] = [100, 51]
const LINE = [16, 27] // top and bottom of the highlighted line, in a part's own code
export const LOOP = 20 // seconds
const FULL = [0, 0, WIDE]
// Where each part is on the page [left, top, width], the line in it, and when the view gets there and leaves.
const parts = [
  { box: [55, 9.5, 37], line: 'slider.js 4.2', from: 3.2, to: 6.6 },
  { box: [38, 33, 24], line: 'key = "8f3a9"', from: 8.2, to: 11.6 },
  { box: [68, 33, 24], line: '/private/files', from: 13.2, to: 16.6 },
]
const ease = (n) => { const k = min(1, max(0, n)); return k * k * (3 - 2 * k) }
// A part with a little of the page round it.
const near = ([x, y, wide]) => [x - wide * 0.03, y - wide * 0.0153, wide * 1.06]
const stops = [[0, FULL], [1.8, FULL], ...parts.flatMap(({ box, from, to }) => [[from, near(box)], [to, near(box)]]), [18.2, FULL], [LOOP, FULL]]

// What the window shows at a time: [left, top, width] of the page. It pulls back between two parts.
function viewAt(t) {
  const n = max(0, stops.findIndex(([at]) => at > t) - 1)
  const [[t0, a], [t1, b]] = [stops[n], stops[n + 1]]
  const k = ease((t - t0) / (t1 - t0))
  if (a === b || !k) return a
  const back = a === FULL || b === FULL ? 1 : 1 + 0.9 * sin(PI * k)
  const wide = min(WIDE, a[2] ** (1 - k) * b[2] ** k * back)
  // The middle moves so that a fall into a box looks straight.
  const m = a[2] === b[2] ? k : (wide / back - a[2]) / (b[2] - a[2])
  const [cx, cy] = [0, 1].map((i) => { const half = i ? HIGH / WIDE / 2 : 0.5; return (a[i] + a[2] * half) * (1 - m) + (b[i] + b[2] * half) * m })
  return [min(WIDE - wide, max(0, cx - wide / 2)), min(HIGH - (wide * HIGH) / WIDE, max(0, cy - (wide * HIGH) / WIDE / 2)), wide]
}
// Which card belongs to a time: the start, one of the parts, or the end.
export const cardAt = (t) => {
  const n = parts.findIndex(({ from, to }) => t > from - 0.5 && t < to)
  return n >= 0 ? n + 1 : t < parts[0].from ? 0 : t > parts[2].to ? 4 : -1
}

export const siteTour = {
  width: 90,
  height: 57,
  paint(p, place, now) {
    const t = now % LOOP
    const { ground, middle, scale } = place
    const [left, right, top, bottom] = [middle - W * scale, middle + W * scale, ground - (UP + H) * scale, ground - (UP - H) * scale].map(round)
    const edge = max(2, round(scale * 0.8))
    const bar = round(BAR * scale)
    p.rect(left, top, right, bottom, 1)
    p.rect(left + edge, top + edge, right - edge, top + bar, 0.3)
    p.rect(left + edge, top + bar + 1, right - edge, bottom - edge, 0.1)
    const dot = max(2, round(scale * 1.5))
    for (let n = 0; n < 3; n++) p.rect(left + edge * 2 + n * dot * 2, top + (bar + edge - dot) / 2, left + edge * 2 + n * dot * 2 + dot, top + (bar + edge + dot) / 2, 1)
    const address = 'yourwebsite.com'
    if (bar - edge > 11) {
      const [x, y] = [middle - (address.length * LETTER) / 2, round(top + (bar + edge - 7) / 2)]
      p.rect(x - 7, y - 2, x + address.length * LETTER + 6, y + 9, 0)
      textDots(address, (i, j) => p.rect(x + i, y + j, x + i + 1, y + j + 1, 0.85))
    }
    p.clip = [left + edge, top + bar + 1, right - edge, bottom - edge]
    const [vx, vy, wide] = viewAt(t)
    const zoom = (p.clip[2] - p.clip[0]) / wide
    const at = { x: p.clip[0] - vx * zoom, y: p.clip[1] - vy * zoom, zoom }
    page(p, at, now)
    parts.forEach((part) => code(p, at, part, t))
    focus(p, at, t)
    p.clip = null
  },
}

// A box, disc or words, in the units of the page (or of a part's code).
const box = (p, { x, y, zoom }, l, t, w, h, tone, ramp) => p.rect(x + l * zoom, y + t * zoom, x + (l + w) * zoom, y + (t + h) * zoom, tone, ramp)
function words(p, { x, y, zoom }, l, t, size, text, tone, ramp) {
  const dot = zoom * size
  if (dot < 0.75) return p.rect(x + l * zoom, y + t * zoom + dot, x + l * zoom + text.length * LETTER * dot, y + t * zoom + dot * 6, tone * 0.7, ramp) // too small to read
  const px = max(1, round(dot))
  const [left, top] = [round(x + l * zoom), round(y + t * zoom)]
  return textDots(text, (i, j) => p.rect(left + i * px, top + j * px, left + (i + 1) * px, top + (j + 1) * px, tone, ramp))
}

// The website as its customers see it: a shop.
function page(p, at, now) {
  box(p, at, 6, 3, 3, 3, 1)
  box(p, at, 10.5, 3.8, 9, 1.4, 0.85)
  for (let n = 0; n < 3; n++) box(p, at, 56 + n * 9, 4, 6, 1.1, 0.5)
  box(p, at, 84, 2.7, 8, 3.6, 0.8)
  // The headline, a few words and a button.
  box(p, at, 6, 11.5, 38, 3.4, 1)
  box(p, at, 6, 16.5, 30, 3.4, 1)
  box(p, at, 6, 22, 34, 1, 0.5)
  box(p, at, 6, 24, 28, 1, 0.5)
  // The slider: hills, the sun and clouds.
  const [x, y, w] = parts[0].box
  const h = (w * HIGH) / WIDE
  for (let n = 0; n < 6; n++) box(p, at, x, y + (n * h) / 6, w, h / 6 + 0.1, 0.24 + n * 0.055)
  p.disc(at.x + (x + w * 0.68) * at.zoom, at.y + (y + h * 0.36) * at.zoom, 2.7 * at.zoom, 1)
  for (let n = 0; n < 37; n++) {
    const back = h * (0.42 + 0.12 * sin(n * 0.33) + 0.05 * sin(n * 0.9))
    const front = h * (0.68 + 0.1 * sin(n * 0.21 + 2) + 0.03 * sin(n * 1.1))
    box(p, at, x + n, y + back, 1.05, h - back, 0.36)
    box(p, at, x + n, y + front, 1.05, h - front, 0.14)
  }
  for (const [cx, cy, long] of [[4, 3, 9], [17, 5.5, 7], [27, 2.2, 6]]) box(p, at, x + cx + sin(now * 0.3 + cy) * 0.8, y + cy, long, 0.9, 0.62)
  // Three products, each with a picture, a name, a price and a button.
  for (let n = 0; n < 3; n++) {
    const l = 8 + n * 30
    box(p, at, l, 33, 24, 12.24, 0.2)
    box(p, at, l, 33, 24, 7, 0.32)
    if (n === 0) { box(p, at, l + 9, 34.3, 5.5, 5.7, 0.85); box(p, at, l + 14.5, 35.6, 1.8, 2.8, 0.85); box(p, at, l + 14.5, 36.3, 1.1, 1.4, 0.32) }
    if (n === 1) { p.disc(at.x + (l + 12) * at.zoom, at.y + 36.6 * at.zoom, 2.9 * at.zoom, 0.85); p.disc(at.x + (l + 12) * at.zoom, at.y + 36.6 * at.zoom, 1.3 * at.zoom, 0.32) }
    if (n === 2) { box(p, at, l + 8, 34.6, 3.6, 1.2, 0.85); box(p, at, l + 8, 35.4, 8.5, 4.2, 0.85) }
    box(p, at, l + 1.2, 41, 9, 1.1, 0.75)
    box(p, at, l + 1.2, 43, 6, 0.9, 0.45)
    box(p, at, l + 16, 41.2, 6.6, 2.7, 0.75)
  }
  box(p, at, 6, 47.6, 86, 0.35, 0.3)
  box(p, at, 6, 49, 20, 0.9, 0.35)
}

// What a part is made of, over it: opening from the left as the view arrives. It stays open, so the last view shows all three.
function code(p, at, { box: [x, y, w], line, from }, t) {
  const open = ease((t - from + 0.45) / 0.8) * (1 - ease((t - LOOP + 0.7) / 0.6))
  if (!open) return
  const inner = { x: at.x + x * at.zoom, y: at.y + y * at.zoom, zoom: (at.zoom * w) / WIDE }
  const whole = p.clip
  const front = inner.x + WIDE * open * inner.zoom
  p.clip = [whole[0], whole[1], min(whole[2], max(whole[0], round(front))), whole[3]]
  box(p, inner, 0, 0, WIDE, HIGH, 0.06)
  for (let n = 0; n < 9; n++) {
    const top = 4 + n * 5.6
    if (top > LINE[0] - 3 && top < LINE[1]) continue
    box(p, inner, 4, top, 3, 2, 0.24)
    let l = 11 + floor(hash(n, w) * 3) * 5
    for (let word = 0; word < 5 && l < 88; word++) {
      const long = 5 + floor(hash(n * 7 + word, x) * 15)
      box(p, inner, l, top, min(long, 94 - l), 2, word % 3 === 1 ? 0.62 : 0.4)
      l += long + 3
    }
  }
  const lit = ease((t - from - 0.2) / 0.55)
  words(p, inner, 9, LINE[0] + 2, 1, line, 1)
  if (lit) {
    const all = p.clip
    p.clip = [all[0], all[1], min(all[2], max(all[0], round(inner.x + (4 + 91 * lit) * inner.zoom))), all[3]]
    box(p, inner, 4, LINE[0], 91, LINE[1] - LINE[0], 0.8, FOUND)
    if (inner.zoom >= 0.75) words(p, inner, 9, LINE[0] + 2, 1, line, 0, FOUND)
  }
  p.clip = whole
  if (open < 1) p.rect(front - 2, inner.y, front, inner.y + HIGH * inner.zoom, 1)
}

// White corners: round the part the view goes to next, then closing in on its line.
function focus(p, { x, y, zoom }, t) {
  const rects = parts.map(({ box: [l, top, w] }) => ({ whole: [l - 1, top - 1, l + w + 1, top + w * 0.51 + 1], line: [l + w * 0.02, top + w * (LINE[0] - 2) * 0.01, l + w * 0.97, top + w * (LINE[1] + 2) * 0.01] }))
  let to = null
  parts.forEach(({ from, to: leave }, n) => {
    const start = n ? parts[n - 1].to : 0.5
    if (t < start || t > leave) return
    const k = ease((t - start) / 0.8)
    const before = n ? rects[n - 1].line : [2, 2, 98, 49]
    const close = ease((t - from - 0.1) / 0.5)
    to = rects[n].whole.map((end, i) => (before[i] + (end - before[i]) * k) * (1 - close) + rects[n].line[i] * close)
  })
  if (!to) return
  const thick = max(2, min(3, round(zoom * 0.5)))
  p.corners(x + to[0] * zoom, y + to[1] * zoom, x + to[2] * zoom, y + to[3] * zoom, thick * 4, thick, 1, GREYS)
}

// The window and the highlighted line on the screen, in pixels, for the card. The line is at the same place in every part.
export function windowAt(width, height) {
  const { ground, middle, scale } = placeAt(round(width / BLOCK), round(height / BLOCK), siteTour)
  const edge = max(2, round(scale * 0.8))
  const [left, top, bottom] = [middle - W * scale, ground - (UP + H) * scale + round(BAR * scale) + 1, ground - (UP - H) * scale]
  const inner = (2 * W * scale - edge * 2) / 1.06
  return { left: left * BLOCK, width: 2 * W * scale * BLOCK, bottom: bottom * BLOCK, line: (top + inner * (0.0153 + LINE[1] / WIDE + 0.02)) * BLOCK }
}
