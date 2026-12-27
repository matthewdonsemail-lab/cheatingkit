import { useEffect, useState } from 'react'
import Button, { Arrow } from '../components/Button.jsx'
import Hero from '../components/Hero.jsx'
import MeetWizard from '../components/MeetWizard.jsx'
import { contact } from '../data/links.js'
import { getSession } from './reportApi.js'
import { page } from './reportCopy.js'
import NightPicture from '../components/NightPicture.jsx'
import ReportWizard from './ReportWizard.jsx'
import { SiteHeader } from './SiteChrome.jsx'
import { teamWall } from './teamWall.js'

export default function BreachPage() {
  const [open, setOpen] = useState(() => window.location.hash === '#open')
  const [session, setSession] = useState({})
  useEffect(() => { getSession().then(setSession, () => {}) }, [])
  const label = session.signedIn ? page.resume : page.open

  return (
    <div className="home breach">
      <SiteHeader action={<button type="button" className="button button-solid" onClick={() => setOpen(true)}>{session.signedIn ? page.resume : page.check}</button>} />
      <main id="content">
        <Hero title={page.title} body={page.body} scene={<NightPicture art={teamWall} />} form={<div className="button-row">
          <button type="button" className="button button-solid" onClick={() => setOpen(true)}>{label}<Arrow /></button>
          <Button href={contact} tone="outline">{page.ask}</Button>
        </div>} />
      </main>
      <ReportWizard open={open} session={session} onSession={setSession} onClose={() => setOpen(false)} />
      <MeetWizard brand="breachkit" />
    </div>
  )
}
