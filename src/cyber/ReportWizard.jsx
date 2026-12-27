import { useEffect, useRef, useState } from 'react'
import { Arrow } from '../components/Button.jsx'
import CheckOutline from '../components/CheckOutline.jsx'
import CheckStep from '../components/CheckStep.jsx'
import EmailStep from '../components/EmailStep.jsx'
import { contact } from '../data/links.js'
import EnterStep from './EnterStep.jsx'
import PayStep from './PayStep.jsx'
import PayTour from './PayTour.jsx'
import { billing, checkEmail, checkPayment, enter, getReport, getSession, getSummary, leave, lookAtCheck, openCheck, run, SAVE, startCheck, startEmail } from './reportApi.js'
import { checkStep, emailStep, errors, outline, steps } from './reportCopy.js'
import RunChecklist from './RunChecklist.jsx'
import SendToAgent from './SendToAgent.jsx'
import ShapeScene from './ShapeScene.jsx'
import SummaryStep from './SummaryStep.jsx'
import WizardBar from './WizardBar.jsx'

const BLANK = { website: '', code: '' }
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
const beat = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)

// view: enter, checking, reading, stopped, summary, pay, paying or full. Without a paywall the server says nothing about paying,
// and pay and paying never come up.
const STAGE = { plan: 0, email: 1, check: 2, enter: 0, checking: 0, reading: 1, stopped: 1, summary: 2, pay: 2, paying: 2, full: 3 }

const AHEAD = ['plan', 'email', 'check'] // before there is anything to read

// came: 'yes' or 'no' when the visitor just came back from Stripe's page.
// asked: { site } or { file } from the front page's input. It opens on the outline of the steps, and is sent nowhere.
export default function ReportWizard({ asked, open, session, came, onClose, onSession }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [view, setView] = useState('enter')
  const [form, setForm] = useState(BLANK)
  const [dns, setDns] = useState(false)
  const [problem, setProblem] = useState(null)
  const [progress, setProgress] = useState({ at: {}, percent: 0 })
  const [summary, setSummary] = useState(null)
  const [report, setReport] = useState('')
  const [own, setOwn] = useState(false) // they came by themselves, so there is no message of ours to answer
  const [checkAt, setCheckAt] = useState('') // how far their check is: going, late, notRead or ready
  const isRead = checkAt === 'ready'
  const pay = session.pay
  const locked = Boolean(pay && !pay.paid)

  const back = (why) => { setProblem(why === 'signIn' && own ? 'signInAgain' : why); setSummary(null); setReport(''); onSession({ inbound: session.inbound, confirmed: session.confirmed, checks: session.checks }); setView('enter') }
  const showSummary = async () => {
    setSummary(await getSummary())
    onSession(await getSession())
    setView('summary')
  }
  const showReport = async () => {
    setProblem(null)
    try {
      // the report scrolls under the header, so the report's own header isn't needed
      setReport((await getReport()).replace('</head>', '<style>.top{display:none}html{scrollbar-width:none}</style></head>'))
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
      onSession(await getSession())
    } catch (error) {
      if (error.message === 'signIn') back('signIn')
      else { setProblem(error.message); setView('stopped') }
    }
  }
  // Back from Stripe. Its message to our server can take a moment, so ask a few times.
  const paid = async () => {
    setProblem(null)
    setView('paying')
    try {
      for (let tries = 0; tries < 4; tries += 1) {
        if (tries) await pause(2000)
        const { pay: now } = await checkPayment()
        onSession({ ...session, pay: now })
        if (now.paid) return session.ready ? await showSummary() : await read()
      }
      setProblem('notPaidYet')
    } catch (error) {
      if (error.message === 'signIn') back('signIn')
      else setProblem(error.message)
    }
  }
  const stale = async () => {
    try {
      const now = await getSession()
      onSession(now)
      if (!now.signedIn) back('signIn')
      else if (now.pay?.paid) await showSummary()
    } catch (error) { setProblem(error.message) }
  }
  const toBilling = () => billing().then(({ url }) => window.location.assign(url), (error) => setProblem(error.message))
  const opened = () => {
    setForm(BLANK)
    setProblem(null)
    onSession({ ...session, signedIn: true })
    return read()
  }
  const submit = async () => {
    setProblem(null)
    setView('checking')
    try {
      const [answer] = await Promise.allSettled([enter(form.website, form.code, form.email), pause(beat() * 2)])
      if (answer.status === 'rejected') throw answer.reason
      await opened()
    } catch (error) {
      setProblem(error.message)
      if (error.message === 'emailNeeded') setForm((old) => ({ ...old, email: old.email || '' }))
      setView('enter')
    }
  }
  const finish = () => { leave().catch(() => {}); back(null); onClose() }

  // Opening carries on from a session the server still holds, for example after a refresh.
  useEffect(() => {
    const element = dialog.current
    if (!open) { if (element.open) element.close(); return }
    if (!element.open) element.showModal()
    if (asked) { setView('plan'); return }
    if (AHEAD.includes(view)) setView('enter')
    else if (view !== 'enter') return
    if (came === 'yes' && session.signedIn) paid()
    else if (session.ready) showSummary().catch((error) => back(error.message))
    else if (session.signedIn) read()
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const busy = view === 'checking'
  const canStart = Boolean(session.checks && asked?.site) // an uploaded file can't be sent yet
  useEffect(() => { if (open && !busy) heading.current?.focus() }, [open, view, busy])

  const now = steps.find(({ id }) => progress.at[id]?.state === 'running')
  const ready = progress.at.all?.state === 'done'
  const scene = {
    plan: { shape: 'app', card: { title: 'Your check', rows: [[asked?.file ? 'Your app' : 'Your website', 'Added', 'ok'], ['Your work email', 'Next'], ['Results', 'Last']] } },
    email: { shape: 'message', card: { title: 'Your work email', rows: [['Your domain', session.confirmed ? 'Confirmed' : 'Next', session.confirmed && 'ok'], ['Results', 'Last']] } },
    check: { shape: isRead ? 'report' : 'app', card: { title: 'Your check', rows: [['Your website', isRead ? 'Read' : checkAt === 'notRead' ? 'Not read' : 'Reading', isRead && 'ok'], ['Results', isRead ? 'Ready' : checkAt === 'notRead' ? 'None' : 'Next', isRead && 'ok']] } },
    enter: { shape: 'open', card: { title: dns ? 'Your domain' : 'Our message to you', rows: [['Your website', form.website ? 'Added' : 'Needed', form.website && 'ok'], dns ? ['DNS record', 'Needed'] : ['Access code', form.code ? 'Added' : 'Needed', form.code && 'ok']] } },
    checking: { shape: 'open', card: { title: 'Checking', rows: [['Website and code', 'Checking']] } },
    reading: { shape: ready ? 'report' : 'app' },
    stopped: { shape: 'app' },
    paying: { shape: 'report', card: { title: 'Your payment', rows: [['Stripe', problem ? 'Not yet' : 'Checking']] } },
    summary: { shape: 'report', card: { title: 'Your report', rows: [['Summary', 'Open', 'ok'], ['Exact places', 'Next']] } },
  }[view]
  const title = {
    plan: outline.title, email: emailStep.title, check: isRead ? checkStep.titleReady : checkAt === 'notRead' ? checkStep.titleNotRead : checkStep.title, enter: 'Open your report.', checking: 'Open your report.', reading: 'What we found.', stopped: 'We had to stop.',
    summary: summary?.name, pay: 'Open the whole report.', paying: 'Checking your payment.', full: locked ? 'Your report, locked.' : 'Your full report.',
  }[view]

  return (
    <dialog ref={dialog} className={`wizard is-${view}`} aria-labelledby="wizard-title" onClose={onClose}>
      <WizardBar names={AHEAD.includes(view) ? outline.steps.map(({ short }) => short) : undefined} stage={STAGE[view]} through={STAGE[view] + (view === 'reading' ? progress.percent / 100 : 1)} onClose={onClose}>
        {view === 'full' && (
          <>
            <button type="button" className="button button-outline" onClick={() => setView('summary')}>Back<span>to summary</span></button>
            {locked
              ? <button type="button" className="button button-solid" onClick={() => { setProblem(null); setView('pay') }}>{pay.state === 'pastDue' ? 'Pay to open it' : 'Open the whole report'}</button>
              : <><a className="button button-outline" href={SAVE} download>Save<span>a copy</span></a><SendToAgent /></>}
          </>
        )}
      </WizardBar>
      <div className="wizard-body">
        {view === 'pay' && <PayTour summary={summary} />}
        {scene && <ShapeScene {...scene} />}
        <div className="wizard-text">
          <h2 id="wizard-title" className={view === 'full' ? 'sr-only' : undefined} ref={heading} tabIndex={-1}>{title}</h2>
          {view === 'plan' && asked && <CheckOutline asked={asked} words={outline} contact={contact} onCode={() => { setForm({ ...BLANK, website: asked.site || '' }); setProblem(null); setView('enter') }} onEmail={session.inbound ? () => setView('email') : undefined} canStart={canStart} />}
          {view === 'email' && asked && <EmailStep asked={asked} confirmed={session.confirmed} words={emailStep} errors={errors} start={startEmail} check={checkEmail} onConfirmed={(confirmed) => onSession({ ...session, confirmed })} onGo={canStart ? () => { setCheckAt(''); setView('check') } : undefined} contact={contact} />}
          {view === 'check' && asked && (
            <CheckStep site={asked.site} words={checkStep} errors={errors} start={startCheck} contact={contact}
              look={lookAtCheck} onLook={setCheckAt} onOpen={async () => { await openCheck(); setOwn(true); await opened() }} />
          )}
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
              <p>We {summary.looked}. This is the outline. {locked ? 'If we found problems, the most urgent one is open to read. The rest of the report opens when you pay.' : 'The full report has the exact places and fixes.'}</p>
              <SummaryStep summary={summary} />
              {problem && <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>}
              <div className="button-row"><button type="button" className="button button-solid" onClick={showReport}>{locked ? 'See the report' : 'See the full report'}<Arrow /></button>{pay?.paid && <button type="button" className="button button-outline" onClick={toBilling}>Billing</button>}<button type="button" className="button button-outline" onClick={finish}>Finish and sign out</button></div>
            </>
          )}
          {view === 'pay' && <PayStep pay={pay} note={problem} onProblem={setProblem} onStale={stale} onBack={showReport} />}
          {view === 'paying' && (problem
            ? (
              <>
                <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>
                <div className="button-row"><button type="button" className="button button-solid" onClick={paid}>Check again<Arrow /></button><button type="button" className="button button-outline" onClick={() => (session.ready ? showSummary() : read())}>Back to the report</button></div>
              </>
            )
            : <p role="status">One moment. We’re asking Stripe.</p>)}
          {view === 'full' && <iframe srcDoc={report} title={`${locked ? 'Locked' : 'Full'} security report for ${summary?.name}`} sandbox="allow-popups allow-popups-to-escape-sandbox" />}
        </div>
      </div>
    </dialog>
  )
}
