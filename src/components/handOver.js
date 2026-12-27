import { readText } from './checkInput.js'

// BreachKit has no check of its own: its breach report on a team comes free in the CyberKit report of the same company. So its buttons
// lead to CyberKit, with the website somebody typed after the #. A browser sends that part to nobody, and CyberKit takes it out of the
// address at once. An email is never put there: only its company's website goes along.
const CYBERKIT = import.meta.env?.VITE_CYBERKIT || 'https://cyber.cheatingkit.com/'

export const toCyberKit = (site) => `${CYBERKIT}#team${site ? `=${encodeURIComponent(site)}` : ''}`

// What CyberKit's page was opened with: null, or { site } with the website when there is a good one.
export function fromBreachKit(hash) {
  const [, typed] = /^#team(?:=(.*))?$/.exec(hash) ?? [null, null]
  if (typed === null) return null
  try { return { site: readText(decodeURIComponent(typed ?? '')).site } } catch { return { site: undefined } }
}
