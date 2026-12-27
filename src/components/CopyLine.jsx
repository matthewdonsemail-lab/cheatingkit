import { useState } from 'react'

// One value with a button that copies it.
export default function CopyLine({ label, value }) {
  const [status, setStatus] = useState('Copy')
  const copy = () => navigator.clipboard.writeText(value).then(() => setStatus('Copied'), () => setStatus('Select it'))
  return (
    <div className="wizard-copy">
      <span>{label}</span>
      <div className="install-command"><code tabIndex={0}>{value}</code><button type="button" onClick={copy} aria-label={`Copy the ${label.toLowerCase()}`}>{status}</button></div>
    </div>
  )
}
