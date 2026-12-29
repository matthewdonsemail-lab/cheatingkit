import { useState } from 'react'
import { Arrow } from '../components/Button.jsx'
import Backers from '../components/Backers.jsx'
import CopyLine from '../components/CopyLine.jsx'
import { proof } from '../components/funds/logos.js'
import { checkDns, startDns } from './reportApi.js'
import { errors } from './reportCopy.js'

const say = (error) => errors[error.message] || errors.failed

function Problem({ children }) {
  return <p className="wizard-problem" role="alert">{children}</p>
}

function Website({ value, onChange }) {
  return (
    <label className="wizard-field">
      <span>Your website</span>
      <input name="website" value={value} onChange={(event) => onChange(event.target.value)} placeholder="example.com" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} maxLength={300} required />
    </label>
  )
}

function CodeForm({ form, setForm, problem, busy, onSubmit, onDns, onNoCode }) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <p>Use <span className="slab">your website</span> and <mark>your code</mark>.</p>
      <Website value={form.website} onChange={(website) => setForm({ ...form, website })} />
      <label className="wizard-field">
        <span>Access code</span>
        <input name="access-code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="32 letters and numbers" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={64} required />
        <small>It’s in our message, or with your results. It works for 30 days.</small>
      </label>
      {(form.email !== undefined || problem === 'emailNeeded') && (
        <label className="wizard-field">
          <span>Your email</span>
          <input name="email" type="email" value={form.email || ''} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" maxLength={250} required />
        </label>
      )}
      {problem && <Problem>{errors[problem] || errors.failed}</Problem>}
      <div className="button-row">
        <button type="submit" className="button button-solid" disabled={busy}>{busy ? 'Checking' : 'Open my report'}<Arrow /></button>
        <button type="button" className="button button-outline" onClick={onDns}>Use a DNS record instead</button>
        <button type="button" className="button button-outline" onClick={onNoCode}>I don’t have a code</button>
      </div>
      {!problem && <Backers proof={proof} />}
    </form>
  )
}

function DnsForm({ form, setForm, onOpened, onBack }) {
  const [record, setRecord] = useState(null)
  const [problem, setProblem] = useState(null)
  const [busy, setBusy] = useState(false)
  const attempt = async (work) => {
    setBusy(true)
    setProblem(null)
    try {
      await work()
    } catch (error) {
      if (error.message === 'dnsStartAgain') setRecord(null)
      setProblem(say(error))
    }
    setBusy(false)
  }
  const submit = (event) => {
    event.preventDefault()
    attempt(async () => {
      if (!record) return setRecord(await startDns(form.website))
      await checkDns()
      return onOpened()
    })
  }
  return (
    <form onSubmit={submit}>
      {record ? (
        <>
          <p>Add this TXT record where you manage your domain, then check it here. It lasts an hour.</p>
          <CopyLine label="Name" value={record.name} />
          <CopyLine label="Value" value={record.value} />
        </>
      ) : (
        <>
          <p>Show us you run the domain by adding a DNS record. This works if we’ve contacted you.</p>
          <Website value={form.website} onChange={(website) => setForm({ ...form, website })} />
        </>
      )}
      {problem && <Problem>{problem}</Problem>}
      <div className="button-row">
        <button type="submit" className="button button-solid" disabled={busy}>{busy ? 'Checking' : record ? 'Check the record' : 'Get my record'}<Arrow /></button>
        <button type="button" className="button button-outline" onClick={onBack}>Use a code instead</button>
      </div>
    </form>
  )
}

export default function EnterStep({ dns, setDns, form, setForm, problem, busy, onSubmit, onOpened, onNoCode }) {
  return dns
    ? <DnsForm form={form} setForm={setForm} onOpened={onOpened} onBack={() => setDns(false)} />
    : <CodeForm form={form} setForm={setForm} problem={problem} busy={busy} onSubmit={onSubmit} onDns={() => setDns(true)} onNoCode={onNoCode} />
}
