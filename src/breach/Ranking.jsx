import { useTimeline } from '../components/visuals/useTimeline.js'
import Visual from '../components/visuals/Visual.jsx'

const EACH = 2.4 // seconds for each thing we learn

// A list that reorders itself as each thing we know is taken into account.
export default function Ranking({ id, title, body, phases, people }) {
  const { ref, t } = useTimeline(phases.length * EACH + 2.5)
  const phase = Math.min(phases.length - 1, Math.floor(t / EACH))
  const done = t > (phases.length - 1) * EACH + 0.9
  const order = people.map((_, n) => n).sort((a, b) => people[b].scores[phase] - people[a].scores[phase])
  return (
    <Visual id={id} title={title} body={body}>
      <div className="ranking" ref={ref}>
        <ol className="ranking-asks">{phases.map((name, n) => <li key={name} className={n <= phase ? 'is-on' : undefined}>{name}</li>)}</ol>
        <div className="ranking-rows" style={{ '--count': people.length }} role="img" aria-label="A sample team. The engineer ends up first, because they can reach production.">
          {people.map(({ name, scores, note }, n) => (
            <div key={name} className={done && order[0] === n ? 'is-first' : undefined} style={{ '--place': order.indexOf(n), '--score': scores[phase] / 100 }}>
              <span>{order.indexOf(n) + 1}</span><b>{name}</b><i /><small>{done ? note : ''}</small>
            </div>
          ))}
        </div>
      </div>
    </Visual>
  )
}
