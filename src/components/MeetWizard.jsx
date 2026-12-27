import { useEffect, useRef, useState } from 'react'
import { both, calendar, heard, windowOf, words } from '../data/meeting.js'
import Backers from './Backers.jsx'
import { Arrow } from './Button.jsx'
import { meetFlow } from './flows.js'
import { proof } from './funds/logos.js'
import { rich } from './rich.jsx'
import { faces } from './team/photos.js'
import { useFlow } from './useFlow.js'
import { track } from './track.js'
import WizardBar from './WizardBar.jsx'
import WizardScene from './WizardScene.jsx'
import { calendar as month, talk } from './wizardScenes.js'

// Booking a call with us, in three steps: your call, pick a time, booked. Every link to #meet opens it (contact in data/links.js),
// also from inside another wizard. The time is picked in Calendly's own window. brand: whose page it is on.
const HASH = '#meet'
const SLOW = 12000 // ms without a word from the calendar before we offer it on its own page
const scenes = { about: talk(['can we talk', 'talk?'], ['yes we can', 'yes']), pick: month(false), booked: month(true) }
const stages = ['about', 'pick', 'booked']

export default function MeetWizard({ brand }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const frame = useRef(null)
  const [open, setOpen] = useState(false)
  const [{ view }, go] = useFlow(meetFlow)
  const [state, setState] = useState('loading') // of the calendar: loading, open or slow

  useEffect(() => {
    const look = () => { if (window.location.hash === HASH) setOpen(true) }
    look()
    window.addEventListener('hashchange', look)
    return () => window.removeEventListener('hashchange', look)
  }, [])
  useEffect(() => { if (open) dialog.current.showModal() }, [open])
  useEffect(() => { if (open) track(view === 'booked' ? 'call_booked' : 'call_step', { step: view }) }, [open, view])
  useEffect(() => { if (open) heading.current?.focus() }, [open, view])
  useEffect(() => {
    if (!open || view !== 'pick') return
    setState('loading')
    const late = setTimeout(() => setState('slow'), SLOW)
    const listen = (event) => {
      const said = heard(event, frame.current?.contentWindow)
      if (!said) return
      clearTimeout(late)
      if (said === 'booked') go('BOOKED')
      else setState('open')
    }
    window.addEventListener('message', listen)
    return () => { clearTimeout(late); window.removeEventListener('message', listen) }
  }, [open, view])

  const close = () => {
    if (window.location.hash === HASH) window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setOpen(false)
    go('DONE')
  }
  const stage = stages.indexOf(view)
  const card = {
    about: { title: 'Your call', rows: [['How long', `${calendar.minutes} minutes`], ['Where', calendar.place], ['With', both]] },
    booked: { title: 'Your call', rows: [['Booked', 'Yes', 'ok'], ['Invitation', 'Sent', 'ok']] },
  }[view]

  return (
    <dialog ref={dialog} className={`wizard meet${view === 'pick' ? ' is-picking' : ''}`} aria-labelledby="meet-title" onClose={close} data-lenis-prevent>
      {open && (
        <>
          <WizardBar brand={brand} names={words.stages} stage={stage} through={stage + 1} onClose={() => dialog.current.close()} />
          <div className="wizard-body">
            <WizardScene key={view} scene={scenes[view]} again={view === 'booked' ? undefined : 7} card={card} />
            <div className="wizard-text is-offer">
              <h2 id="meet-title" ref={heading} tabIndex={-1} className={view === 'pick' ? 'sr-only' : undefined}>{words[view]}</h2>
              {view === 'about' && (
                <>
                  <div className="meet-host"><div className="meet-photos">{calendar.hosts.map((name) => <img key={name} src={faces[name]} alt="" />)}</div><p>{rich(words.why)}</p></div>
                  <dl className="wizard-facts meet-facts">
                    <div><dt>How long</dt><dd>{calendar.minutes} minutes</dd></div>
                    <div><dt>Where</dt><dd>{calendar.place}</dd></div>
                  </dl>
                  <div className="button-row"><button type="button" className="button button-solid" onClick={() => go('NEXT')}>{words.next}<Arrow /></button></div>
                  <small className="meet-kept">{words.kept}</small>
                  <Backers proof={proof} />
                </>
              )}
              {view === 'pick' && (
                <>
                  {state !== 'open' && (
                    <div className="meet-wait">
                      <p role="status">{state === 'slow' ? words.slow : words.loading}</p>
                      {state === 'slow' && <a className="button button-solid" href={calendar.page} target="_blank" rel="noreferrer">{words.outside}<Arrow /></a>}
                    </div>
                  )}
                  <iframe ref={frame} className={state === 'open' ? 'is-open' : undefined} src={windowOf(window.location.hostname)} title={words.pick} />
                </>
              )}
              {view === 'booked' && (
                <>
                  <p role="status">{words.invite}</p>
                  <dl className="wizard-facts">
                    <div><dt>How long</dt><dd>{calendar.minutes} minutes</dd></div>
                    <div><dt>Where</dt><dd>{calendar.place}</dd></div>
                    <div><dt>With</dt><dd>{calendar.hosts.join(' and ')}</dd></div>
                  </dl>
                  <div className="button-row"><button type="button" className="button button-solid" onClick={() => dialog.current.close()}>{words.done}</button></div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
