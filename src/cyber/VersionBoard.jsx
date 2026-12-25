import { useEffect, useRef, useState } from 'react'
import { hash } from '../components/dither.js'

// "Compare every version": two flip boards, the version you ship beside the latest. Each sheet is a
// real 3D flap that folds down over its hinge. Names and versions are examples.
const packages = [['charts', '2.8', '2.8'], ['sign-in', '6.1', '6.1'], ['network', '3.0', '3.0'], ['images', '4.2', '4.3']]
const ROLL = 3 // sheets that go past before the version
const QUICK = 190 // ms for each of those
const LAND = 620 // and for the version itself
const passing = (seed, side) => (Math.floor(hash(seed, side) * 90 + 10) / 10).toFixed(1)
export const frames = packages.flatMap(([name, have, latest], n) => [
  ...Array.from({ length: ROLL }, (_, i) => ({ name, values: [passing(n * 5 + i, 1), passing(n * 5 + i, 2)], turn: QUICK, hold: QUICK })),
  { name, values: [have, latest], behind: have !== latest, turn: LAND, hold: have === latest ? 850 : 3600 },
])
const LAST = frames.length - 1

const Half = ({ part, value, hot }) => <span className={`sheet is-${part}${hot ? ' is-hot' : ''}`}><b>{value}</b></span>

// The old top half and the new bottom half are two sides of one flap.
function Flip({ at, value, hot, was, wasHot, turn }) {
  return (
    <div className="flip" style={{ '--turn': `${turn}ms` }}>
      <Half part="top" value={value} hot={hot} />
      <Half key={`under${at}`} part="bottom" value={was} hot={wasHot} />
      <div className="flap" key={`flap${at}`}>
        <Half part="top" value={was} hot={wasHot} />
        <Half part="bottom" value={value} hot={hot} />
      </div>
    </div>
  )
}

// The boards on one pair of versions, folding down from the pair before it.
export function Board({ at, ref }) {
  const { name, values, behind, turn } = frames[at]
  const before = frames[(at + LAST) % frames.length]
  return (
    <div className="board" ref={ref} aria-hidden="true">
      <p><small>package</small><b>{name}</b></p>
      {['you ship', 'latest'].map((label, side) => (
        <div key={label}>
          <small>{label}</small>
          <Flip at={at} value={values[side]} hot={!side && behind} was={before.values[side]} wasHot={!side && before.behind} turn={turn} />
        </div>
      ))}
    </div>
  )
}

// Without motion it rests on the last pair, the one that's behind.
export default function VersionBoard() {
  const ref = useRef(null)
  const [at, setAt] = useState(LAST)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      setSeen(entry.isIntersecting)
      if (entry.isIntersecting) setAt(0)
    }, { threshold: 0.2 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!seen) return undefined
    const timer = setTimeout(() => setAt((n) => (n + 1) % frames.length), frames[at].hold)
    return () => clearTimeout(timer)
  }, [seen, at])
  return <Board at={at} ref={ref} />
}
