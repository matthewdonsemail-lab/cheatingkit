import { accent, hash } from '../../components/dither.js'
import { ease } from '../../components/stories.js'

// The five pictures under "What a check involves".
const { abs, floor, hypot, max, min, sin } = Math
const MONO = '"OpenTUI Mono", monospace'
const text = (ctx, size, colour, align = 'left') => { ctx.font = `${size}px ${MONO}`; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle' }

// A reel of masked addresses that slows down and stops on one of yours.
const names = ['m•••@mail', 'a••••@post', 'k••@web', 's•••••@box', 'r•••@mail', 'd••••@inbox', 'l•••@post', 'p••@mail']
export function drawMails(ctx, w, h, t) {
  const now = t % 6
  const spin = now < 3 ? 1 - (1 - now / 3) ** 3 : 1
  const place = spin * 40
  const [row, mid] = [30, h * 0.5]
  const stopped = now > 2.7
  ctx.clearRect(0, 0, w, h)
  for (let n = floor(place) - 6; n < place + 7; n++) {
    const y = mid + (n - place) * row
    const yours = n === 40
    if (yours && stopped) { ctx.fillStyle = accent(); ctx.fillRect(0, y - 14, w, 28) }
    ctx.globalAlpha = max(0, 1 - abs(y - mid) / (h * 0.52))
    text(ctx, 15, yours && stopped ? '#0c0c0c' : '#8c8c8c')
    ctx.fillText(yours ? 'j•••@acme.example' : `${names[((n % 8) + 8) % 8]}.example`, 12, y + 1)
    if (yours && stopped) { ctx.textAlign = 'right'; ctx.fillText('yours', w - 12, y + 1) }
    ctx.globalAlpha = 1
  }
  ctx.fillStyle = '#fafafa'
  for (const [x, y] of [[0, mid - 18], [0, mid + 17], [w - 10, mid - 18], [w - 10, mid + 17]]) ctx.fillRect(x, y, 10, 2)
}

// One password dropping from door to door. Each site it was reused on swings open.
const doors = ['old forum', 'a shop', 'a game', 'their email', 'your sign-in']
export function drawDoors(ctx, w, h, t) {
  const now = (t % 8.5) - 0.4
  const top = 150
  const each = (h - top - 34) / doors.length
  const [dw, dh] = [min(66, w * 0.24), each * 0.72]
  ctx.clearRect(0, 0, w, h)
  doors.forEach((name, n) => {
    const y = top + n * each
    const x = n % 2 ? w * 0.6 : w * 0.16
    const swing = ease((now - n * 1.3 - 0.35) / 0.6)
    const last = n === doors.length - 1
    const colour = swing > 0.05 ? accent() : '#6b6b6b'
    if (n) {
      const [px, py] = [(n % 2 ? w * 0.16 : w * 0.6) + dw / 2, y - each + dh]
      ctx.fillStyle = now > n * 1.3 - 0.4 ? accent('80') : '#2e2e2e'
      for (let i = 1; i < 12; i++) ctx.fillRect(px + ((x + dw / 2 - px) * i) / 12, py + ((y - py) * i) / 12, 3, 3)
    }
    ctx.fillStyle = swing > 0.05 ? accent(last ? '' : '40') : '#101010'
    ctx.fillRect(x, y, dw, dh)
    ctx.strokeStyle = colour
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, dw, dh)
    // The door itself, turning on its left edge.
    const wide = dw * (1 - swing * 0.72)
    ctx.beginPath()
    ctx.moveTo(x, y); ctx.lineTo(x + wide, y + swing * 9); ctx.lineTo(x + wide, y + dh + swing * 9); ctx.lineTo(x, y + dh); ctx.closePath()
    ctx.fillStyle = '#1a1a1a'
    ctx.fill(); ctx.stroke()
    ctx.fillStyle = colour
    ctx.fillRect(x + wide * 0.78, y + dh * 0.5 + swing * 6, 4, 4)
    text(ctx, 13, swing > 0.5 ? '#fafafa' : '#8c8c8c', n % 2 ? 'right' : 'left')
    ctx.fillText(name, n % 2 ? x - 12 : x + dw + 12, y + dh * 0.38)
    ctx.fillStyle = swing > 0.5 ? accent() : '#8c8c8c'
    ctx.fillText(swing > 0.5 ? 'open' : 'closed', n % 2 ? x - 12 : x + dw + 12, y + dh * 0.38 + 18)
  })
  // The password.
  const leg = min(doors.length - 1, max(0, now / 1.3))
  const [i, k] = [floor(leg), ease((leg % 1) * 1.3)]
  const at = (n) => [(n % 2 ? w * 0.6 : w * 0.16) + dw / 2, top + n * each + dh / 2]
  const [a, b] = [at(i), at(min(doors.length - 1, i + 1))]
  const [x, y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  ctx.fillStyle = '#fafafa'
  ctx.fillRect(x - 21, y - 9, 42, 18)
  text(ctx, 13, '#0c0c0c', 'center')
  ctx.fillText('••••', x, y + 1)
}

// A crowd, and a torch that passes over it. Whoever is in a breach stays lit.
const ICON = ['.##.', '.##.', '####', '####']
export function drawCrowd(ctx, w, h, t) {
  const [gw, gh, px] = [13, 14, 2]
  const [cols, rows] = [floor(w / gw), floor(h / gh)]
  const now = t % 9
  const [lx, ly] = [w * (0.5 + 0.42 * sin(now * 1.4 - 1.5)), h * min(1.1, now / 6.5)]
  ctx.clearRect(0, 0, w, h)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const [x, y] = [c * gw + (w - cols * gw) / 2, r * gh]
      const near = hypot(x - lx, y - ly) < 34
      const exposed = hash(c + 2, r + 9) > 0.9
      const past = y < ly
      ctx.fillStyle = exposed && (near || past) ? accent() : near ? '#fafafa' : past ? '#7d7d7d' : '#3a3a3a'
      ICON.forEach((line, j) => [...line].forEach((on, i) => on === '#' && ctx.fillRect(floor(x) + i * px, floor(y) + j * px + (j > 1 ? 1 : 0), px, px)))
    }
  }
}

// Leaks settling into the year they happened. The newest burn brightest.
export function drawYears(ctx, w, h, t) {
  const cols = 7
  const now = t % 7
  const [wide, base] = [w / cols, h - 24]
  ctx.clearRect(0, 0, w, h)
  for (let c = 0; c < cols; c++) {
    const tall = 4 + floor(hash(c, 4) * 6)
    for (let n = 0; n < tall; n++) {
      const land = 0.2 + c * 0.32 + n * 0.13
      const k = min(1, max(0, (now - land) / 0.5))
      if (!k) continue
      const y = base - (n + 1) * 13 - (1 - k * k) * h
      const fresh = c / (cols - 1)
      const pulse = c === cols - 1 && now > 4 ? 0.75 + 0.25 * sin(t * 5) : 1
      ctx.globalAlpha = (0.18 + fresh ** 1.6 * 0.82) * pulse * min(1, (7 - now) * 3)
      ctx.fillStyle = c > 3 ? accent() : '#aeaeae'
      ctx.fillRect(c * wide + 3, y, wide - 6, 10)
    }
    ctx.globalAlpha = 1
    text(ctx, 11, c === cols - 1 ? '#fafafa' : '#8c8c8c', 'center')
    if (c === 0 || c === cols - 1) ctx.fillText(c ? 'now' : 'old', (c + 0.5) * wide, h - 8)
  }
  ctx.fillStyle = '#484848'
  ctx.fillRect(0, base + 2, w, 1)
}

// A record typed out, then covered line by line.
const record = [['name', 'an engineer', false], ['email', 'jamie@acme.example', true], ['found in', 'a forum breach', false], ['password', '••••••••••', true], ['leaked', 'yes', false]]
export function drawMask(ctx, w, h, t) {
  const now = t % 7
  const row = h / (record.length + 0.4)
  ctx.clearRect(0, 0, w, h)
  let hidden = 0
  record.forEach(([label, value, secret], n) => {
    const y = (n + 0.6) * row
    text(ctx, 13, '#8c8c8c')
    ctx.fillText(label, 0, y)
    const shown = value.slice(0, max(0, floor((now - n * 0.28) * 26)))
    ctx.fillStyle = n === 4 && now > 3.4 ? accent() : '#d3d3d3'
    const x = min(92, w * 0.32)
    ctx.fillText(shown, x, y)
    if (secret) {
      const k = ease((now - 2.1 - hidden++ * 0.7) / 0.6)
      const wide = max(150, ctx.measureText(value).width + 12) * k
      ctx.fillStyle = accent()
      ctx.fillRect(x - 5, y - 11, wide, 22)
      ctx.fillStyle = '#0c0c0c'
      for (let i = 0; i < wide; i += 8) ctx.fillRect(x - 5 + i, y - 11 + ((i / 8) % 2) * 4, 2, 2)
    }
    ctx.fillStyle = '#242424'
    ctx.fillRect(0, y + row / 2 - 1, w, 1)
  })
}
