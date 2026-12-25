import { ASH, accent, hash } from '../../components/dither.js'
import { A, cut, fill, G, line, stencil, W } from '../../components/stencil.js'
import { ease } from '../../components/stories.js'

// "Did we contact you?" as a halftone: one sheet of dots whose sizes spell a picture. A ripple from the
// middle turns each picture into the next.
const N = 42
const { floor, hypot, max, sin } = Math
const pictures = [
  (c) => { // a staff badge
    line(c, G, 'M18 14h64v80H18z', 4); fill(c, G, 'M42 6h16v12H42z'); fill(c, W, 'M50 30a11 12 0 1 0 .1 0z'); fill(c, A, 'M27 78c0-16 10-22 23-22s23 6 23 22z'); fill(c, G, 'M34 84h32v4H34z')
  },
  (c) => { fill(c, A, 'M8 24h84v54H8z'); cut(c, 'M8 24h5l37 29 37-29h5v4L50 60 8 28z'); fill(c, W, 'M76 14a12 12 0 1 0 .1 0z') },
  (c) => { // a report with its private lines covered
    fill(c, W, 'M22 6h40l18 18v70H22z'); cut(c, 'M60 6v20h20l-20-20z'); fill(c, A, 'M31 34h30v8H31zM31 62h38v8H31z'); cut(c, 'M31 48h38v3H31zM31 55h28v3H31zM31 76h38v3H31zM31 83h22v3H31z')
  },
  (c) => { line(c, W, 'M32 46V32a18 18 0 0 1 36 0v14', 9); fill(c, A, 'M20 46h60v44H20z'); cut(c, 'M50 58a7 7 0 1 0 .1 0zM46.500 68h7v13h-7z') },
  (c) => { fill(c, A, 'M10 16h80v52H46L28 86V68H10z'); cut(c, 'M22 30h56v6H22zM22 44h40v6H22z') },
].map((draw) => stencil(N, draw))

const SIZE = [0.16, 1, 1, 0.62]
export function drawHalftone(ctx, w, h, step, k, now) {
  const cell = w / N
  const front = step ? (k / 0.45) * N * 0.8 : 99
  const seen = step ? 99 : (k / 0.6) * (N + 6) // the first picture is read from the top down
  const colours = [accent(), accent(), '#fafafa', `rgb(${ASH})`]
  ctx.clearRect(0, 0, w, h)
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const far = hypot(x - N / 2, y - N / 2) + hash(x, y) * 3
      const past = front > far
      const tone = pictures[step && !past ? step - 1 : step](x, y)
      const ring = max(0, 1 - Math.abs(far - front) / 3.5)
      const line = max(0, 1 - Math.abs(y - seen) / 2)
      let size = SIZE[tone] * (tone ? 0.88 + 0.12 * sin(now * 2 - far * 0.4) : 1)
      size = size * (1 - ring * 0.6) + ring * 0.5 + line * 0.45
      const px = max(1, Math.min(Math.round(size * cell * 0.8), floor(cell) - 1))
      const unread = !step && y > seen
      ctx.fillStyle = tone && !unread ? colours[tone] : ring > 0.3 || line > 0.3 ? colours[1] : unread && tone ? '#5a5a5a' : '#2c2c2c'
      ctx.fillRect(floor(x * cell + (cell - px) / 2), floor(y * cell + (cell - px) / 2), px, px)
    }
  }
}
// Half the dots have turned when the ripple is 0.22 of the way, and the last at 0.44. The first picture
// is read from the top down.
export const times = { first: [0.1, 0.22, 0.34, 0.46], next: [0.22, 0.3, 0.37, 0.44] }
export const weak = { text: 'In a breach', at: [50, 29] }
