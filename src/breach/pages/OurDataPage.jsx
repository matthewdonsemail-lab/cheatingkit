import OpenSource from '../../components/OpenSource.jsx'
import Picture from '../../components/visuals/Picture.jsx'
import BreachSearch from '../BreachSearch.jsx'
import { data } from '../data/site.js'
import HowWeGetIt from '../HowWeGetIt.jsx'
import Ending from '../Ending.jsx'
import { drawContact } from '../scenes/contact.js'
import { drawTeam } from '../scenes/stories.js'
import { drawCrowd, drawMask, drawYears } from '../scenes/tiles.js'

// The front page's pictures again, each playing one step on its own.
const EACH = 5
const through = (now) => Math.min(0.99, (now % EACH) / 3.2)
const pictures = {
  who: drawCrowd,
  where: drawYears,
  what: drawMask,
  reach: (ctx, w, h, now) => drawTeam(ctx, w, h, 2, 3, through(now), 0, now),
  fix: (ctx, w, h, now) => drawTeam(ctx, w, h, 2, 1 + (Math.floor(now / EACH) % 2), through(now), 0, now),
  private: (ctx, w, h, now) => drawContact(ctx, w, h, 2, through(now), now),
}
const tells = { ...data.tells, reasons: data.tells.reasons.map((one) => ({ ...one, picture: <Picture draw={pictures[one.id]} scale={1 / 3} /> })) }

export default function OurDataPage() {
  return (
    <>
      <BreachSearch words={data.search} />
      <HowWeGetIt id="how" {...data.how} />
      <OpenSource id="tells" content={tells} />
      <Ending />
    </>
  )
}
