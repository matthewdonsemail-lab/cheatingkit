import { box, corners, ease, FOUND, GREYS, mix, picture, stageAt } from '../../components/blockArt.js'
import { drawOnWater } from '../../components/night.js'

// "Old passwords leak from other sites", in blocks over still water: one of your people, and the places they signed up to. One after
// another those are breached, and what they held about that person comes back to them.
const { sin } = Math
const sites = [['cart', 3, 7], ['chat', 76, 4], ['image', 2, 38], ['mail', 78, 36], ['bell', 24, -1], ['chart', 55, -1]]
const ORDER = [0, 3, 4, 1, 2, 5]
const EACH = 1.5 // seconds between two breaches
const LOOP = sites.length * EACH + 3
export function drawLeaks(ctx, w, h, now) {
  const at = stageAt(w, h, 100, 100)
  const ground = Math.round(at.y + 80 * at.zoom)
  const t = now % LOOP
  const quiet = ease((t - LOOP + 0.6) / 0.5)
  drawOnWater(ctx, w, h, now, ground, (p) => {
    p.clip = [0, 0, w, ground]
    const known = ORDER.filter((_, n) => t > n * EACH + 1.5).length * (1 - quiet)
    // The person, filling up as more of theirs comes back.
    box(p, at, 31, 28, 38, 53, 1); box(p, at, 32.4, 29.4, 35.2, 52, 0.12)
    const full = 52 * (known / sites.length)
    box(p, at, 32.4, 81 - full, 35.2, full, 0.92, FOUND)
    picture(p, at, 'person', 38, 36, 3, full > 40 ? 0 : 0.95, full > 40 ? FOUND : GREYS)
    box(p, at, 38, 65, 24, 3, full > 16 ? 0 : 0.8, full > 16 ? FOUND : GREYS); box(p, at, 38, 70.4, 15, 2.2, full > 12 ? 0 : 0.5, full > 12 ? FOUND : GREYS)
    ORDER.forEach((site, n) => {
      const [name, x, y0] = sites[site]
      const y = y0 + 1.5 + sin(now * 1.3 + site) * 0.8
      const since = t - n * EACH - 0.4
      const bad = since > 0 && !quiet
      const ramp = bad ? FOUND : GREYS
      const gap = bad ? 1.2 : 0
      box(p, at, x, y - gap, 21, 5, bad ? 0.92 : 0.7, ramp)
      for (let i = 0; i < 3; i++) box(p, at, x + 1.6 + i * 2.6, y + 1.8 - gap, 1.4, 1.4, 0)
      box(p, at, x + gap, y + 5 + gap, 21, 17, bad ? 0.92 : 0.7, ramp); box(p, at, x + gap + 1.2, y + 5 + gap, 18.6, 15.8, bad ? 0.92 : 0.12, ramp)
      picture(p, at, name, x + gap + 5.4, y + 7.6 + gap, 1.25, bad ? 0 : 0.9, ramp)
      if (since > 0 && since < 0.9) corners(p, at, x - 2.4, y - 3.6, 27, 30)
      // What it held, on its way to the person.
      for (let i = 0; i < 4; i++) {
        const go = (since - 0.15 - i * 0.14) / 0.75
        if (go <= 0 || go >= 1) continue
        const [px, py] = [mix(x + 7, 46, ease(go)), mix(y + 10, 52, ease(go)) - sin(go * 3.14) * 7]
        box(p, at, px - 0.8, py - 0.8, 9.6, 6.6, 0); box(p, at, px, py, 8, 5, 1); box(p, at, px + 1.4, py + 1.6, 5, 1.4, 0.92, FOUND)
      }
    })
  })
}
