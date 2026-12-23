import Button from '../components/Button.jsx'
import GreenEnding from '../components/GreenEnding.jsx'
import { drawBlinds, drawKeyhole } from './scenes/fields.js'
import { ending } from './data/art.js'
import { site } from './data/site.js'

export default function Ending() {
  return (
    <GreenEnding id="contact" {...ending} below={drawBlinds} screen={drawKeyhole}>
      <Button href="/check" tone="dark" arrow>Check your exposure</Button>
      <Button href={site.contact} tone="clear" arrow>Talk to us</Button>
    </GreenEnding>
  )
}
