// The list on the Our data page: src/breach/data/breaches.json, made by scripts/maintenance/breach-names.py. It holds the names of
// breaches and what kind of details leaked, and nobody's records. The search runs here in the browser, so what somebody types is sent nowhere.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const monthOf = (when) => (when.length === 4 ? when : when ? `${MONTHS[Number(when.slice(5, 7)) - 1]} ${when.slice(0, 4)}` : 'Date not known')
const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// Every breach as { name, site, when, kinds, part, claim, logo }, the newest first. logo: its place in breachLogos.png. claim: only a post on a forum says so. part: the collection of many small sites it came in.
export function readNames({ known, cit0day }) {
  const small = Object.entries(cit0day).flatMap(([kinds, names]) => names.split(' ').map((name) => ({ name, site: '', when: '2020-11', kinds, part: 'Cit0day' })))
  const all = [...known.map(([name, site, when, kinds, claim, logo]) => ({ name, site, when, kinds, claim: Boolean(claim), logo })), ...small.sort((a, b) => (a.name < b.name ? -1 : 1))]
  return all.map((one) => ({ ...one, find: plain(`${one.name} ${one.site}`) }))
}
// A website, a work email or part of a name. Names that start with it come first.
export function search(all, typed) {
  const text = plain(typed.trim()).replace(/^https?:\/\//, '').replace(/^.*@/, '').replace(/^www\./, '').replace(/\/.*$/, '')
  if (!text) return all
  const found = all.filter(({ find }) => find.includes(text))
  const rank = ({ find }) => (find.startsWith(text) ? 0 : find.includes(` ${text}`) ? 1 : 2)
  return found.map((one) => [rank(one), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one)
}
