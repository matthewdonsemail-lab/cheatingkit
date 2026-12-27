import { track } from '../components/track.js'
import { useEffect, useRef, useState } from 'react'
import { enter, getReport, leave, SAVE } from './reportApi.js'
import { errors, stages } from './reportCopy.js'
import EnterStep from './EnterStep.jsx'
import WizardBar from '../components/WizardBar.jsx'
import WizardScene from '../components/WizardScene.jsx'
import { breachFlow } from '../components/flows.js'
import { useFlow } from '../components/useFlow.js'
import { locked } from '../components/wizardScenes.js'

const closed = locked('your team')
const BLANK = { website: '', code: '' }
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
const beat = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)

// view: enter, checking or full. The exposure is already computed, so there is no live run: a matching
// (website, code) pair opens straight into the full report.
const STAGE = { enter: 0, checking: 0, full: 1 }

export default function ReportWizard({ open, session, onClose, onSession }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [{ view }, go] = useFlow(breachFlow)
  const [form, setForm] = useState(BLANK)
  const [problem, setProblem] = useState(null)
  const [report, setReport] = useState('')

  const back = (why) => { setProblem(why); setReport(''); onSession({}); go('SIGNED_OUT') }

  const showReport = async () => {
    setProblem(null)
    try {
      // the report scrolls under the header, so the report's own header isn't needed
      setReport((await getReport()).replace('</head>', '<style>.top{display:none}</style></head>'))
      onSession({ signedIn: true })
      go('OPENED')
    } catch (error) {
      if (error.message === 'signIn') back('signIn')
      else { setProblem(error.message); go('REFUSED') }
    }
  }

  const submit = async () => {
    setProblem(null)
    go('SEND')
    try {
      const [answer] = await Promise.allSettled([enter(form.website, form.code), pause(beat() * 2)])
      if (answer.status === 'rejected') throw answer.reason
      setForm(BLANK)
      await showReport()
    } catch (error) {
      setProblem(error.message)
      go('REFUSED')
    }
  }

  const finish = () => { leave().catch(() => {}); back(null); onClose() }

  // Carry on from a session the server still holds, e.g. after a refresh.
  useEffect(() => {
    const element = dialog.current
    if (!open) { if (element.open) element.close(); return }
    if (!element.open) element.showModal()
    if (view === 'enter' && session.signedIn) showReport()
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (open) track('step_view', { step: view }) }, [open, view])
  const busy = view === 'checking'
  useEffect(() => { if (open && !busy) heading.current?.focus() }, [open, view, busy])

  const title = { enter: 'Open your report.', checking: 'Open your report.', full: 'Your exposure report.' }[view]

  return (
    <dialog ref={dialog} className={`wizard is-${view}`} aria-labelledby="wizard-title" onClose={onClose}>
      <WizardBar brand="breachkit" names={stages} stage={STAGE[view]} through={STAGE[view] + 1} onClose={onClose}>
        {view === 'full' && (
          <>
            <a className="button button-outline" href={SAVE} download>Save<span>a copy</span></a>
            <button type="button" className="button button-outline" onClick={finish}>Finish<span>and sign out</span></button>
          </>
        )}
      </WizardBar>
      <div className="wizard-body">
        {view !== 'full' && <WizardScene scene={closed} again={7} card={{ title: 'Your report', rows: [['Your website', form.website ? 'Added' : 'Needed', form.website && 'ok'], ['Access code', form.code ? 'Added' : 'Needed', form.code && 'ok']] }} />}
        <div className="wizard-text is-offer">
          <h2 id="wizard-title" className={view === 'full' ? 'sr-only' : undefined} ref={heading} tabIndex={-1}>{title}</h2>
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
