import { hash } from '../../components/dither.js'
import { box, corners, ease, FOUND, GREYS, inside, mix, picture, tick } from '../../components/blockArt.js'
import { drawOnWater } from '../../components/night.js'

// How the list is made, in blocks: posts come up out of the deep, go through a check that takes the private lines out, and what's
// left is put in a cabinet. A repeat is dropped. Blue is what leaked.
const { floor, min, round, sin } = Math
const [HIGH, WATER] = [82, 66]
const LONG = 6.4 // seconds one takes from the water to the cabinet
const RUN = 44 // where the belt's top is
export function drawIntake(ctx, w, h, now) {
  const wide = Math.max(118, min(230, (w / h) * HIGH))
  const zoom = min(w / wide, h / HIGH)
  const EACH = wide > 160 ? 1.5 : 3.2 // seconds between two posts
  const at = { x: (w - wide * zoom) / 2, y: h - HIGH * zoom, zoom }
  const [start, gate, shelf] = [wide * 0.13, wide * 0.43, wide - 40]
  const ground = round(at.y + WATER * zoom)
  drawOnWater(ctx, w, h, now, ground, (p) => {
    p.clip = [0, 0, w, ground]
    // The belt, from the shore to the cabinet.
    const from = start + 9
    box(p, at, from, RUN, shelf - from + 2, 1.8, 0.95)
    for (let n = 0; n < 40; n++) { const x = from + ((n * 6 + now * 9) % 240); if (x < shelf) box(p, at, x, RUN + 3, 3, 2.6, 0.35) }
    for (let x = from + 6; x < shelf; x += 26) box(p, at, x, RUN + 6, 2, 40, 0.5)
    // The cabinet: drawers, and the one that's open.
    box(p, at, shelf, 6, 36, 62, 1); box(p, at, shelf + 1.2, 7.2, 33.6, 60, 0.1)
    const turn = floor((now - LONG * 0.94) / EACH)
    for (let n = 0; n < 4; n++) {
      const y = 9.4 + n * 14
      const open = ((turn % 4) + 4) % 4 === n && ((now - LONG * 0.94) / EACH) % 1 < 0.45
      box(p, at, shelf + 3.4 - (open ? 5 : 0), y, 29.2, 12, open ? 1 : 0.42)
      box(p, at, shelf + 4.6 - (open ? 5 : 0), y + 1.2, 26.8, 9.6, open ? 0.45 : 0.18)
      box(p, at, shelf + 13 - (open ? 5 : 0), y + 5, 10, 2, 0.95)
    }
    // Each post.
    for (let n = floor((now - LONG) / EACH); n <= now / EACH; n++) {
      const k = (now - n * EACH) / LONG
      if (k <= 0 || k >= 1) continue
      const again = ((n % 5) + 5) % 5 === 3
      const up = ease(k / 0.22)
      const along = Math.max(0, (k - 0.22) / 0.72)
      let x = mix(start - 11, start + 2, up)
      let y = mix(74, RUN - 24, up) - sin(up * 3.14) * 7
      if (along > 0) { x = mix(start + 2, shelf - 6, along); y = RUN - 24 }
      const clean = x > gate - 6
      if (again && x > gate + 17) y += ((x - gate - 17) * 0.55) ** 2 * 0.5
      if (along >= 1 || y > 90) continue
      box(p, at, x - 1, y - 1, 20, 26, 0); box(p, at, x, y, 18, 24, again && clean ? 0.45 : 1)
      box(p, at, x + 2.4, y + 3, 9 + hash(n, 1) * 4, 2.4, 0)
      for (let i = 0; i < 4; i++) {
        const long = 8 + hash(n, i + 3) * 5
        const row = y + 8 + i * 3.8
        const kept = i === 0
        if (!clean) box(p, at, x + 2.4, row, long, 2.2, kept ? 0.4 : 0.92, kept ? GREYS : FOUND)
        else if (kept || i === 1) box(p, at, x + 2.4, row, long, 2.2, 0.35)
      }
      if (clean && !again) { box(p, at, x + 10.6, y + 15.6, 9, 9, 0); tick(p, at, x + 11.6, y + 18, 0.95) }
    }
    // The check stands over the belt.
    box(p, at, gate - 1, 5, 24, 11, 0); box(p, at, gate, 6, 22, 9, 1); picture(p, at, 'lock', gate + 7.4, 6.8, 0.9, 0)
    box(p, at, gate + 1, 15, 2, RUN - 15, 0.95); box(p, at, gate + 19, 15, 2, RUN - 15, 0.95)
    inside(p, at, gate + 3, 15, 16, RUN - 15, () => { const y = 16 + (sin(now * 2.6) * 0.5 + 0.5) * (RUN - 19); box(p, at, gate + 3, y, 16, 1.2, 0.95, FOUND) })
    corners(p, at, gate - 4, 2.6, 30, RUN + 1, 1)
  })
}
