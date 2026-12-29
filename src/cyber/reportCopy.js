import { proof } from '../components/funds/logos.js'

// Every word on the report page.
export const page = {
  title: ['Find your security holes', 'before hackers do.'],
  words: ['hackers', 'AI agents'], // the first one stands in the title
  body: 'You get [[each problem]] and ==the fix==.',
  open: 'Open your report',
  resume: 'Back to your report',
  ask: 'Did we contact you?',
  also: { text: 'Free breach report on your team via BreachKit', more: 'Click to find out more', href: 'https://breach.cheatingkit.com/' },
  // From the database on 27 December 2026: 817 companies with a problem. By fund: Menlo Ventures 94, Accel 79, IVP 71,
  // USV 66, Greylock 58, Y Combinator 16. It says who backs the companies, not that a fund works with us.
  proof,
}

// The prices are Stripe's. These words have to say the same.
export const plans = [
  { id: 'year', name: 'Yearly', was: '$1,800', price: '$299', per: 'a year', about: 'Twelve months at $150 would be $1,800' },
  // first: what a company that never paid sees, as long as the server says the offer is on
  { id: 'month', name: 'Monthly', price: '$150', per: 'a month', about: 'Stop whenever you like', first: { tag: 'Limited time only', was: '$150', price: '$24.97', per: 'first month', about: 'Then $150 a month. Stop whenever you like' } },
]

// Format US cents as dollars, leaving off .00 on whole dollars.
export const money = (cents) => `$${(cents / 100).toLocaleString('en', cents % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})}`

// The plans shown on the payment step, with either the first-month offer or a working promo code from the server.
export const shownPlans = (first, applied) => plans.map(({ first: intro, ...plan }) => {
  const cents = applied?.[plan.id === 'year' ? 'yearPrice' : 'monthPrice']
  if (typeof cents === 'number' && cents > 0) {
    return { ...plan, tag: applied.code, was: plan.price, price: money(cents) }
  }
  return { ...plan, ...(first && intro) }
})

export const promo = {
  label: 'Promo code',
  placeholder: 'Enter a code',
  apply: 'Apply',
  checking: 'Checking',
  remove: 'Remove',
  applied: (code) => `${code} is on. Your discount is shown above.`,
}

// Over the locked report, as they scroll. It says no more than the counts do: it is urgent when something is critical or high, or a key is out.
export const gate = ({ cves, severity, keys }) => {
  const urgent = severity.critical + severity.high + keys
  if (!cves && !keys) return null
  const all = cves + keys
  return {
    title: 'Get the full report.',
    text: urgent
      ? `We found ==${all.toLocaleString('en')} ${all === 1 ? 'problem' : 'problems'}==, and ==${urgent.toLocaleString('en')} ${urgent === 1 ? 'is' : 'are'} urgent==. Your customers could be at risk until ${urgent === 1 ? 'it is' : 'they are'} fixed.`
      : `We found ==${all.toLocaleString('en')} ${all === 1 ? 'problem' : 'problems'}==. The report has the exact place and the fix for ${all === 1 ? 'it' : 'each one'}.`,
  }
}

// The cheapest way in, under its button. first: they never paid, and the offer is on.
export const cheapest = (first) => {
  const { price, per, first: offer } = plans.find(({ id }) => id === 'month')
  return first ? `${offer.price} for the first month, then ${price} ${per}` : `From ${price} ${per}`
}

// What paying gets them. later: not there yet, so it says so.
export const gets = [
  { text: 'Every place and every fix, and a new report every two weeks' },
  { text: 'Access to our CyberCI environment, and other tools to protect your customers', later: 'TBA' },
]

// The cards beside the payment form. The pictures in the middle three are examples; the first card is the company's own report.
export const tour = {
  steps: [
    { id: 'report', title: 'Your report.', text: 'The reading is done. This is what’s waiting for you.' },
    { id: 'places', title: 'Every place.', text: 'The exact file or address each problem is in, so nobody has to go looking.' },
    { id: 'fixes', title: 'Every fix.', text: 'The version to move to, or the key to replace.' },
    { id: 'again', title: 'A new one every two weeks.', text: 'We look again and tell you what’s new, what’s fixed and what’s still open.' },
    { id: 'team', title: 'Who does the work.', text: 'You talk to us, not to a sales team.' },
  ],
  funds: 'Backers of companies we’ve found issues in',
}

// The input on the front page.
export const ask = {
  label: 'Your website',
  placeholder: 'example.com',
  send: 'Check my website',
  upload: 'Or upload your app',
  note: '==Limited time only==: first month [[$24.97]]. Then $150 a month. It’s free to check.',
  problems: {
    notASite: 'Enter your website’s address, like example.com.',
    personal: 'Enter your company’s website, or use your work email.',
    notAnApp: 'We can open .exe, .msi, .dmg, .pkg, .deb, .rpm, .AppImage and .zip files.',
  },
}

// What happens after it (CyberKit issue 108). Where the server can't do this, the wizard only shows the steps.
export const outline = {
  title: 'How your check works.',
  team: ['Your team’s breach report', 'Included free'], // for somebody who comes from BreachKit
  steps: [
    { short: 'Your check', name: 'Tell us what to check' },
    { short: 'Your email', name: 'Confirm your work email' },
    { short: 'Reading', name: 'We read it' },
    { short: 'Payment', name: 'See how much we found, then pay' },
    { short: 'Results', name: 'Read your report' },
  ],
  notYet: 'You can’t start a check here yet. Nothing was sent or kept.',
  code: 'We wrote to you?',
  // when the server can email a code
  emailOnly: 'You can confirm your email now. The check itself can’t start here yet.',
  next: 'Confirm my email',
  wait: 'One moment.',
  retry: 'Try again',
}

// Its second step.
export const emailStep = {
  title: 'Confirm your work email.',
  email: 'Your work email',
  why: 'We send ==a code== to an address on your website’s domain, so only your company sees its report.',
  send: 'Send me a code',
  sent: ({ email, minutes }) => `We sent a code to ${email}. It works once, for ${minutes} minutes.`,
  code: 'Code from the email',
  check: 'Confirm',
  again: 'Use another address',
  busy: 'One moment',
  confirmed: 'Confirmed',
  notYet: 'Your email is confirmed. The check itself can’t start here yet. Talk to us to go on.',
  goOn: 'Your email is confirmed. Now we can check your website.',
  go: 'Start my check',
}

const many = (n, one, more = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`

// Its third step. The parts are the server's (vector/ownCheck.py), in order.
export const checkStep = {
  title: 'We’re reading it.',
  titleReady: 'Your results are ready.',
  titleNotRead: 'We couldn’t read it.',
  going: 'Most checks take less than five minutes. You can close this page. To come back, enter your website and confirm your email again.',
  ready: 'You see how much we found first. The exact places and fixes open when you pay.',
  late: 'This is taking longer than it should. It still goes on, and you can close this page.',
  notRead: 'We tried three times and could not read your website. It may be down, or it does not let us in. You pay nothing.',
  parts: [
    { name: 'Your app', text: 'We look for one your customers can install.' },
    { name: 'Your website', text: 'We read the code it serves.' },
    { name: 'Every problem', text: 'We work out how urgent each one is, and its fix.' },
  ],
  over: 'Done',
  // What it does at this moment (components/LiveSteps.jsx). An older server doesn't say it, and then the parts above stand there.
  turn: { name: 'Your turn', going: 'Waiting for a free place. It starts by itself.', done: 'Started' },
  live: [
    { id: 'app', name: 'Your app', going: 'Looking for one your customers can install', done: 'Opened and read', none: 'There is none to install', failed: 'We couldn’t open it' },
    {
      id: 'website', name: 'Your website',
      going: ({ now }) => ({
        open: () => `Opening ${many(now.n, 'page')}`,
        found: () => `${many(now.n, 'link')} found so far`,
        read: () => `Reading ${many(now.n, 'file')} of code`,
        compare: () => `Comparing ${many(now.n, 'file')} with known holes`,
      }[now?.what]?.() || 'Finding your pages'),
      done: ({ counts: { pages, addresses } = {} }) => [pages > 0 && many(pages, 'page'), addresses > 0 && many(addresses, 'endpoint')].filter(Boolean).join(', ') || 'Read',
      failed: 'It didn’t answer. We try again.',
    },
    { id: 'team', name: 'Your team', going: 'Looking for who is named on it', done: ({ counts: { people } = {} }) => (people > 0 ? many(people, 'person', 'people') : 'Nobody is named'), none: 'Not part of this check', failed: 'We couldn’t read it' },
    { id: 'keys', name: 'Keys in the code', going: 'Checking what each one opens', done: 'Checked' },
    { id: 'issues', name: 'Every problem', going: 'Working out how urgent each one is', done: 'Sorted', failed: 'We couldn’t sort them' },
  ],
  // The card beside it.
  beside: ({ parts }) => {
    const counts = Object.assign({}, ...parts.map((part) => part.counts))
    const now = parts.find(({ state }) => state === 'going')
    return [
      ['Now', now ? checkStep.live.find(({ id }) => id === now.part)?.name : 'Your turn'],
      ['Pages', counts.pages ? counts.pages.toLocaleString('en') : 'Counting', counts.pages && 'ok'],
      ['Endpoints', counts.addresses ? counts.addresses.toLocaleString('en') : 'Next', counts.addresses && 'ok'],
    ]
  },
  open: 'See what we found',
  again: 'Try again',
}

// The code somebody who came by themselves gets with their results, to come back with.
export const comeBack = {
  label: 'Your code to come back',
  text: ({ until }) => `Use it with your website to open your report again${until ? `, until ${until}` : ''}.`,
}

export const stages = ['Your details', 'Reading', 'Summary', 'Full report']

export const errors = {
  noMatch: 'That website and code don’t match. Check both against our message and try again.',
  used: 'That didn’t open it. The code has run out, or the email isn’t the one you signed up with. Reply to our message for a new code.',
  expired: 'This code is more than 30 days old. Reply to our message for a new one, or use a DNS record instead.',
  tooMany: 'That’s too many tries. Wait a while, then try again.',
  notASite: 'Enter your website’s address, like example.com.',
  emailWrong: 'That doesn’t look like an email address. Check it and try again.',
  emailPersonal: 'Anybody can get an address there. Use your work email.',
  emailElsewhere: 'That address isn’t on your website’s domain. Use one that is, or talk to us.',
  emailNoMail: 'That domain doesn’t take email. Check the address and try again.',
  mailUnavailable: 'We couldn’t send the email just now. Try again in a minute.',
  codeWrong: 'That’s not the code. Check the newest email from us.',
  codeOver: 'That code is over. Ask for a new one.',
  dnsNotFound: 'We can’t see the record yet. DNS changes can take a while to show, so try again in a few minutes.',
  dnsStartAgain: 'That record has run out. Start again to get a new one.',
  dnsUnavailable: 'We couldn’t look up your DNS just now. Try again in a minute.',
  noReport: 'Your record is right, but we don’t have a report for this website.',
  confirmFirst: 'Your confirmation ran out after 30 minutes. Confirm your email again.',
  notReady: 'Your results aren’t ready yet. Wait a moment, then try again.',
  askUs: 'We can’t check this website from here. Talk to us and we’ll look at it together.',
  signInAgain: 'You were signed out after 30 minutes. Get back in with your code, or confirm your email again on the front page.',
  signIn: 'You were signed out after 30 minutes. Use your code again to get back in.',
  emailNeeded: 'To get back in, add the email you signed up with too.',
  readerNeeded: 'Add your name and an email address that works.',
  payFirst: 'This opens when the report is paid for.',
  notPaidYet: 'Stripe hasn’t told us about your payment yet. If you paid, wait a minute and check again. You won’t be charged twice.',
  alreadyPaid: 'This report is paid for already.',
  pastDue: 'Your last payment didn’t go through, so the report is locked. Change your card on Stripe’s page and it opens again.',
  refunded: 'Your payment was given back, so the report is locked. Reply to our message if you want it open again.',
  noPayments: 'You can’t pay here yet. Talk to us and we’ll sort it out.',
  promoEmpty: 'Type a promo code first.',
  promoWrong: 'That promo code didn’t match. Check the spelling, or go on at the normal price.',
  promoRevoked: 'That promo code is over. You can still go on at the normal price.',
  stripeUnavailable: 'We couldn’t reach Stripe just now. Nothing was charged. Try again in a minute.',
  busy: 'Other reports are being read right now. Try again in a moment.',
  offline: 'We couldn’t reach the server. Check your connection and try again.',
  failed: 'Something went wrong on our side. Try again.',
}

const count = (n, one, more = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`
const read = (when) => (when ? `, read ${new Date(`${when}T00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}` : '')
// The server's steps, in the order they are shown. The earlier ones are results we already had, and never show as work.
export const steps = [
  { id: 'app', earlier: true, name: 'Your app', done: ({ count: n, when }) => `${count(n, 'component')} inside${read(when)}`, skipped: 'We haven’t looked at an app' },
  { id: 'site', earlier: true, name: 'Your website', done: ({ count: n, when }) => `${count(n, 'endpoint')} in its code${read(when)}`, skipped: 'We haven’t looked at your website' },
  { id: 'vulnerabilities', earlier: true, name: 'Known problems', done: ({ count: n, fixable }) => (n ? `${n.toLocaleString('en')} found${fixable === undefined ? '' : fixable === n ? ', all with a fix' : `, ${fixable.toLocaleString('en')} with a fix`}` : 'None found'), skipped: 'None found so far' },
  { id: 'keys', earlier: true, name: 'Keys', done: ({ count: n, unchecked }) => `${n ? `${count(n, 'key')} to rotate` : 'None to rotate'}${unchecked ? ', some not checked yet' : ''}` },
  { id: 'report', name: 'Your report', running: () => 'Putting it together', done: () => 'Ready to read' },
  { id: 'picture', name: 'Your front page', running: ({ part }) => (part === 'drawing' ? 'Drawing it in dots' : 'Opening it for a picture'), done: () => 'On the cover of your report', skipped: 'No picture this time, so the cover is ours' },
]
