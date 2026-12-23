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

// A wall going up: bricks drop in, row on row, until it's solid.
export function drawWall(ctx, w, h, t) {
  const rows = 9
  const tall = h / rows
  const wide = max(90, w / 12)
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = accent()
  for (let row = 0; row < rows; row++) {
    const y = h - (row + 1) * tall
    const chance = 1 - (row / rows) ** 0.8
    for (let col = -1; col < w / wide + 1; col++) {
      const own = hash(col + 4, row)
      const loose = own > chance * 1.05
      const turn = ((t * 0.16 + own * 7) % 1.6)
      const fall = loose ? ease(turn / 0.5) * (1 - ease((turn - 1.2) / 0.3)) : 1
      if (!fall) continue
      const seam = row ? 3 : 0
      const x = (col + (row % 2) * 0.5) * wide
      ctx.globalAlpha = fall
      ctx.fillRect(x, y - (1 - fall) * tall * 2, wide - seam, tall - seam + (row ? 0 : 1))
    }
  }
  ctx.globalAlpha = 1
}
// Tiles round the edge that open and close in waves, and leave the words alone.
export function drawTiles(ctx, w, h, t) {
  const size = 46
  const [cols, rows] = [Math.ceil(w / size), Math.ceil(h / size)]
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#0c0c0c'
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const [x, y] = [(i + 0.5) * size, (j + 0.5) * size]
      const away = hypot((x - w / 2) / (w * 0.5), (y - h / 2) / (h * 0.5))
      const room = min(1, max(0, (away - 0.86) * 2.2))
      if (!room) continue
      const open = room * (0.5 + 0.5 * sin(i * 0.5 + j * 0.42 - t * 1.6)) * 0.82
      const side = size * open
      ctx.globalAlpha = 0.85
      ctx.fillRect(x - side / 2, y - side / 2, side, side)
    }
  }
  ctx.globalAlpha = 1
}
