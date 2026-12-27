import { useEffect, useState } from 'react'
import { DitherField } from '../components/Dither.jsx'
import { FundList } from '../components/FundLogos.jsx'
import Picture from '../components/visuals/Picture.jsx'
import { founders } from '../data/team.js'
import mandeep from './team/mandeep.jpg'
import matthew from './team/matthew.jpg'
import { tour } from './reportCopy.js'
import { drawChange, drawTree } from './scenes/tiles.js'
import VersionBoard from './VersionBoard.jsx'

const HOLD = 6000 // how long each card stays
const photos = { 'Matthew Don': matthew, 'Mandeep Singh': mandeep }
const pictures = { places: drawTree, fixes: drawChange }

function Locked({ summary }) {
  const { severity, keys, fixable } = summary
  const count = (n, one, more) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`
  const worst = ['critical', 'high', 'medium', 'low', 'unknown'].find((level) => severity[level])
  const rows = [
    ['Summary', 'Open', 'is-open'],
    worst && [count(severity[worst], ...(worst === 'unknown' ? ['problem without a level', 'problems without a level'] : [`${worst} problem`, `${worst} problems`])), 'Locked'],
    keys > 0 && [count(keys, 'key anyone can read', 'keys anyone can read'), 'Locked'],
    fixable > 0 && [count(fixable, 'fix ready', 'fixes ready'), 'Locked'],
  ].filter(Boolean)
  return <dl>{rows.map(([what, state, look]) => <div key={what} className={look}><dt>{what}</dt><dd>{state}</dd></div>)}</dl>
}

const Team = () => (
  <>
    <ul className="tour-people">
      {founders.people.map(({ name, role }) => <li key={name}><img src={photos[name]} alt="" /><b>{name}</b><span>{role}</span></li>)}
    </ul>
    <div className="tour-funds"><small>{tour.funds}</small><FundList /></div>
  </>
)

// Beside the payment form: what paying opens, one card at a time over the landing's moving dots. It ends on who does the work.
export default function PayTour({ summary }) {
  const steps = tour.steps.filter(({ id }) => id !== 'report' || summary)
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false) // someone is reading, or chose a card
  useEffect(() => {
    if (held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = setTimeout(() => setAt((at + 1) % steps.length), HOLD)
    return () => clearTimeout(timer)
  }, [at, held, steps.length])
  const { id, title, text } = steps[at]
  return (
    <section className="work-view wizard-scene tour" aria-label="What you get" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
      <DitherField scene="field" />
      <article key={id} className={`tour-card is-${id}`}>
        <h3>{title}</h3>
        <p>{text}</p>
        {id === 'report' ? <Locked summary={summary} /> : id === 'team' ? <Team /> : <div className="tour-picture">{id === 'again' ? <VersionBoard /> : <Picture draw={pictures[id]} />}</div>}
      </article>
      <div className="tour-steps">
        {steps.map((step, n) => <button key={step.id} type="button" aria-label={step.title} aria-current={n === at || undefined} onClick={() => { setAt(n); setHeld(true) }} />)}
      </div>
    </section>
  )
}
