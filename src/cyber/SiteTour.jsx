import { useEffect, useRef, useState } from 'react'
import { BLOCK, drawNight } from '../components/night.js'
import { useCanvasLoop } from '../components/useCanvasLoop.js'
import { cardAt, LOOP, siteTour, windowAt } from './siteTour.js'

// What the card says and how far along the window it stands: at the start, at each of the three problems, and at the end.
const cards = [
  ['We go through your website', 'The same way a hacker would', 0.5],
  ['Old code with a hole hackers know about', ['Fix', 'Update it'], 0.7],
  ['A secret key anyone can copy', ['Fix', 'Replace the key'], 0.34],
  ['Private files anyone can open', ['Fix', 'Lock the folder'], 0.66],
  ['3 problems, each with its fix', 'That’s your report', 0.5],
]
const draw = (ctx, w, h, now) => drawNight(ctx, w, h, now, siteTour)

export default function SiteTour() {
  const ref = useRef(null)
  const [card, setCard] = useState(1)
  const [there, setThere] = useState(true) // the view stands at the card's problem
  const [place, setPlace] = useState(null)
  useCanvasLoop(ref, draw, { scale: 1 / BLOCK, fps: 24 })
  useEffect(() => {
    const sized = new ResizeObserver(([{ target }]) => setPlace(windowAt(target.clientWidth, target.clientHeight)))
    sized.observe(ref.current)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    // On its way between two problems the card keeps the last words, and starts to move with the view.
    const look = () => {
      const n = still.matches ? 1 : cardAt((performance.now() / 1000) % LOOP)
      setThere(n >= 0)
      if (n >= 0) setCard(n)
    }
    look()
    const timer = setInterval(look, 100)
    return () => { sized.disconnect(); clearInterval(timer) }
  }, [])
  const [title, says, along] = cards[card]
  const at = place && place.left + place.width * along
  const top = place && place.bottom - place.width * 0.045
  const joined = Array.isArray(says)
  return (
    <div className="site-tour" aria-hidden="true">
      <canvas ref={ref} />
      {place && (
        <>
          <i className={`tour-line${joined && there ? ' is-on' : ''}`} style={{ left: at, top: place.line, height: Math.max(0, top - place.line) }} />
          <p className="site-card" style={{ '--at': `${at}px`, top }}>
            <span key={card}><b>{title}</b>{joined ? <small>{says[0]}: <em>{says[1]}</em></small> : <small>{says}</small>}</span>
          </p>
        </>
      )}
    </div>
  )
}
