import { accent, ASH, dither, GREEN as ACCENT, hash, PAPER, STEEL } from '../../components/dither.js'
import { ease } from '../../components/stories.js'

// "Your team is already out there": the sites your people signed up to stand round one of them. One after
// another they are breached, and what they held about that person runs back to them.
const { abs, cos, exp, floor, hypot, max, min, sin, sqrt, PI } = Math
const SITES = 16
const EACH = 1.5 // seconds between breaches
const sites = Array.from({ length: SITES }, (_, n) => {
  const a = (n / SITES) * PI * 2 + 0.2
  const far = n % 2 ? 0.4 : 0.3
  return { x: cos(a) * far * 1.12, y: sin(a) * far * 0.8, order: (n * 7) % SITES }
})

export function drawLeaks(ctx, w, h, t) {
  const now = t % (SITES * EACH + 3)
  const [cx, cy] = [w / 2, w * 0.36]
  const done = (site) => (now - 0.4 - site.order * EACH) / EACH
  const known = sites.filter((site) => done(site) > 0.9).length / SITES
  dither(ctx, w, h, (px, py, out) => {
    const [x, y] = [(px - cx) / w, (py - cy) / w]
    // The person: a head and shoulders, filling with blue as more of theirs leaks.
    const head = hypot(x / 0.055, (y + 0.045) / 0.065)
    const down = (y - 0.03) / 0.1
    const across = abs(x) / 0.115
    const body = down > 0 && down < 1.05 && (across ** 2.6 + max(0, 0.5 - down) ** 2.6 * 5) < 1
    if (head < 1 || body) {
      const lit = head < 1 ? sqrt(1 - head * head) : 1 - across * 0.5
      const filled = (0.14 - y) / 0.27 < 0.12 + known * 0.95
      out.tone = filled ? ACCENT : PAPER
      return 0.25 + lit * (filled ? 0.75 : 0.4)
    }
    const far = hypot(x, y * 1.3)
    out.tone = far < 0.2 ? ACCENT : STEEL
    return abs((far * 14 - t * 0.35 + 90) % 1 - 0.5) < 0.04 ? 0.5 * exp(-far * 2) : exp(-far * 14) * 0.5
  }, null)
  const size = floor(w * 0.052)
  for (const site of sites) {
    const go = done(site)
    const [x, y] = [floor(cx + site.x * w - size / 2), floor(cy + site.y * w - size / 2)]
    const open = go > 0
    if (open) {
      for (let n = 0; n < 16; n++) {
        const at = go * 1.5 - n * 0.05
        if (at < 0 || at > 1) continue
        const k = ease(at)
        const bend = sin(k * PI) * 0.05 * (site.order % 2 ? 1 : -1)
        const [dx, dy] = [cx + (site.x * (1 - k * 0.72) - site.y * bend * 3) * w, cy + (site.y * (1 - k * 0.72) + site.x * bend * 3) * w]
        ctx.fillStyle = n % 3 ? accent() : '#fafafa'
        ctx.fillRect(floor(dx), floor(dy), 3 + (n % 3), 2)
      }
    }
    // A little browser window. Breached ones split apart and stay lit.
    const gap = open ? min(4, floor(go * 12)) : 0
    const colour = open ? accent() : `rgb(${ASH})`
    ctx.fillStyle = '#0c0c0c'
    ctx.fillRect(x - 3, y - 3, size + 6, size + 6)
    ctx.strokeStyle = colour
    ctx.strokeRect(x + 0.5, y + 0.5 - gap, size, size * 0.42)
    ctx.strokeRect(x + 0.5 + gap, y + 0.5 + floor(size * 0.42), size, size * 0.58)
    ctx.fillStyle = colour
    ctx.fillRect(x, y - gap, size, 3)
    for (let n = 0; n < 2; n++) ctx.fillRect(x + 3 + gap, y + floor(size * (0.58 + n * 0.2)), floor(size * (0.35 + hash(n, site.order) * 0.4)), 1)
  }
}
