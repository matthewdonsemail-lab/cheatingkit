// The first CyberKit video: what we find inside apps people download. Every shot is one tile of the site's bento.
// say: what's spoken over it. It is never written on screen.
// tile: its name in cyber/artCopy.js. from, to: seconds. from is when the camera sets off for the tile.
// top, bottom: how much of the tile's height to leave out of the frame, at each end.
// Recount the 220 and the 42 on node03 the day this goes out. They were counted on 25 December 2026, and leave
// out files that only the installer uses.
export const shots = [
  { tile: 'tree', from: 0, to: 7, top: 0.13, bottom: 0.14, say: 'We opened 220 apps made by startups. 42 of them have a serious security problem, and the fix for it is already out.' },
  { tile: 'keys', from: 7, to: 13.2, top: 0.14, say: 'Sometimes there’s a key in the code. Anyone who downloads the app can take it out and use it.' },
  { tile: 'route', from: 13.2, to: 20.4, top: 0.46, say: 'Sometimes the app still talks to a server that everyone forgot about.' },
  { tile: 'board', from: 20.4, to: 28.4, top: 0.14, say: 'Sometimes it’s an old version of a package. The newer one is out, and nobody swapped it.' },
  { tile: 'change', from: 28.4, to: 34.2, top: 0.2, say: 'The fix can be one line. You take the old one out and put the new one in.' },
  { from: 34.2, to: 39.2, say: 'If you make an app, we can show you what’s in yours.' },
]
