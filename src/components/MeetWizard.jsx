import { useEffect, useRef, useState } from 'react'
import { calendar, siteFrom, words } from '../data/meeting.js'
import { Arrow } from './Button.jsx'
import { book, openTimes } from './calendarApi.js'
import WizardBar from './WizardBar.jsx'
import WizardScene from './WizardScene.jsx'
import { calendar as month, talk } from './wizardScenes.js'

// Booking a call with us, in three steps: about you, pick a time, booked. Every link to #meet opens it (contact in data/links.js),
// also from inside another wizard. brand: whose page it is on. site: their website, when the page already knows it.
const HASH = '#meet'
const BLANK = { name: '', email: '', site: '' }
const scenes = { about: talk(['can we talk', 'talk?'], ['yes we can', 'yes']), pick: month(false), booked: month(true) }
const stages = ['about', 'pick', 'booked']
const show = (when, options) => new Intl.DateTimeFormat('en', options).format(when)
const dayOf = (on) => new Date(`${on}T12:00:00Z`)

export default function MeetWizard({ brand, site }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState('about')
  const [form, setForm] = useState(BLANK)
  const [days, setDays] = useState(null) // the open times, by day
  const [on, setOn] = useState(null)
  const [start, setStart] = useState(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(null)
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const at = (when, options) => show(new Date(when), { ...options, timeZone: zone })
  const time = (when) => at(when, { hour: 'numeric', minute: '2-digit' })

  useEffect(() => {
    const look = () => { if (window.location.hash === HASH) setOpen(true) }
    look()
    window.addEventListener('hashchange', look)
    return () => window.removeEventListener('hashchange', look)
  }, [])

  const load = async () => {
    setDays(null)
    setStart(null)
    try {
      const found = await openTimes(calendar, zone)
      setDays(found)
      setOn((old) => (found.some(([one]) => one === old) ? old : found[0]?.[0] ?? null))
    } catch (error) { setDays([]); setProblem(error.message) }
  }
  useEffect(() => {
    if (!open) return
    dialog.current.showModal()
    setForm((old) => ({ ...old, site: old.site || site || '' }))
    if (view !== 'booked') { setProblem(null); load() }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) heading.current?.focus() }, [open, view])

  const close = () => {
    if (window.location.hash === HASH) window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setOpen(false)
    if (view === 'booked') { setView('about'); setForm(BLANK); setStart(null) }
  }
  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })
  const send = async () => {
    if (busy || !start) return
    setBusy(true)
    setProblem(null)
    try {
      await book(calendar, { ...form, start, zone, from: brand })
      setView('booked')
    } catch (error) {
      if (error.message === 'taken') await load()
      if (error.message === 'email') setView('about')
      setProblem(error.message)
    }
    setBusy(false)
  }

  const stage = stages.indexOf(view)
  const times = days?.find(([one]) => one === on)?.[1] ?? []
  const card = {
    about: { title: 'Your call', rows: [['How long', `${calendar.minutes} minutes`], ['Where', calendar.place], ['With', calendar.host]] },
    pick: { title: 'Your call', rows: [['Day', start ? at(start, { weekday: 'short', day: 'numeric', month: 'short' }) : 'Pick one', start && 'ok'], ['Time', start ? time(start) : 'Pick one', start && 'ok']] },
    booked: { title: 'Your call', rows: [['Booked', 'Yes', 'ok'], ['Invitation', 'Sent', 'ok']] },
  }[view]
  const trouble = problem && <p className="wizard-problem" role="alert">{words.problems[problem]}</p>
  const outside = ['noTimes', 'failed'].includes(problem) && <a className="button button-outline" href={calendar.page} target="_blank" rel="noreferrer">{words.outside}</a>

  return (
    <dialog ref={dialog} className="wizard meet" aria-labelledby="meet-title" onClose={close} data-lenis-prevent>
      {open && (
        <>
          <WizardBar brand={brand} names={words.stages} stage={stage} through={stage + 1} onClose={() => dialog.current.close()} />
          <div className="wizard-body">
            <WizardScene key={view} scene={scenes[view]} again={view === 'booked' ? undefined : 7} card={card} />
            <div className="wizard-text">
              <h2 id="meet-title" ref={heading} tabIndex={-1}>{{ about: words.about, pick: words.pick, booked: words.booked }[view]}</h2>
              {view === 'about' && (
                <form onSubmit={(event) => { event.preventDefault(); if (problem === 'email') setProblem(null); setView('pick') }}>
                  <p>{words.why}</p>
                  <ol className="check-steps">{words.points.map(([name, text]) => <li key={name}><b>{name}</b><span>{text}</span></li>)}</ol>
                  <div className="wizard-pair">
                    <label className="wizard-field"><span>{words.name}</span><input name="name" value={form.name} onChange={change('name')} autoComplete="name" maxLength={100} required /></label>
                    <label className="wizard-field"><span>{words.email}</span><input name="email" type="email" value={form.email} onChange={change('email')} onBlur={() => setForm((old) => ({ ...old, site: old.site || siteFrom(old.email) }))} placeholder="you@example.com" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} required /></label>
                  </div>
                  <label className="wizard-field"><span>{words.site}</span><input name="website" value={form.site} onChange={change('site')} placeholder="example.com" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} maxLength={300} /><small>{words.kept}</small></label>
                  {problem === 'email' && trouble}
                  <div className="button-row"><button type="submit" className="button button-solid">{words.next}<Arrow /></button></div>
                </form>
              )}
              {view === 'pick' && (
                <>
                  {!days && <p role="status">{words.loading}</p>}
                  {days?.length > 0 && (
                    <>
                      <p>{words.zone(zone)}</p>
                      <div className="meet-days" role="group" aria-label="Day">
                        {days.map(([one]) => <button key={one} type="button" aria-pressed={one === on} onClick={() => { setOn(one); setStart(null) }}><small>{show(dayOf(one), { weekday: 'short', timeZone: 'UTC' })}</small><b>{show(dayOf(one), { day: 'numeric', timeZone: 'UTC' })}</b><small>{show(dayOf(one), { month: 'short', timeZone: 'UTC' })}</small></button>)}
                      </div>
                      <div className="meet-times" role="group" aria-label="Time">
                        {times.map((one) => <button key={one} type="button" aria-pressed={one === start} onClick={() => setStart(one)}>{time(one)}</button>)}
                      </div>
                    </>
                  )}
                  {days?.length === 0 && !problem && <p className="wizard-problem" role="status">{words.none}</p>}
                  {trouble}
                  <div className="button-row">
                    {days?.length === 0 && problem === 'noTimes'
                      ? <button type="button" className="button button-solid" onClick={() => { setProblem(null); load() }}>Try again<Arrow /></button>
                      : <button type="button" className="button button-solid" disabled={!start || busy} onClick={send}>{busy ? words.busy : words.book}<Arrow /></button>}
                    {outside}
                    <button type="button" className="button button-outline" disabled={busy} onClick={() => { setProblem(null); setView('about') }}>{words.back}</button>
                  </div>
                </>
              )}
              {view === 'booked' && (
                <>
                  <p role="status">{words.invite(form.email)}</p>
                  <dl className="wizard-facts">
                    <div><dt>When</dt><dd className="is-open">{at(start, { weekday: 'long', day: 'numeric', month: 'long' })}, {time(start)}</dd></div>
                    <div><dt>How long</dt><dd>{calendar.minutes} minutes</dd></div>
                    <div><dt>Where</dt><dd>{calendar.place}</dd></div>
                    <div><dt>With</dt><dd>{calendar.host}</dd></div>
                  </dl>
                  <div className="button-row"><button type="button" className="button button-solid" onClick={() => dialog.current.close()}>{words.done}</button></div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
