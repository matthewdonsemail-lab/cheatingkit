// All copy for the BreachKit marketing pages (home, product, our-data). No-login.
// Plain and serious, like the landing. Original copy — we mirror competitors' page
// structure, never their words. rich() renders **bold** and ==highlight==.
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
  title: ['Know who’s exposed.', 'Before they do.'],
  body: 'We check which of your people are in **known data breaches**, ==put the most serious first== and give you the fix for each one.',
}

export const faq = [
  { q: 'Who is this for?', a: 'Companies that want to know which of their people are in a known breach, starting with whoever has **production access**.' },
  { q: 'Did you contact us?', a: 'If we wrote to you, it’s to offer your company a check against known breaches. We **don’t say who was found** in a message. Your report opens with your website and the one-time code we send you.' },
  { q: 'Do you store our passwords?', a: 'No. We keep ==the fact that one leaked==, never the password itself.' },
  { q: 'Where does the data come from?', a: 'From **known data breaches**, through sources that allow this use. We look only for the emails and handles your company has published.' },
  { q: 'Is this a people search?', a: 'No. Each report covers ==one company’s own team==, so that company can fix it.' },
]

// ---- Product / How it works ----
export const product = {
  hero: {
    title: ['How BreachKit', 'works.'],
    body: 'We find your team, check it against **known breaches** and give you ==a short list of fixes==, in order.',
  },
}

// ---- Our data ----
export const data = {
  hero: {
    title: ['See what leaked.', 'Only your team can.'],
    body: 'We look for your team in **known data breaches**, then show you ==who, where it leaked and how to fix it==.',
  },
  tells: {
    title: 'What your report tells you.',
    body: 'Enough to act on the same day, ==in plain language==.',
    reasons: [
      { shape: 'lens', name: 'Who’s exposed', text: 'Everyone on your team we found in a known breach, ==most serious first==.' },
      { shape: 'orbit', name: 'Where it leaked', text: 'Which breach it was, and **when it happened**.' },
      { shape: 'model', name: 'What leaked', text: 'An email, a password or something else. The password itself **stays hidden**.' },
      { shape: 'gate', name: 'What they can reach', text: 'Whether that person likely has **production access**, so you know what’s at risk.' },
      { shape: 'terminal', name: 'How to fix it', text: 'The next step for each person: change the password, add a ==second sign-in step==, review access.' },
      { shape: 'lock', name: 'Kept private', text: 'It opens with your website and the **one-time code** we send you, and shows your company only.' },
    ],
  },
}
