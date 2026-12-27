import { useEffect, useRef, useState } from 'react'
import { Arrow } from '../components/Button.jsx'
import CheckOutline from '../components/CheckOutline.jsx'
import CheckStep from '../components/CheckStep.jsx'
import EmailStep from '../components/EmailStep.jsx'
import KeepCode from '../components/KeepCode.jsx'
import { contact } from '../data/links.js'
import { checkEmail, enter, getReport, leave, lookAtCheck, openCheck, SAVE, startCheck, startEmail } from './reportApi.js'
import { checkStep, comeBack, emailStep, errors, outline } from './reportCopy.js'
import EnterStep from './EnterStep.jsx'
import Scene from './Scene.jsx'
import WizardBar from './WizardBar.jsx'

const BLANK = { website: '', code: '' }
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
const beat = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)

// view: enter, checking or full. The exposure is already computed, so there is no live run: a matching
// (website, code) pair opens straight into the full report.
// plan, email, check and keep come before that for somebody who came by themselves.
const STAGE = { plan: 0, email: 1, check: 2, keep: 2, enter: 0, checking: 0, full: 1 }
const AHEAD = ['plan', 'email', 'check', 'keep']

// asked: { site } or { file } from the front page's input. It opens on the outline of the steps.
export default function ReportWizard({ asked, open, session, onClose, onSession }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [view, setView] = useState('enter')
  const [form, setForm] = useState(BLANK)
  const [problem, setProblem] = useState(null)
  const [report, setReport] = useState('')
  const [isRead, setIsRead] = useState(false)
  const [keep, setKeep] = useState(null) // the code they come back with, and its last day

  const back = (why) => { setProblem(why); setReport(''); onSession({ inbound: session.inbound, confirmed: session.confirmed, checks: session.checks }); setView('enter') }

  const showReport = async () => {
    setProblem(null)
    try {
      // the report scrolls under the header, so the report's own header isn't needed
      setReport((await getReport()).replace('</head>', '<style>.top{display:none}</style></head>'))
      onSession({ ...session, signedIn: true })
      setView('full')
    } catch (error) {
      if (error.message === 'signIn') back('signIn')
      else { setProblem(error.message); setView('enter') }
    }
  }

  const submit = async () => {
    setProblem(null)
    setView('checking')
    try {
      const [answer] = await Promise.allSettled([enter(form.website, form.code), pause(beat() * 2)])
      if (answer.status === 'rejected') throw answer.reason
      setForm(BLANK)
      await showReport()
    } catch (error) {
      setProblem(error.message)
      setView('enter')
    }
  }

  const finish = () => { leave().catch(() => {}); setKeep(null); back(null); onClose() }

  // Carry on from a session the server still holds, e.g. after a refresh.
  useEffect(() => {
    const element = dialog.current
    if (!open) { if (element.open) element.close(); return }
    if (!element.open) element.showModal()
    if (asked) { setView('plan'); return }
    if (AHEAD.includes(view)) setView('enter')
    if ((view === 'enter' || AHEAD.includes(view)) && session.signedIn) showReport()
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const busy = view === 'checking'
  useEffect(() => { if (open && !busy) heading.current?.focus() }, [open, view, busy])

  const title = { plan: outline.title, email: emailStep.title, check: isRead ? checkStep.titleReady : checkStep.title, keep: comeBack.title, enter: 'Open your report.', checking: 'Open your report.', full: 'Your exposure report.' }[view]

  return (
    <dialog ref={dialog} className={`wizard is-${view}`} aria-labelledby="wizard-title" onClose={onClose}>
      <WizardBar names={AHEAD.includes(view) ? outline.steps.map(({ short }) => short) : undefined} stage={STAGE[view]} through={STAGE[view] + 1} onClose={onClose}>
        {view === 'full' && (
          <>
            <a className="button button-outline" href={SAVE} download>Save<span>a copy</span></a>
            <button type="button" className="button button-outline" onClick={finish}>Finish<span>and sign out</span></button>
          </>
        )}
      </WizardBar>
      <div className="wizard-body">
        {view !== 'full' && <Scene />}
        <div className="wizard-text">
          <h2 id="wizard-title" className={view === 'full' ? 'sr-only' : undefined} ref={heading} tabIndex={-1}>{title}</h2>
          {view === 'plan' && asked && <CheckOutline asked={asked} words={outline} contact={contact} onCode={() => { setForm({ ...BLANK, website: asked.site || '' }); setProblem(null); setView('enter') }} onEmail={session.inbound ? () => setView('email') : undefined} canStart={Boolean(session.checks)} />}
          {view === 'email' && asked && <EmailStep asked={asked} confirmed={session.confirmed} words={emailStep} errors={errors} start={startEmail} check={checkEmail} onConfirmed={(confirmed) => onSession({ ...session, confirmed })} onGo={session.checks ? () => { setIsRead(false); setView('check') } : undefined} contact={contact} />}
          {view === 'check' && asked && <CheckStep site={asked.site} words={checkStep} errors={errors} start={startCheck} look={lookAtCheck} onReady={setIsRead} onOpen={async () => { setKeep(await openCheck()); setView('keep') }} contact={contact} />}
          {view === 'keep' && keep && (
            <>
              <p>{comeBack.why}</p>
              <KeepCode keep={keep} words={comeBack} />
              <div className="button-row"><button type="button" className="button button-solid" onClick={showReport}>{comeBack.go}<Arrow /></button></div>
            </>
          )}
          {(view === 'enter' || busy) && (
            <EnterStep form={form} setForm={setForm} problem={problem} busy={busy} onSubmit={submit} />
          )}
          {view === 'full' && <iframe srcDoc={report} title="Your breach-exposure report" sandbox="allow-popups allow-popups-to-escape-sandbox" />}
          {problem && view === 'full' && <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>}
        </div>
      </div>
    </dialog>
  )
}
