import { standing } from '../components/blockArt.js'
import Button from '../components/Button.jsx'
import { toCyberKit } from '../components/handOver.js'
import NightEnding from '../components/NightEnding.jsx'
import { ending } from './data/art.js'
import { site } from './data/site.js'
import { scenes } from './scenes/contact.js'

const art = standing([scenes[0], scenes[2]]) // your team is checked, and the report comes up

export default function Ending() {
  return (
    <NightEnding id="contact" {...ending} art={art}>
      <Button href={toCyberKit()} arrow>Get it with CyberKit</Button>
      <Button href={site.contact} tone="outline" arrow>Talk to us</Button>
    </NightEnding>
  )
}
