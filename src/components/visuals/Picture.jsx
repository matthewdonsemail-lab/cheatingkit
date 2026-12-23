import { useRef } from 'react'
import { useCanvasLoop } from '../useCanvasLoop.js'

// A canvas that plays one drawing. scale 1 keeps text sharp.
export default function Picture({ draw, scale = 1, fps = 24 }) {
  const ref = useRef(null)
  useCanvasLoop(ref, draw, { scale, fps })
  return <canvas ref={ref} aria-hidden="true" />
}
