import { hash } from '../components/dither.js'
import { box, corners, ease, FOUND, GREYS, inside, mix, picture, windowFrame, words } from '../components/blockArt.js'

// BreachKit's picture: an old social account somebody left behind, in a window over still water. Then its notifications start: somebody
// tries to sign in, uses the owner's passport, takes money out, and puts the private details where everybody can read them.
// Places are in units from the middle of the waterline, up is negative here. Blue is always the harm.
const { floor, max, min, round, sin } = Math
const [L, T, W, H] = [-42, -56, 84, 50] // the window
export const LOOP = 23 // seconds
// When each notification comes. The account is quiet before the first.
export const comes = [2.6, 7.2, 11.8, 16.4]
const GONE = 22.3
export const countAt = (t) => (t >= GONE ? 0 : comes.filter((at) => t >= at).length)
// How far one notification's picture is in (0 to 1), and how far it is out again.
const during = (t, n) => { const end = comes[n + 1] ?? GONE; return { k: t - comes[n], here: ease((t - comes[n]) / 0.5) * (1 - ease((t - end + 0.35) / 0.35)) } }

const posts = ['image', 'chat', 'image', 'mail', 'cart', 'image', 'chat', 'person']
// The profile as it was left: a cover, a photo, a name and what they posted.
function profile(p, at, t, now) {
  const quiet = countAt(t) ? 0.62 : 1
  inside(p, at, L + 1.2, T + 9, W - 2.4, H - 10.2, () => {
    for (let n = 0; n < 5; n++) box(p, at, L, T + 9 + n * 2.6, W, 2.7, (0.2 + n * 0.05) * quiet)
    p.disc(at.x + 24 * at.zoom, at.y + (T + 14) * at.zoom, 2.6 * at.zoom, 0.9 * quiet)
    for (let n = 0; n < 84; n++) {
      const back = 5 + 2.6 * sin(n * 0.17 + 1) + 1.1 * sin(n * 0.47)
      const front = 2.6 + 1.5 * sin(n * 0.12 + 4) + 0.6 * sin(n * 0.7)
      box(p, at, L + n, T + 22 - back, 1.05, back, 0.3 * quiet)
      box(p, at, L + n, T + 22 - front, 1.05, front, 0.14)
    }
    // The photo sits over the cover.
    box(p, at, L + 5, T + 14.5, 17, 17, 0)
    box(p, at, L + 5.8, T + 15.3, 15.4, 15.4, 0.95 * quiet)
    box(p, at, L + 6.8, T + 16.3, 13.4, 13.4, 0.22)
    picture(p, at, 'person', L + 8.7, T + 18.3, 1.2, 0.95 * quiet)
    if (at.zoom >= 1.6) words(p, at, L + 25, T + 24, 0.5, 'your old account', quiet)
    else box(p, at, L + 25, T + 24, 30, 2.6, quiet)
    if (at.zoom >= 2.4) words(p, at, L + 25, T + 28.6, 0.36, 'signed out since 2016', 0.62 * quiet)
    else box(p, at, L + 25, T + 28.4, 22, 1.4, 0.5 * quiet)
    posts.forEach((name, n) => {
      const [x, y] = [L + 5 + (n % 4) * 19, T + 33.5 + floor(n / 4) * 11.5]
      box(p, at, x, y, 17, 10, (0.2 + hash(n, 4) * 0.1) * quiet)
      picture(p, at, name, x + 5.1, y + 1.6, 0.85, 0.55 * quiet)
    })
  })
  // The bell, and how many are waiting.
  const count = countAt(t)
  const swing = count && t - comes[count - 1] < 0.9 ? sin(now * 22) * 0.7 : 0
  box(p, at, 26.4, T + 1.2, 14.4, 7, 0.3)
  picture(p, at, 'bell', 28 + swing, T + 2.4, 0.6, 1)
  if (count) {
    box(p, at, 34, T + 1.8, 6, 5.8, 0.95, FOUND)
    if (at.zoom >= 1.6) words(p, at, 37.2, T + 3, 0.5, String(count), 0, FOUND, true)
  }
}

// 1. Somebody types an old password into the way in.
function signIn(p, at, { k, here }, now) {
  const y = mix(-4, -47, here)
  inside(p, at, -60, -90, 120, 90, () => {
    box(p, at, -24, y, 48, 38, 0)
    box(p, at, -23, y + 1, 46, 36, 1)
    box(p, at, -22, y + 2, 44, 34, 0.1)
    picture(p, at, 'lock', -4, y + 4.5, 1, 1)
    if (at.zoom >= 1.3) words(p, at, 0.4, y + 14.8, 0.5, 'password', 0.8, GREYS, true)
    box(p, at, -18, y + 20, 36, 7, 1)
    box(p, at, -17.2, y + 20.8, 34.4, 5.4, 0)
    const typed = min(8, max(0, floor((k - 0.6) / 0.2)))
    for (let n = 0; n < typed; n++) box(p, at, -14.6 + n * 3.6, y + 22.4, 2.2, 2.2, 0.95, FOUND)
    if (typed < 8 && sin(now * 9) > 0) box(p, at, -14.6 + typed * 3.6, y + 21.8, 0.8, 3.4, 1)
    const pressed = k > 2.5
    box(p, at, -18, y + 29, 36, 5, pressed ? 0.95 : 0.4, pressed ? FOUND : GREYS)
    if (at.zoom >= 1.6) words(p, at, 0.4, y + 30.1, 0.38, 'sign in', pressed ? 0 : 1, pressed ? FOUND : GREYS, true)
    if (pressed) corners(p, at, -27, y - 3, 54, 44 + 0.6 * sin(now * 5))
  })
}

// 2. The passport comes up out of the water and opens at the owner's photo.
function passport(p, at, { k, here }, now) {
  const y = mix(2, -52, here)
  const open = ease((k - 1) / 0.55)
  inside(p, at, -70, -90, 140, 90, () => {
    const page = (l, wide, paint) => { box(p, at, l - 0.9, y - 0.9, wide + 1.8, 45.8, 0); box(p, at, l, y, wide, 44, 1); inside(p, at, l, y, wide, 44, paint) }
    if (open > 0) {
      const l = mix(-16, 0, open)
      page(l, 33, () => {
        box(p, at, l + 3, y + 4, 13, 16, 0.2)
        picture(p, at, 'person', l + 4.7, y + 8, 1.2, 0.95)
        for (let n = 0; n < 4; n++) { box(p, at, l + 18.5, y + 5 + n * 4, 5, 1, 0.5); box(p, at, l + 18.5, y + 6.6 + n * 4, 11 - hash(n, 5) * 4, 1.4, 0.1) }
        for (let n = 0; n < 2; n++) for (let i = 0; i < 13; i++) box(p, at, l + 3 + i * 2.1, y + 35 + n * 3.6, hash(i, n) > 0.35 ? 1.5 : 0.7, 1.8, 0.15)
        // The stamp: it has been used.
        const hit = ease((k - 2) / 0.16)
        if (hit) {
          const big = 1 + (1 - hit) * 0.8
          const [cx, cy] = [l + 16.5, y + 27]
          box(p, at, cx - 13 * big, cy - 5 * big, 26 * big, 10 * big, 0.95, FOUND)
          box(p, at, cx - 12 * big, cy - 4 * big, 24 * big, 8 * big, 0.95)
          if (hit === 1) words(p, at, cx + 0.5, cy - 3.4, 1, 'used', 0.95, FOUND, true)
        }
      })
    }
    // The cover, turning to the left.
    const turn = open < 0.5 ? 1 - open * 2 : (open - 0.5) * 2
    const wide = max(0.8, 33 * turn)
    const l = open < 0.5 ? mix(-16, 0, open) : mix(-16, 0, open) - wide
    if (open < 0.5) {
      box(p, at, l - 0.9, y - 0.9, wide + 1.8, 45.8, 0)
      box(p, at, l, y, wide, 44, 0.92, FOUND)
      inside(p, at, l, y, wide, 44, () => {
        const cx = at.x + (l + wide / 2) * at.zoom
        p.disc(cx, at.y + (y + 18) * at.zoom, 8 * at.zoom, 0, FOUND)
        p.disc(cx, at.y + (y + 18) * at.zoom, 6.8 * at.zoom, 0.92, FOUND)
        for (const n of [-3.4, 0, 3.4]) box(p, at, l + wide / 2 - 7, y + 17.6 + n, 14, 0.9, 0, FOUND)
        box(p, at, l + wide / 2 - 0.5, y + 11, 1, 14, 0, FOUND)
        if (wide > 30) { if (at.zoom >= 1.4) words(p, at, l + wide / 2 + 0.3, y + 31, 0.5, 'passport', 0, FOUND, true); else box(p, at, l + 7, y + 32, 19, 2.6, 0, FOUND) }
      })
    } else page(l, wide, () => { for (let n = 0; n < 6; n++) box(p, at, l + 3, y + 6 + n * 5.6, wide - 6 - hash(n, 8) * 9, 1.4, 0.55) })
    if (k > 2.4) corners(p, at, -36, y - 3.4, 72, 50 + 0.6 * sin(now * 5))
  })
}

// 3. What was in the bank, going down, and the notes flying off.
const HAD = 8200
const money = (n) => `$${String(round(n)).replace(/\B(?=(\d{3})+$)/g, ',')}`
function bank(p, at, { k, here }, now) {
  const y = mix(4, -47, here)
  const out = ease((k - 0.9) / 2.1)
  const card = (x, top, tone, ramp) => { box(p, at, x - 0.6, top - 0.6, 14.2, 8.2, 0); box(p, at, x, top, 13, 7, tone, ramp); box(p, at, x + 1, top + 1, 11, 5, tone * 0.35, ramp); box(p, at, x + 4.9, top + 1.9, 3.2, 3.2, tone, ramp) }
  inside(p, at, -90, -100, 180, 100, () => {
    box(p, at, -31, y, 62, 37, 0)
    box(p, at, -30, y + 1, 60, 35, 1)
    if (at.zoom >= 1.3) words(p, at, -25, y + 5, 0.5, 'your bank', 0.1)
    else box(p, at, -25, y + 6, 22, 2.4, 0.1)
    words(p, at, -25, y + 13.4, at.zoom >= 1 ? 1.25 : 1, money(HAD * (1 - out)), 0)
    box(p, at, -25, y + 27, 50, 4.4, 0.18)
    box(p, at, -25, y + 27, 50, 4.4, 0.7)
    box(p, at, -25, y + 27, 50 * (1 - out), 4.4, 0.95, FOUND)
    for (let n = 0; n < 9; n++) {
      const go = (k - 0.9 - n * 0.23) / 1.5
      if (go <= 0 || go >= 1) continue
      const away = go * (46 + hash(n, 1) * 18)
      card(22 + away, y + 12 - sin(go * 2.6) * (14 + hash(n, 2) * 16) + go * go * 22, 0.95, FOUND)
    }
    if (k > 3) corners(p, at, -34, y - 3, 68, 43 + 0.6 * sin(now * 5))
  })
}

// 4. The private sheet loses its cover, and copies of it go everywhere.
const fly = [[-46, -40], [44, -44], [-38, -8], [48, -14], [-50, -26], [62, -30], [-26, -52], [28, -56]]
function released(p, at, { k, here }, now) {
  const y = mix(4, -53, here)
  const bare = ease((k - 0.7) / 0.8)
  const sheet = (x, top, size, uncovered, ramp) => {
    box(p, at, x - 0.8 * size, top - 0.8 * size, 35.6 * size, 45.6 * size, 0)
    box(p, at, x, top, 34 * size, 44 * size, 1)
    box(p, at, x + 3 * size, top + 4 * size, 9 * size, 10 * size, 0.2)
    if (size === 1) picture(p, at, 'person', x + 4.3, top + 6.6, 0.8, 0.95)
    for (let n = 0; n < 3; n++) box(p, at, x + 15 * size, top + (4.6 + n * 3.4) * size, (15 - n * 3) * size, 1.6 * size, 0.4)
    for (let n = 0; n < 5; n++) {
      const [ly, wide] = [top + (18.6 + n * 5) * size, (28 - hash(n, 3) * 8) * size]
      box(p, at, x + 3 * size, ly, wide, 2.6 * size, uncovered ? 0.95 : 0, uncovered ? ramp : GREYS)
      if (size === 1 && uncovered) inside(p, at, x + 3 + 29 * bare, ly - 0.6, 29, 4, () => box(p, at, x + 3, ly - 0.6, 28, 3.8, 0))
    }
  }
  inside(p, at, -100, -110, 200, 110, () => {
    fly.forEach(([dx, dy], n) => {
      const go = ease((k - 1.5 - n * 0.13) / 0.9)
      if (go) sheet(mix(-8, dx - 8, go), mix(-40, dy - 12, go) + sin(now * 1.5 + n) * 0.8, 0.5, true, FOUND)
    })
    sheet(-17, y, 1, k > 0.7, FOUND)
    if (k > 2.6) corners(p, at, -20.5, y - 3.4, 41, 50 + 0.6 * sin(now * 5))
  })
}

const harms = [signIn, passport, bank, released]
export const oldAccount = {
  width: 90,
  height: 58,
  paint(p, { ground, middle, scale }, now) {
    const t = now % LOOP
    const at = { x: middle, y: ground, zoom: scale }
    windowFrame(p, at, L, T, W, H, '')
    profile(p, at, t, now)
    harms.forEach((harm, n) => { const one = during(t, n); if (one.k > 0 && one.here > 0) harm(p, at, one, now) })
  },
}
