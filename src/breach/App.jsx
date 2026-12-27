import { useEffect, useLayoutEffect } from 'react'
import { installReveal, startLenis } from '../components/enhance.js'
import MeetWizard from '../components/MeetWizard.jsx'
import BreachPage from './BreachPage.jsx'
import HomePage from './pages/HomePage.jsx'
import OurDataPage from './pages/OurDataPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import { Footer, SiteHeader } from './SiteChrome.jsx'

// Path-prefix routing, like the landing's App.jsx — no router lib. Each path is served
// the SPA's index.html; this picks the page. The report wizard keeps its own chrome.
const path = () => (window.location.pathname.replace(/\/+$/, '') || '/')

export default function App() {
  const p = path()
  const check = p === '/check' || p === '/report'
  useLayoutEffect(() => (check ? undefined : installReveal()), [check])
  useEffect(() => (check ? undefined : startLenis()), [check])
  if (check) return <BreachPage />

  const Page = p === '/product' ? ProductPage : p === '/our-data' ? OurDataPage : HomePage
  return (
    <div className="home breach">
      <a className="skip-link" href="#content">Skip to content</a>
      <SiteHeader />
      <main id="content" tabIndex={-1}><Page /></main>
      <Footer />
      <MeetWizard brand="breachkit" />
    </div>
  )
}
