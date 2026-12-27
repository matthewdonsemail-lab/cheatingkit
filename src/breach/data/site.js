// All copy for the BreachKit marketing pages (home, product, our-data). No-login.
// Plain and serious, like the landing. Original copy — we mirror competitors' page
// structure, never their words. rich() renders **bold** and ==highlight==.
import { funds } from '../../components/funds/logos.js'
import { contact } from '../../data/links.js'

export const site = { contact, cheatingkit: 'https://cheatingkit.com/' }

// Header + footer. `to` is an in-app path; `href` is an outside link.
export const nav = [
  { label: 'How it works', to: '/product' },
  { label: 'Our data', to: '/our-data' },
]
export const footer = [
  {
    title: 'BreachKit',
    links: [
      { label: 'How it works', to: '/product' },
      { label: 'Our data', to: '/our-data' },
      { label: 'Check your exposure', to: '/check' },
    ],
  },
  {
    title: 'CheatingKit',
    links: [
      { label: 'cheatingkit.com', href: 'https://cheatingkit.com/' },
      { label: 'Talk to us', href: contact },
    ],
  },
]

// ---- Home ----
export const hero = {
  title: ['Is your team in', 'a data breach?'],
  body: 'You get [[who was found]] and ==what each person should do==.',
  proof: { label: 'With CyberKit, we found problems in companies backed by', funds },
}

export const faq = [
  { q: 'Who is this for?', a: 'Companies that want to know which of their people are in a known breach, starting with whoever has production access.' },
  { q: 'Did you contact us?', a: 'If we wrote to you, it’s to offer your company a check against known breaches. We don’t say who was found in a message. Your report opens with your website and the code we give you.' },
  { q: 'Do you store our passwords?', a: 'Never in a form anyone can read. We keep ==the fact that one leaked==. If a password is ever stored, it’s only as a one-way hash, and we never show it.' },
  { q: 'Where does the data come from?', a: 'Our list of breaches comes from public lists, including ==Have I Been Pwned==. For your report, we look only for the work emails and usernames your team has published.' },
  { q: 'Does a match mean someone was hacked?', a: 'No. It means their details were in a breach somewhere else. A username match is less certain than an email, because someone else can use the same name.' },
  { q: 'What if you can’t check someone?', a: 'Your report says the check ==isn’t finished==. It never counts that as clear.' },
  { q: 'Is this a people search?', a: 'No. Each report covers one company’s own team. Before we show a result, one of us confirms who’s asking and who at the company allowed it.' },
]

// ---- Product / How it works ----
export const product = {
  hero: {
    title: ['How BreachKit', 'works.'],
    body: 'We find your team, check it against known breaches and give you ==a short list of fixes==, in order.',
  },
}

// ---- Our data ----
export const data = {
  // The list and its search (BreachSearch.jsx).
  search: {
    title: 'The breaches we know.',
    body: 'Search them by name. We list ==what leaked and when==, and never the stolen data itself.',
    label: 'Name or website',
    placeholder: 'canva.com',
    privacy: 'What you type stays in your browser.',
    found: (text) => `Breaches that match ${text}`,
    none: 'We don’t know of a breach by that name.',
    noneMore: 'That doesn’t mean there wasn’t one.',
    failed: 'The list didn’t load. Reload the page to try again.',
    part: (name) => `Part of ${name}`,
    more: 'and more',
    next: 'Show more',
    from: 'The names come from public lists, with',
    fromMore: 'first among them.',
  },
  tells: {
    title: 'What your report tells you.',
    body: 'Enough to act on the same day, ==in plain language==.',
    reasons: [
      { id: 'who', name: 'Who’s exposed', text: 'Everyone on your team we found in a known breach, most serious first.' },
      { id: 'where', name: 'Where it leaked', text: 'Which breach it was, and when it happened.' },
      { id: 'what', name: 'What leaked', text: 'An email, a password or something else. The password itself is never shown.' },
      { id: 'reach', name: 'What they can reach', text: 'Whether that person likely has production access, so you know what’s at risk.' },
      { id: 'fix', name: 'How to fix it', text: 'The next step for each person: change the password, add a second sign-in step, review access.' },
      { id: 'private', name: 'Kept private', text: 'It opens with your website and the code we give you, and shows your company only.' },
    ],
  },
}
