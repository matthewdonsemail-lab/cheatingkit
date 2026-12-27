import { sizeOf } from './checkInput.js'
import Button, { Arrow } from './Button.jsx'

// The first page of the wizard for somebody who came by themselves: what they gave us, and every step from here to their results.
// onEmail: set when the server can email a code, so they can go on. canStart: and it can do the check after that.
export default function CheckOutline({ asked, words, contact, onCode, onEmail, canStart }) {
  return (
    <>
      <dl className="wizard-facts">
        <div><dt>{asked.file ? 'Your app' : 'Your website'}</dt><dd className="is-open">{asked.file ? `${asked.file.name}, ${sizeOf(asked.file.size)}` : asked.site}</dd></div>
        {asked.team && <div><dt>{words.team[0]}</dt><dd className="is-open">{words.team[1]}</dd></div>}
      </dl>
      <ol className="check-steps">
        {words.steps.map(({ name, text }, n) => <li key={name} aria-current={n === 0 ? 'step' : undefined}><b>{name}</b><span>{text}</span></li>)}
      </ol>
      {!canStart && <p className="wizard-problem" role="status">{onEmail ? words.emailOnly : words.notYet}</p>}
      <div className="button-row">
        {onEmail && <button type="button" className="button button-solid" onClick={onEmail}>{words.next}<Arrow /></button>}
        <button type="button" className={`button button-${onEmail ? 'outline' : 'solid'}`} onClick={onCode}>{words.code}{!onEmail && <Arrow />}</button>
        {!onEmail && <Button href={contact} tone="outline">Talk to us</Button>}
      </div>
    </>
  )
}
