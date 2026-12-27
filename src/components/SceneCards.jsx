import { rich } from './rich.jsx'
import Steps from './Steps.jsx'

// Cards are timed from the picture beside them. Each step has [when the card appears, when row 1
// fills, row 2, ...], as how far through the step (0 to 1) the picture shows that same thing.
export const beatAt = (k, times) => times.filter((at) => k >= at).length

// The cards over a scene. The header's grey runs along the top, behind the title, and down the left.
// The words sit bottom right with steps of the site's colour behind them, and a mark slides down to
// whichever row the picture is on.
export default function SceneCards({ cards, beat }) {
  if (!beat) return null
  return cards.map(({ title, logo, rows, say }, index) => {
    const now = rows && Math.min(rows.length - 1, Math.max(0, beat - 2))
    return (
      <div key={title} className={`scene-card is-${index ? 'second' : 'first'}${index && beat < 3 ? ' is-waiting' : ''}`}>
        <b>{logo && <img src={logo} alt="" />}{title}</b>
        <div className="scene-card-body">
          <Steps />
          {say && <p>{rich(say)}</p>}
          {rows && (
            <dl style={{ '--rows': rows.length, '--now': now }}>
              {rows.map(([label, result, look], row) => (
                <div key={label} className={[beat > row + 1 && 'is-in', beat > row + 1 && look && `is-${look}`, row === now && 'is-now'].filter(Boolean).join(' ')}><dt>{label}</dt><dd>{result}</dd></div>
              ))}
            </dl>
          )}
        </div>
      </div>
    )
  })
}
