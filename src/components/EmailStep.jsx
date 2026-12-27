import { useState } from 'react'
import Backers from './Backers.jsx'
import Button, { Arrow } from './Button.jsx'
import { proof } from './funds/logos.js'
import { rich } from './rich.jsx'

// Somebody who came by themselves confirms their work email: they give it, and type the code we send there.
// onGo: set when their check can start. start(site, email) and check(code) ask the server. A failed one throws an Error whose message is the name of the text to show.
// first: why they are asked again, by the name of the text. here: what a server on your own computer adds (CyberKit's scripts/localReport.py).
export default function EmailStep({ asked, confirmed, first, words, errors, start, check, onConfirmed, onGo, contact }) {
  const [email, setEmail] = useState(asked.email || '')
  const [sent, setSent] = useState(null) // the server's answer: { email, minutes }
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState(errors[first] ?? null)
  const [busy, setBusy] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      if (sent) onConfirmed((await check(code)).confirmed)
      else setSent(await start(asked.site || '', email))
    } catch (error) {
      setCode('')
      if (error.message === 'codeOver') setSent(null)
      setProblem(errors[error.message] || errors.failed)
    }
    setBusy(false)
  }
  if (confirmed) {
    return (
      <>
        <dl className="wizard-facts"><div><dt>{words.confirmed}</dt><dd><mark>{confirmed}</mark></dd></div></dl>
        <p className={onGo ? undefined : 'wizard-problem'} role="status">{onGo ? words.goOn : words.notYet}</p>
        <div className="button-row">{onGo ? <button type="button" className="button button-solid" onClick={onGo} autoFocus>{words.go}<Arrow /></button> : <Button href={contact}>Talk to us</Button>}</div>
      </>
    )
  }
  return (
    <form onSubmit={submit}>
      <p>{sent ? words.sent(sent) : rich(words.why)}</p>
      {sent?.here && <p className="wizard-here">{sent.here}</p>}
      {sent ? (
        <label key="code" className="wizard-field">
          <span>{words.code}</span>
          <input name="email-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="6 numbers" inputMode="numeric" autoComplete="one-time-code" maxLength={12} autoFocus required />
        </label>
      ) : (
        <label key="email" className="wizard-field">
          <span>{words.email}</span>
          <input name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={`you@${asked.site || 'example.com'}`} autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} required />
        </label>
      )}
      {problem && <p className="wizard-problem" role="alert">{problem}</p>}
      <div className="button-row">
        <button type="submit" className="button button-solid" disabled={busy}>{busy ? words.busy : sent ? words.check : words.send}<Arrow /></button>
        {sent && <button type="button" className="button button-outline" onClick={() => { setSent(null); setCode(''); setProblem(null) }}>{words.again}</button>}
      </div>
      <Backers proof={proof} />
    </form>
  )
}
