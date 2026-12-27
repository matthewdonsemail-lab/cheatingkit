import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import GlitchWord from '../components/GlitchWord.jsx'
import { rich } from '../components/rich.jsx'
import { monthOf, readNames, search } from './breachNames.js'
import file from './data/breaches.json?url'
import logos from './data/breachLogos.png'

const PAGE = 12
const ACROSS = 24 // logos in a row of the sheet
const KINDS = 5 // kinds of details said in a row, before "and more"

// Its logo in our own blue, or the first letter of its name when we have none.
const Logo = ({ name, place }) => (place === undefined
  ? <i className="breach-logo is-letter" aria-hidden="true">{name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase()}</i>
  : <i className="breach-logo" aria-hidden="true" style={{ backgroundImage: `url(${logos})`, backgroundPosition: `${(place % ACROSS) * -6}rem ${Math.floor(place / ACROSS) * -3}rem` }} />)

// The breaches we know, to look through and search. What is typed stays in the browser.
export default function BreachSearch({ words }) {
  const [all, setAll] = useState(null)
  const [failed, setFailed] = useState(false)
  const [typed, setTyped] = useState('')
  const [shown, setShown] = useState(PAGE)
  const text = useDeferredValue(typed)
  useEffect(() => { fetch(file).then((answer) => (answer.ok ? answer.json() : Promise.reject(new Error('no list')))).then((list) => setAll(readNames(list))).catch(() => setFailed(true)) }, [])
  const found = useMemo(() => (all ? search(all, text) : []), [all, text])
  const rows = found.slice(0, shown)
  return (
    <section className="breaches wrap" id="breaches">
      <h1 className="is-offer">{words.title[0]}<GlitchWord words={words.who} />{words.title[1]}</h1>
      <p>{rich(words.body)}</p>
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="breach-name">{words.label}</label>
        <input id="breach-name" type="search" value={typed} onChange={(event) => { setTyped(event.target.value); setShown(PAGE) }} placeholder={words.placeholder} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={120} />
        <small>{words.privacy}</small>
      </form>
      <p className="sr-only" role="status">{all && text ? (found.length ? words.found(text) : words.none) : ''}</p>
      {failed && <p className="breaches-none">{words.failed}</p>}
      {all && !found.length && <p className="breaches-none"><b>{words.none}</b> {words.noneMore}</p>}
      <ol aria-busy={!all && !failed}>
        {!all && !failed && Array.from({ length: PAGE }, (_, n) => <li key={n} className="is-waiting" aria-hidden="true"><b>&nbsp;</b></li>)}
        {rows.map(({ name, when, kinds, part, claim, logo }) => {
          const list = kinds.split(', ')
          return (
            <li key={`${name} ${when} ${kinds}`}>
              <Logo name={name} place={logo} />
              <b>{name}{claim && <small>{words.claim}</small>}</b>
              <span>{monthOf(when)}{part && <small>{words.part(part)}</small>}</span>
              <ul>{list.slice(0, KINDS).map((kind) => <li key={kind} className={kind === 'passwords' ? 'is-worst' : undefined}>{kind}</li>)}{list.length > KINDS && <li>{words.more}</li>}</ul>
            </li>
          )
        })}
      </ol>
      {found.length > shown && <button type="button" className="button button-outline" onClick={() => setShown(shown + PAGE * 2)}>{words.next}</button>}
      <small className="breaches-from">{words.from}</small>
    </section>
  )
}
