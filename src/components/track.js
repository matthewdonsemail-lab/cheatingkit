// What people do on our three pages, for Google Tag Manager. deploy/tagManager.json is what is in the container: a new event goes in there too.
// Only the names below and these few details go out. Never a website, an address, a name, a code or anything that was found: who did
// what is on our own server (CyberKit's vector/reminders.py).
export const CONTAINER = 'GTM-MMNN898K'
const HOSTS = ['cheatingkit.com', 'www.cheatingkit.com', 'cyber.cheatingkit.com', 'breach.cheatingkit.com']
export const EVENTS = ['step_view', 'check_result', 'pay_box_seen', 'pay_box_click', 'plan_chosen', 'begin_checkout', 'checkout_return', 'purchase', 'sign_out', 'call_step', 'call_booked', 'install_copied']
const DETAILS = { step: /^[a-zA-Z]{1,20}$/, kind: /^(site|app)$/, result: /^[a-zA-Z]{1,20}$/, part: /^[a-z]{1,20}$/, plan: /^(month|year)$/, from: /^(box|locked|header)$/, currency: /^USD$/ }

// What may go out of the details of an event, and nothing else.
export const clean = (details) => Object.fromEntries(Object.entries(details).filter(([name, value]) => (name === 'value' ? Number.isFinite(value) : DETAILS[name]?.test(value))))

// Where the law asks for a yes first, nothing is stored on their computer: Google then only counts.
const ASKS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'CH', 'GB']
const none = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }

export function startTracking() {
  if (!HOSTS.includes(window.location.hostname) || window.dataLayer) return
  window.dataLayer = []
  // Google reads the arguments object itself, so not an array.
  function gtag() { window.dataLayer.push(arguments) } // eslint-disable-line prefer-rest-params
  gtag('consent', 'default', { ...none, analytics_storage: 'granted' })
  gtag('consent', 'default', { ...none, analytics_storage: 'denied', region: ASKS })
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtm.js?id=${CONTAINER}` }))
}

export function track(event, details = {}) {
  if (!EVENTS.includes(event)) throw new Error(`${event} is not in track.js`)
  // Every detail stands in each event, or the layer would keep the one from before.
  window.dataLayer?.push({ step: undefined, kind: undefined, result: undefined, part: undefined, plan: undefined, from: undefined, value: undefined, currency: undefined, ...clean(details), event })
}
