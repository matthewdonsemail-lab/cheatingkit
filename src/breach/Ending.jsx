import { standing } from '../components/blockArt.js'
import Button from '../components/Button.jsx'
import NightEnding from '../components/NightEnding.jsx'
import { ending } from './data/art.js'
import { site } from './data/site.js'
import { scenes } from './scenes/contact.js'

const art = standing([scenes[0], scenes[2]]) // your team is checked, and the report comes up

export default function Ending() {
  return (
    <NightEnding id="contact" {...ending} art={art}>
      <Button href="/check" arrow>Check your exposure</Button>
      <Button href={site.contact} tone="outline" arrow>Talk to us</Button>
    </NightEnding>
  )
}
