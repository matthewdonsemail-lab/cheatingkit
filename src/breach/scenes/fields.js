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

// Blinds closing: slats that get thicker towards the bottom until nothing shows through.
export function drawBlinds(ctx, w, h, t) {
  const slats = 13
  const tall = h / slats
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = accent()
  for (let n = 0; n < slats; n++) {
    const shut = ((n + 1) / slats) ** 1.5
    const breathe = 1 + sin(t * 1.1 - n * 0.55) * 0.22 * (1 - shut)
    const thick = min(tall + 1, tall * shut * breathe + 1)
    ctx.fillRect(0, h - (slats - n) * tall + (tall - thick), w, n === slats - 1 ? tall + 1 : thick)
  }
}
// The dial of a safe, turning round the closing words. It stays clear of the middle, where the text is.
export function drawKeyhole(ctx, w, h, t) {
  const [cx, cy] = [w / 2, h / 2]
  const inner = max(min(w, h) * 0.56, min(w * 0.36, 520))
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = ctx.strokeStyle = '#0c0c0c'
  const ring = (r, count, long, wide, turn, alpha) => {
    ctx.globalAlpha = alpha
    for (let n = 0; n < count; n++) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate((n / count) * PI * 2 + turn)
      ctx.fillRect(r, -wide / 2, n % 5 ? long * 0.55 : long, wide)
      ctx.restore()
    }
  }
  // It turns, stops on a number and turns back, like a hand on a safe.
  const step = floor(t / 2.4)
  const go = min(1, (t / 2.4 - step) * 1.7)
  const at = (n) => hash(n, 3) * 2.4 - 1.2
  const turn = at(step) + (at(step + 1) - at(step)) * go * go * (3 - 2 * go)
  ring(inner, 60, 44, 4, turn, 0.6)
  ring(inner + 80, 30, 90, 14, -turn * 0.5, 0.2)
  ring(inner + 200, 40, 160, 22, turn * 0.3, 0.12)
  ctx.globalAlpha = 0.8
  ctx.beginPath()
  ctx.moveTo(cx - 12, cy - inner + 26); ctx.lineTo(cx + 12, cy - inner + 26); ctx.lineTo(cx, cy - inner + 4)
  ctx.fill()
  ctx.globalAlpha = 1
}
