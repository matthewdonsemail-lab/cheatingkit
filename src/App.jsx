import { useEffect, useLayoutEffect } from 'react'
import DocsPage from './components/docs/DocsPage.jsx'
import { installReveal, restOffScreen, startLenis } from './components/enhance.js'
import Footer from './components/Footer.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import MeetWizard from './components/MeetWizard.jsx'
import HomePage from './pages/HomePage.jsx'
import ProductPage from './pages/ProductPage.jsx'

const under = (base) => window.location.pathname === base || window.location.pathname.startsWith(`${base}/`)

export default function App() {
  useLayoutEffect(() => installReveal(), [])
  useEffect(() => startLenis(), [])
  useEffect(() => restOffScreen(), [])
  if (under('/docs')) return <DocsPage />
  const product = under('/product')

  return (
    <div className="home">
      <a className="skip-link" href="#content">Skip to content</a>
      <SiteHeader home={!product} />
      <main id="content" tabIndex={-1}>{product ? <ProductPage /> : <HomePage />}</main>
      <Footer />
      <MeetWizard brand="cheatingkit" />
    </div>
  )
}
