// What somebody typed or picked on the front page, made into something we can check. It stays in the page:
// nothing here goes into an address, a log or a request.
// Anybody can have an address there, so it confirms no company, also when typed as a website.
const PERSONAL = new Set(['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'yahoo.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com'])
export const APP_FILES = ['.exe', '.msi', '.dmg', '.pkg', '.deb', '.rpm', '.appimage', '.zip']

// The website in the text, or null. A work email counts as its company's website.
export function siteOf(text) {
  const typed = text.trim()
  if (!typed || /\s/.test(typed)) return null
  let host
  try {
    host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`).hostname
  } catch { return null }
  host = host.toLowerCase().replace(/^www\./, '').replace(/\.$/, '')
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(?!\d+$)[a-z0-9-]{2,}$/.test(host) ? host : null
}

// { site }, with the email when one was typed, or { problem } by the name of the message.
export function readText(text) {
  const site = siteOf(text)
  if (!site) return { problem: 'notASite' }
  return PERSONAL.has(site) ? { problem: 'personal' } : { site, ...(/^[^@\s/:]+@[^@\s/:]+$/.test(text.trim()) && { email: text.trim() }) }
}

export function readFile(file) {
  if (!file) return { problem: 'notAnApp' }
  return APP_FILES.some((end) => file.name.toLowerCase().endsWith(end)) && file.size > 0
    ? { file: { name: file.name, size: file.size } }
    : { problem: 'notAnApp' }
}

export const sizeOf = (bytes) => (bytes < 1e6 ? 'under 1 MB' : bytes < 1e9 ? `${Math.round(bytes / 1e6)} MB` : `${(bytes / 1e9).toFixed(1)} GB`)

// Is a confirmed domain the one of this website? app.example.com belongs to example.com. A file has no website, so any domain will do.
export const covers = (domain, site) => Boolean(domain) && (!site || site === domain || site.endsWith(`.${domain}`))
