import chevron from './pixelarticons/chevron-down.svg?raw'
import close from './pixelarticons/close.svg?raw'

// Pixelarticons (MIT, licence beside the files). They take the colour of the text round them.
const icons = { chevron, close }

export default function Icon({ name }) {
  return <span className="pixel-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} />
}
