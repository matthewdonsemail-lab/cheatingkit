import { accent, dither, GREEN as ACCENT, hash, INK, STEEL } from '../../components/dither.js'
import { ease } from '../../components/stories.js'

// CyberKit's backgrounds: behind the comparison, the stacked cards and the end of the page.
const { abs, floor, hypot, max, min, sin } = Math

// A printout running sideways, far too fast to read.
export function drawPrintout(ctx, w, h, t) {
  dither(ctx, w, h, (x, y, out) => {
    const row = floor(y / 7)
    if (y % 7 > 3) return 0
    const along = x + t * (20 + hash(row, 1) * 70) * (row % 2 ? 1 : -1) + 4000
    const word = floor(along / 26)
    if (along % 26 > 6 + hash(word, row) * 19) return 0
    const hot = hash(word, row + 5) > 0.84
    out.tone = hot ? ACCENT : STEEL
    return hot ? 0.75 : 0.5
  }, null)
}
// Boxes being ticked off, in order.
export function drawTicks(ctx, w, h, t) {
  const size = 24
  const count = floor(w / size)
  const now = t % 8
  dither(ctx, w, h, (x, y, out) => {
    out.tone = INK
    const row = floor((y - h * 0.68) / size)
    if (row < 0 || row > 2) return 0
    const [fx, fy] = [(x % size) / size, ((y - h * 0.68) % size) / size]
    if (fx > 0.8 || fy > 0.8) return 0
    const order = (floor(x / size) + row * count) / (count * 3)
    const done = now / 5 > order
    if (fx < 0.1 || fy < 0.1 || fx > 0.7 || fy > 0.7) return 0.35
    const tick = fx < 0.34 ? abs(fy - 0.1 - fx - 0.08) < 0.09 : abs(fy - 0.86 + fx) < 0.09
    return done ? (tick ? 0.7 : 0.12) : 0
  }, null)
}
// Stairs of blocks climbing past.
export const stairs = (px, py, t, seed, wide, x, y) => {
  const step = floor(x / 2) + floor(y / 2) * (seed % 2 ? 1 : -1)
  const band = (((step - t * 1.4 + seed * 3) % 9) + 9) % 9
  return max(0, 1 - band / 4) * min(1, max(0, px * 1.9 - 0.75)) + hash(x, y) * 0.08 * px
}
