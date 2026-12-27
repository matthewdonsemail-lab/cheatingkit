// Our calendar on cal.com: which times are open, and booking one. Both work straight from the page, without a key.
// Somebody's details only go in the body of the booking, never in an address.
const API = 'https://api.cal.com/v2'
const DAYS = 14
const WAIT = 20_000

const failed = (why) => new Error(why)
const day = (time) => new Date(time).toISOString().slice(0, 10)

// The days with an open time, soonest first: [['2026-12-28', ['2026-12-28T08:00:00.000+07:00', ...]], ...]. Days are the visitor's own.
export async function openTimes({ username, slug }, zone, now = Date.now()) {
  const query = new URLSearchParams({ username, eventTypeSlug: slug, start: day(now), end: day(now + DAYS * 864e5), timeZone: zone })
  try {
    const answer = await fetch(`${API}/slots?${query}`, { headers: { 'cal-api-version': '2024-09-04' }, signal: AbortSignal.timeout(WAIT) })
    if (!answer.ok) throw failed('noTimes')
    const { data } = await answer.json()
    return Object.entries(data).map(([on, times]) => [on, times.map(({ start }) => start)]).filter(([, times]) => times.length).sort(([a], [b]) => a.localeCompare(b)).slice(0, DAYS)
  } catch { throw failed('noTimes') }
}

// Books a time. The error's message is the name of the text to show. 'unsure': it may have been booked.
export async function book({ username, slug }, { start, zone, name, email, site, from }) {
  let answer
  try {
    answer = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'cal-api-version': '2024-08-13' },
      signal: AbortSignal.timeout(WAIT),
      body: JSON.stringify({
        username, eventTypeSlug: slug, start: new Date(start).toISOString(),
        attendee: { name, email, timeZone: zone, language: 'en' },
        bookingFieldsResponses: { notes: [site && `Website: ${site}`, `Booked on ${from}`].filter(Boolean).join('\n') },
      }),
    })
  } catch { throw failed('unsure') }
  if (answer.ok) return
  if (answer.status >= 500) throw failed('unsure')
  if (answer.status === 429) throw failed('tooMany')
  const said = (await answer.json().catch(() => null))?.error?.message ?? ''
  throw failed(/already|not available|in the past|no longer|too soon/i.test(said) ? 'taken' : /email/i.test(said) ? 'email' : 'failed')
}
