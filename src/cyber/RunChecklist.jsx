import Pixels from './Pixels.jsx'
import { steps } from './reportCopy.js'

const marks = { running: 'spin', done: 'tick', skipped: 'dash' }

// The run as a checklist. at: { [step]: { state, count } }, filled in as the server's lines arrive.
// A line is written once, when its step ends, and never changes after that.
export default function RunChecklist({ at }) {
  return (
    <ol className="run-list">
      {steps.map((step) => {
        const { state = 'next', count = 0 } = at[step.id] || {}
        const found = state === 'done' ? step.done(count) : state === 'skipped' ? step.skipped : null
        return (
          <li key={step.id} className={`is-${state}`} aria-current={state === 'running' ? 'step' : undefined}>
            <i>{marks[state] && <Pixels shape={marks[state]} />}</i>
            <b>{step.name}</b>
            {found && <span>{found}</span>}
          </li>
        )
      })}
    </ol>
  )
}
