// The first CyberKit video: what we find inside apps people download. Every shot is one card of the site's bento
// filling its own 1920 by 1080 scene, and the last is the whole bento.
// say: what's spoken over it. It is never written on screen.
// from, to: seconds, cut to cut. into: the block transition that brings the shot in (blocks.js).
// wide: how wide the picture is before the camera enlarges it. A smaller number makes bigger words.
// fill: how much of the frame's width the picture takes before the push, if not the usual.
// hold: what the camera is on before the push (0 to 1 across and down the picture), if not the middle.
// push: when the camera goes in, how close, and on what.
// Recount the 220 and the 42 on node03 the day this goes out. They were counted on 25 December 2026, and leave
// out files that only the installer uses.
export const BEFORE = 0.22 // a transition starts this many seconds before the cut
export const AFTER = 0.28 // and ends this many after it
export const shots = [
  { id: 'open', tile: 'tree', wide: 600, from: 0, to: 7, hold: [0.3, 0.5], push: { at: 3.4, close: 1.85, on: [0.2, 0.66] }, say: 'We opened 220 apps made by startups. 42 of them have a serious security problem, and the fix for it is already out.' },
  { id: 'key', tile: 'keys', wide: 700, from: 7, to: 13.2, into: 'dither', hold: [0.26, 0.5], push: { at: 2.7, close: 2, on: [0.21, 0.5] }, say: 'Sometimes there’s a key in the code. Anyone who downloads the app can take it out and use it.' },
  { id: 'server', tile: 'route', wide: 900, from: 13.2, to: 20.4, into: 'squares', push: { at: 4.1, close: 2, on: [0.535, 0.63] }, say: 'Sometimes the app still talks to a server that everyone forgot about.' },
  { id: 'version', tile: 'board', wide: 560, fill: 0.76, from: 20.4, to: 28, into: 'snake', push: { at: 4.5, close: 1.22, on: [0.5, 0.54] }, say: 'Sometimes it’s an old version of a package. The newer one is out, and nobody swapped it.' },
  { id: 'fix', tile: 'change', wide: 560, from: 28, to: 33.6, into: 'dither', hold: [0.25, 0.5], push: { at: 1.7, close: 1.7, on: [0.21, 0.49] }, say: 'The fix can be one line. You take the old one out and put the new one in.' },
  { id: 'all', from: 33.6, to: 39.2, into: 'squares', say: 'If you make an app, we can show you what’s in yours.' },
]
