import { rich } from './rich.jsx'
import { openSource } from '../data/team.js'
import Button from './Button.jsx'
import Solid from './Solid.jsx'
import Visual from './visuals/Visual.jsx'

export default function OpenSource({ id, content = openSource }) {
  const { title, body, reasons, cta, href } = content
  return (
    <Visual id={id} title={title} body={body}>
      <ul className="reasons">
        {reasons.map(({ shape, picture, name, text }) => (
          <li key={name}><span className="tile">{picture ?? <Solid id={shape} />}</span><h3>{name}</h3><p>{rich(text)}</p></li>
        ))}
      </ul>
      {cta && <Button href={href} arrow>{cta}</Button>}
    </Visual>
  )
}
