import { siteOf } from '../components/checkInput.js'

// Every "Check with us", "Talk to us" and "Get in touch" opens the steps to book a call (components/MeetWizard.jsx).
// Whose calendar it is, is set here and nowhere else.
export const calendar = { username: 'mandeep-singh-wwnnyw', slug: 'intro-call', minutes: 30, host: 'Mandeep Singh', place: 'Google Meet', page: 'https://cal.com/mandeep-singh-wwnnyw/intro-call' }

export const words = {
  stages: ['About you', 'Pick a time', 'Booked'],
  about: 'Book a call with us.',
  why: `${calendar.minutes} minutes on ${calendar.place}, with one of the two people who do the work.`,
  points: [
    ['Tell us what you need', 'Your website, your app, your team, or a message we sent you.'],
    ['We look at it together', 'What we’d check first, and what that would show you.'],
    ['You decide what’s next', 'A report, help with a fix, or nothing at all.'],
  ],
  name: 'Your name',
  email: 'Work email',
  site: 'Website',
  kept: 'cal.com keeps our calendar, so your details go there when you book.',
  next: 'Pick a time',
  pick: 'Pick a time.',
  zone: (zone) => `Times are in your time zone, ${zone.replaceAll('_', ' ')}.`,
  loading: 'Looking for open times.',
  none: 'There’s no open time in the next two weeks.',
  book: 'Book the call',
  busy: 'Booking',
  back: 'Back',
  booked: 'You’re booked.',
  invite: (email) => `The invitation is on its way to ${email}. It has the link to join, and one to move or cancel the call.`,
  done: 'Done',
  outside: 'Open the calendar on cal.com',
  problems: {
    noTimes: 'We couldn’t load the open times.',
    taken: 'Somebody just took that time. Pick another one.',
    unsure: 'We lost the connection, so we can’t tell if your call was booked. Look for an invitation in your email before you try again.',
    tooMany: 'That’s too many tries. Wait a minute, then try again.',
    failed: 'The call wasn’t booked. Try again, or use the calendar on cal.com.',
    email: 'Check your email address.',
  },
}

// A work email says the website. A personal one says nothing.
const PERSONAL = /^(gmail|googlemail|outlook|hotmail|live|yahoo|icloud|me|aol|proton|protonmail|gmx)\./
export const siteFrom = (email) => {
  const site = email.includes('@') ? siteOf(email.trim().split('@').pop()) : null
  return site && !PERSONAL.test(site) ? site : ''
}
