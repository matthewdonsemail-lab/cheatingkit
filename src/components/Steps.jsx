import { useRef } from 'react'
import { accent } from './dither.js'
import { useCanvasLoop } from './useCanvasLoop.js'

const CELL = 8 // in half pixels
const TINTS = ['0a', '12', '1b', '24'] // how strong the accent is on each step, as two hex digits

// Even steps of the accent climbing towards the bottom right, for behind small words. They move
// slowly up and down, and the strongest is faint enough to read over.
function draw(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h)
  const across = Math.ceil(w / CELL)
  const down = Math.ceil(h / CELL)
  for (let x = 0; x < across; x++) {
    for (let y = 0; y < down; y++) {
      const climb = x - across + (y - down) + 2 + across * (0.5 + Math.sin(t * 0.5) * 0.12)
      const step = Math.floor((climb / across) * 8)
      if (step < 0) continue
      ctx.fillStyle = accent(TINTS[Math.min(step, TINTS.length - 1)])
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL)
    }
  }
}

export default function Steps() {
  const ref = useRef(null)
  useCanvasLoop(ref, draw, { scale: 1 / 2, fps: 14 })
  return <canvas ref={ref} aria-hidden="true" />
}
