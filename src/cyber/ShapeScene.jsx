import { useEffect, useMemo, useRef, useState } from 'react'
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

const ROW = 0.55 // seconds between two rows
const HOLD = 3.2 // seconds a whole card stays

// Several cards, one after the other. Each fills row by row with the mark sliding down, stays to be read, and makes room for the next.
function CardLoop({ cards }) {
  const [{ at, beat }, setNow] = useState({ at: 0, beat: 1 })
  const card = cards[at % cards.length]
  const full = card.rows.length + 1
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (still || (beat >= full && cards.length < 2)) return undefined
    const next = beat < full ? { at, beat: beat + 1 } : { at: (at + 1) % cards.length, beat: 1 }
    const timer = setTimeout(() => setNow(next), (beat < full ? ROW : HOLD) * 1000)
    return () => clearTimeout(timer)
  }, [at, beat, full, still, cards.length])
  return <SceneCards key={at} cards={[card]} beat={still ? full : beat} />
}

// One picture with its card, or with several that take turns (cards). Card rows are [label, result, look], as on the landing.
export default function ShapeScene({ shape, card, cards }) {
  return (
    <div className="work-view wizard-scene" aria-hidden="true">
      {shape === 'open' ? <AppScene mid={0.62} tall={0.36} /> : <Blocks shape={shape} />}
      {card && <SceneCards key={card.title} cards={[card]} beat={card.rows.length + 1} />}
      {cards && <CardLoop cards={cards} />}
    </div>
  )
}
