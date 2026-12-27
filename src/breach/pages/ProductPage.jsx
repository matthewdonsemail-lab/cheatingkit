import Button from '../../components/Button.jsx'
import Hero from '../../components/Hero.jsx'
import NightPicture from '../../components/NightPicture.jsx'
import PinnedSteps from '../../components/PinnedSteps.jsx'
import StackCards from '../../components/StackCards.jsx'
import StoryLoop from '../../components/StoryLoop.jsx'
import Unlock from '../Unlock.jsx'
import { outcomes, report, steps } from '../data/art.js'
import { product } from '../data/site.js'
import Ending from '../Ending.jsx'
import { ripple } from '../scenes/fields.js'
import { drawTeam, times } from '../scenes/stories.js'
import { teamWall } from '../teamWall.js'

const items = steps.items.map(({ scene, rows, card, ...step }) => ({ ...step, visual: <StoryLoop draw={drawTeam} times={rows ?? times[scene[0]][scene[1]]} at={scene} card={card} /> }))

export default function ProductPage() {
  return (
    <>
      <Hero {...product.hero} scene={<NightPicture art={teamWall} />} form={<div className="button-row"><Button href="/check">Check your exposure</Button></div>} />
      <PinnedSteps id="steps" title={steps.title} body={steps.body} steps={items} />
      <Unlock {...report} />
      <StackCards id="what-you-get" {...outcomes} pattern={ripple} />
      <Ending />
    </>
  )
}
