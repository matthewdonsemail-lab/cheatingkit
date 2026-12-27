import { useEffect, useState } from 'react'
import Button, { Arrow } from './Button.jsx'
import LiveSteps from './LiveSteps.jsx'

const EVERY = 3000 // ms between two looks at how far it is
const OVER = ['ready', 'unfinished']

// The check of somebody who came by themselves. start(site) asks for it, look() says how far it is: { state, done }, where done is
// how many of words.parts are over. A check that ended without finishing (unfinished) can be opened too: its report says so. steps, when the server says them, is what it does at this moment (LiveSteps.jsx). onLook(state, steps) is called after each look. They can close the page: the check goes on without it.
export default function CheckStep({ site, words, errors, start, look, onLook, onOpen, contact }) {
  const [check, setCheck] = useState(null)
  const [problem, setProblem] = useState(null)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let timer
    let gone = false
    const go = async (ask) => {
      try {
        const now = await ask()
        if (gone) return
        if (now.state === 'none') return go(() => start(site)) // the last one is too old by now. Asking never answers none
        setProblem(null)
        setCheck(now)
        onLook(now.state, now.steps)
        if (now.state === 'going' || now.state === 'late') timer = setTimeout(() => go(look), EVERY)
      } catch (error) {
        if (gone) return
        setProblem(error.message)
        if (error.message === 'offline') timer = setTimeout(() => go(look), EVERY)
      }
    }
    go(() => start(site))
    return () => { gone = true; clearTimeout(timer) }
  }, [site, tries]) // eslint-disable-line react-hooks/exhaustive-deps

  const ready = OVER.includes(check?.state)
  const late = check?.state === 'late'
  const notRead = check?.state === 'notRead' // node03 tried three times
  const done = check?.done ?? 0
  const live = !ready && !notRead && check?.steps
  return (
    <>
      <p role="status">{ready ? words[check.state] : late ? words.late : notRead ? words.notRead : words.going}</p>
      {check?.here && <p className="wizard-here">{check.here}</p>}
      {live && <LiveSteps steps={live} words={words} />}
      {!live && check?.state !== 'unfinished' && <ol className="check-steps">
        {words.parts.map(({ name, text }, n) => (
          <li key={name} aria-current={!ready && !late && !notRead && n === done ? 'step' : undefined}><b>{name}</b><span>{n < done ? words.over : text}</span></li>
        ))}
      </ol>}
      {problem && <p className="wizard-problem" role="alert">{errors[problem] || errors.failed}</p>}
      <div className="button-row">
        {ready && <button type="button" className="button button-solid" onClick={() => onOpen().catch((error) => setProblem(error.message))}>{words.open}<Arrow /></button>}
        {(late || notRead || (problem && problem !== 'offline')) && <button type="button" className="button button-solid" onClick={() => { setCheck(null); setProblem(null); onLook('going'); setTries(tries + 1) }}>{words.again}<Arrow /></button>}
        {(late || notRead || problem) && <Button href={contact} tone="outline">Talk to us</Button>}
      </div>
    </>
  )
}
