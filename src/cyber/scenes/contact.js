import { hash } from '../../components/dither.js'
import { box, corners, ease, FOUND, inside, letter, mix, names, onePerStep, picture, tick, windowFrame, words } from '../../components/blockArt.js'

// "Did we contact you?" in blocks, standing in still water. Each picture sinks and the next one comes up.
const { floor, min, sin } = Math
const row = (p, at, l, t, wide, seed, tone = 0.35) => {
  let x = l
  for (let n = 0; n < 5 && x < l + wide - 4; n++) {
    const long = min(5 + floor(hash(seed, n) * 13), l + wide - x)
    box(p, at, x, t, long, 2.2, n % 3 === 1 ? tone * 1.6 : tone)
    x += long + 2.5
  }
}

const BAD = 4
const tile = (n) => [33 + (n % 3) * 17.5, 32 + floor(n / 3) * 22]
export const scenes = [
  // The app, with one bad part in it.
  (p, at, k, now) => {
    windowFrame(p, at, 10, 16, 80, 64.5, 'yourapp')
    const line = mix(27, 78, ease((k - 0.08) / 0.24))
    box(p, at, 11.2, 25, 17, 54, 0.17)
    for (let n = 0; n < 6; n++) box(p, at, 14, 30 + n * 7, 7 + hash(n, 2) * 5, 2.2, n === 1 ? 0.9 : 0.4)
    for (let n = 0; n < 6; n++) {
      const [x, y] = tile(n)
      const bad = n === BAD && k > 0.27
      box(p, at, x, y, 15, 18, bad ? 0.9 : 0.24, bad ? FOUND : 0)
      picture(p, at, names[(n + 6) % 8], x + 3.5, y + 3, 1, bad ? 0 : line > y + 9 ? 0.95 : 0.5, bad ? FOUND : 0)
      box(p, at, x + 3.5, y + 13.4, 8, 1.8, bad ? 0 : 0.5, bad ? FOUND : 0)
    }
    if (line < 77) box(p, at, 30, line, 58, 1.2, 1)
    const close = ease((k - 0.28) / 0.12)
    const [x, y] = tile(BAD)
    if (close) corners(p, at, mix(30, x - 2.5, close), mix(27, y - 2.5, close), mix(58, 20, close), mix(50, 23, close) + 0.6 * sin(now * 4))
  },
  (p, at, k) => letter(p, at, k, ['we found', 'a problem']),
  // The report, and the line in it that says where.
  (p, at, k, now) => {
    box(p, at, 11, 12, 78, 69, 1)
    words(p, at, 17, 18, 1, 'report', 0)
    box(p, at, 17, 28.5, 66, 0.9, 0.2)
    for (let n = 0; n < 6; n++) if (n !== 2 && n !== 3) { box(p, at, 17, 33 + n * 7.4, 3, 3, 0.55); box(p, at, 23, 33.4 + n * 7.4, 30 + hash(n, 4) * 24, 2.2, 0.62) }
    const lit = ease((k - 0.3) / 0.14)
    words(p, at, 21, 48.6, 1, 'lib/images', 0.1)
    inside(p, at, 15, 45, 70 * lit, 14, () => { box(p, at, 15, 45, 70, 14, 0.9, FOUND); words(p, at, 21, 48.6, 1, 'lib/images', 0, FOUND) })
    const close = ease((k - 0.4) / 0.1)
    if (close) corners(p, at, mix(8, 12.5, close), mix(9, 42.5, close), mix(84, 75, close), mix(75, 19, close) + 0.5 * sin(now * 4), 0)
  },
  // The old version goes out on one side and the new one comes in on the other.
  (p, at, k, now) => {
    windowFrame(p, at, 10, 16, 80, 64.5, 'packages')
    const out = ease((k - 0.42) / 0.14)
    const into = ease((k - 0.56) / 0.16)
    inside(p, at, 11.2, 25, 77.6, 54.3, () => {
      for (let n = 0; n < 7; n++) if (n < 2 || n > 3) row(p, at, 17, 30 + n * 7.2, 64, n + 3)
      box(p, at, 15, 43, 70, 13.6, 0.2)
      if (out < 1) { const x = out * 84; box(p, at, 15 + x, 43, 70, 13.6, 0.9, FOUND); words(p, at, 21 + x, 46.4, 1, 'images 4.2', 0, FOUND) }
      if (into) { const x = (into - 1) * 84; box(p, at, 15 + x, 43, 70, 13.6, 1); words(p, at, 21 + x, 46.4, 1, 'images 4.3', 0) }
    })
    const done = ease((k - 0.76) / 0.1)
    if (done) { box(p, at, 74 - 9 * done, 33 - 9 * done, 18 * done, 18 * done, 0); box(p, at, 74 - 7.6 * done, 33 - 7.6 * done, 15.2 * done, 15.2 * done, 0.9, FOUND); tick(p, at, 68.8, 30.6, 1.5, 0, FOUND, done) }
    else if (into < 1) corners(p, at, 12, 40.5, 76, 18.6 + 0.5 * sin(now * 4))
  },
  // The lesson is there for everybody. The name isn't.
  (p, at, k, now) => {
    for (const [x, y, wide] of [[2, 40, 30], [68, 34, 30]]) { box(p, at, x, y, wide, 81 - y, 0.5); box(p, at, x + 1, y + 1, wide - 2, 79 - y, 0.12); for (let n = 0; n < 6; n++) box(p, at, x + 3, y + 5 + n * 5, wide - 6 - hash(n, x) * 9, 1.6, 0.35) }
    box(p, at, 14, 14, 72, 67, 0)
    box(p, at, 15.4, 15.4, 69.2, 66, 1)
    words(p, at, 50, 20, 1, at.zoom < 1 ? 'lesson' : 'the lesson', 0, 0, true)
    box(p, at, 21, 31, 58, 0.9, 0.2)
    box(p, at, 21, 36, 25, 20, 0.24)
    picture(p, at, 'lock', 28.5, 41, 1.25, 0.95)
    for (let n = 0; n < 5; n++) box(p, at, 50, 36.5 + n * 4.3, 28 - hash(n, 6) * 8, 2, 0.6)
    words(p, at, 21, 61.5, 0.5, 'found in', 0.1)
    box(p, at, 49, 61.6, 26, 3, 0.62)
    const cover = ease((k - 0.44) / 0.16)
    inside(p, at, 47, 59, 31 * cover, 8, () => box(p, at, 47, 59, 31, 8, 0.9, FOUND))
    if (cover > 0 && cover < 1) box(p, at, 47 + 31 * cover, 57.5, 1.2, 11, 0)
    box(p, at, 21, 70.5, 50, 2, 0.6)
    if (cover === 1 && sin(now * 5) > 0) box(p, at, 73, 69.6, 1.6, 3.8, 0)
  },
]

export const drawContact = onePerStep(scenes)
// When a picture turns into the next, and when each card row fills.
export const times = { first: [0.1, 0.18, 0.24, 0.34], next: [0.21, 0.32, 0.42, 0.52] }
export const weak = { text: 'Problem found', at: [58, 51] }
