import { accent, hash } from '../../components/dither.js'
import { ease } from '../../components/stories.js'

// The five pictures under "What a review involves", and the radar. Names and versions are examples.
const { abs, atan2, cos, floor, hypot, max, min, sin, PI } = Math
const MONO = '"OpenTUI Mono", monospace'
const pen = (ctx, size, colour, align = 'left', weight = 400) => { ctx.font = `${weight} ${size}px ${MONO}`; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle' }

// The file opening into folders, one branch at a time.
const tree = [[0, 'YourApp.exe'], [1, 'screens'], [2, 'sign-in'], [2, 'settings'], [1, 'code'], [2, 'main.js'], [2, 'config.js', 1], [1, 'packages'], [2, 'images', 1], [2, 'charts']]
export function drawTree(ctx, w, h, t) {
  const now = t % 7.5
  const row = min(27, h / tree.length)
  ctx.clearRect(0, 0, w, h)
  tree.forEach(([depth, name, bad], n) => {
    const k = ease((now - n * 0.26) / 0.35)
    if (!k) return
    const [x, y] = [depth * 30 + 6, (n + 0.5) * row]
    const lit = bad && now > 3.4
    if (depth) {
      let up = n
      while (tree[up][0] >= depth) up--
      ctx.fillStyle = '#484848'
      ctx.fillRect(x - 20, (up + 0.5) * row + 9, 1, (n - up) * row - 9)
      ctx.fillRect(x - 20, y, 14 * k, 1)
    }
    ctx.fillStyle = lit ? accent() : depth < 2 ? '#fafafa' : '#6b6b6b'
    ctx.fillRect(x, y - 5, 10 * k, 10)
    pen(ctx, 14, lit ? accent() : depth < 2 ? '#fafafa' : '#aeaeae')
    ctx.globalAlpha = k
    ctx.fillText(name, x + 20, y + 1)
    if (lit) { ctx.textAlign = 'right'; ctx.fillText('look here', w - 4, y + 1) }
    ctx.globalAlpha = 1
  })
}

// Every server the app talks to, reached by cables that bend round each other.
const servers = [['sign-in', 'yours'], ['payments', 'a partner'], ['photos', 'yours'], ['old test server', 'forgotten', 1], ['updates', 'yours']]
export function drawCables(ctx, w, h, t) {
  const now = t % 8.5
  const top = 165
  const [cx, floorY] = [w * 0.5, h - 62]
  ctx.clearRect(0, 0, w, h)
  const gap = (floorY - 95 - top) / (servers.length - 1)
  servers.forEach(([name, note, lost], n) => {
    const side = n % 2 ? 1 : -1
    const y = top + n * gap
    const x = cx + side * w * 0.12
    const from = cx + (n - 2) * 11
    const k = ease((now - 0.3 - (servers.length - n) * 0.45) / 1.1)
    const lit = lost && now > 4.4
    const long = [floorY - 20 - y, abs(x - from)]
    const total = long[0] + long[1]
    const at = (d) => (d < long[0] ? [from, floorY - 20 - d] : [from + side * (d - long[0]), y])
    ctx.fillStyle = lit ? accent() : '#6b6b6b'
    const run = total * k
    const up = min(run, long[0])
    ctx.fillRect(from - 1, floorY - 20 - up, 2, up)
    if (run > long[0]) ctx.fillRect(min(from, from + side * (run - long[0])), y - 1, run - long[0], 2)
    if (k < 1) return
    for (let p = 0; p < 3; p++) {
      const [dx, dy] = at(((t * 70 + p * total / 3 + n * 40) % total))
      ctx.fillStyle = lit ? accent() : '#fafafa'
      ctx.fillRect(dx - 3, dy - 3, 6, 6)
    }
    ctx.fillStyle = lit ? accent() : '#101010'
    ctx.strokeStyle = lit ? accent() : '#aeaeae'
    ctx.lineWidth = 2
    const bx = side > 0 ? x : x - 22
    ctx.fillRect(bx, y - 11, 22, 22)
    ctx.strokeRect(bx, y - 11, 22, 22)
    ctx.fillStyle = lit ? '#0c0c0c' : '#aeaeae'
    ctx.fillRect(bx + 5, y - 5, 12, 2)
    ctx.fillRect(bx + 5, y + 2, 7, 2)
    pen(ctx, 13, lit ? accent() : '#fafafa', side > 0 ? 'left' : 'right')
    const tx = side > 0 ? x : x
    ctx.fillText(name, tx, y - 25)
    pen(ctx, 13, lit ? accent() : '#8c8c8c', side > 0 ? 'left' : 'right')
    ctx.fillText(note, tx, y + 26)
  })
  ctx.fillStyle = '#fafafa'
  ctx.fillRect(cx - 62, floorY - 20, 124, 44)
  pen(ctx, 14, '#0c0c0c', 'center', 700)
  ctx.fillText('your app', cx, floorY + 3)
}

// A departures board that flips through each package and stops on the one that's behind.
const versions = [['charts', '2.8', '2.8'], ['sign-in', '6.1', '6.1'], ['network', '3.0', '3.0'], ['images', '4.2', '4.3']]
export function drawBoard(ctx, w, h, t) {
  const now = t % 8
  const n = min(versions.length - 1, floor(now / 1.1))
  const flip = min(1, (now - n * 1.1) / 0.55)
  const [name, have, latest] = versions[n]
  const behind = have !== latest && flip === 1
  ctx.clearRect(0, 0, w, h)
  pen(ctx, 14, '#8c8c8c')
  ctx.fillText('package', 0, 12)
  pen(ctx, 20, '#fafafa', 'left', 700)
  ctx.fillText(name, 0, 38)
  const wide = (w - 24) / 2
  const tall = min(130, h - 92)
  const top = 82
  ;[['you ship', have, behind], ['latest', latest, false]].forEach(([label, value, hot], side) => {
    const x = side * (wide + 24)
    pen(ctx, 13, '#8c8c8c')
    ctx.fillText(label, x, top - 12)
    const roll = flip < 1 ? floor(hash(floor(now * 18), side) * 90 + 10) / 10 : value
    const text = flip < 1 ? Number(roll).toFixed(1) : value
    ctx.fillStyle = hot ? accent() : '#1c1c1c'
    ctx.fillRect(x, top, wide, tall)
    pen(ctx, min(64, wide * 0.42), hot ? '#0c0c0c' : '#fafafa', 'center', 700)
    ctx.fillText(text, x + wide / 2, top + tall / 2 + 3)
    // The flap: half the card, folding over the middle.
    if (flip < 1) {
      const fold = abs(cos((now * 9) % PI))
      ctx.fillStyle = '#2e2e2e'
      ctx.fillRect(x, top + (tall / 2) * (1 - fold), wide, (tall / 2) * fold)
    }
    ctx.fillStyle = '#101010'
    ctx.fillRect(x, top + tall / 2 - 1, wide, 2)
  })
}

// Code going by, and a bracket that drops onto the key and covers it.
export function drawKeys(ctx, w, h, t) {
  const now = t % 6.5
  const row = 21
  const target = 14
  const place = ease(now / 2.6) * target
  const mid = h * 0.5
  ctx.clearRect(0, 0, w, h)
  for (let n = 0; n < target + 12; n++) {
    const y = mid + (n - place) * row
    if (y < 6 || y > h - 4) continue
    if (n === target) {
      const cover = ease((now - 3.3) / 0.6)
      pen(ctx, 14, now > 2.7 ? '#fafafa' : '#8c8c8c')
      ctx.fillText('key = ', 14, y)
      const x = 14 + ctx.measureText('key = ').width
      const text = '"example-key"'
      const wide = ctx.measureText(text).width
      ctx.fillText(text, x, y)
      ctx.fillStyle = accent()
      ctx.fillRect(x - 3, y - 9, (wide + 6) * cover, 18)
      if (cover === 1) { pen(ctx, 14, '#0c0c0c', 'left', 700); ctx.fillText('••••••••', x + 6, y + 1) }
      continue
    }
    let x = 14 + floor(hash(n, 2) * 3) * 16
    for (let i = 0; i < 4 && x < w - 40; i++) {
      const long = 14 + hash(n, i + 5) * 58
      ctx.fillStyle = i ? '#333' : '#5a5a5a'
      ctx.fillRect(x, y - 3, min(long, w - x - 8), 6)
      x += long + 8
    }
  }
  const drop = ease((now - 2.5) / 0.4)
  if (drop) {
    const spread = 60 - drop * 44
    ctx.fillStyle = accent()
    for (const side of [-1, 1]) {
      ctx.fillRect(0, mid + side * spread - 1, w, 2)
      ctx.fillRect(0, side < 0 ? mid - spread : mid + spread - 8, 2, 8)
      ctx.fillRect(w - 2, side < 0 ? mid - spread : mid + spread - 8, 2, 8)
    }
  }
}

// The fix, written as a change your engineers can paste.
const change = [[' ', 'packages:'], [' ', '  charts   2.8'], ['-', '  images   4.2'], ['+', '  images   4.3'], [' ', '  sign-in  6.1']]
export function drawChange(ctx, w, h, t) {
  const now = t % 6.5
  const row = min(38, h / 6)
  ctx.clearRect(0, 0, w, h)
  let y = row * 0.6
  change.forEach(([kind, text], n) => {
    const grow = kind === '+' ? ease((now - 1.9) / 0.45) : 1
    if (!grow) return
    y += row * grow
    const lit = kind === '+'
    const gone = kind === '-' ? ease((now - 0.9) / 0.6) : 0
    ctx.globalAlpha = grow
    if (lit) { ctx.fillStyle = accent(); ctx.fillRect(0, y - row / 2 + 2, w, row - 4) }
    pen(ctx, 15, lit ? '#0c0c0c' : gone ? '#6b6b6b' : '#d3d3d3', 'left', lit ? 700 : 400)
    const shown = lit ? text.slice(0, floor(max(0, now - 2.1) * 20)) : text
    ctx.fillText(kind, 10, y)
    ctx.fillText(shown, 28, y)
    if (gone) { ctx.fillStyle = accent(); ctx.fillRect(28, y - 1, (ctx.measureText(text).width + 4) * gone, 2) }
    ctx.globalAlpha = 1
  })
  if (now > 3.5) {
    pen(ctx, 14, '#fafafa', 'right')
    ctx.fillText('ready to send', w, h - 12)
    ctx.fillStyle = accent()
    ctx.fillRect(w - ctx.measureText('ready to send').width - 18, h - 17, 9, 9)
  }
}

// Findings on a radar. The closer to the middle, the sooner to fix it.
export const blips = [
  { far: 0.16, turn: 5.6, name: 'Old image package', level: 'Critical' },
  { far: 0.4, turn: 2.5, name: 'Key in config.js', level: 'High' },
  { far: 0.47, turn: 0.5, name: 'Old sign-in package', level: 'High' },
  { far: 0.7, turn: 4, name: 'Forgotten address', level: 'Medium' },
  { far: 0.9, turn: 1.5, name: 'Test setting left on', level: 'Low' },
]
export const SWEEP = 5 // seconds a turn
export function drawRadar(ctx, w, h, t) {
  const r = min(w, h) / 2 - 8
  const [cx, cy] = [w / 2, h / 2]
  const angle = ((t % SWEEP) / SWEEP) * PI * 2
  ctx.clearRect(0, 0, w, h)
  const step = 9
  for (let y = -r; y <= r; y += step) {
    for (let x = -r; x <= r; x += step) {
      const far = hypot(x, y) / r
      if (far > 1) continue
      const behind = (((angle - atan2(y, x)) % (PI * 2)) + PI * 2) % (PI * 2)
      const glow = max(0, 1 - behind / 1.7)
      const ring = [0.25, 0.55, 0.8, 1].some((at) => abs(far - at) < 0.013)
      const size = 2 + glow * 4 + (ring ? 1.5 : 0)
      ctx.fillStyle = glow > 0.02 ? accent() : ring ? '#6b6b6b' : '#303030'
      ctx.globalAlpha = glow > 0.02 ? 0.2 + glow * 0.6 : 1
      ctx.fillRect(cx + x - size / 2, cy + y - size / 2, size, size)
    }
  }
  ctx.globalAlpha = 1
  for (const { far, turn, level } of blips) {
    const since = (((angle - turn) % (PI * 2)) + PI * 2) % (PI * 2)
    const [x, y] = [cx + cos(turn) * far * r, cy + sin(turn) * far * r]
    const pulse = max(0, 1 - since / 1.6)
    const size = level === 'Critical' ? 30 : level === 'High' ? 22 : 15
    ctx.fillStyle = '#0c0c0c'
    ctx.fillRect(x - size / 2 - 4, y - size / 2 - 4, size + 8, size + 8)
    ctx.fillStyle = level === 'Critical' ? accent() : '#fafafa'
    ctx.fillRect(x - size / 2, y - size / 2, size, size)
    ctx.strokeStyle = accent()
    ctx.lineWidth = 2
    ctx.globalAlpha = pulse
    const out = size / 2 + 6 + (1 - pulse) * 26
    ctx.strokeRect(x - out, y - out, out * 2, out * 2)
    ctx.globalAlpha = 1
  }
}
