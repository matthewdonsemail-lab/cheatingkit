import { useMemo, useRef, useState } from 'react'
import SceneCards, { beatAt } from './SceneCards.jsx'
import { useCanvasLoop } from './useCanvasLoop.js'

const PERIOD = 5.5 // seconds: the step plays, then holds

// One step of a scroll story, playing on its own. at: [story, step].
export default function StoryLoop({ draw: drawStory, at: [story, step], card }) {
  const ref = useRef(null)
  const [beat, setBeat] = useState(0)
  const draw = useMemo(() => {
    let start = null
    return (ctx, w, h, now) => {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      start ??= still ? 0 : now
      const t = (now - start) % PERIOD
      drawStory(ctx, w, h, story, step, Math.min(1, t / 3), 0, now)
      setBeat(beatAt(t, 0.45, 0.8))
    }
  }, [drawStory, story, step])
  useCanvasLoop(ref, draw, { scale: 1 / 3, fps: 24 })
  return (
    <div className="eng-scene">
      <canvas className="eng-canvas" ref={ref} aria-hidden="true" />
      <SceneCards cards={[card]} beat={beat} />
    </div>
  )
}
