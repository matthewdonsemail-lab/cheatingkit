import { Arrow } from '../components/Button.jsx'
import Backers from '../components/Backers.jsx'
import { hero } from './data/site.js'
import { errors } from './reportCopy.js'

// Code-only entry. BreachKit's report server opens a report from a (website, code) pair; unlike the
// cyber report there is no DNS path, so this is the single form.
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

export default function EnterStep({ form, setForm, problem, busy, onSubmit }) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <p>Use <span className="slab">your website</span> and <mark>your code</mark>, once one of us has confirmed who’s asking and who at your company allowed it.</p>
      <Website value={form.website} onChange={(website) => setForm({ ...form, website })} />
      <label className="wizard-field">
        <span>Access code</span>
        <input name="access-code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="32 letters and numbers" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={64} required />
        <small>It’s in our message, or with your results. It works once, for 30 days at most.</small>
      </label>
      {problem && <Problem>{errors[problem] || errors.failed}</Problem>}
      <div className="button-row">
        <button type="submit" className="button button-solid" disabled={busy}>{busy ? 'Checking' : 'Open my report'}<Arrow /></button>
      </div>
      {!problem && <Backers proof={hero.proof} />}
    </form>
  )
}
