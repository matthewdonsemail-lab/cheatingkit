// Cards are timed from the picture beside them. Each step has [when the card appears, when row 1
// fills, row 2, ...], as how far through the step (0 to 1) the picture shows that same thing.
export const beatAt = (k, times) => times.filter((at) => k >= at).length

// The cards over a scene. One colour runs along the top, behind the title, and down the left side.
// What the card says sits in the bottom right, on a colour of its own.
export default function SceneCards({ cards, beat }) {
  if (!beat) return null
  return cards.map(({ title, rows, say }, index) => (
    <div key={title} className={`scene-card is-${index ? 'second' : 'first'}${index && beat < 3 ? ' is-waiting' : ''}`}>
      <b>{title}</b>
      <div className="scene-card-body">
        {say && <p>{say}</p>}
        {rows && (
          <dl>
            {rows.map(([label, result, look], row) => (
              <div key={label} className={[beat > row + 1 && 'is-in', beat > row + 1 && look && `is-${look}`, row === Math.min(rows.length - 1, Math.max(0, beat - 2)) && 'is-now'].filter(Boolean).join(' ')}><dt>{label}</dt><dd>{result}</dd></div>
            ))}
          </dl>
        )}
      </div>
    </div>
  ))
}
