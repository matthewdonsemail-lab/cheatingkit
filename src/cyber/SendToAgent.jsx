import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { getFixes } from './reportApi.js'

// Windows browsers drop app links longer than about 2,000 characters.
const LONGEST = 2000
const PASTE = 'Fix the security issues in this project. The full list is on my clipboard, and I will paste it here:\n\n'
const link = (start, fixes) => {
  const whole = start + encodeURIComponent(fixes)
  return whole.length <= LONGEST ? whole : start + encodeURIComponent(PASTE)
}
// Each agent's own link. Claude Code and Codex put the task in the message box and wait for you to
// send it. Hermes's link only opens the app.
const agents = [
  { name: 'Claude Code', icon: 'claudeCode', open: (fixes) => link('claude-cli://open?q=', fixes) },
  { name: 'Codex', icon: 'codex', open: (fixes) => link('codex://new?prompt=', fixes) },
  { name: 'Hermes', icon: 'hermes', open: () => 'hermes://launch' },
]

export default function SendToAgent() {
  const root = useRef(null)
  const [open, setOpen] = useState(false)
  const [fixes, setFixes] = useState('')
  const [note, setNote] = useState('')
  // Fetched ahead: a browser only lets a click copy straight away.
  useEffect(() => { getFixes().then(setFixes, () => setNote('We couldn’t load the fixes. Go back to the summary and try again.')) }, [])

  const send = async (name) => {
    try {
      await navigator.clipboard.writeText(fixes)
      setNote(`Fixes copied. Open ${name} in your project, paste them and send.`)
    } catch {
      setNote('Your browser blocked the copy. Use “Save a copy” and give your agent that file.')
    }
  }
  const leave = (event) => { if (!root.current.contains(event.relatedTarget)) setOpen(false) }
  const escape = (event) => {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault() // close the menu, not the report
    setOpen(false)
  }
  return (
    <div className={`send${open ? ' is-open' : ''}`} ref={root} onBlur={leave} onKeyDown={escape}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)} onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}>
      <button type="button" className="button button-solid" aria-expanded={open} aria-controls="send-menu" onClick={() => setOpen(true)}>Send to Agent<Icon name="chevron" /></button>
      <div className="send-menu" id="send-menu">
        <div className="send-card">
          <p>Your agent gets every fix in this report.</p>
          {agents.map(({ name, icon, open: href }) => (
            <a key={name} href={fixes ? href(fixes) : undefined} aria-disabled={!fixes} onClick={() => fixes && send(name)}><Icon name={icon} />{name}</a>
          ))}
          <p role="status">{note || 'Pick one to copy the fixes and open it.'}</p>
        </div>
      </div>
    </div>
  )
}
