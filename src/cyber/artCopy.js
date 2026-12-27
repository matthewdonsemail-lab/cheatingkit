// Copy for the sections that have CyberKit's own animations. Everything named here is an example.
import { contact } from '../data/links.js'

export const contacted = {
  title: 'Did we contact you?',
  body: 'Then we believe we found a security problem in your app or on your website. ==Don’t worry, this isn’t an attack.== We’re telling you so it can be fixed, and we can help you fix it.',
  steps: [
    { name: 'We found something', text: 'We opened the app your customers install, or read the code your website serves. Something in it ==didn’t look safe==.' },
    { name: 'We told you privately', text: 'We contact the company so its team can act. We ==don’t post details== that could put you or your customers at risk.' },
    { name: 'We show you where', text: 'Your report has the ==exact file and version==, so your engineers can check it for themselves.' },
    { name: 'You swap it out', text: 'Usually it’s an update or a new key. Then we ==check again== to make sure it’s gone.' },
    { name: 'Other people learn from it', text: 'We share the lesson, ==not your private details==.' },
  ],
  note: 'Not sure the message came from us? Ask us here before you reply to it.',
  cta: 'Check with us', href: contact,
}
export const contactCards = [
  [
    { title: 'Example app', rows: [['Screens', 'Fine', 'ok'], ['Code', 'Fine', 'ok'], ['Packages', 'Problem found', 'bad']] },
    { title: 'What’s wrong', say: 'One package is an old version with a ==known hole==.' },
  ],
  [
    { title: 'Example message', rows: [['Sent to', 'The company'], ['Sent', 'Privately', 'ok'], ['Posted online', 'No']] },
    { title: 'What it says', say: 'We ==found a problem== in what you ship. Can we show you?' },
  ],
  [{ title: 'Example report', rows: [['Package', 'images 4.2', 'bad'], ['Where', 'app/lib/images'], ['Fixed in', '4.3', 'ok']] }],
  [
    { title: 'The fix', rows: [['Old version', 'Removed', 'ok'], ['New version', 'In', 'ok'], ['Checked again', 'Clear', 'ok']] },
  ],
  [{ title: 'What we share', rows: [['The lesson', 'Public', 'ok'], ['Company name', 'Private'], ['Risky details', 'Private']] }],
]

// The two scroll stories (scenes/stories.js).
export const features = [
  {
    id: 'packages', tag: 'Find and fix', title: 'Find the part that’s out of date.',
    body: 'Much of what you ship was written by someone else and comes in packages, in your app and on your website. We check every one against ==known problems== and tell you which to swap.',
    steps: [
      { name: 'We check every package', text: '==Each box== is one your app ships with.' },
      { name: 'One is out of date', text: 'It has a ==known problem== that anyone can look up.', note: { at: 'old', text: 'Version 4.2' } },
      { name: 'You swap it', text: 'The old one comes out and ==the fixed version goes in==.' },
      { name: 'We check again', text: 'The same check, to make sure ==the problem is gone==.' },
    ],
    cta: 'Follow one fix', href: '#engagement',
  },
  {
    id: 'layers', tag: 'Take it apart', title: 'See what you really shipped.',
    body: 'Apps can go out with ==things nobody meant to include==. We take the finished file apart and read what’s inside.',
    steps: [
      { name: 'This is the finished app', text: 'The file your customers install, ==all closed up==.' },
      { name: 'We open it into layers', text: '==Screens, code, packages==, settings and images.' },
      { name: 'We read each layer', text: 'From the top to the bottom. If there’s a part we can’t open, ==your report says so==.' },
      { name: 'A key was left inside', text: '==Anyone who opens the app== could use it. You replace it and take it out.', note: { at: 'key', text: 'Key left inside' } },
    ],
    cta: 'Go inside a file', href: '#binary',
  },
]
export const workCards = [
  [
    [{ title: 'Example app', rows: [['Packages', '46'], ['Checked', 'Every one', 'ok']] }],
    [{ title: 'images', rows: [['You ship', '4.2', 'bad'], ['Fixed in', '4.3']] }],
    [{ title: 'The swap', rows: [['4.2', 'Out', 'ok'], ['4.3', 'In', 'ok']] }],
    [{ title: 'Second check', rows: [['images', 'Fixed', 'ok'], ['Everything else', 'Still fine', 'ok']] }],
  ],
  [
    [{ title: 'Example app', rows: [['From outside', 'One file'], ['What’s inside', 'Not known yet']] }],
    [{ title: 'Inside the app', rows: [['Layers', '5'], ['Files', 'Hundreds']] }],
    [{ title: 'Reading', rows: [['Screens', 'Fine', 'ok'], ['Code', 'Fine', 'ok'], ['Settings', 'Look here', 'bad']] }],
    [{ title: 'config.js', rows: [['A key', 'Left inside', 'bad'], ['Next', 'Replace it']] }],
  ],
]

// One fix, start to finish: the third story, a step at a time.
export const engagement = {
  title: 'One fix, start to finish.',
  body: 'A sample app with one bad package, from the moment we find it to the moment it’s gone.',
  steps: [
    { name: 'Find', heading: 'We find the bad piece.', text: 'The app comes in and we check it piece by piece. One has a ==known problem==.', facts: [['Looked at', 'The whole app'], ['Found', 'One old package']], card: { title: 'The app', rows: [['Pieces', '8'], ['Problem', '1', 'bad']] } },
    { name: 'Show', heading: 'We show you which one.', text: 'Your report picks it out: its name, its version and ==where it sits in your app==.', facts: [['Where', 'app/lib/images'], ['Version', '4.2']], card: { title: 'images', rows: [['Version', '4.2', 'bad'], ['Fixed in', '4.3']] } },
    { name: 'Swap', heading: 'You put in the new one.', text: 'Your team ==updates the package==. The rest of the app stays as it was.', facts: [['What changed', 'One line'], ['New version', '4.3']], card: { title: 'The change', rows: [['images', '4.3', 'ok'], ['The rest', 'Same', 'ok']] } },
    { name: 'Check', heading: 'We check it on the way out.', text: 'We ==run the same check== on the new build. If it passes, it’s done.', facts: [['Same check', 'Passed'], ['Status', 'Fixed']], card: { title: 'New build', rows: [['Same check', 'Passed', 'ok'], ['Ready', 'Yes', 'ok']] } },
  ],
}

export const bento = {
  title: 'What a review involves.',
  body: 'We do ==five things== with every app we open.',
  text: [
    ['tree', 'Unpack it.', 'One file opens into all the folders inside.'],
    ['route', 'Follow every address.', 'We list the servers your code names, even the forgotten ones.'],
    ['board', 'Compare every version.', 'What you ship, next to the version that fixes it.'],
    ['keys', 'Look for keys.', 'When we find one, your report shows only part of it.'],
    ['change', 'Write the fix.', 'As a change your engineers can use.'],
  ],
}
