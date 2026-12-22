import claudeCode from './agentIcons/claudeCode.svg?raw'
import codex from './agentIcons/codex.svg?raw'
import hermes from './agentIcons/hermes.svg?raw'
import chevron from './pixelarticons/chevron-down.svg?raw'
import close from './pixelarticons/close.svg?raw'

// Pixelarticons (MIT, licence beside the files), and each agent's own logo drawn in pixels.
// They take the colour of the text round them.
const icons = { chevron, claudeCode, close, codex, hermes }

export default function Icon({ name }) {
  return <span className="pixel-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} />
}
