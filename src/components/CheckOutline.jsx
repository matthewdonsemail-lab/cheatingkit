import { sizeOf } from './checkInput.js'
import Button, { Arrow } from './Button.jsx'

// The first page of the wizard for somebody who came by themselves: what they gave us, and every step from here to their results.
export default function CheckOutline({ asked, words, contact, onCode }) {
  return (
    <>
      <dl className="wizard-facts">
        <div><dt>{asked.file ? 'Your app' : 'Your website'}</dt><dd className="is-open">{asked.file ? `${asked.file.name}, ${sizeOf(asked.file.size)}` : asked.site}</dd></div>
      </dl>
      <ol className="check-steps">
        {words.steps.map(({ name, text }, n) => <li key={name} aria-current={n === 0 ? 'step' : undefined}><b>{name}</b><span>{text}</span></li>)}
      </ol>
      <p className="wizard-problem" role="status">{words.notYet}</p>
      <div className="button-row">
        <button type="button" className="button button-solid" onClick={onCode}>{words.code}<Arrow /></button>
        <Button href={contact} tone="outline">Talk to us</Button>
      </div>
    </>
  )
}
