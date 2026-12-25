import Button from '../../components/Button.jsx'
import Hero from '../../components/Hero.jsx'
import OpenSource from '../../components/OpenSource.jsx'
import Unlock from '../Unlock.jsx'
import { report } from '../data/art.js'
import { data } from '../data/site.js'
import Ending from '../Ending.jsx'
import PeopleScene from '../PeopleScene.jsx'

export default function OurDataPage() {
  return (
    <>
      <Hero {...data.hero} scene={<PeopleScene tall={0.3} />}><Button href="#report">See a sample report</Button></Hero>
      <Unlock {...report} />
      <OpenSource id="tells" content={data.tells} />
      <Ending />
    </>
  )
}
