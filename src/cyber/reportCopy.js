// Every word on the report page.
export const page = {
  title: ['We find security', 'holes in your app.'],
  body: 'CyberKit takes apart the app your customers install and looks for known security problems. Your report gives your engineers ==the exact place and the fix==.',
  open: 'Open your report',
  resume: 'Back to your report',
  ask: 'Did we contact you?',
  check: 'Check your app',
}

// The prices are Stripe's. These words have to say the same.
export const plans = [
  { id: 'year', name: 'Yearly', price: '$1,500', per: 'a year', about: '$125 a month, paid once a year' },
  { id: 'month', name: 'Monthly', price: '$150', per: 'a month', about: 'Stop whenever you like' },
]

// The cards beside the payment form. The pictures in the middle three are examples; the first card is the company's own report.
export const tour = {
  steps: [
    { id: 'report', title: 'Your report.', text: 'The reading is done. This is what’s waiting for you.' },
    { id: 'places', title: 'Every place.', text: 'The exact file each problem is in, so nobody has to go looking.' },
    { id: 'fixes', title: 'Every fix.', text: 'The version to move to, or the key to replace.' },
    { id: 'again', title: 'A new one every two weeks.', text: 'We look again and tell you what’s new, what’s fixed and what’s still open.' },
    { id: 'team', title: 'Who does the work.', text: 'You talk to us, not to a sales team.' },
  ],
  funds: 'Backers of companies we’ve found issues in',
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
  emailNeeded: 'This code was used before. To get back in, add the email you gave us then.',
  readerNeeded: 'Add your name and an email address that works.',
  payFirst: 'This opens when the report is paid for.',
  notPaidYet: 'Stripe hasn’t told us about your payment yet. If you paid, wait a minute and check again. You won’t be charged twice.',
  alreadyPaid: 'This report is paid for already.',
  pastDue: 'Your last payment didn’t go through, so the report is locked. Change your card on Stripe’s page and it opens again.',
  refunded: 'Your payment was given back, so the report is locked. Reply to our message if you want it open again.',
  noPayments: 'You can’t pay here yet. Reply to our message and we’ll sort it out.',
  stripeUnavailable: 'We couldn’t reach Stripe just now. Nothing was charged. Try again in a minute.',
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
