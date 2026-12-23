import { useRef } from 'react'
import Button from '../components/Button.jsx'
import { rich } from '../components/rich.jsx'
import { useCanvasLoop } from '../components/useCanvasLoop.js'
import { drawBox } from './scenes/box.js'

// "Every app ships more than you think": the box, two labels and three points.
export default function InsideBox({ id, content }) {
  const ref = useRef(null)
  useCanvasLoop(ref, drawBox, { scale: 1 / 2, fps: 30 })
  const { title, body, notes, points, cta, href } = content
  return (
    <section className="globe inside-box" id={id}>
      <div className="wrap">
        <header><h2>{title}</h2><p>{rich(body)}</p></header>
        <div className="globe-view">
          <canvas ref={ref} aria-hidden="true" />
          {notes.map(([name, text]) => <p key={name} className="globe-note"><b>{name}</b>{text}</p>)}
        </div>
        <ul className="handles">{points.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{rich(text)}</p></li>)}</ul>
        <div className="globe-end"><Button href={href} arrow>{cta}</Button></div>
      </div>
    </section>
  )
}
