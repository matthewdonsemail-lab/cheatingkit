import { useMemo, useRef } from 'react'
import { drawContact } from '../components/contactScene.js'
import SceneCards from '../components/SceneCards.jsx'
import { useCanvasLoop } from '../components/useCanvasLoop.js'
import AppScene from './AppScene.jsx'

// The landing's "Did we contact you?" blocks, by the name of the shape they make.
const SHAPES = { app: 0, message: 1, report: 2, shield: 3 }
const MORPH = 1.6 // seconds to turn into a shape
const SWEEP = 2.8 // seconds for the line to pass down the app

function Blocks({ shape }) {
  const ref = useRef(null)
  const draw = useMemo(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let began = null
    return (ctx, w, h, now) => {
      began ??= now
      const t = now - began
      const k = still ? 1 : shape === 'app' ? (t / SWEEP) % 1 : Math.min(1, t / MORPH)
      drawContact(ctx, w, h, SHAPES[shape], k, now)
    }
  }, [shape])
  useCanvasLoop(ref, draw, { scale: 1 / 3, fps: 24 })
  return <canvas ref={ref} className="wizard-blocks" />
}

// One picture with its card. Card rows are [label, result, look], as on the landing.
export default function ShapeScene({ shape, card }) {
  return (
    <div className="work-view wizard-scene" aria-hidden="true">
      {shape === 'open' ? <AppScene mid={0.62} tall={0.36} /> : <Blocks shape={shape} />}
      {card && <SceneCards key={card.title} cards={[card]} beat={card.rows.length + 1} />}
    </div>
  )
}
