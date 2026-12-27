import { useEffect, useState } from 'react'
import { Arrow } from '../components/Button.jsx'
import { billing, checkout, saveReader } from './reportApi.js'
import PixelMark from '../components/PixelMark.jsx'
import { rich } from '../components/rich.jsx'
import { errors, gets, plans } from './reportCopy.js'
import { track } from '../components/track.js'
import { worth } from './worth.js'

const LATER = { pastDue: 'Open my billing page', refunded: null }

// Who is reading, and which plan. Stripe's own page takes the card. pay: what the server says about this company's subscription.
// onStale: the server says it is not as we thought, for example paid in another tab.
export default function PayStep({ pay, note, onProblem, onStale, onBack }) {
  const [reader, setReader] = useState({ name: '', email: '' })
  const [plan, setPlan] = useState('year')
  const [busy, setBusy] = useState(false)
  // Coming back with the browser's own button can show this page as it was left.
  useEffect(() => {
    const again = (event) => { if (event.persisted) setBusy(false) }
    window.addEventListener('pageshow', again)
    return () => window.removeEventListener('pageshow', again)
  }, [])

  const go = async (work) => {
    setBusy(true)
    onProblem(null)
    try {
      window.location.assign((await work()).url)
    } catch (error) {
      if (['alreadyPaid', 'pastDue', 'refunded'].includes(error.message)) await onStale()
      else onProblem(error.message)
      setBusy(false)
    }
  }
  const submit = (event) => {
    event.preventDefault()
    go(async () => {
      if (!pay.reader || reader.email) await saveReader(reader)
      const page = await checkout(plan)
      track('begin_checkout', worth(plan, pay.first))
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
  return (
    <form onSubmit={submit}>
      <fieldset className="wizard-plans">
        <legend className="sr-only">Plan</legend>
        {plans.map(({ first, ...plan }) => ({ ...plan, ...(pay.first && first) })).map(({ id, name, tag, was, price, per, about }) => (
          <label key={id}>
            <input type="radio" name="plan" value={id} checked={plan === id} onChange={() => { setPlan(id); track('plan_chosen', worth(id, pay.first)) }} />
            <span>{name}{tag && <mark>{tag}</mark>}</span><b>{was && <s><span className="sr-only">Normally </span>{was}</s>}{price}<small>{per}</small></b><em>{about}</em>
          </label>
        ))}
      </fieldset>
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
