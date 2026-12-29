import { readText } from './checkInput.js'

// BreachKit has no check of its own: its breach report on a team comes free in the CyberKit report of the same company. So its buttons
// lead to CyberKit, with the website somebody typed after the #. A browser sends that part to nobody, and CyberKit takes it out of the
// address at once. An email is never put there: only its company's website goes along.
// In dev, the other sites handed over to CyberKit's dev server (pinned in vite.cyber.config.js), never the deployed one.
// VITE_CYBERKIT still wins. The hostname check keeps prerendered pages (no real window) on the deployed address.
const devCyberKit = () => (import.meta.env?.DEV && typeof window !== 'undefined' && ['127.0.0.1', 'localhost'].includes(window.location.hostname) ? 'http://127.0.0.1:5174/' : null)
const CYBERKIT = import.meta.env?.VITE_CYBERKIT || devCyberKit() || 'https://cyber.cheatingkit.com/'

export const toCyberKit = (site) => `${CYBERKIT}#team${site ? `=${encodeURIComponent(site)}` : ''}`

// CyberKit's pricing page. Not on cheatingkit.com: the plans are CyberKit's, and paying happens in its wizard.
export const toCyberKitPricing = () => `${CYBERKIT}pricing/`

// What CyberKit's page was opened with: null, or { site } with the website when there is a good one.
export function fromBreachKit(hash) {
  const [, typed] = /^#team(?:=(.*))?$/.exec(hash) ?? [null, null]
  if (typed === null) return null
  try { return { site: readText(decodeURIComponent(typed ?? '')).site } } catch { return { site: undefined } }
}
