import Picture from '../components/visuals/Picture.jsx'
import Visual from '../components/visuals/Visual.jsx'
import { blips, drawRadar } from './scenes/tiles.js'

export default function Radar() {
  return (
    <Visual id="radar" title="Most serious in the middle." body="A sample app’s problems. The closer one is to the centre, ==the sooner to fix it==.">
      <div className="radar">
        <div><Picture draw={drawRadar} fps={30} /></div>
        <ol>{blips.map(({ name, level }) => <li key={name} className={level === 'Critical' ? 'is-critical' : undefined}><b>{name}</b><span>{level}</span></li>)}</ol>
      </div>
    </Visual>
  )
}
