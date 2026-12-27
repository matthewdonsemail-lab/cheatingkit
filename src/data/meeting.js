// Every "Check with us", "Talk to us" and "Get in touch" opens the steps to book a call (components/MeetWizard.jsx).
// Whose calendar it is, and who is on the call, is set here and nowhere else.
export const calendar = { page: 'https://calendly.com/matthewdondev/disqualfieid', minutes: 30, hosts: ['Matthew Don', 'Mandeep Singh'], place: 'Google Meet' }

const first = calendar.hosts.map((name) => name.split(' ')[0])
export const both = first.join(' and ')

export const words = {
  stages: ['Your call', 'Pick a time', 'Booked'],
  about: 'Book a call with us.',
  why: `You’ll talk to both ==${first.join('== and ==')}==.`,
  next: 'Pick a time',
  kept: 'The calendar comes from Calendly, which keeps the details you give it.',
  pick: 'Pick a time.',
  loading: 'Opening the calendar.',
  slow: 'The calendar isn’t opening here.',
  outside: 'Open it on Calendly',
  booked: 'You’re booked.',
  invite: 'The invitation is on its way to your email. It has the link to join, and one to move or cancel the call.',
  done: 'Done',
}

// Calendly's own window, inside our page. It tells the page it is on when a call is booked, but only when it knows which page that is.
const ORIGIN = 'https://calendly.com'
export const windowOf = (host) => `${calendar.page}?${new URLSearchParams({ embed_domain: host, embed_type: 'Inline', hide_event_type_details: 1 })}`

// What a message says, when it is really from that window: 'open', 'booked' or nothing.
export const heard = ({ origin, source, data }, frame) => {
  if (origin !== ORIGIN || !frame || source !== frame) return null
  return { 'calendly.event_type_viewed': 'open', 'calendly.event_scheduled': 'booked' }[data?.event] ?? null
}
