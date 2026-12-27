import { box, corners, ease, FOUND, GREYS, mix, picture, stageAt, words } from '../../components/blockArt.js'
import { drawOnWater } from '../../components/night.js'

// "You ship more than your own code", in blocks over still water: your app, and the parts other people made. One after another they go
// into it, and two of them bring a problem along: an old package and a key somebody left inside.
const { ceil, sin } = Math
const parts = [['chart', 3, 7], ['chat', 76, 4], ['image', 2, 38, true], ['key', 77, 36, true], ['bell', 24, -1], ['mail', 55, -1]]
const ORDER = [0, 1, 2, 5, 3, 4]
const EACH = 1.3 // seconds between two parts
const FLY = 0.9
const LOOP = parts.length * EACH + 4
const [LEFT, TOP, WIDE, HIGH] = [27.5, 29, 45, 52]
const slot = (n) => [LEFT + 3.2 + (n % 3) * 13.2, TOP + 21.6 + Math.floor(n / 3) * 14.6]
export function drawShipped(ctx, w, h, now) {
  const at = stageAt(w, h, 100, 100)
  const ground = Math.round(at.y + 80 * at.zoom)
  const t = now % LOOP
  const quiet = ease((t - LOOP + 0.6) / 0.5)
  drawOnWater(ctx, w, h, now, ground, (p) => {
    p.clip = [0, 0, w, ground]
    // The app, with its own code on top and room for the rest.
    box(p, at, LEFT, TOP, WIDE, HIGH, 1)
    box(p, at, LEFT + 1.4, TOP + 1.4, WIDE - 2.8, 6, 0.3)
    for (let n = 0; n < 3; n++) box(p, at, LEFT + 3.4 + n * 3.2, TOP + 3.5, 1.8, 1.8, 1)
    box(p, at, LEFT + 1.4, TOP + 8.6, WIDE - 2.8, HIGH - 10, 0.08)
    if (at.zoom >= 1.4) words(p, at, 50, TOP + 11, 0.5, 'your code', 0.95, GREYS, true)
    else box(p, at, LEFT + 6, TOP + 11.5, WIDE - 12, 2.4, 0.95)
    box(p, at, LEFT + 5, TOP + 16.6, 14, 1.8, 0.5); box(p, at, LEFT + 21, TOP + 16.6, 19, 1.8, 0.5)
    ORDER.forEach((part, n) => {
      const [name, x, y0, bad] = parts[part]
      const y = y0 + 1.5 + sin(now * 1.3 + part) * 0.8
      const since = t - n * EACH - 0.4
      const go = ease(since / FLY) * (1 - quiet)
      const [sx, sy] = slot(n)
      const landed = since > FLY && !quiet
      const ramp = bad && landed ? FOUND : GREYS
      // The place it takes in the app.
      box(p, at, sx, sy, 12, 13, 0.24)
      if (landed) { box(p, at, sx, sy, 12, 13, 0.92, ramp); picture(p, at, name, sx + 2, sy + 2.5, 1, 0, ramp) }
      // The box it comes from: a lid, tape and what is in it.
      const tone = bad && landed ? 0.92 : 0.7
      box(p, at, x, y, 21, 5.4, tone, ramp); box(p, at, x + 8.6, y, 3.8, 5.4, bad && landed ? 0.4 : 1, ramp)
      box(p, at, x + 1, y + 6.4, 19, 16, tone, ramp)
      if (!(bad && landed)) box(p, at, x + 2.2, y + 6.4, 16.6, 14.8, 0.12)
      picture(p, at, name, x + 5.5, y + 9.2, 1.25, bad && landed ? 0 : 0.9, ramp)
      if (bad && landed) corners(p, at, sx - 1.8, sy - 1.8, 15.6, 16.6 + ceil(sin(now * 4)) * 0.3)
      // On its way in.
      if (go > 0 && go < 1) {
        const [px, py] = [mix(x + 5, sx, go), mix(y + 8, sy, go) - sin(go * 3.14) * 6]
        box(p, at, px - 0.9, py - 0.9, 13.8, 14.8, 0); box(p, at, px, py, 12, 13, 1); picture(p, at, name, px + 2, py + 2.5, 1, 0)
      }
    })
  })
}
