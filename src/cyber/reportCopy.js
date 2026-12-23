// Every word on the report page.
export const page = {
  title: ['We open your app.', 'You fix it first.'],
  body: 'CyberKit takes apart the app you ship, finds the ==security problems inside== and gives you **the exact place and the fix**.',
  open: 'Open your report',
  resume: 'Back to your report',
  ask: 'Did we contact you?',
  check: 'Check your app',
}

export const stages = ['Your details', 'Reading', 'Summary', 'Full report']

export const errors = {
  noMatch: 'That website and code don’t match. Check both against our message and try again.',
  used: 'This code has already been used. Reply to our message for a new one, or use a DNS record instead.',
  expired: 'This code is more than 30 days old. Reply to our message for a new one, or use a DNS record instead.',
  tooMany: 'That’s too many tries. Wait 15 minutes, then try again.',
  notASite: 'Enter your website’s address, like example.com.',
  dnsNotFound: 'We can’t see the record yet. DNS changes can take a while to show, so try again in a few minutes.',
  dnsStartAgain: 'That record has run out. Start again to get a new one.',
  dnsUnavailable: 'We couldn’t look up your DNS just now. Try again in a minute.',
  noReport: 'Your record is right, but we don’t have a report for this website.',
  signIn: 'You were signed out after 30 minutes. Reply to our message for a new code, or use a DNS record.',
  busy: 'Other reports are being read right now. Try again in a moment.',
  offline: 'We couldn’t reach the server. Check your connection and try again.',
  failed: 'Something went wrong on our side. Try again.',
}

// The server's steps, in order: what each one found.
const count = (n, one, more = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`
export const steps = [
  { id: 'company', name: 'Your company', done: () => 'Results found' },
  { id: 'app', name: 'Your app', done: (n) => `${count(n, 'component')} inside`, skipped: 'We haven’t looked at an app' },
  { id: 'vulnerabilities', name: 'Known problems', done: (n) => (n ? count(n, 'known vulnerability', 'known vulnerabilities') : 'None found'), skipped: 'Only checked for apps' },
  { id: 'site', name: 'Your website', done: (n) => `${count(n, 'endpoint')} in its code`, skipped: 'We haven’t looked at your website' },
  { id: 'keys', name: 'Keys', done: (n) => (n ? `${count(n, 'key')} to rotate` : 'None to rotate') },
  { id: 'picture', name: 'Your front page', done: () => 'Picture taken', skipped: 'We couldn’t open it' },
  { id: 'report', name: 'Your report', done: () => 'Ready to read' },
]
