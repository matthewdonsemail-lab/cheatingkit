import { box, corners, ease, FOUND, GREYS, inside, mix, tick, windowFrame, words } from './blockArt.js'
import { hash } from './dither.js'

// Pictures in blocks for the wizards of all three products: scene(p, at, k, now), on a stage of 100 by 100.
const { floor, min, sin } = Math

// A report behind a lock. The code goes in, and it opens.
export const locked = (name) => (p, at, k, now) => {
  const typed = min(8, floor((k - 0.06) / 0.07))
  const open = ease((k - 0.7) / 0.1)
  windowFrame(p, at, 8, 12, 84, 69, name)
  for (let n = 0; n < 5; n++) { box(p, at, 14, 27 + n * 6.4, 12, 2.6, 0.2 + open * 0.3); box(p, at, 30, 27 + n * 6.4, 54 - hash(n, 5) * 18, 2.6, 0.2 + open * 0.6) }
  const lift = open * 2.6
  box(p, at, 34, 21.4, 32, 34.8, 0)
  box(p, at, 38, 25 - lift, 5, 14 + (open ? 0 : 3), 0.95); box(p, at, 57, 25 - lift, 5, open ? 8 : 17, 0.95); box(p, at, 38, 24 - lift, 24, 5, 0.95)
  box(p, at, 36, 37, 28, 17, open ? 0.92 : 0.95, open ? FOUND : GREYS)
  box(p, at, 48, 42, 4, 7, 0, open ? FOUND : GREYS)
  box(p, at, 9.2, 60, 81.6, 17, 0.02)
  for (let n = 0; n < 8; n++) {
    const x = 15 + n * 8.9
    const known = n < typed
    box(p, at, x, 63, 7.7, 11, known ? 0.95 : n === typed && sin(now * 7) > 0 ? 0.6 : 0.3, open && known ? FOUND : GREYS)
    if (known) box(p, at, x + 2.6, 67.2, 2.6, 2.6, 0, open ? FOUND : GREYS)
    else box(p, at, x + 1.2, 64.2, 5.3, 8.6, 0.06)
  }
}

// Somebody asks, and gets an answer. Each is [long, short]: the short one is for a small picture.
export const talk = (ask, answer) => (p, at, k, now) => {
  const small = at.zoom < 1.1
  const say = ([long, short]) => (small ? short : long)
  const size = small ? 1.4 : 0.9
  const bubble = (x, y, w, h, tail, tone, ramp) => {
    box(p, at, x - 1.4, y - 1.4, w + 2.8, h + 2.8, 0); box(p, at, x + 2, y, w - 4, h, tone, ramp); box(p, at, x, y + 2, w, h - 4, tone, ramp)
    for (let n = 0; n < 4; n++) box(p, at, tail + (tail > 50 ? n * 2 : 0), y + h + n * 2, 8 - n * 2, 2.1, tone, ramp)
  }
  bubble(8, 16, 62, 22, 16, 1, GREYS)
  words(p, at, 39.5, small ? 21.5 : 24, size, say(ask), 0, GREYS, true)
  const says = ease((k - 0.4) / 0.12)
  if (!says) { for (let n = 0; n < 3; n++) box(p, at, 62 + n * 7, 58 + (sin(now * 5 - n) > 0 ? -1.6 : 0), 4, 4, 0.8); return }
  const y = mix(84, 49, says)
  bubble(28, y, 64, 22, 76, 0.92, FOUND)
  words(p, at, 60.5, y + (small ? 5.5 : 8), size, say(answer), 0, FOUND, true)
}

const DAY = 16 // the one that gets picked
// A month. The free days come up, and one is picked. booked: with a tick on it.
export const calendar = (booked) => (p, at, k, now) => {
  box(p, at, 10, 16, 80, 65, 1)
  for (const x of [26, 68]) { box(p, at, x - 1.4, 10, 8.8, 12, 0); box(p, at, x, 10, 6, 10.6, 0.95) }
  words(p, at, 50, 24.6, 0.9, booked ? 'booked' : 'pick a day', 0, GREYS, true)
  box(p, at, 11.4, 33, 77.2, 46.8, 0.06)
  const shown = booked ? 28 : 28 * ease(k / 0.4)
  const picked = booked ? 1 : ease((k - 0.5) / 0.1)
  const place = (n) => [14.6 + (n % 7) * 10.4, 35.4 + floor(n / 7) * 11]
  for (let n = 0; n < 28; n++) {
    const free = n > 8 && n % 7 !== 0 && n % 7 !== 6
    const mine = n === DAY && picked > 0
    box(p, at, ...place(n), 8.4, 8.8, mine ? 0.92 : n < shown ? (free ? 0.62 : 0.2) : 0.14, mine ? FOUND : GREYS)
  }
  const [x, y] = place(DAY)
  if (!booked) { if (picked) corners(p, at, mix(12, x - 2.2, picked), mix(33, y - 2.2, picked), mix(76, 12.8, picked), mix(46, 13.2, picked) + 0.4 * sin(now * 4)); return }
  const done = ease((k - 0.1) / 0.12)
  const [cx, cy, half] = [x + 4.2, y + 4.4, 15 * done]
  box(p, at, cx - half - 1.6, cy - half - 1.6, half * 2 + 3.2, half * 2 + 3.2, 0)
  box(p, at, cx - half, cy - half, half * 2, half * 2, 0.92, FOUND)
  inside(p, at, cx - half, cy - half, half * 2, half * 2, () => tick(p, at, cx - 9.6, cy - 6, 2.7, 0, FOUND, ease((k - 0.24) / 0.16)))
}
