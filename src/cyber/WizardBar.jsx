import Icon from './Icon.jsx'
import Pixels from './Pixels.jsx'
import { stages } from './reportCopy.js'

// The site's floating header, with the wizard's steps where the links go.
// The full report has no steps left, so its buttons get the room.
// through: how many steps are behind us, with a part step while reading.
// children: buttons for this step, beside the X.
export default function WizardBar({ stage, through, onClose, children }) {
  return (
    <header className="site-header wizard-bar">
      <div className="header-bar">
        <span className="wordmark">cheatingkit</span>
        {stage < stages.length - 1 && <ol aria-label="Steps">
          {stages.map((name, index) => <li key={name} className={index < stage ? 'is-done' : undefined} aria-current={index === stage ? 'step' : undefined}>{index < stage && <Pixels shape="tick" />}{name}</li>)}
        </ol>}
        <div className="header-actions">{children}<button type="button" className="button button-outline wizard-close" aria-label="Close" title="Close" onClick={onClose}><Icon name="close" /></button></div>
      </div>
      <i className="wizard-through" style={{ transform: `scaleX(${through / stages.length})` }} />
    </header>
  )
}
