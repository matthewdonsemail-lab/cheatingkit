// Copy for the sections with artwork below the report's hero. The sample company and its results are examples.
import { contact } from '../data/links.js'

export const partners = {
  title: 'Every app ships more than you think.',
  body: 'The file your customers install holds your code, **other people’s packages** and sometimes a key nobody meant to include. We look at what’s really in it.',
  notes: [['The box', 'the app people see'], ['Inside', 'everything you ship']],
  points: [
    ['Old packages', 'Parts written by others, with ==known problems== that already have a fix.'],
    ['Keys left inside', 'Passwords for your services, **readable by anyone** who opens the file.'],
    ['Every address it calls', 'The servers your app talks to, including ones you may have **forgotten**.'],
  ],
  cta: 'Talk to us', href: contact,
}

export const compare = {
  title: 'Not a scan dump. A plan.',
  body: 'A scanner prints everything it matched. We give your engineers the exact place and the fix, ==most serious first==.',
  messy: { title: 'A raw scan', notes: ['Hundreds of lines', 'Is this in our app?', 'Everything marked urgent', 'Which version fixes it?', 'Where is this file?', 'Seen this one before?'] },
  clear: { title: 'A report from us', notes: ['Found in your own app', 'Most serious first', 'The exact file', 'The version that fixes it'] },
}

export const outcomes = {
  title: ['What your', 'report has.'],
  items: [
    { icon: 'find', name: 'Problems', line: 'Each ==known problem== in your app, and exactly where it is.', points: [['The package', 'Its name and the version you ship.'], ['The place', 'The path inside your own app.'], ['How serious', 'The worst come first.']] },
    { icon: 'fix', name: 'Fixes', line: 'What to change for each one, **usually an update or a new key**.', points: [['Update', 'The version that fixes the problem.'], ['Replace', 'Any key that was left inside.'], ['Send to your agent', 'Hand the report to the coding agent you use.']] },
    { icon: 'teach', name: 'The map', line: 'What your app is made of, and **who it talks to**.', points: [['Parts', 'Every component we found.'], ['Addresses', 'Each server it calls.'], ['Private', 'Keys are masked, and only your team can open it.']] },
  ],
}

export const faq = [
  { q: 'Who are you?', a: 'CyberKit is part of **CheatingKit**, an open-source cybersecurity team. We find security problems in software people use and help the company fix them.' },
  { q: 'Why did you contact us?', a: 'Because we believe we **found a security problem** in your software. We want your team to know so it can be fixed.' },
  { q: 'Is this an attack?', a: 'No. ==You don’t need to panic.== We look for problems like this so they can be fixed before someone uses them to cause harm.' },
  { q: 'How do I open my report?', a: 'With your website and the **one-time code** in our message. If the code has run out, you can use a DNS record instead.' },
  { q: 'How do I know the message is from you?', a: 'Ask us through the link on this page. **Don’t send passwords or private details** to anyone, including us, to prove who you are.' },
]

export const ending = {
  title: ['Fix it', 'first.'],
  body: 'Open your report, or ask us about the message we sent you.',
  ticker: ['We tell you first', 'The exact file', 'The version that fixes it', 'Keys are masked', 'Most serious first', 'Private details stay private'],
}
