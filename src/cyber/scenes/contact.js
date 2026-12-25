import { ASH, accent, hash } from '../../components/dither.js'
import { A, cut, fill, G, line, stencil, W } from '../../components/stencil.js'
import { ease } from '../../components/stories.js'

// "Did we contact you?" as a sliced picture. It's cut into strips, like a file read line by line. The
// strips of one picture slide apart, left and right in turn, and the next picture slides in.
const N = 132
const STRIPS = 33
const { floor, max, sin } = Math
const pictures = [
  (c) => { // an app with a warning in it
    line(c, W, 'M8 16h84v68H8z', 4); fill(c, W, 'M8 16h84v12H8z'); cut(c, 'M13 20h4v4h-4zM20 20h4v4h-4zM27 20h4v4h-4z'); fill(c, A, 'M50 35L74 77H26z'); cut(c, 'M47 48h6v15h-6zM47 67h6v5h-6z')
  },
  (c) => { fill(c, W, 'M10 24h80v54H10z'); cut(c, 'M10 27l40 30 40-30v5L50 62 10 32z'); fill(c, A, 'M66 62h30v26H66z'); cut(c, 'M74 74l5 5 10-10 2 2-12 12-7-7z') },
  (c) => { // the code, and a magnifying glass on the bad line
    fill(c, G, 'M12 14h46v5H12zM12 26h62v5H12zM12 50h30v5H12zM12 62h22v5H12zM12 74h34v5H12z'); fill(c, W, 'M12 38h34v5H12z')
    line(c, A, 'M62 30a19 19 0 1 0 .1 0zM76 64l16 20', 8); fill(c, A, 'M53 45h18v7H53z')
  },
  (c) => { // the bad piece swapped for a good one
    fill(c, G, 'M10 12h24v24H10zM38 12h24v24H38zM66 12h24v24H66zM10 40h24v24H10zM66 40h24v24H66zM10 68h24v24H10zM38 68h24v24H38zM66 68h24v24H66z'); fill(c, A, 'M34 36h32v32H34z'); cut(c, 'M40 52l4-4 5 5 11-11 4 4-15 15z')
  },
  (c) => { // a book
    fill(c, W, 'M8 22c16-6 30-4 40 4v58c-10-8-24-10-40-4z'); fill(c, A, 'M92 22c-16-6-30-4-40 4v58c10-8 24-10 40-4z'); cut(c, 'M16 34c10-3 18-2 24 1v4c-6-3-14-4-24-1zM16 48c10-3 18-2 24 1v4c-6-3-14-4-24-1zM84 34c-10-3-18-2-24 1v4c6-3 14-4 24-1zM84 48c-10-3-18-2-24 1v4c6-3 14-4 24-1z')
  },
].map((draw) => stencil(N, draw))

export function drawSlices(ctx, w, h, step, k, now) {
  const colours = [null, accent(), '#fafafa', `rgb(${ASH})`]
  const tall = h / STRIPS
  const unit = w / N
  ctx.clearRect(0, 0, w, h)
  for (let row = 0; row < STRIPS; row++) {
    const wait = hash(row, 3) * 0.16
    const go = ease((k - wait) / 0.26)
    const side = row % 2 ? 1 : -1
    // First the old strip leaves, then the new one arrives from the other side.
    const old = step && go < 0.5
    const shift = step ? (old ? go * 2 : (go - 1) * 2) * side * N : (go - 1) * side * N * 1.1
    const picture = pictures[old ? step - 1 : step]
    const wobble = hash(row, floor(now * 3)) > 0.985 ? 3 * side : 0
    const y = floor(row * tall)
    const thick = max(1, floor(tall) - 1)
    ctx.fillStyle = '#1c1c1c'
    ctx.fillRect(0, y + floor(thick / 2), w, 1)
    const source = floor((row + 0.5) * (N / STRIPS))
    for (let x = 0; x < N;) {
      const tone = picture(x, source)
      let end = x + 1
      while (end < N && picture(end, source) === tone) end++
      if (tone) {
        ctx.fillStyle = colours[tone]
        ctx.globalAlpha = tone === 1 ? 0.88 + 0.12 * sin(now * 3 - row * 0.3) : 1
        ctx.fillRect(floor((x + shift + wobble) * unit), y, Math.ceil((end - x) * unit), thick)
      }
      x = end
    }
    ctx.globalAlpha = 1
  }
}
// Half the strips have changed sides at 0.21, and the last is in at 0.42.
export const times = { first: [0.1, 0.22, 0.32, 0.42], next: [0.21, 0.28, 0.35, 0.42] }
export const weak = { text: 'Problem found', at: [50, 30] }
