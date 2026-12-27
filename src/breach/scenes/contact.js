import { hash } from '../../components/dither.js'
import { box, corners, ease, FOUND, GREYS, inside, letter, mix, onePerStep, picture, tick, windowFrame, words } from '../../components/blockArt.js'

// "Did we contact you?" in blocks, standing in still water. Each picture sinks and the next one comes up.
const { sin } = Math
const BAD = 4
const seat = (n) => [16 + (n % 3) * 24, 29 + Math.floor(n / 3) * 25.5]
export const scenes = [
  // Your team, and the one of them who is in a breach.
  (p, at, k, now) => {
    windowFrame(p, at, 8, 14, 84, 66.5, 'your team')
    const line = mix(25, 78, ease((k - 0.08) / 0.24))
    for (let n = 0; n < 6; n++) {
      const [x, y] = seat(n)
      const bad = n === BAD && k > 0.27
      const ramp = bad ? FOUND : GREYS
      box(p, at, x, y, 20, 22, bad ? 0.92 : 0.24, ramp)
      picture(p, at, 'person', x + 4.8, y + 2.6, 1.3, bad ? 0 : line > y + 10 ? 0.95 : 0.5, ramp)
      box(p, at, x + 4, y + 16, 12 - hash(n, 3) * 3, 2, bad ? 0 : 0.55, ramp)
    }
    if (line < 77) box(p, at, 10, line, 80, 1.2, 1)
    const close = ease((k - 0.28) / 0.12)
    const [x, y] = seat(BAD)
    if (close) corners(p, at, mix(10, x - 2.5, close), mix(25, y - 2.5, close), mix(80, 25, close), mix(54, 27, close) + 0.6 * sin(now * 4))
  },
  (p, at, k) => letter(p, at, k, ['a check of', 'your team']),
  // The report: who it is, and the private lines covered one by one.
  (p, at, k, now) => {
    box(p, at, 11, 12, 78, 69, 1)
    words(p, at, 17, 18, 1, 'report', 0)
    box(p, at, 17, 28.5, 66, 0.9, 0.2)
    box(p, at, 17, 33, 16, 16, 0.2)
    picture(p, at, 'person', 20.2, 36.4, 1.2, 0.95)
    const lit = ease((k - 0.3) / 0.14)
    words(p, at, 37, 37.6, at.zoom >= 1.5 ? 0.9 : 0.8, 'engineer', 0.1)
    inside(p, at, 35, 34, 50 * lit, 13.6, () => { box(p, at, 35, 34, 50, 13.6, 0.92, FOUND); words(p, at, 37, 37.6, at.zoom >= 1.5 ? 0.9 : 0.8, 'engineer', 0, FOUND) })
    for (let n = 0; n < 4; n++) {
      const y = 54 + n * 6.6
      const hide = n % 2 ? ease((k - 0.42 - n * 0.06) / 0.1) : 0
      box(p, at, 17, y, 14, 2.6, 0.3)
      box(p, at, 37, y, 40 - hash(n, 5) * 14, 2.6, 0.6)
      if (hide) box(p, at, 35, y - 1.2, 46 * hide, 5, 0)
    }
    const close = ease((k - 0.44) / 0.1)
    if (close) corners(p, at, mix(8, 32.5, close), mix(9, 31.5, close), mix(84, 55, close), mix(75, 18.6, close) + 0.5 * sin(now * 4), 0)
  },
  // The lock shuts.
  (p, at, k) => {
    const shut = ease((k - 0.5) / 0.1)
    const lift = (1 - shut) * 12
    box(p, at, 32, 24 - lift, 8, 22 + lift, 0.95); box(p, at, 60, 24 - lift, 8, shut === 1 ? 22 : 14, 0.95)
    box(p, at, 32, 19 - lift, 36, 8, 0.95); box(p, at, 35, 16 - lift, 30, 5, 0.95)
    if (shut === 1) box(p, at, 20.6, 42.6, 58.8, 38.8, 0)
    box(p, at, 22, 44, 56, 37, 0.95)
    box(p, at, 46, 54, 8, 8, 0); box(p, at, 48.2, 60, 3.6, 9, 0)
    const done = ease((k - 0.66) / 0.1)
    if (done) { box(p, at, 77 - 10 * done, 42 - 10 * done, 20 * done, 20 * done, 0); box(p, at, 77 - 8.4 * done, 42 - 8.4 * done, 16.8 * done, 16.8 * done, 0.92, FOUND); tick(p, at, 71, 39, 1.6, 0, FOUND, done) }
  },
  // You ask, we answer.
  (p, at, k, now) => {
    const bubble = (x, y, w, h, tail, tone, ramp) => {
      box(p, at, x - 1.4, y - 1.4, w + 2.8, h + 2.8, 0); box(p, at, x + 2, y, w - 4, h, tone, ramp); box(p, at, x, y + 2, w, h - 4, tone, ramp)
      for (let n = 0; n < 4; n++) box(p, at, tail + (tail > 50 ? n * 2 : 0), y + h + n * 2, 8 - n * 2, 2.1, tone, ramp)
    }
    bubble(8, 16, 62, 22, 16, 1, GREYS)
    words(p, at, 39.5, 24, 0.9, at.zoom < 1.1 ? 'you?' : 'is it you?', 0, GREYS, true)
    const says = ease((k - 0.4) / 0.12)
    if (!says) { for (let n = 0; n < 3; n++) box(p, at, 62 + n * 7, 58 + (sin(now * 5 - n) > 0 ? -1.6 : 0), 4, 4, 0.8); return }
    const y = mix(84, 49, says)
    bubble(28, y, 64, 22, 76, 0.92, FOUND)
    words(p, at, 60.5, y + 8, 0.9, at.zoom < 1.1 ? 'yes' : 'yes it is', 0, FOUND, true)
  },
]

export const drawContact = onePerStep(scenes)
// When a picture turns into the next, and when each card row fills.
export const times = { first: [0.1, 0.18, 0.24, 0.34], next: [0.21, 0.32, 0.42, 0.52] }
export const weak = { text: 'In a breach', at: [50, 53] }
