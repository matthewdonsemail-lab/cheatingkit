import Icon from './Icon.jsx'
import PixelMark from './PixelMark.jsx'

// The site's floating header, with the wizard's steps where the links go.
// The last step has nothing left to follow, so its buttons get the room.
// through: how many steps are behind us, with a part step while reading.
// children: buttons for this step, beside the X.
export default function WizardBar({ brand, names, stage, through, onClose, children }) {
  return (
    <header className="site-header wizard-bar">
      <div className="header-bar">
        <span className="wordmark">{brand}</span>
        {stage < names.length - 1 && <ol aria-label="Steps">
          {names.map((name, index) => <li key={name} className={index < stage ? 'is-done' : undefined} aria-current={index === stage ? 'step' : undefined}>{index < stage && <PixelMark shape="tick" />}{name}</li>)}
        </ol>}
        {stage < names.length - 1 && <small className="wizard-count" aria-hidden="true">{stage + 1} of {names.length}</small>}
        <div className="header-actions">{children}<button type="button" className="button button-outline wizard-close" aria-label="Close" title="Close" onClick={onClose}><Icon name="close" /></button></div>
      </div>
      <i className="wizard-through" style={{ transform: `scaleX(${through / names.length})` }} />
    </header>
  )
}
