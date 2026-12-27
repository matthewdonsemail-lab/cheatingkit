import { useEffect, useState } from 'react'
import PixelMark from './PixelMark.jsx'

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// What our server does at this moment. steps: { ran, parts: [{ part, state, seconds, counts, now }] } as the server says it, without parts
// while the check waits for its turn. Between two answers the seconds of the part that is going count on here.
export const rowsOf = ({ parts }, words) => [
  { id: 'turn', ...words.turn, state: parts.length ? 'done' : 'going', says: parts.length ? words.turn.done : words.turn.going },
  ...words.live.map(({ id, name, ...says }) => {
    const { state = 'next', seconds, ...more } = parts.find(({ part }) => part === id) || {}
    const text = says[state] ?? (state === 'next' ? '' : says.done)
    return { id, name, state, seconds: state === 'next' ? undefined : seconds, says: typeof text === 'function' ? text(more) : text }
  }),
]

const marks = { going: 'spin', done: 'tick', none: 'dash', failed: 'dash' }
const looks = { going: 'running', done: 'done', none: 'skipped', failed: 'skipped', next: 'next' }

export default function LiveSteps({ steps, words }) {
  const [more, setMore] = useState(0)
  useEffect(() => {
    const from = Date.now()
    setMore(0)
    const timer = setInterval(() => setMore(Math.floor((Date.now() - from) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [steps])
  const rows = rowsOf(steps, words)
  return (
    <>
      <ol className="run-list is-live">
        {rows.map(({ id, name, state, seconds, says }) => (
          <li key={id} className={`is-${looks[state]}`} aria-current={state === 'going' ? 'step' : undefined}>
            <i>{marks[state] && <PixelMark shape={marks[state]} />}</i>
            <b>{name}</b>
            {says && <span key={says}>{says}</span>}
            {seconds > 0 || (state === 'going' && seconds !== undefined) ? <time aria-hidden="true">{clock(seconds + (state === 'going' ? more : 0))}</time> : null}
          </li>
        ))}
      </ol>
      <p className="sr-only" role="status">{rows.find(({ state }) => state === 'going')?.name}</p>
    </>
  )
}
