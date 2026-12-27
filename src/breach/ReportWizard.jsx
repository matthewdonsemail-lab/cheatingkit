import { useEffect, useRef, useState } from 'react'
import CheckOutline from '../components/CheckOutline.jsx'
import { contact } from '../data/links.js'
import { enter, getReport, leave, SAVE } from './reportApi.js'
import { errors, outline } from './reportCopy.js'
import EnterStep from './EnterStep.jsx'
import Scene from './Scene.jsx'
import WizardBar from './WizardBar.jsx'

const BLANK = { website: '', code: '' }
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
const beat = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)

// view: enter, checking or full. The exposure is already computed, so there is no live run: a matching
// (website, code) pair opens straight into the full report.
const STAGE = { plan: 0, enter: 0, checking: 0, full: 1 }

// asked: { site } or { file } from the front page's input. It opens on the outline of the steps, and is sent nowhere.
export default function ReportWizard({ asked, open, session, onClose, onSession }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [view, setView] = useState('enter')
  const [form, setForm] = useState(BLANK)
  const [problem, setProblem] = useState(null)
  const [report, setReport] = useState('')

  const back = (why) => { setProblem(why); setReport(''); onSession({}); setView('enter') }

  const showReport = async () => {
    setProblem(null)
    try {
      // the report scrolls under the header, so the report's own header isn't needed
      setReport((await getReport()).replace('</head>', '<style>.top{display:none}</style></head>'))
      onSession({ signedIn: true })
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

  const finish = () => { leave().catch(() => {}); back(null); onClose() }

  // Carry on from a session the server still holds, e.g. after a refresh.
  useEffect(() => {
    const element = dialog.current
    if (!open) { if (element.open) element.close(); return }
    if (!element.open) element.showModal()
    if (asked) { setView('plan'); return }
    if (view === 'plan') setView('enter')
    if ((view === 'enter' || view === 'plan') && session.signedIn) showReport()
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const busy = view === 'checking'
  useEffect(() => { if (open && !busy) heading.current?.focus() }, [open, view, busy])

  const title = { plan: outline.title, enter: 'Open your report.', checking: 'Open your report.', full: 'Your exposure report.' }[view]

  return (
    <dialog ref={dialog} className={`wizard is-${view}`} aria-labelledby="wizard-title" onClose={onClose}>
      <WizardBar names={view === 'plan' ? outline.steps.map(({ short }) => short) : undefined} stage={STAGE[view]} through={STAGE[view] + 1} onClose={onClose}>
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
          {view === 'plan' && asked && <CheckOutline asked={asked} words={outline} contact={contact} onCode={() => { setForm({ ...BLANK, website: asked.site || '' }); setProblem(null); setView('enter') }} />}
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
