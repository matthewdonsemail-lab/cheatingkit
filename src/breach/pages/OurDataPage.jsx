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
      <Hero {...data.hero} scene={<PeopleScene tall={0.3} />}><Button href="#rules">Read the rules</Button></Hero>
      <OpenSource id="rules" content={data.rules} />
      <Unlock {...report} />
      <Ending />
    </>
  )
}
