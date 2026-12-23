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
  { q: 'Who is this for?', a: 'Companies that want to know which of their people are exposed in known breaches — starting with whoever holds **production access**.' },
  { q: 'Did you contact us?', a: 'If we wrote to you, it’s to offer your company a check against known breaches. We **don’t say who was found** in a message. Your report opens with your website and the one-time code we send you.' },
  { q: 'Do you store our passwords?', a: 'No. We store the **fact** of an exposure, ==masked==. No plaintext credentials, ever — not at rest, and we hand them to no one.' },
  { q: 'Where does the data come from?', a: 'Only from sources whose terms **allow this use**. We don’t collect dumps ourselves, and we only ever check the identifiers you have published about your own team.' },
  { q: 'Is this a people search?', a: 'No. It’s per-company, from your own public identifiers, for remediation — ==never a profile of an individual==.' },
]

// ---- Product / How it works ----
export const product = {
  hero: {
    title: ['How BreachKit', 'works.'],
    body: 'From the people you publish to a ranked, private brief — ==without ever holding a plaintext credential==.',
  },
}

// ---- Our data / the boundary ----
export const data = {
  hero: {
    title: ['Our data,', 'and its limits.'],
    body: 'What BreachKit does with breach data is fixed by a short list of rules. They hold on every run.',
  },
  rules: {
    title: 'The rules we hold to.',
    body: 'Six rules for ==what we keep, what we show and who sees it==.',
    reasons: [
      { shape: 'lock', name: 'No plaintext at rest', text: 'Every exposure is reduced to a **masked fact** before it is stored. A masked fact is all it takes to tell you to rotate. No plaintext passwords, ever.' },
      { shape: 'gate', name: 'Permitted sources only', text: 'We only use sources whose **terms permit this defensive use**. We don’t collect dumps ourselves.' },
      { shape: 'orbit', name: 'Your own people, defensively', text: 'Findings cover only your company’s own published identifiers, for remediation. ==No internet-wide people search, no dossiers.==' },
      { shape: 'terminal', name: 'Opens only with your code', text: 'A report needs your website and the one-time code we sent you. It shows **that company’s results only**, and the code stops working once it’s used.' },
      { shape: 'model', name: 'Credentials go to no one', text: 'A source may return a credential; we never store it and we ==hand it to nobody==, verified or not. You get the exposure and the fix.' },
      { shape: 'lens', name: 'Only what the source returns', text: 'We report exposure with its severity and the exact fix. We **don’t overclaim** a “present” as a confirmed compromise.' },
    ],
  },
}
