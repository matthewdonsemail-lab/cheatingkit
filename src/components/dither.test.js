import { expect, test } from 'bun:test'
import { CYCLE, lightOf, paint, scanAt } from '../cyber/AppScene.jsx'
import { land } from '../data/land.js'
import { ASH, dither, GREEN, STEEL } from './dither.js'
import { drawGlobe } from './TeamGlobe.jsx'

// The app picture and the globe keep the dots that stand still between frames. Each frame has to
// be the same, dot for dot, as when every dot is worked out again.
const canvas = () => ({
  createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
  putImageData(image) { this.shown = Buffer.from(image.data) },
  fillRect() {},
})
const everyDot = (w, h, shade, background) => {
  const ctx = canvas()
  dither(ctx, w, h, shade, background)
  return ctx.shown
}

const { PI, abs, asin, atan2, cos, floor, max, min, sin, sqrt } = Math
const globe = (w, t) => (x, y, out) => {
  const [r, turn] = [w * 0.43, t * 0.13 + 1]
  const [u, v] = [(x + 0.5 - w / 2) / r, (w * 0.5 - y - 0.5) / r]
  const d = u * u + v * v
  out.tone = GREEN
  if (d > 1) return max(0, 0.22 - (sqrt(d) - 1) * 1.6)
  const z = sqrt(1 - d)
  const lat = asin(v * cos(0.38) + z * sin(0.38))
  const lon = atan2(u, z * cos(0.38) - v * sin(0.38)) - turn
  const lit = max(0, u * -0.45 + v * 0.6 + z * 0.66)
  const i = floor((((lon / PI) * 90 + 90) % 180 + 180) % 180)
  const j = min(89, max(0, floor(90 - (lat / PI) * 180) >> 1))
  if ((parseInt(land[j][i >> 2], 16) >> (3 - (i & 3))) & 1) return 0.16 + lit * 0.85
  const line = abs(((lon / PI) * 6 + 600) % 1 - 0.5) > 0.5 - 0.02 / max(0.25, cos(lat)) || abs(((lat / PI) * 12 + 60) % 1 - 0.5) > 0.47
  out.tone = line ? ASH : STEEL
  return line ? 0.12 + lit * 0.4 : 0.02 + lit * 0.13
}

test('the app picture is the same as when every dot is drawn, on two canvases and through a resize', () => {
  const [hero, box] = [canvas(), canvas()]
  for (let now = 0; now < 2 * CYCLE; now += 0.83) {
    for (const [ctx, w, h, mid] of [[hero, now < CYCLE ? 96 : 85, 60, 0.4], [box, 32, 80, now < 20 ? 0.36 : 0.62]]) {
      paint(ctx, w, h, now, mid)
      expect(ctx.shown.equals(everyDot(w, h, lightOf(w, h, mid, now, scanAt(now % CYCLE), sin)))).toBe(true)
    }
  }
})

test('the globe is the same as when every dot is drawn, through a resize', () => {
  const ctx = canvas()
  for (let t = 0; t < 50; t += 2.9) {
    const w = t < 25 ? 90 : 71
    drawGlobe(ctx, w, w, t)
    expect(ctx.shown.equals(everyDot(w, w, globe(w, t), null))).toBe(true)
  }
})
