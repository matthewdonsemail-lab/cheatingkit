import { useEffect, useRef, useState } from 'react'
import { Arrow } from '../components/Button.jsx'
import CheckOutline from '../components/CheckOutline.jsx'
import CheckStep from '../components/CheckStep.jsx'
import EmailStep from '../components/EmailStep.jsx'
import KeepCode from '../components/KeepCode.jsx'
import { covers } from '../components/checkInput.js'
import { letter } from '../components/blockArt.js'
import WizardBar from '../components/WizardBar.jsx'
import WizardScene from '../components/WizardScene.jsx'
import { locked } from '../components/wizardScenes.js'
import { contact } from '../data/links.js'
import { useFlow } from '../components/useFlow.js'
import { checkFlow } from './checkFlow.js'
import EnterStep from './EnterStep.jsx'
import PayStep from './PayStep.jsx'
import PayTour from './PayTour.jsx'
import { atPayment, billing, checkEmail, checkPayment, enter, getReport, getSession, getSummary, leave, lookAtCheck, openCheck, run, SAVE, startCheck, startEmail } from './reportApi.js'
import { cheapest, checkStep, comeBack, emailStep, errors, outline, stages, steps } from './reportCopy.js'
import issueCards from './issueCards.js'
import PayGate from './PayGate.jsx'
import ReportFrame, { framed } from './ReportFrame.jsx'
import RunChecklist from './RunChecklist.jsx'
import SendToAgent from './SendToAgent.jsx'
import { scenes } from './scenes/contact.js'
import SummaryStep from './SummaryStep.jsx'
import { track } from '../components/track.js'
import { worth } from './worth.js'

// The pictures beside the steps. again: seconds until one plays once more.
const app = { scene: scenes[0], again: 6 }
const mail = { scene: (p, at, k) => letter(p, at, k, ['your code', 'for cyberkit']), again: 7 }
const written = { scene: scenes[2] }
const closed = { scene: locked('your report'), again: 7 }

const BLANK = { website: '', code: '' }
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
const beat = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)

// view: which window is open. checkFlow.js has them all, and every way between them. Without a paywall the server says nothing about
// paying, and pay and paying never come up.
const STAGE = { plan: 0, email: 1, check: 2, enter: 0, checking: 0, reading: 1, stopped: 1, summary: 2, pay: 2, paying: 2, full: 3 }

const AHEAD = ['plan', 'email', 'check'] // before there is anything to read

// came: 'yes' or 'no' when the visitor just came back from Stripe's page.
// onNoCode: they are at the code and have none, so they go to the front page's input.
// asked: { site } or { file } from the front page's input. It opens on the outline of the steps, and is sent nowhere.
export default function ReportWizard({ asked, open, session, came, onClose, onNoCode, onSession }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [{ view, inside: checkAt }, go] = useFlow(checkFlow)
  const [form, setForm] = useState(BLANK)
  const [dns, setDns] = useState(false)
  const [problem, setProblem] = useState(null)
  const [progress, setProgress] = useState({ at: {}, percent: 0 })
  const [summary, setSummary] = useState(null)
  const [report, setReport] = useState('')
  const [own, setOwn] = useState(false) // they came by themselves, so there is no message of ours to answer
  const [keep, setKeep] = useState(null) // the code they come back with, and its last day
  const [part, setPart] = useState(null) // the locked part of the report they are at
  const [live, setLive] = useState(null) // what our server does for their check at this moment
  const isRead = checkAt === 'ready'
  const pay = session.pay
  const locked = Boolean(pay && !pay.paid)

  const back = (why) => { setProblem(why === 'signIn' && own ? 'signInAgain' : why); setSummary(null); setReport(''); onSession({ signedIn: false, inbound: session.inbound, confirmed: session.confirmed, checks: session.checks }); go('SIGNED_OUT') }
  const showSummary = async () => {
    setSummary(await getSummary())
    onSession(await getSession())
    go('SUMMARY')
  }
  // The server forgets that a report was put together when it starts again, so then it is put together again.
  const wrong = ({ message }) => { if (message === 'signIn') back('signIn'); else if (message === 'runFirst') read(); else setProblem(message) }
  const toSummary = () => { setProblem(null); return showSummary().catch(wrong) }
  const toPay = (from, at) => { track('pay_box_click', { from, part: at }); setProblem(null); go('PAY') }
  // What they do, for Tag Manager (track.js). The payment step is told to our own server too, for its reminders.
  useEffect(() => {
    if (!open) return
    track('step_view', { step: view, kind: asked ? (asked.file ? 'app' : 'site') : undefined })
    if (view === 'pay') atPayment()
  }, [open, view]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (view === 'check' && ['ready', 'unfinished', 'late', 'notRead'].includes(checkAt)) track('check_result', { result: checkAt }) }, [view, checkAt])
  const showReport = async () => {
    setProblem(null)
    try {
      setReport(framed(await getReport(), locked))
      go('REPORT')
    } catch (error) { wrong(error) }
  }
  const read = async () => {
    setProgress({ at: {}, percent: 0 })
    go('READ')
    try {
      await run(({ step, percent, ...more }) => setProgress((old) => ({ at: { ...old.at, [step]: more }, percent })))
      onSession(await getSession())
    } catch (error) {
      if (error.message === 'signIn') back('signIn')
      else { setProblem(error.message); go('FAILED') } // ignored when they read on while the picture was still on its way
    }
  }
  // Back from Stripe. Its message to our server can take a moment, so ask a few times.
  const paid = async () => {
    setProblem(null)
    go('PAID')
    track('checkout_return')
    try {
      for (let tries = 0; tries < 4; tries += 1) {
        if (tries) await pause(2000)
        const { pay: now } = await checkPayment()
        onSession({ ...session, pay: now })
        if (now.paid) track('purchase', worth(now.plan, session.pay?.first))
        if (now.paid) return session.ready ? await toSummary() : await read()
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
      else if (now.pay?.paid) await toSummary()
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
    go('SEND')
    try {
      const [answer] = await Promise.allSettled([enter(form.website, form.code, form.email), pause(beat() * 2)])
      if (answer.status === 'rejected') throw answer.reason
      await opened()
    } catch (error) {
      setProblem(error.message)
      if (error.message === 'emailNeeded') setForm((old) => ({ ...old, email: old.email || '' }))
      go('REFUSED')
    }
  }
  const finish = () => { track('sign_out'); leave().catch(() => {}); setKeep(null); back(null); onClose() }

  // What this server can do. The page asks when it loads; when that went wrong, or isn't back yet, the window asks again.
  const known = 'signedIn' in session
  const askServer = async () => {
    setProblem(null)
    try { onSession(await getSession()) } catch (error) { setProblem(error.message) }
  }
  useEffect(() => { if (open && !known) askServer() }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Opening carries on from a session the server still holds, for example after a refresh.
  useEffect(() => {
    const element = dialog.current
    if (!open) { if (element.open) element.close(); return }
    if (!element.open) element.showModal()
    if (asked) { setProblem(null); go('ASKED'); return }
    if (AHEAD.includes(view)) go('REOPENED')
    else if (view !== 'enter') return
    if (came === 'yes' && session.signedIn) paid()
    else if (session.ready) toSummary()
    else if (session.signedIn) read()
  }, [open, known]) // eslint-disable-line react-hooks/exhaustive-deps

  // Their confirmation lasts 30 minutes and is for one company, so a check can ask for it again.
  const confirmed = covers(session.confirmed, asked?.site) ? session.confirmed : ''
  const sure = (work) => async (...more) => {
    try { return await work(...more) } catch (error) {
      if (['confirmFirst', 'emailElsewhere'].includes(error.message)) {
        onSession((old) => ({ ...old, confirmed: '' }))
        setProblem(error.message)
        go('CONFIRM_AGAIN')
      }
      throw error
    }
  }

  const busy = view === 'checking'
  const canStart = Boolean(session.checks && asked?.site) // an uploaded file can't be sent yet
  useEffect(() => { if (open && !busy) heading.current?.focus() }, [open, view, busy])

  const now = steps.find(({ id }) => progress.at[id]?.state === 'running')
  const ready = [progress.at.all, progress.at.report].some((step) => step?.state === 'done')
  const scene = {
    plan: { ...app, card: { title: 'Your check', rows: [[asked?.file ? 'Your app' : 'Your website', 'Added', 'ok'], ['Your work email', 'Next'], ['Results', 'Last']] } },
    email: { ...mail, card: { title: 'Your work email', rows: [['Your domain', confirmed ? 'Confirmed' : 'Next', confirmed && 'ok'], ['Results', 'Last']] } },
    check: { ...(isRead ? written : app), card: live ? { title: 'Right now', rows: checkStep.beside(live) } : { title: 'Your check', rows: [['Your website', isRead ? 'Read' : checkAt === 'notRead' ? 'Not read' : 'Reading', isRead && 'ok'], ['Results', isRead ? 'Ready' : checkAt === 'notRead' ? 'None' : 'Next', isRead && 'ok']] } },
    enter: { ...closed, card: { title: dns ? 'Your domain' : 'Our message to you', rows: [['Your website', form.website ? 'Added' : 'Needed', form.website && 'ok'], dns ? ['DNS record', 'Needed'] : ['Access code', form.code ? 'Added' : 'Needed', form.code && 'ok']] } },
    checking: { ...closed, card: { title: 'Checking', rows: [['Website and code', 'Checking']] } },
    reading: ready ? written : app,
    stopped: app,
    paying: { ...written, card: { title: 'Your payment', rows: [['Stripe', problem ? 'Not yet' : 'Checking']] } },
    summary: { ...written, cards: view === 'summary' ? issueCards(summary) : undefined },
  }[view]
  const title = {
    plan: outline.title, email: emailStep.title, check: isRead ? checkStep.titleReady : checkAt === 'notRead' ? checkStep.titleNotRead : checkStep.title, enter: 'Open your report.', checking: 'Open your report.', reading: 'What we found.', stopped: 'We had to stop.',
    summary: summary?.name, pay: 'Get the full report.', paying: 'Checking your payment.', full: locked ? 'Your report, locked.' : 'Your full report.',
  }[view]

  // The browser says "closed" a moment later. When it is open again by then, that is about the last time.
  return (
    <dialog ref={dialog} className={`wizard is-${view}`} aria-labelledby="wizard-title" onClose={() => { if (!dialog.current.open) onClose() }}>
      <WizardBar brand="cyberkit" names={AHEAD.includes(view) ? outline.steps.map(({ short }) => short) : stages} stage={STAGE[view]} through={STAGE[view] + (view === 'reading' ? progress.percent / 100 : 1)} onClose={onClose}>
        {view === 'full' && (
          <>
            <button type="button" className="button button-outline" onClick={() => go('SUMMARY')}>Back<span>to summary</span></button>
            {locked
              ? <button type="button" className="button button-solid" onClick={() => toPay('header')}>{pay.state === 'pastDue' ? 'Pay to open it' : 'Get the full report'}</button>
              : <><a className="button button-outline" href={SAVE} download>Save<span>a copy</span></a><SendToAgent /></>}
          </>
        )}
      </WizardBar>
      <div className="wizard-body">
        {view === 'pay' && <PayTour summary={summary} />}
        {scene && <WizardScene {...scene} />}
        <div className="wizard-text is-offer">
          <h2 id="wizard-title" className={view === 'full' ? 'sr-only' : undefined} ref={heading} tabIndex={-1}>{title}</h2>
          {view === 'plan' && asked && <CheckOutline asked={asked} words={outline} contact={contact} onCode={() => { setForm({ ...BLANK, website: asked.site || '' }); setProblem(null); go('HAVE_CODE') }} onEmail={session.inbound ? () => go('EMAIL') : undefined} canStart={canStart} waiting={!known} problem={!known && problem && (errors[problem] || errors.failed)} onRetry={askServer} />}
          {view === 'email' && asked && <EmailStep asked={asked} confirmed={confirmed} first={problem} words={emailStep} errors={errors} start={startEmail} check={checkEmail} onConfirmed={(domain) => { setProblem(null); onSession({ ...session, confirmed: domain }) }} onGo={canStart ? () => go('START') : undefined} contact={contact} />}
          {view === 'check' && asked && (
            <CheckStep site={asked.site} words={checkStep} errors={errors} start={sure(startCheck)} contact={contact}
              look={sure(lookAtCheck)} onLook={(state, steps) => { setLive(state === 'going' || state === 'late' ? steps : null); go({ type: 'LOOKED', state }) }} onOpen={async () => { setKeep(await sure(openCheck)()); setOwn(true); await opened() }} />
          )}
          {(view === 'enter' || busy) && (
            <EnterStep dns={dns} setDns={setDns} form={form} setForm={setForm} problem={problem} busy={busy} onSubmit={submit} onOpened={opened} onNoCode={onNoCode} />
          )}
          {view === 'reading' && (
            <>
              <p>We already had these results. The only thing we open now is your front page, for the cover.</p>
              <RunChecklist at={progress.at} />
              <p className="sr-only" role="status">{now ? `Reading: ${now.name}` : ready ? 'Your report is ready.' : ''}</p>
              {ready && problem && <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>}
              {ready && <div className="button-row"><button type="button" className="button button-solid" onClick={toSummary} autoFocus>See the summary<Arrow /></button></div>}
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
              <p>{locked ? 'The most urgent problem is open to read. The rest opens when you pay.' : 'The full report has the exact places and fixes.'}</p>
              <SummaryStep summary={summary} />
              {keep?.code && <KeepCode keep={keep} words={comeBack} />}
              {problem && <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>}
              <div className="button-row"><button type="button" className="button button-solid" onClick={showReport}>{locked ? 'See the report' : 'See the full report'}<Arrow /></button>{pay?.paid && <button type="button" className="button button-outline" onClick={toBilling}>Billing</button>}<button type="button" className="button button-outline" onClick={finish}>Finish and sign out</button></div>
            </>
          )}
          {view === 'pay' && <PayStep pay={pay} note={problem} onProblem={setProblem} onStale={stale} onBack={showReport} />}
          {view === 'paying' && (problem
            ? (
              <>
                <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>
                <div className="button-row"><button type="button" className="button button-solid" onClick={paid}>Check again<Arrow /></button><button type="button" className="button button-outline" onClick={() => (session.ready ? toSummary() : read())}>Back to the report</button></div>
              </>
            )
            : <p role="status">One moment. We’re asking Stripe.</p>)}
          {view === 'full' && <ReportFrame report={report} title={`${locked ? 'Locked' : 'Full'} security report for ${summary?.name}`} onPart={setPart} onLocked={locked ? (at) => toPay('locked', at) : undefined} />}
          {view === 'full' && locked && summary && <PayGate summary={summary} part={part} price={pay.state !== 'pastDue' && cheapest(pay.first)} action={pay.state === 'pastDue' ? 'Pay to open it' : 'Get the full report'} onPay={() => toPay('box', part?.id)} />}
        </div>
      </div>
    </dialog>
  )
}
