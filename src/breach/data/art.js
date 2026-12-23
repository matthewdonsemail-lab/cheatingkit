// Copy for the sections with artwork. Every person, breach and result here is an example.
import { contact } from '../../data/links.js'

// ---- Did we contact you? ----
// A staff badge, a message, a report, a padlock and a speech bubble: scenes/contact.js.
export const contacted = {
  title: 'Did we contact you?',
  body: 'Then we found **someone on your team** in a known data breach. ==Don’t worry, this isn’t an attack.== We’re telling you so the old password can be shut off before anyone tries it.',
  steps: [
    { name: 'We found a match', text: 'We check the names and emails your company has published. ==One of them turned up in a known breach.==' },
    { name: 'We told you privately', text: 'We write to the company. We **don’t post who was found**, or where.' },
    { name: 'You open your report', text: 'Your website and the **one-time code** from our message open it. It shows who, where and what leaked.' },
    { name: 'You shut it off', text: 'Change the password, turn on a ==second sign-in step== and check who still needs access.' },
    { name: 'Ask us anything', text: 'We can go through it with your team. We’ll **never ask for a password**.' },
  ],
  note: 'Not sure the message came from us? Ask us here before you reply to it.',
  cta: 'Check with us',
  href: contact,
}
export const contactCards = [
  [
    { title: 'Example team', rows: [['Designer', 'Clear', 'ok'], ['Support', 'Clear', 'ok'], ['Engineer', 'In a breach', 'bad']] },
    { title: 'What it means', say: 'An old password of theirs is out there. If it’s still in use, anyone can try it.' },
  ],
  [
    { title: 'Example message', rows: [['Sent to', 'The company'], ['Sent', 'Privately', 'ok'], ['Posted online', 'No']] },
    { title: 'What it says', say: 'One of your team is in a known breach. Can we show you?' },
  ],
  [
    { title: 'Example report', rows: [['Who', 'j•••@acme.example'], ['What leaked', 'A password', 'bad'], ['The password', 'Not shown', 'ok']] },
    { title: 'What to do', say: 'Change it everywhere it was used.' },
  ],
  [
    { title: 'The fix', rows: [['Password', 'Changed', 'ok'], ['Second step', 'On', 'ok'], ['Access', 'Reviewed', 'ok']] },
    { title: 'Now', say: 'The leaked password opens nothing.' },
  ],
  [{ title: 'What we ask for', rows: [['Your questions', 'Yes', 'ok'], ['Your password', 'Never']] }],
]

// ---- The three scroll stories (teamScene.js) ----
export const features = [
  {
    id: 'who', tag: 'Your team', title: 'See who’s exposed.',
    body: 'Most companies don’t know which of their people are in a breach. We check **everyone you’ve published** and put the ones who matter most ==at the top==.',
    steps: [
      { name: 'We find your team', text: 'From **your own public pages**: names, roles, emails.' },
      { name: 'We check each one', text: 'Blue means they’re in a ==known breach==.', note: { at: 'exposed', text: 'In a breach' } },
      { name: 'We weigh the risk', text: 'The more they can reach, and the newer the leak, the higher they stand.' },
      { name: 'The worst comes first', text: 'In this example it’s an engineer with **production access**.', note: { at: 'first', text: 'Start here' } },
    ],
    cta: 'See how it works', href: '/product',
  },
  {
    id: 'match', tag: 'The match', title: 'Know what leaked.',
    body: 'A name in a list isn’t enough to act on. We show **which breach**, what kind of detail leaked and how we matched it, and ==we cover the rest==.',
    steps: [
      { name: 'These are leaked records', text: 'Taken from other companies over the years.' },
      { name: 'One matches your team', text: 'We look only for **the emails and handles you’ve published**.' },
      { name: 'We pull out that one', text: 'Which breach, when, and what was in it.', note: { at: 'record', text: 'Your engineer' } },
      { name: 'We cover it', text: 'We keep ==the fact that it leaked==, never the password.', note: { at: 'record', text: 'Masked' } },
    ],
    cta: 'Read our data rules', href: '/our-data',
  },
  {
    id: 'shut', tag: 'The fix', title: 'Shut the door.',
    body: 'A leaked password only matters **while it still works**. Your report gives each person’s fix in order, so your team can ==start the same day==.',
    steps: [
      { name: 'The old password works', text: 'Anyone who has it can sign in.', note: { at: 'shackle', text: 'Still open' } },
      { name: 'Change it', text: 'Everywhere it was used, **not only where it leaked**.' },
      { name: 'Add a second step', text: 'A password on its own is no longer enough.', note: { at: 'phone', text: 'Second step' } },
      { name: 'Review access', text: 'Take away what each person ==no longer needs==.' },
    ],
    cta: 'Check your exposure', href: '/check',
  },
]
export const workCards = [
  [
    [{ title: 'Example team', rows: [['People named', '12'], ['With emails', '9'], ['Production access', 'Likely 3']] }],
    [{ title: 'The check', rows: [['Clear', '9 people', 'ok'], ['In a breach', '3 people', 'bad']] }],
    [{ title: 'What adds risk', rows: [['Can reach production', 'Yes', 'bad'], ['Password leaked', 'Yes', 'bad'], ['How recent', 'This year']] }],
    [{ title: 'Engineer', rows: [['Severity', 'Critical', 'bad'], ['First move', 'Change password']] }],
  ],
  [
    [{ title: 'Leaked records', rows: [['From', 'Old breaches'], ['Yours?', 'Not known yet']] }],
    [{ title: 'The search', rows: [['Looking for', 'Your team only'], ['Match', 'One found', 'bad']] }],
    [{ title: 'The record', rows: [['Matched on', 'Work email'], ['Leaked', 'A password', 'bad'], ['When', 'March']] }],
    [{ title: 'What we keep', rows: [['Email', 'j•••@acme.example'], ['Password', 'Never kept', 'ok']] }],
  ],
  [
    [{ title: 'Sign-in', rows: [['Leaked password', 'Works', 'bad'], ['Second step', 'Off', 'bad']] }],
    [{ title: 'Password', rows: [['Old one', 'Stopped', 'ok'], ['New one', 'Not used elsewhere', 'ok']] }],
    [{ title: 'Second step', rows: [['On their phone', 'Turned on', 'ok'], ['Password alone', 'Refused', 'ok']] }],
    [{ title: 'Access', rows: [['Production', 'Still needed', 'ok'], ['Old tools', 'Removed', 'ok']] }],
  ],
]

// ---- What a check involves (scenes/tiles.js) ----
export const bento = {
  title: 'What a check involves.',
  body: 'From a list of names to a short plan, ==five things happen==.',
  text: [
    ['mails', 'Match the address.', 'Thousands go past. We stop on yours.'],
    ['route', 'Follow the password.', 'One password, reused, opens one door after another.'],
    ['crowd', 'Check everyone.', 'Person by person, until nobody is left out.'],
    ['years', 'Weigh how recent it is.', 'A new leak matters more than an old one.'],
    ['mask', 'Cover the private parts.', 'We keep that it leaked, not what it was.'],
  ],
}

// ---- The ranking ----
// Each phase adds one thing we know. Scores are only for the picture, so they are never shown.
export const ranking = {
  id: 'ranked', title: 'Who to fix first.',
  body: 'A sample team, ranked. Each thing we learn moves people up or down, until ==the one who matters most== is on top.',
  phases: ['Who’s in a breach?', 'Did a password leak?', 'How recent is it?', 'What can they reach?'],
  people: [
    { name: 'Designer', scores: [30, 34, 36, 38], note: 'Old address only' },
    { name: 'Support', scores: [52, 62, 66, 70], note: 'Password leaked' },
    { name: 'Engineer', scores: [44, 58, 76, 98], note: 'Reaches production' },
    { name: 'Founder', scores: [48, 50, 60, 84], note: 'Admin on everything' },
    { name: 'Sales', scores: [58, 60, 52, 48], note: 'Leak is years old' },
  ],
}

// ---- Who sees what ----
export const report = {
  id: 'report', title: 'Who sees what.',
  body: 'A sample company’s report. Without the one-time code nobody sees a name. With it, your team gets **everything needed for the fix**, and still no password.',
  options: ['Without the code', 'Your team'], held: 'Covered',
  rows: [
    ['Company', 'Acme', true],
    ['Who', 'An engineer, j•••@acme.example', true],
    ['Where it leaked', 'A forum breach, in March', true],
    ['The password', 'We never keep it'],
    ['What to do', 'Change it, then add a second sign-in step', true],
  ],
  now: ['Without your code, everything about your company stays covered.', 'Your team sees who, where and what to do about it.'],
}

// ---- Compare, what you get, partners, the end ----
export const compare = {
  title: 'Not a breach search. A plan.',
  body: 'A raw lookup hands you everything and leaves you to sort it out. We give your team a short list, ==in order==.',
  messy: { title: 'A raw breach search', notes: ['Every record it holds', 'Is this still in use?', 'Passwords on screen', 'Who is this person?', 'No idea what to do first', 'Anyone can look anyone up'] },
  clear: { title: 'A report from us', notes: ['Your own team only', 'Most serious first', 'Passwords never shown', 'The fix for each person'] },
}
export const outcomes = {
  title: ['What your', 'team gets.'],
  items: [
    { icon: 'find', name: 'Who', line: 'Everyone on your team who’s in a ==known breach==, most serious first.', points: [['Their role', 'And whether they likely reach production.'], ['The breach', 'Which one, and when.'], ['The match', 'The masked email or handle we found.']] },
    { icon: 'fix', name: 'Fixes', line: 'The next step for each person, **in the order to do them**.', points: [['Change', 'The passwords that leaked.'], ['Add', 'A second sign-in step.'], ['Review', 'What each person can still reach.']] },
    { icon: 'teach', name: 'Report', line: 'A private page for your team, with **the sensitive parts masked**.', points: [['Opens with your code', 'Your website and the code we send you.'], ['Plain language', 'No security background needed.'], ['No passwords', 'We don’t keep them, so we can’t leak them.']] },
  ],
}
export const partners = {
  title: 'Your team is already out there.',
  body: 'People sign up to hundreds of sites with the same few passwords. When one of those sites is breached, **your company is exposed too**.',
  notes: [['Someone else', 'gets breached'], ['Your team', 'used that password too']],
  points: [
    ['You didn’t cause it', 'The leak happened **somewhere else**, often years ago.'],
    ['You may not know', 'The breached site rarely tells ==your company==.'],
    ['You can shut it off', 'Once you know who, the fix takes **minutes per person**.'],
  ],
  cta: 'Check your exposure', href: '/check',
}
export const ending = {
  title: ['Shut it', 'off first.'],
  body: 'See who on your team is exposed, how serious it is, and what to do about it.',
  ticker: ['Your own team only', 'Most serious first', 'Passwords never kept', 'Private details masked', 'A fix for each person', 'We tell you first'],
}

// ---- Product: one leak, start to finish ----
export const steps = {
  title: 'One leak, start to finish.',
  body: 'A sample engineer used the same password on an old forum and at work. Here’s how we’d **find it and help shut it off**.',
  items: [
    { scene: [0, 1], name: 'Find', heading: 'Find your team.', text: 'We start from your own public pages: the people you name, with the emails and handles you’ve published.', facts: [['Where we look', 'Your public pages'], ['Who we check', 'Your team only']], card: { title: 'Example team', rows: [['People named', '12'], ['Clear', '9 people', 'ok'], ['In a breach', '3 people', 'bad']] } },
    { scene: [1, 2], name: 'Match', heading: 'Match the leak.', text: 'Each one is checked against a licensed breach source. A match tells us which breach, when, and what kind of detail leaked.', facts: [['What we keep', 'The fact that it leaked'], ['What we don’t', 'The password']], card: { title: 'The match', rows: [['Matched on', 'Work email'], ['Leaked', 'A password', 'bad'], ['Shown', 'Masked', 'ok']] } },
    { scene: [0, 2], name: 'Rank', heading: 'Rank it.', text: 'Likely production access, how recent the breach is, whether a password leaked and whether it was reused all push someone up the list.', facts: [['First', 'Whoever can do the most damage'], ['Last', 'A name with nothing else']], card: { title: 'Engineer', rows: [['Reaches production', 'Likely', 'bad'], ['Password leaked', 'Yes', 'bad'], ['Severity', 'Critical', 'bad']] } },
    { scene: [2, 2], name: 'Shut it off', heading: 'Shut it off.', text: 'Your report gives the exact move for each person: change the password, add a second sign-in step, review what they can reach.', facts: [['The old password', 'Opens nothing'], ['The new sign-in', 'Takes two steps']], card: { title: 'The fix', rows: [['Password', 'Changed', 'ok'], ['Second step', 'On', 'ok'], ['Access', 'Reviewed', 'ok']] } },
  ],
}
