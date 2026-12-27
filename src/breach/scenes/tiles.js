import { hash } from '../../components/dither.js'
import { box, corners, ease, FOUND, GREYS, inside, mix, picture, stageAt, tick, windowFrame, words } from '../../components/blockArt.js'
import { drawOnWater } from '../../components/night.js'

// The five pictures under "What a check involves", in blocks over still water. Blue is always what leaked.
const { floor, hypot, max, min, sin } = Math
// A stage of wide by high units with the water at its foot.
const tile = (wide, high, paint) => (ctx, w, h, now) => {
  const foot = min(high * 0.14, 14)
  const at = stageAt(w, h, wide, high + foot)
  drawOnWater(ctx, w, h, now, Math.round(at.y + high * at.zoom), (p) => { p.clip = [0, 0, w, Math.round(at.y + high * at.zoom)]; paint(p, at, now) })
}

// Letters going past, until one of them is yours.
const STOP = 9
const GAP = 38
function envelope(p, at, x, y, bad) {
  const ramp = bad ? FOUND : GREYS
  box(p, at, x, y, 30, 21, bad ? 0.92 : 0.3, ramp)
  for (let n = 0; n < 11; n++) { box(p, at, x + n * 1.36, y + n, 2, 1.1, bad ? 0 : 0.75, ramp); box(p, at, x + 28 - n * 1.36, y + n, 2, 1.1, bad ? 0 : 0.75, ramp) }
  if (!bad) { box(p, at, x, y, 30, 0.9, 0.75); box(p, at, x, y + 20.1, 30, 0.9, 0.5) }
}
export const drawMails = tile(110, 52, (p, at, now) => {
  const t = now % 6.5
  const place = STOP * (1 - (1 - min(1, t / 3)) ** 3)
  for (let n = floor(place) - 3; n < place + 4; n++) {
    const yours = n === STOP && t > 2.9
    envelope(p, at, 40 + (n - place) * GAP, 21 - (yours ? 5 * ease((t - 2.9) / 0.3) : 0), yours)
  }
  box(p, at, -60, 45, 230, 1.6, 0.9)
  for (let n = 0; n < 24; n++) box(p, at, -60 + ((n * 10 - place * GAP) % 240 + 240) % 240, 47.4, 4, 4.6, 0.3)
  const lock = ease((t - 2.9) / 0.35)
  corners(p, at, mix(33, 36.4, lock), mix(8, 12.4, lock), mix(44, 37.2, lock), mix(34, 28.2, lock) + 0.4 * sin(now * 5))
})

// One password goes from account to account, and each of them opens.
const doors = ['old forum', 'a shop', 'a game', 'email', 'work']
export const drawDoors = tile(72, 142, (p, at, now) => {
  const t = (now % 9) - 0.5
  const leg = min(doors.length - 1, max(0, t / 1.35))
  doors.forEach((name, n) => {
    const y = 3 + n * 28
    const open = ease((t - n * 1.35 - 0.1) / 0.3)
    const ramp = open > 0.45 ? FOUND : GREYS
    box(p, at, 4, y, 64, 23, open > 0.45 ? 0.92 : 0.6, ramp)
    box(p, at, 5.2, y + 1.2, 61.6, 20.6, 0.1)
    if (open) box(p, at, 5.2, y + 1.2, 61.6 * open, 20.6, 0.92, FOUND)
    // The lock on it: shut, then open.
    const ink = open > 0.45 ? 0 : 0.9
    box(p, at, 11, y + 11, 11, 8, ink, ramp)
    box(p, at, 12.4, y + 5.4 - open * 1.6, 2, 6.6, ink, ramp); box(p, at, 12.4, y + 4.4 - open * 1.6, 8.2, 2, ink, ramp); box(p, at, 18.6, y + 5.4 - open * 1.6, 2, open ? 3 : 6.6, ink, ramp)
    words(p, at, 28, y + 5, at.zoom >= 1.4 ? 0.56 : 0.7, at.zoom >= 1.4 ? name : name.split(' ').pop(), open > 0.45 ? 0 : 0.95, ramp)
    if (open > 0.45) words(p, at, 28, y + 13, at.zoom >= 1.4 ? 0.5 : 0.7, 'open', 0, FOUND)
    else box(p, at, 28, y + 14.6, 20, 1.6, 0.35)
  })
  const [from, k] = [floor(leg), ease((leg % 1) * 1.5 - 0.4)]
  const y = 3 + mix(from, min(doors.length - 1, from + 1), k) * 28 + 15
  box(p, at, 38.6, y - 0.9, 31.8, 9.8, 0); box(p, at, 39.6, y, 29.8, 8, 1)
  for (let n = 0; n < 6; n++) box(p, at, 42.4 + n * 4.2, y + 2.7, 2.6, 2.6, 0)
})

// Everybody on the team, and a light that goes over them. Whoever is in a breach stays blue.
export const drawCrowd = tile(110, 62, (p, at, now) => {
  const t = now % 8.5
  const [x0, y0] = [55 + 50 * sin(t * 1.5 - 1.5), t * 9.5 - 6]
  for (let row = 0; row < 5; row++) for (let n = 0; n < 9; n++) {
    const [x, y] = [2 + n * 12, 3 + row * 12]
    const near = hypot(x + 4 - x0, y + 4 - y0) < 15
    const past = y + 4 < y0
    const bad = hash(n + 2, row + 9) > 0.9 && (near || past)
    if (bad) box(p, at, x - 1.4, y - 1.4, 11.6, 11.6, 0.92, FOUND)
    picture(p, at, 'person', x + 0.4, y + 0.4, 1, bad ? 0 : near ? 1 : past ? 0.5 : 0.18, bad ? FOUND : GREYS)
  }
})

// Leaks, dropping onto the year they happened. The new ones are the ones to worry about.
export const drawYears = tile(110, 62, (p, at, now) => {
  const t = now % 7.5
  const away = ease((t - 6.9) / 0.5) * 70
  for (let c = 0; c < 7; c++) {
    const tall = 3 + floor(hash(c, 4) * 4) + (c === 6 ? 2 : 0)
    const x = 3 + c * 15.2
    for (let n = 0; n < tall; n++) {
      const k = min(1, max(0, (t - 0.2 - c * 0.32 - n * 0.14) / 0.45))
      if (!k) continue
      const y = 62 - (n + 1) * 7.4 - (1 - k * k) * 70 + away
      const fresh = c > 4
      box(p, at, x, y, 13, 6.4, fresh ? 0.92 : 0.18 + c * 0.1, fresh ? FOUND : GREYS)
      box(p, at, x + 2, y + 2.4, 5 + hash(c, n) * 4, 1.6, fresh ? 0 : 0.7, fresh ? FOUND : GREYS)
    }
    if (c === 6 && t > 3.6 && !away) corners(p, at, x - 2, 62 - tall * 7.4 - 2.6, 17, tall * 7.4 + 4 + 0.4 * sin(now * 5))
  }
})

// What leaked about one person, and the private lines being covered.
export const drawMask = tile(110, 62, (p, at, now) => {
  const t = now % 6.5
  const up = (1 - ease(t / 0.5) * (1 - ease((t - 6) / 0.5))) * 70
  const it = { ...at, y: at.y + up * at.zoom }
  windowFrame(p, it, 6, 3, 98, 62, '')
  picture(p, it, 'person', 15, 21, 2, 0.95)
  for (let n = 0; n < 4; n++) {
    const y = 18 + n * 10.4
    const secret = n === 1 || n === 2
    const cover = secret ? ease((t - 1.7 - n * 0.7) / 0.35) : 0
    box(p, it, 40, y, 12, 2.6, 0.4)
    if (secret) for (let i = 0; i < 11; i++) box(p, it, 56 + i * 3.6, y - 0.4 + (hash(i, n) > 0.5 ? 0.8 : 0), 2.5, 3.2, 0.95)
    else box(p, it, 56, y, 26 + n * 4, 2.6, 0.8)
    inside(p, it, 54, y - 2.8, 45 * cover, 8, () => box(p, it, 54, y - 2.8, 45, 8, 0.92, FOUND))
  }
  if (t > 4 && !up) { box(p, it, 90, 44, 16, 15, 0); box(p, it, 91.2, 45.2, 13.6, 12.6, 1); tick(p, it, 93.2, 48.8, 1.3, 0) }
})
