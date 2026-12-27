import { accent, dither, GREEN as ACCENT, hash, INK, STEEL } from '../../components/dither.js'

// BreachKit's backgrounds: behind the comparison, the stacked cards and the end of the page.
const { abs, floor, hypot, max, min, sin, PI } = Math

// A dump: columns of records pouring down with no order to them.
export function drawPour(ctx, w, h, t) {
  dither(ctx, w, h, (x, y, out) => {
    const col = floor(x / 14)
    const speed = 14 + hash(col, 3) * 46
    const row = floor((y - t * speed) / 5)
    const inRow = ((y - t * speed) / 5) - row
    if (inRow > 0.55 || x % 14 > 3 + hash(col, row) * 10) return 0
    const hot = hash(row, col + 7) > 0.86
    out.tone = hot ? ACCENT : STEEL
    return hot ? 0.8 : 0.2 + (y / h) * 0.5
  }, null)
}
// A plan: a few rows, each one shorter than the last, filling in from the left.
export function drawRows(ctx, w, h, t) {
  const k = min(1, (t % 9) / 2.5)
  dither(ctx, w, h, (x, y, out) => {
    const row = floor((y - h * 0.7) / 12)
    out.tone = INK
    if (row < 0 || row > 6 || (y - h * 0.7) % 12 > 7) return 0
    return x / w < k * (0.94 - row * 0.12) ? 0.34 : 0.07
  }, null)
}
// Rings spreading from a point, like news of a breach getting out.
export const ripple = (px, py, t, seed, wide, x, y) => {
  const far = hypot((px - 0.78) * wide, py - (0.3 + seed * 0.12))
  const wave = sin(far * 13 - t * 1.7 + seed * 2)
  return max(0, wave * 0.5 + 0.42) * max(0, 1.25 - far * 1.15) + hash(x, y) * 0.1 * px
}
