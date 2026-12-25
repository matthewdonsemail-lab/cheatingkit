import { hash } from './dither.js'

// Cards are timed from the picture beside them. Each step has [when the card appears, when row 1
// fills, row 2, ...], as how far through the step (0 to 1) the picture shows that same thing.
export const beatAt = (k, times) => times.filter((at) => k >= at).length

// Small marks along the bottom, so a card reads as one of the boxes in "How we read a file".
const COLS = 40
const marks = (seed) => Array.from({ length: COLS * 2 }, (_, n) => [n % COLS, Math.floor(n / COLS)])
  .filter(([x, y]) => hash(x + seed * 7, y + seed) > 0.5)
  .map(([x, y]) => `M${x} ${y}h.62v.62h-.62z`).join('')

// The boxes that sit over a scene and fill in with it. A box of rows is outlined; a box that says
// something is solid colour, like the last box the CyberKit dive lands on.
export default function SceneCards({ cards, beat }) {
  if (!beat) return null
  return cards.map(({ title, rows, say }, index) => (
    <div key={title} className={`scene-card is-${index ? 'second' : 'first'}${say ? ' is-solid' : ''}${index && beat < 3 ? ' is-waiting' : ''}`}>
      <b>{title}</b>
      {say && <p>{say}</p>}
      {rows && (
        <dl>
          {rows.map(([label, result, look], row) => (
            <div key={label} className={[beat > row + 1 && 'is-in', beat > row + 1 && look && `is-${look}`, row === Math.min(rows.length - 1, Math.max(0, beat - 2)) && 'is-now'].filter(Boolean).join(' ')}><dt>{label}</dt><dd>{result}</dd></div>
          ))}
        </dl>
      )}
      <svg viewBox={`0 0 ${COLS} 1.62`} preserveAspectRatio="xMinYMax slice" aria-hidden="true"><path d={marks(title.length)} /></svg>
    </div>
  ))
}
