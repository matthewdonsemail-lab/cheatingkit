import { useEffect, useState } from 'react'
import Compare from '../../components/Compare.jsx'
import Contacted from '../../components/Contacted.jsx'
import Faq from '../../components/Faq.jsx'
import FundLogos from '../../components/FundLogos.jsx'
import Hero from '../../components/Hero.jsx'
import StackCards from '../../components/StackCards.jsx'
import TeamGlobe from '../../components/TeamGlobe.jsx'
import CheckForm from '../../components/CheckForm.jsx'
import Bento from '../../components/visuals/Bento.jsx'
import Picture from '../../components/visuals/Picture.jsx'
import WorkFeatures from '../../components/WorkFeatures.jsx'
import { bento, compare, contactCards, contacted, features, outcomes, partners, ranking, report, workCards } from '../data/art.js'
import { faq, hero } from '../data/site.js'
import Ending from '../Ending.jsx'
import PeopleScene from '../PeopleScene.jsx'
import Ranking from '../Ranking.jsx'
import { ask } from '../reportCopy.js'
import { getSession } from '../reportApi.js'
import ReportWizard from '../ReportWizard.jsx'
import Unlock from '../Unlock.jsx'
import { drawHalftone, times as contactTimes, weak } from '../scenes/contact.js'
import { drawPour, drawRows, ripple } from '../scenes/fields.js'
import { drawLeaks } from '../scenes/leaks.js'
import { drawCrowd, drawDoors, drawMails, drawMask, drawYears } from '../scenes/tiles.js'
import { drawTeam, points, times } from '../teamScene.js'

const pictures = { mails: drawMails, route: drawDoors, crowd: drawCrowd, years: drawYears, mask: drawMask }
const check = { ...bento, tiles: bento.text.map(([id, title, text]) => ({ id, title, text, picture: <Picture draw={pictures[id]} /> })) }

export default function HomePage() {
  const [asked, setAsked] = useState(null) // from the input, until the wizard closes
  const [session, setSession] = useState({})
  useEffect(() => { getSession().then(setSession, () => {}) }, [])
  return (
    <>
      <Hero {...hero} scene={<PeopleScene mid={0.46} tall={0.5} />} form={<CheckForm words={ask} onSend={setAsked}><a href="#contacted">Did we contact you?</a></CheckForm>} />
      <FundLogos label="Backers of companies CyberKit has found issues in" />
      <Contacted id="contacted" content={contacted} cards={contactCards} scene={drawHalftone} times={contactTimes} weak={weak} />
      <TeamGlobe id="why" content={partners} scene={drawLeaks} />
      <WorkFeatures id="work" items={features} label="What we do" cards={workCards} scene={drawTeam} times={times} at={points} />
      <Bento content={check} />
      <Ranking {...ranking} />
      <Unlock {...report} />
      <Compare id="compare" content={compare} messyScene={drawPour} clearScene={drawRows} />
      <StackCards id="outcomes" {...outcomes} pattern={ripple} />
      <Faq items={faq} />
      <Ending />
      <ReportWizard asked={asked} open={Boolean(asked)} session={session} onSession={setSession} onClose={() => setAsked(null)} />
    </>
  )
}
