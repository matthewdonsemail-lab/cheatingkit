import { accent } from '../src/components/dither.js'

// The block transitions of the CheatingKit launch film (cheatingkit-launch, expo3d/src/flat.js). Each gives the
// blocks where the new scene shows, as a clip path, and draws the accent on the newest of them. p: 0 to 1.
const [WIDE, HIGH] = [1920, 1080]
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((n) => (n + 0.5) / 64)
export const glide = (n) => { const k = Math.min(1, Math.max(0, n)); return k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2 }
const block = (x, y, size) => `M${x} ${y}h${size}v${size}h${-size}z`
const grid = (size) => Array.from({ length: Math.ceil(WIDE / size) * Math.ceil(HIGH / size) }, (_, n) => [n % Math.ceil(WIDE / size), Math.floor(n / Math.ceil(WIDE / size))])

const transitions = {
  // Small blocks fill in from the left in the order of the site's dots.
  dither(ctx, p) {
    const size = 24
    return grid(size).map(([x, y]) => {
      const own = BAYER[(y & 7) * 8 + (x & 7)] * 0.75 + (x * size / WIDE) * 0.25
      if (own >= p) return ''
      if (own > p - 0.025) ctx.fillRect(x * size + 7, y * size + 7, size - 14, size - 14)
      return block(x * size, y * size, size)
    })
  },
  // Big blocks grow out of their middles, along a diagonal.
  squares(ctx, p) {
    const size = 120
    return grid(size).map(([x, y]) => {
      const side = size * glide(p * 1.8 - ((x / 16) * 0.7 + (1 - y / 9) * 0.3) * 0.8)
      return side > 0 ? block(x * size + (size - side) / 2, y * size + (size - side) / 2, side) : ''
    })
  },
  // Big blocks one after the other, row by row and back, behind a block of the accent.
  snake(ctx, p) {
    const size = 120
    const head = Math.floor(p * 144)
    return grid(size).map(([x, y]) => {
      const own = y * 16 + (y % 2 ? 15 - x : x)
      if (own === head) ctx.fillRect(x * size, y * size, size, size)
      return own < head ? block(x * size, y * size, size) : ''
    })
  },
}

export function drawBlocks(ctx, kind, p) {
  ctx.clearRect(0, 0, WIDE, HIGH)
  ctx.fillStyle = accent()
  if (!kind || p >= 1) return 'none'
  return `path("${transitions[kind](ctx, Math.max(0, p)).join('') || 'M0 0z'}")`
}
