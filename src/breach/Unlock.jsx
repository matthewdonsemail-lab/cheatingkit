import { hash } from '../components/dither.js'
import { rich } from '../components/rich.jsx'
import { useTimeline } from '../components/visuals/useTimeline.js'
import Visual from '../components/visuals/Visual.jsx'

const CODE = 'K7QF2MXA' // an example
const OPEN = 3.4
const NOISE = '#%&/=+*<>?'

// The one-time code goes in, the lock turns, and each line of the report comes out of the noise.
export default function Unlock({ id, title, body, options, rows, now }) {
  const { ref, t } = useTimeline(10)
  const open = t > OPEN
  const typed = Math.floor((t - 0.6) / 0.28)
  return (
    <Visual id={id} title={title} body={body}>
      <div className={`unlock${open ? ' is-open' : ''}`} ref={ref}>
        <div className="unlock-code" aria-hidden="true">
          <small>One-time code</small>
          <div>{[...CODE].map((letter, n) => <b key={n} className={n < typed ? 'is-in' : n === typed ? 'is-next' : undefined}>{n < typed ? letter : ''}</b>)}</div>
          <p><i />{open ? options[1] : options[0]}</p>
        </div>
        <dl>
          {rows.map(([term, text, secret], row) => {
            const clear = secret ? (t - OPEN - 0.3 - row * 0.35) * 26 : 99
            return (
              <div key={term} className={clear > text.length ? 'is-clear' : undefined}>
                <dt>{term}</dt>
                <dd><span className="sr-only">{text}</span><span aria-hidden="true">{[...text].map((letter, n) => (n < clear || letter === ' ' ? letter : NOISE[Math.floor(hash(n + row * 9, Math.floor(t * 9)) * NOISE.length)])).join('')}</span></dd>
              </div>
            )
          })}
        </dl>
        <p className="unlock-now">{rich(open ? now[1] : now[0])}</p>
      </div>
    </Visual>
  )
}
