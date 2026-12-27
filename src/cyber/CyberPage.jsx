import { useEffect, useLayoutEffect, useState } from 'react'
import Button, { Arrow } from '../components/Button.jsx'
import Compare from '../components/Compare.jsx'
import Contacted from '../components/Contacted.jsx'
import { installReveal } from '../components/enhance.js'
import Faq from '../components/Faq.jsx'
import FundLogos from '../components/FundLogos.jsx'
import GreenEnding from '../components/GreenEnding.jsx'
import Hero from '../components/Hero.jsx'
import PinnedSteps from '../components/PinnedSteps.jsx'
import StackCards from '../components/StackCards.jsx'
import StoryLoop from '../components/StoryLoop.jsx'
import TeamGlobe from '../components/TeamGlobe.jsx'
import CheckForm from '../components/CheckForm.jsx'
import Bento from '../components/visuals/Bento.jsx'
import Picture from '../components/visuals/Picture.jsx'
import WorkFeatures from '../components/WorkFeatures.jsx'
import { contact } from '../data/links.js'
import AppScene from './AppScene.jsx'
import { bento, contactCards, contacted, engagement, features, workCards } from './artCopy.js'
import Dive from './Dive.jsx'
import Radar from './Radar.jsx'
import { getSession } from './reportApi.js'
import { ask, page } from './reportCopy.js'
import ReportWizard from './ReportWizard.jsx'
import { drawSlices, times as contactTimes, weak } from './scenes/contact.js'
import { drawPrintout, drawTicks, drawTiles, drawWall, stairs } from './scenes/fields.js'
import { drawStory, points, times } from './scenes/stories.js'
import { drawCables, drawChange, drawKeys, drawTree } from './scenes/tiles.js'
import VersionBoard from './VersionBoard.jsx'
import { compare, ending, faq, outcomes, partners } from './siteCopy.js'

const pictures = { tree: drawTree, route: drawCables, keys: drawKeys, change: drawChange }
const review = { ...bento, tiles: bento.text.map(([id, title, text]) => ({ id, title, text, picture: id === 'board' ? <VersionBoard /> : <Picture draw={pictures[id]} /> })) }
const steps = engagement.steps.map(({ card, ...step }, n) => ({ ...step, visual: <StoryLoop draw={drawStory} times={times[2][n]} at={[2, n]} card={card} /> }))

export default function CyberPage() {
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
  const label = session.signedIn ? page.resume : page.open

  return (
    <div className="home cyber">
      <header className="site-header">
        <div className="header-bar">
          <a href="/" className="wordmark" aria-label="CyberKit home">cyberkit</a>
          <nav className="header-nav" aria-label="Primary"><a href="#work">What we do</a><a href="#binary">How we read a file</a><a href="#faq">Questions</a></nav>
          <div className="header-actions"><button type="button" className="button button-solid" onClick={() => (session.signedIn ? setOpen(true) : document.getElementById('check').focus())}>{session.signedIn ? page.resume : page.check}</button></div>
        </div>
      </header>
      <main id="content">
        <Hero title={page.title} body={page.body} scene={<AppScene />} form={<CheckForm words={ask} onSend={(what) => { setAsked(what); setOpen(true) }} />}>
          <button type="button" className="button button-outline" onClick={() => setOpen(true)}>{label}</button>
          <Button href="#contacted" tone="outline">{page.ask}</Button>
        </Hero>
        <FundLogos label="Backers of companies we’ve found issues in" />
        <Contacted id="contacted" content={contacted} cards={contactCards} scene={drawSlices} times={contactTimes} weak={weak} />
        <TeamGlobe id="why" content={partners} />
        <WorkFeatures id="work" items={features} label="What we do" cards={workCards} scene={drawStory} times={times} at={points} />
        <Dive />
        <Bento content={review} />
        <PinnedSteps id="engagement" title={engagement.title} body={engagement.body} steps={steps} />
        <Radar />
        <Compare id="compare" content={compare} messyScene={drawPrintout} clearScene={drawTicks} />
        <StackCards id="outcomes" {...outcomes} pattern={stairs} />
        <Faq items={faq} />
        <GreenEnding id="contact" {...ending} below={drawWall} screen={drawTiles}>
          <button type="button" className="button button-dark" onClick={() => setOpen(true)}>{label}<Arrow /></button>
          <Button href={contact} tone="clear" arrow>Talk to us</Button>
        </GreenEnding>
      </main>
      <ReportWizard asked={asked} open={open} session={session} came={came} onSession={setSession} onClose={() => { setOpen(false); setCame(null); setAsked(null) }} />
    </div>
  )
}
