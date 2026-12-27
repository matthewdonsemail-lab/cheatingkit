import { useEffect, useMemo, useState } from 'react'
import { playing } from './blockArt.js'
import NightPicture from './NightPicture.jsx'
import SceneCards from './SceneCards.jsx'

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

function Playing({ scene, again }) {
  const art = useMemo(() => playing(scene, again), [scene, again])
  return <NightPicture art={art} />
}

// Beside the steps of a wizard: a picture in blocks (blockArt.js) standing in the night water, with its card, or with several that take
// turns (cards). again: seconds until it plays once more, or it plays once. Card rows are [label, result, look], as on the landing.
export default function WizardScene({ scene, again, card, cards }) {
  return (
    <div className="work-view wizard-scene" aria-hidden="true">
      <Playing scene={scene} again={again} />
      {card && <SceneCards key={card.title} cards={[card]} beat={card.rows.length + 1} />}
      {cards && <CardLoop cards={cards} />}
    </div>
  )
}
