import Picture from '../components/visuals/Picture.jsx'
import Visual from '../components/visuals/Visual.jsx'
import { rich } from '../components/rich.jsx'
import { drawIntake } from './scenes/intake.js'

// Where the list comes from: the picture, a step under each part of it, and what is in our database and what isn't.
export default function HowWeGetIt({ id, title, body, steps, held, next }) {
  return (
    <Visual id={id} title={title} body={body}>
      <div className="intake">
        <div className="intake-picture"><Picture draw={drawIntake} scale={1 / 3} /></div>
        <ol>{steps.map(([name, text], n) => <li key={name}><span aria-hidden="true">{n + 1}</span><h3>{name}</h3><p>{rich(text)}</p></li>)}</ol>
        <div className="intake-held">{held.map(({ name, items }, n) => <div key={name} className={n ? undefined : 'is-in'}><h3>{name}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></div>)}</div>
        <p className="intake-next">{rich(next)}</p>
      </div>
    </Visual>
  )
}
