import { useEffect, useLayoutEffect, useState } from 'react'
import { standing } from '../components/blockArt.js'
import Backers from '../components/Backers.jsx'
import Button, { Arrow } from '../components/Button.jsx'
import CheckForm from '../components/CheckForm.jsx'
import Faq from '../components/Faq.jsx'
import GlitchWord from '../components/GlitchWord.jsx'
import { installReveal } from '../components/enhance.js'
import MeetWizard from '../components/MeetWizard.jsx'
import NightEnding from '../components/NightEnding.jsx'
import NightPicture from '../components/NightPicture.jsx'
import { rich } from '../components/rich.jsx'
import Steps from '../components/Steps.jsx'
import { contact } from '../data/links.js'
import { logos } from '../components/funds/logos.js'
import CyberMark from './CyberMark.jsx'
import { getSession } from './reportApi.js'
import { ask, page, plans } from './reportCopy.js'
import ReportWizard from './ReportWizard.jsx'
import { scenes } from './scenes/contact.js'
import { ending, faq } from './siteCopy.js'

const reportArt = standing([scenes[0], scenes[2]]) // the app with its bad part, and the report that says where

// The same still water behind the cards, with nothing standing in it: no picture sinks and no cards change around.
const waterOnly = { width: 100, height: 84, paint() {} }

const withWords = (line, words) => {
  if (!words) return line
  const [before, after] = line.split(words[0])
  return <>{before}<GlitchWord words={words} />{after}</>
}

const month = plans.find(({ id }) => id === 'month')
const year = plans.find(({ id }) => id === 'year')


// Two cards, side by side, in the scene-card shape the scroll scenes use: grey header on top,
// words at the bottom over the accent steps, one row marked at a time. What you get is the wizard's list.
const cards = [
  {
    id: year.id,
    name: year.name,
    tag: 'Best value',
    featured: true,
    price: year.price,
    rows: [
      ['A year', year.price, 'ok'],
      ['Monthly would be', year.was],
      ['Cancel', 'Whenever'],
    ],
  },
  {
    id: month.id,
    name: month.name,
    tag: month.first.tag,
    featured: false,
    price: month.first.price,
    rows: [
      ['First month', month.first.price, 'ok'],
      ['Then', `${month.price} ${month.per}`],
      ['Cancel', 'Whenever'],
    ],
  },
]

export default function PricingPage() {
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState(null)
  const [session, setSession] = useState({})
  useLayoutEffect(() => installReveal(), [])
  useEffect(() => { getSession().then(setSession, () => {}) }, [])
  const openReport = () => setOpen(true)
  const label = session.signedIn ? page.resume : ask.send

  return (
    <div className="home cyber pricing-page">
      <header className="site-header">
        <div className="header-bar">
          <a href="/" className="wordmark" aria-label="CyberKit home"><CyberMark />cyberkit</a>
          <nav className="header-nav" aria-label="Primary"><a href="/">What we do</a><a href="/pricing/" aria-current="page">Pricing</a><a href="#faq">Questions</a></nav>
          <div className="header-actions"><button type="button" className="button button-outline" onClick={openReport}>{label}</button></div>
        </div>
      </header>
      <main id="content">
        <section className="pricing-cards hero is-offer" aria-label="Plans">
          <div className="hero-scene"><NightPicture art={waterOnly} /></div>
          <div className="pricing-hold">
          <div className="hero-offer">
            <a className="slab hero-also" href={page.also.href}><span>{page.also.text}</span><b>{page.also.more}<Arrow /></b></a>
            <h1>{page.title[0]}<br />{withWords(page.title[1], page.words)}</h1>
            <p>{rich(page.body)}</p>
            <CheckForm words={ask} onSend={(what) => { setAsked(what); setOpen(true) }}><a href="#contacted">{page.ask}</a><button type="button" onClick={openReport}>{page.open}</button></CheckForm>
            <Backers proof={{ ...page.proof, logos }} accent />
          </div>
          <div className="wrap pricing-frame">
            <div className="pricing-card-row">
            {cards.map((card) => (
              <article key={card.id} className={`scene-card pricing-card${card.featured ? ' is-featured' : ''}`}>
                <b>{card.name}</b>
                <div className="scene-card-body">
                  <Steps />
                  {card.tag && <mark className="pricing-card-tag">{card.tag}</mark>}
                  <p className="pricing-card-price">{card.price}</p>
                  <dl style={{ '--rows': card.rows.length, '--now': card.rows.length - 1 }}>
                    {card.rows.map(([term, text, look], row) => (
                      <div key={term} className={`is-in${look ? ` is-${look}` : ''}`} style={{ '--r': row }}><dt>{term}</dt><dd>{text}</dd></div>
                    ))}
                  </dl>
                  <div className="pricing-card-foot">
                    <button type="button" className={`button ${card.featured ? 'button-solid' : 'button-outline'}`} onClick={openReport}>{ask.send}<Arrow /></button>
                  </div>
                </div>
              </article>
            ))}
            </div>
            <p className="pricing-fine">Prices in US dollars. You only pay after we read your website and you see how much we found. If we cannot read it, you pay nothing.</p>
          </div>
          </div>
        </section>

        <Faq items={faq} />

        <NightEnding id="contact" {...ending} art={reportArt}>
          <button type="button" className="button button-solid" onClick={openReport}>{label}<Arrow /></button>
          <Button href={contact} tone="outline" arrow>Talk to us</Button>
        </NightEnding>
      </main>
      <ReportWizard asked={asked} open={open} session={session} came={null} onSession={setSession} onClose={() => { setOpen(false); setAsked(null) }} onNoCode={() => { setOpen(false); setAsked(null) }} />
      <MeetWizard brand="cyberkit" />
    </div>
  )
}
