import Button from '../../components/Button.jsx'
import Hero from '../../components/Hero.jsx'
import PinnedSteps from '../../components/PinnedSteps.jsx'
import StackCards from '../../components/StackCards.jsx'
import StoryLoop from '../../components/StoryLoop.jsx'
import Unlock from '../Unlock.jsx'
import { outcomes, report, steps } from '../data/art.js'
import { product } from '../data/site.js'
import Ending from '../Ending.jsx'
import PeopleScene from '../PeopleScene.jsx'
import { ripple } from '../scenes/fields.js'
import { drawTeam } from '../teamScene.js'

const items = steps.items.map(({ scene, card, ...step }) => ({ ...step, visual: <StoryLoop draw={drawTeam} at={scene} card={card} /> }))

export default function ProductPage() {
  return (
    <>
      <Hero {...product.hero} scene={<PeopleScene tall={0.3} />}><Button href="/check">Check your exposure</Button></Hero>
      <PinnedSteps id="steps" title={steps.title} body={steps.body} steps={items} />
      <Unlock {...report} />
      <StackCards id="what-you-get" {...outcomes} pattern={ripple} />
      <Ending />
    </>
  )
}
