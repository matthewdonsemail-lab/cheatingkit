import { useEffect, useState } from 'react'
import { Arrow } from '../components/Button.jsx'
import { billing, checkout, checkPromo, saveReader } from './reportApi.js'
import PixelMark from '../components/PixelMark.jsx'
import { rich } from '../components/rich.jsx'
import { errors, gets, promo as promoCopy, shownPlans } from './reportCopy.js'
import { track } from '../components/track.js'
import { worth } from './worth.js'

const LATER = { pastDue: 'Open my billing page', refunded: null }

// Who is reading, and which plan. Stripe's own page takes the card. pay: what the server says about this company's subscription.
// onStale: the server says it is not as we thought, for example paid in another tab.
export default function PayStep({ pay, note, onProblem, onStale, onBack }) {
  const [reader, setReader] = useState({ name: '', email: '' })
  const [plan, setPlan] = useState('year')
  const [busy, setBusy] = useState(false)
  const [promoInput, setPromoInput] = useState('')
  const [applied, setApplied] = useState(null)
  const [promoNote, setPromoNote] = useState(null)
  const [checkingPromo, setCheckingPromo] = useState(false)
  // Coming back with the browser's own button can show this page as it was left.
  useEffect(() => {
    const again = (event) => { if (event.persisted) setBusy(false) }
    window.addEventListener('pageshow', again)
    return () => window.removeEventListener('pageshow', again)
  }, [])

  const applyPromo = async () => {
    const raw = promoInput.trim()
    if (!raw) {
      setPromoNote('promoEmpty')
      return
    }
    setCheckingPromo(true)
    setPromoNote(null)
    onProblem(null)
    try {
      const got = await checkPromo(raw)
      setApplied(got)
      setPromoInput(got.code)
    } catch (error) {
      setApplied(null)
      setPromoNote(error.message)
    }
    setCheckingPromo(false)
  }

  const clearPromo = () => {
    setApplied(null)
    setPromoInput('')
    setPromoNote(null)
  }

  const go = async (work) => {
    setBusy(true)
    onProblem(null)
    try {
      window.location.assign((await work()).url)
    } catch (error) {
      if (['alreadyPaid', 'pastDue', 'refunded'].includes(error.message)) await onStale()
      else if (['promoRevoked', 'promoWrong'].includes(error.message)) {
        setApplied(null)
        setPromoNote(error.message)
      } else onProblem(error.message)
      setBusy(false)
    }
  }
  const submit = (event) => {
    event.preventDefault()
    go(async () => {
      if (!pay.reader || reader.email) await saveReader(reader)
      const page = await checkout(plan, applied?.code)
      track('begin_checkout', worth(plan, pay.first, applied))
      return page
    })
  }
  const field = (name, more) => <input name={name} value={reader[name]} onChange={(event) => setReader({ ...reader, [name]: event.target.value })} {...more} />
  const problem = note && <p className="wizard-problem" role="alert">{errors[note] || errors.failed}</p>
  const back = <button type="button" className="button button-outline" onClick={onBack}>Back to the report</button>

  if (pay.state in LATER) {
    return (
      <>
        <p>{errors[pay.state]}</p>
        {note !== pay.state && problem}
        <div className="button-row">
          {LATER[pay.state] && <button type="button" className="button button-solid" disabled={busy} onClick={() => go(billing)}>{busy ? 'Opening' : LATER[pay.state]}<Arrow /></button>}
          {back}
        </div>
      </>
    )
  }
  if (!pay.open) return <><p>{errors.noPayments}</p><div className="button-row">{back}</div></>
  const visiblePlans = shownPlans(pay.first, applied)
  const promoActive = Boolean(applied && promoInput.trim().toUpperCase() === applied.code)
  return (
    <form onSubmit={submit}>
      <fieldset className="wizard-plans">
        <legend className="sr-only">Plan</legend>
        {visiblePlans.map(({ id, name, tag, was, price, per, about }) => (
          <label key={id}>
            <input type="radio" name="plan" value={id} checked={plan === id} onChange={() => { setPlan(id); track('plan_chosen', worth(id, pay.first, applied)) }} />
            <span>{name}{tag && <mark>{tag}</mark>}</span><b>{was && <s><span className="sr-only">Normally </span>{was}</s>}{price}<small>{per}</small></b><em>{about}</em>
          </label>
        ))}
      </fieldset>
      <div className={promoActive ? 'wizard-promo is-applied' : 'wizard-promo'}>
        <label htmlFor="wizard-promo-code">{promoCopy.label}</label>
        <div className="wizard-promo-row">
          <input
            id="wizard-promo-code"
            name="promo"
            value={promoInput}
            placeholder={promoCopy.placeholder}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={32}
            onChange={(event) => {
              const next = event.target.value
              setPromoInput(next)
              setPromoNote(null)
              if (applied && next.trim().toUpperCase() !== applied.code) setApplied(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                applyPromo()
              }
            }}
          />
          {promoActive ? (
            <button type="button" className="button button-outline" onClick={clearPromo} disabled={busy}>{promoCopy.remove}</button>
          ) : (
            <button type="button" className="button button-outline" onClick={applyPromo} disabled={busy || checkingPromo || !promoInput.trim()}>
              {checkingPromo ? promoCopy.checking : promoCopy.apply}
            </button>
          )}
        </div>
        {promoActive && <small className="wizard-promo-ok" role="status">{promoCopy.applied(applied.code)}</small>}
        {promoNote && <p className="wizard-problem" role="alert">{errors[promoNote] || errors.failed}</p>}
      </div>
      <ul className="wizard-gets" aria-label="What you get">
        {gets.map(({ text, later }) => <li key={text} className={later && 'is-later'}><i>{!later && <PixelMark shape="tick" />}</i><span>{rich(text)}{later && <mark>{later}</mark>}</span></li>)}
      </ul>
      {!pay.reader && (
        <div className="wizard-reader">
          <label className="wizard-field"><span>Your name</span>{field('name', { autoComplete: 'name', maxLength: 120, required: true })}</label>
          <label className="wizard-field"><span>Your email</span>{field('email', { type: 'email', autoComplete: 'email', maxLength: 250, required: true })}<small>For the receipt, and to get back in.</small></label>
        </div>
      )}
      {problem}
      <div className="button-row">
        <button type="submit" className="button button-solid" disabled={busy}>{busy ? 'Opening Stripe' : 'Go to payment'}<Arrow /></button>
        {back}
      </div>
    </form>
  )
}
