import { accent, hash } from '../../components/dither.js'
import { ease } from '../../components/stories.js'

// "How we read a file": the app as a map of boxes. The view falls into one box, which turns out to be
// full of boxes, and so on down to the line that matters.
const MONO = '"OpenTUI Mono", monospace'
// Each level fills a 1 by 1 square: [name, x, y, width, height, note]. The view goes into the first one.
export const levels = [
  [['packages', 0.42, 0.34, 0.58, 0.66, '46 parts'], ['screens', 0, 0, 0.42, 0.58, '18'], ['code', 0.42, 0, 0.58, 0.34, '112 files'], ['settings', 0, 0.58, 0.42, 0.2, '6'], ['images', 0, 0.78, 0.42, 0.22, '240']],
  [['image reader', 0.3, 0.3, 0.42, 0.42, 'old'], ['sign-in', 0, 0, 0.5, 0.3, 'fine'], ['charts', 0.5, 0, 0.5, 0.3, 'fine'], ['network', 0, 0.3, 0.3, 0.7, 'fine'], ['dates', 0.72, 0.3, 0.28, 0.42, 'fine'], ['fonts', 0.3, 0.72, 0.36, 0.28, 'fine'], ['video', 0.66, 0.72, 0.34, 0.28, 'fine']],
  [['version', 0.28, 0.4, 0.5, 0.3, '4.2'], ['open file', 0, 0, 0.6, 0.4, ''], ['resize', 0.6, 0, 0.4, 0.4, ''], ['colours', 0, 0.4, 0.28, 0.6, ''], ['save', 0.78, 0.4, 0.22, 0.6, ''], ['licence', 0.28, 0.7, 0.5, 0.3, '']],
]
export const EACH = 3.4 // seconds a level
const FALL = 1.3 // of them spent falling into the next
// The words change half way through the fall, when the next box is the one you see.
export const stepAt = (t) => Math.min(3, Math.floor((t + FALL / 2) / EACH))

export function drawDive(ctx, w, h, t) {
  const now = t % (EACH * 4)
  const level = Math.min(3, Math.floor(now / EACH))
  const k = level < 3 ? ease((now - level * EACH - (EACH - FALL)) / FALL) : 0
  ctx.clearRect(0, 0, w, h)
  const box = (n, x, y, wide, tall, fade) => {
    if (n === 3) {
      ctx.globalAlpha = fade
      ctx.fillStyle = accent()
      ctx.fillRect(x, y, wide, tall)
      ctx.fillStyle = '#0c0c0c'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `700 ${tall * 0.34}px ${MONO}`
      ctx.fillText('4.2', x + wide / 2, y + tall * 0.4)
      ctx.font = `400 ${Math.min(tall * 0.055, wide * 0.05)}px ${MONO}`
      ctx.fillText('known problem, fixed in 4.3', x + wide / 2, y + tall * 0.68)
      ctx.globalAlpha = 1
      return
    }
    levels[n].forEach(([name, bx, by, bw, bh, note], i) => {
      const [X, Y, WW, HH] = [x + bx * wide, y + by * tall, bw * wide, bh * tall]
      if (X > w || Y > h || X + WW < 0 || Y + HH < 0) return
      const gap = Math.max(1, wide * 0.006)
      const hot = i === 0
      ctx.globalAlpha = fade
      ctx.fillStyle = hot ? '#1f1f1f' : '#161616'
      ctx.fillRect(X + gap, Y + gap, WW - gap * 2, HH - gap * 2)
      ctx.strokeStyle = hot && now - n * EACH > 0.9 ? accent() : '#484848'
      ctx.lineWidth = hot ? 3 : 1
      ctx.strokeRect(X + gap, Y + gap, WW - gap * 2, HH - gap * 2)
      // Small marks, so a box looks full before it's opened.
      if (!hot || n === level) {
        const cell = wide * 0.021
        ctx.fillStyle = hot ? accent('66') : '#303030'
        for (let r = 0; r < Math.min(8, (HH - gap * 8 - Math.max(10, wide * 0.026) * 2.9) / cell); r++) for (let c = 0; c < (WW - gap * 8) / cell - 1; c++) if (hash(c + i * 7, r + n * 5) > 0.55 && (!hot || k < 0.4)) ctx.fillRect(X + gap * 4 + c * cell, Y + HH - gap * 4 - (r + 1) * cell, cell * 0.62, cell * 0.62)
      }
      const size = Math.max(10, wide * 0.026)
      ctx.globalAlpha = fade * (hot ? 1 - Math.min(1, k * 2.5) * (n === level ? 1 : 0) : 1)
      ctx.textBaseline = 'top'
      ctx.textAlign = 'left'
      ctx.font = `${hot ? 700 : 400} ${size}px ${MONO}`
      ctx.fillStyle = hot ? '#fafafa' : '#aeaeae'
      ctx.fillText(name, X + gap * 4, Y + gap * 4)
      ctx.fillStyle = hot ? accent() : '#8c8c8c'
      ctx.fillText(note, X + gap * 4, Y + gap * 4 + size * 1.3)
    })
    ctx.globalAlpha = 1
  }
  if (!k) return box(level, 0, 0, w, h, 1)
  // Zoom so that the target box ends up filling the view.
  const [, bx, by, bw, bh] = levels[level][0]
  const [sx, sy] = [(1 / bw) ** k, (1 / bh) ** k]
  const pull = (scale, size) => (size === 1 ? 0 : (scale - 1) / (1 / size - 1))
  const [x, y] = [-bx / bw * pull(sx, bw) * w, -by / bh * pull(sy, bh) * h]
  box(level, x, y, w * sx, h * sy, 1)
  return box(level + 1, x + bx * w * sx, y + by * h * sy, bw * w * sx, bh * h * sy, Math.min(1, Math.max(0, k * 2 - 0.5)))
}
