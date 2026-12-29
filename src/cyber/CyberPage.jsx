import { useEffect, useLayoutEffect, useState } from 'react'
import { standing } from '../components/blockArt.js'
import Button, { Arrow } from '../components/Button.jsx'
import Compare from '../components/Compare.jsx'
import Contacted from '../components/Contacted.jsx'
import { installReveal } from '../components/enhance.js'
import Faq from '../components/Faq.jsx'
import { fromBreachKit } from '../components/handOver.js'
import Hero from '../components/Hero.jsx'
import MeetWizard from '../components/MeetWizard.jsx'
import NightEnding from '../components/NightEnding.jsx'
import PinnedSteps from '../components/PinnedSteps.jsx'
import StackCards from '../components/StackCards.jsx'
import StoryLoop from '../components/StoryLoop.jsx'
import TeamGlobe from '../components/TeamGlobe.jsx'
import CheckForm from '../components/CheckForm.jsx'
import Bento from '../components/visuals/Bento.jsx'
import Picture from '../components/visuals/Picture.jsx'
import WorkFeatures from '../components/WorkFeatures.jsx'
import { contact } from '../data/links.js'
import CyberMark from './CyberMark.jsx'
import SiteTour from './SiteTour.jsx'
import { logos } from '../components/funds/logos.js'
import { bento, contactCards, contacted, engagement, features, workCards } from './artCopy.js'
import Dive from './Dive.jsx'
import Radar from './Radar.jsx'
import PricingPage from './PricingPage.jsx'
import { getSession } from './reportApi.js'
import { ask, page } from './reportCopy.js'
import ReportWizard from './ReportWizard.jsx'
import { drawContact, scenes, times as contactTimes, weak } from './scenes/contact.js'
import { drawPrintout, drawTicks, stairs } from './scenes/fields.js'
import { drawShipped } from './scenes/shipped.js'
import { drawStory, points, times } from './scenes/stories.js'
import { drawCables, drawChange, drawKeys, drawTree } from './scenes/tiles.js'
import VersionBoard from './VersionBoard.jsx'
import { compare, ending, faq, outcomes, partners } from './siteCopy.js'

const pictures = { tree: drawTree, route: drawCables, keys: drawKeys, change: drawChange }
const review = { ...bento, tiles: bento.text.map(([id, title, text]) => ({ id, title, text, picture: id === 'board' ? <VersionBoard /> : <Picture draw={pictures[id]} /> })) }
const steps = engagement.steps.map(({ card, ...step }, n) => ({ ...step, visual: <StoryLoop draw={drawStory} times={times[2][n]} at={[2, n]} card={card} /> }))
const reportArt = standing([scenes[0], scenes[2]]) // the app with its bad part, and the report that says where

// To the input. A new visitor has no code, so nothing on the page may ask them for one before they said they have it (CyberKit issue 177).
const toCheck = () => {
  const input = document.getElementById('check')
  input.scrollIntoView({ block: 'center' })
  input.focus({ preventScroll: true })
}

function CyberHome() {
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState({})
  const [asked, setAsked] = useState(null) // from the input, until the wizard closes
  useLayoutEffect(() => installReveal(), [])
  const [came, setCame] = useState(null)
  useEffect(() => {
    // Stripe sends people back to /?paid=yes or no. It only says where they were: the server asks Stripe what was paid.
    const said = new URLSearchParams(window.location.search).get('paid')
    if (said) window.history.replaceState(null, '', window.location.pathname)
    getSession().then((now) => {
      setSession(now)
      if (said && now.signedIn) { setCame(said); setOpen(true) }
    }, () => {})
  }, [])
  // From BreachKit: the website typed there opens the steps here. Without one, the input is ready to type in.
  useEffect(() => {
    const team = fromBreachKit(window.location.hash)
    if (!team) return
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    if (team.site) { setAsked({ site: team.site, team: true }); setOpen(true) } else document.getElementById('check').focus()
  }, [])
  const openReport = () => setOpen(true)
  const close = () => { setOpen(false); setCame(null); setAsked(null) }
  const [label, start] = session.signedIn ? [page.resume, openReport] : [ask.send, toCheck]

  return (
    <div className="home cyber">
      <header className="site-header">
        <div className="header-bar">
          <a href="/" className="wordmark" aria-label="CyberKit home"><CyberMark />cyberkit</a>
          <nav className="header-nav" aria-label="Primary"><a href="#work">What we do</a><a href="#binary">How we read a file</a><a href="/pricing/">Pricing</a><a href="#faq">Questions</a></nav>
          <div className="header-actions"><button type="button" className="button button-outline" onClick={start}>{label}</button></div>
        </div>
      </header>
      <main id="content">
        <Hero title={page.title} words={page.words} body={page.body} offer={page.also} proof={{ ...page.proof, logos }} scene={<SiteTour />} form={<CheckForm words={ask} onSend={(what) => { setAsked(what); setOpen(true) }}><a href="#contacted">{page.ask}</a><button type="button" onClick={openReport}>{page.open}</button></CheckForm>} />
        <Contacted id="contacted" content={contacted} cards={contactCards} scene={drawContact} times={contactTimes} weak={weak}><button type="button" className="button button-outline" onClick={openReport}>{page.open}</button></Contacted>
        <TeamGlobe id="why" content={partners} scene={drawShipped} />
        <WorkFeatures id="work" items={features} label="What we do" cards={workCards} scene={drawStory} times={times} at={points} />
        <Dive />
        <Bento content={review} />
        <PinnedSteps id="engagement" title={engagement.title} body={engagement.body} steps={steps} />
        <Radar />
        <Compare id="compare" content={compare} messyScene={drawPrintout} clearScene={drawTicks} />
        <StackCards id="outcomes" {...outcomes} pattern={stairs} />
        <Faq items={faq} />
        <NightEnding id="contact" {...ending} art={reportArt}>
          <button type="button" className="button button-solid" onClick={start}>{label}<Arrow /></button>
          <Button href={contact} tone="outline" arrow>Talk to us</Button>
        </NightEnding>
      </main>
      <ReportWizard asked={asked} open={open} session={session} came={came} onSession={setSession} onClose={close} onNoCode={() => { close(); requestAnimationFrame(toCheck) }} />
      <MeetWizard brand="cyberkit" />
    </div>
  )
}

// /pricing/ is CyberKit's own page (PricingPage.jsx); the front page is CyberHome above.
export default function CyberPage() {
  return window.location.pathname.replace(/\/+$/, '').endsWith('/pricing') ? <PricingPage /> : <CyberHome />
}
