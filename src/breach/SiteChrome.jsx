import Button from '../components/Button.jsx'
import { footer, nav } from './data/site.js'

// Header + footer for the BreachKit marketing pages. Plain anchors: each route is
// its own page served by the SPA's index.html, so a click is an ordinary navigation.
// The check page passes its own button; elsewhere #open makes that page open its form straight away.
export function SiteHeader({ action = <Button href="/check/#open" tone="outline">Open your report</Button> }) {
  return (
    <header className="site-header">
      <div className="header-bar">
        <a href="/" className="wordmark" aria-label="BreachKit home">breachkit</a>
        <nav className="header-nav" aria-label="Primary">
          {nav.map(({ label, to }) => <a key={label} href={to}>{label}</a>)}
        </nav>
        <div className="header-actions">{action}</div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="breach-footer">
      <div className="wrap footer-inner">
        <a href="/" className="wordmark" aria-label="BreachKit home">breachkit</a>
        <div className="footer-cols">
          {footer.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map((l) => (
                  <li key={l.label}><a href={l.to || l.href}>{l.label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
