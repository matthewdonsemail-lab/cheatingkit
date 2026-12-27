import { useMemo, useRef } from 'react'
import { BLOCK, drawNight } from './night.js'
import { useCanvasLoop } from './useCanvasLoop.js'

// A picture that stands in the still water of night.js, with nothing over it.
export default function NightPicture({ art }) {
  const ref = useRef(null)
  const draw = useMemo(() => (ctx, w, h, now) => drawNight(ctx, w, h, now, art), [art])
  useCanvasLoop(ref, draw, { scale: 1 / BLOCK, fps: 24 })
  return <canvas ref={ref} aria-hidden="true" />
}
