import { useEffect, useState } from 'react'
import Button, { Arrow } from '../components/Button.jsx'
import Hero from '../components/Hero.jsx'
import HeroMarks from '../components/HeroMarks.jsx'
import VaultScene from '../components/VaultScene.jsx'
import { contact } from '../data/links.js'
import { getSession } from './reportApi.js'
import { page } from './reportCopy.js'
import ReportWizard from './ReportWizard.jsx'

export default function BreachPage() {
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState({})
  useEffect(() => { getSession().then(setSession, () => {}) }, [])
  const label = session.signedIn ? page.resume : page.open

  return (
    <div className="home breach">
      <header className="site-header">
        <div className="header-bar">
          <a href="https://cheatingkit.com/" className="wordmark" aria-label="CheatingKit home">cheatingkit</a>
          <span />
          <div className="header-actions"><Button href="https://cheatingkit.com/#contacted" tone="outline">Did we contact you?</Button></div>
        </div>
      </header>
      <main id="content">
        <Hero title={page.title} body={page.body} scene={<><VaultScene /><HeroMarks /></>}>
          <button type="button" className="button button-solid" onClick={() => setOpen(true)}>{label}<Arrow /></button>
          <Button href={contact} tone="outline">{page.ask}</Button>
        </Hero>
      </main>
      <ReportWizard open={open} session={session} onSession={setSession} onClose={() => setOpen(false)} />
    </div>
  )
}
