import { useEffect, useRef, useState } from 'react'
import { Arrow } from '../components/Button.jsx'
import EnterStep from './EnterStep.jsx'
import { enter, getReport, getSummary, leave, run, SAVE } from './reportApi.js'
import { errors, steps } from './reportCopy.js'
import RunChecklist from './RunChecklist.jsx'
import SendToAgent from './SendToAgent.jsx'
import ShapeScene from './ShapeScene.jsx'
import SummaryStep from './SummaryStep.jsx'
import WizardBar from './WizardBar.jsx'

const BLANK = { website: '', code: '' }
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
const beat = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)

// view: enter, checking, reading, stopped, summary or full.
const STAGE = { enter: 0, checking: 0, reading: 1, stopped: 1, summary: 2, full: 3 }

export default function ReportWizard({ open, session, onClose, onSession }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [view, setView] = useState('enter')
  const [form, setForm] = useState(BLANK)
  const [dns, setDns] = useState(false)
  const [problem, setProblem] = useState(null)
  const [progress, setProgress] = useState({ at: {}, percent: 0 })
  const [summary, setSummary] = useState(null)
  const [report, setReport] = useState('')

  const back = (why) => { setProblem(why); setSummary(null); setReport(''); onSession({}); setView('enter') }
  const showSummary = async () => {
    setSummary(await getSummary())
    onSession({ signedIn: true, ready: true })
    setView('summary')
  }
  const showReport = async () => {
    setProblem(null)
    try {
      // the report scrolls under the header, so the report's own header isn't needed
      setReport((await getReport()).replace('</head>', '<style>.top{display:none}</style></head>'))
      setView('full')
    } catch (error) {
      if (error.message === 'signIn') back('signIn')
      else setProblem(error.message)
    }
  }
  const read = async () => {
    setProgress({ at: {}, percent: 0 })
    setView('reading')
    try {
      await run(async ({ step, state, percent, count }) => {
        setProgress((old) => ({ at: { ...old.at, [step]: { state, count } }, percent }))
        if (state === 'running') await pause(beat()) // the steps are quick; hold each one long enough to read
      })
      onSession({ signedIn: true, ready: true })
    } catch (error) {
      if (error.message === 'signIn') back('signIn')
      else { setProblem(error.message); setView('stopped') }
    }
  }
  const opened = () => {
    setForm(BLANK)
    setProblem(null)
    onSession({ signedIn: true })
    return read()
  }
  const submit = async () => {
    setProblem(null)
    setView('checking')
    try {
      const [answer] = await Promise.allSettled([enter(form.website, form.code), pause(beat() * 2)])
      if (answer.status === 'rejected') throw answer.reason
      await opened()
    } catch (error) {
      setProblem(error.message)
      setView('enter')
    }
  }
  const finish = () => { leave().catch(() => {}); back(null); onClose() }

  // Opening carries on from a session the server still holds, for example after a refresh.
  useEffect(() => {
    const element = dialog.current
    if (!open) { if (element.open) element.close(); return }
    if (!element.open) element.showModal()
    if (view !== 'enter') return
    if (session.ready) showSummary().catch((error) => back(error.message))
    else if (session.signedIn) read()
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const busy = view === 'checking'
  useEffect(() => { if (open && !busy) heading.current?.focus() }, [open, view, busy])

  const now = steps.find(({ id }) => progress.at[id]?.state === 'running')
  const ready = progress.at.all?.state === 'done'
  const scene = {
    enter: { shape: 'message', card: { title: dns ? 'Your domain' : 'Our message to you', rows: [['Your website', form.website ? 'Added' : 'Needed', form.website && 'ok'], dns ? ['DNS record', 'Needed'] : ['Access code', form.code ? 'Added' : 'Needed', form.code && 'ok']] } },
    checking: { shape: 'vault', card: { title: 'Checking', rows: [['Website and code', 'Checking']] } },
    reading: { shape: ready ? 'report' : 'app' },
    stopped: { shape: 'app' },
    summary: { shape: 'report', card: { title: 'Your report', rows: [['Summary', 'Open', 'ok'], ['Exact places', 'Next']] } },
  }[view]
  const title = {
    enter: 'Open your report.', checking: 'Open your report.', reading: 'What we found.', stopped: 'We had to stop.',
    summary: summary?.name, full: 'Your full report.',
  }[view]

  return (
    <dialog ref={dialog} className={`wizard is-${view}`} aria-labelledby="wizard-title" onClose={onClose}>
      <WizardBar stage={STAGE[view]} through={STAGE[view] + (view === 'reading' ? progress.percent / 100 : 1)} onClose={onClose}>
        {view === 'full' && (
          <>
            <button type="button" className="button button-outline" onClick={() => setView('summary')}>Back<span>to summary</span></button>
            <a className="button button-outline" href={SAVE} download>Save<span>a copy</span></a>
            <SendToAgent />
          </>
        )}
      </WizardBar>
      <div className="wizard-body">
        {scene && <ShapeScene {...scene} />}
        <div className="wizard-text">
          <h2 id="wizard-title" className={view === 'full' ? 'sr-only' : undefined} ref={heading} tabIndex={-1}>{title}</h2>
          {(view === 'enter' || busy) && (
            <EnterStep dns={dns} setDns={setDns} form={form} setForm={setForm} problem={problem} busy={busy} onSubmit={submit} onOpened={opened} />
          )}
          {view === 'reading' && (
            <>
              <p>These are the results we already have. The only thing we open now is your front page, for a picture.</p>
              <RunChecklist at={progress.at} />
              <p className="sr-only" role="status">{now ? `Reading: ${now.name}` : ready ? 'Your report is ready.' : ''}</p>
              {ready && <div className="button-row"><button type="button" className="button button-solid" onClick={() => showSummary().catch((error) => back(error.message))} autoFocus>See the summary<Arrow /></button></div>}
            </>
          )}
          {view === 'stopped' && (
            <>
              <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>
              <div className="button-row"><button type="button" className="button button-solid" onClick={read}>Try again<Arrow /></button></div>
            </>
          )}
          {view === 'summary' && (
            <>
              <p>We {summary.looked}. This is the outline. The full report has the exact places and fixes.</p>
              <SummaryStep summary={summary} />
              {problem && <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>}
              <div className="button-row"><button type="button" className="button button-solid" onClick={showReport}>See the full report<Arrow /></button><button type="button" className="button button-outline" onClick={finish}>Finish and sign out</button></div>
            </>
          )}
          {view === 'full' && <iframe srcDoc={report} title={`Full security report for ${summary?.name}`} sandbox="allow-popups allow-popups-to-escape-sandbox" />}
        </div>
      </div>
    </dialog>
  )
}
