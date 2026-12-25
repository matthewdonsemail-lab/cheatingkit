import { useMemo, useRef } from 'react'
import { hash, SHADES } from './dither.js'
import { useCanvasLoop } from './useCanvasLoop.js'

// Big square pixels with a glow of the accent drifting through them.
const drift = (px, py, t, seed, wide, x, y) => {
  const a = Math.hypot((px - 0.72 - Math.sin(t * 0.35 + seed) * 0.14) * wide, py - 0.5 - Math.cos(t * 0.28 + seed * 2) * 0.26)
  const b = Math.hypot((px - 0.9 + Math.cos(t * 0.3 + seed * 3) * 0.12) * wide, py - 0.3 - Math.sin(t * 0.42 + seed) * 0.3)
  const noise = hash(x + seed * 9, y + Math.floor(t * 1.6 + hash(x, y) * 5) * 0.37)
  return Math.max(0, 1 - a * 1.5) + Math.max(0, 0.75 - b * 1.7) + noise * 0.28 * px
}

export default function Pixels({ seed, pattern = drift }) {
  const ref = useRef(null)
  const draw = useMemo(() => (ctx, w, h, t) => {
    const size = 26
    for (let y = 0; y * size < h; y++) {
      for (let x = 0; x * size < w; x++) {
        const px = (x * size) / w
        const py = (y * size) / h
        const glow = pattern(px, py, t, seed, w / h, x, y)
        ctx.fillStyle = SHADES[Math.max(0, Math.min(SHADES.length - 1, Math.floor(glow * 6.4)))]
        ctx.fillRect(x * size, y * size, size, size)
      }
    }
  }, [seed, pattern])
  useCanvasLoop(ref, draw, { scale: 1 / 2, fps: 14 })
  return <canvas ref={ref} aria-hidden="true" />
}
