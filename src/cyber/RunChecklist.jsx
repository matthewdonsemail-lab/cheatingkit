import PixelMark from '../components/PixelMark.jsx'
import { steps } from './reportCopy.js'

const marks = { running: 'spin', done: 'tick', skipped: 'dash' }
const parts = [['Read earlier', steps.filter((step) => step.earlier)], ['Doing now', steps.filter((step) => !step.earlier)]]

// The run as a checklist. at: { [step]: { state, count, ... } }, filled in as the server's lines arrive.
// Only what the server is doing at that moment spins, and it says which part it is at.
export default function RunChecklist({ at }) {
  return parts.map(([title, list]) => (
    <section key={title} className="run-part">
      <h3>{title}</h3>
      <ol className="run-list">
        {list.map((step) => {
          const { state = 'next', ...more } = at[step.id] || {}
          const says = typeof step[state] === 'function' ? step[state](more) : step[state]
          return (
            <li key={step.id} className={`is-${state}`} aria-current={state === 'running' ? 'step' : undefined}>
              <i>{marks[state] && <PixelMark shape={marks[state]} />}</i>
              <b>{step.name}</b>
              {says && <span key={says}>{says}</span>}
            </li>
          )
        })}
      </ol>
    </section>
  ))
}
