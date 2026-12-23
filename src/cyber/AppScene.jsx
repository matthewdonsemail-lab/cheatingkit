import { useEffect, useRef, useState } from 'react'
import { ASH, dither, GREEN as ACCENT, hash, PAPER, STEEL } from '../components/dither.js'
import { useCanvasLoop } from '../components/useCanvasLoop.js'

// CyberKit's picture: an ordinary app window. A scan crosses it and shows the parts it's made of, with the
// three that need fixing lit up. The cards beside it say what each one is. Places are in units of `u` from
// the middle of the window, so the canvas and the cards (cyber.css) agree at every size.
const { abs, exp, floor, max, min, sin } = Math
const CYCLE = 13 // seconds; a reduced-motion still is taken at 4, once everything is found
const [W, H, BAR] = [42, 25, 6] // half the width, half the height, and the title bar
const [COLS, ROWS] = [8, 4]
const ease = (n) => { const k = min(1, max(0, n)); return k * k * (3 - 2 * k) }
const scanAt = (t) => (t < 10.8 ? -W - 4 + ease((t - 0.8) / 2.5) * (2 * W + 8) : W + 4 - ease((t - 10.8) / 1.6) * (2 * W + 8))

const glyphs = {
  alert: ['..##..', '..##..', '..##..', '..##..', '..##..', '......', '..##..', '..##..'],
  key: ['.###......', '#...#.....', '#...######', '#...#..#.#', '.###...#.#'],
  link: ['.....#..', '......#.', '#######.', '......#.', '.....#..'],
}
// col and row of the top left cell, and how many cells across.
const found = [
  { glyph: 'alert', col: 5, row: 1, size: 2 },
  { glyph: 'key', col: 1, row: 0, size: 1 },
  { glyph: 'link', col: 0, row: 3, size: 1 },
]
const [CW, CH] = [(2 * W - 4) / COLS, (2 * H - BAR - 4) / ROWS]
const owner = Array.from({ length: COLS * ROWS }, (_, n) => found.find(({ col, row, size }) => n % COLS >= col && n % COLS < col + size && floor(n / COLS) >= row && floor(n / COLS) < row + size))

// The app as its customers see it: a menu, a heading, a chart and a list.
function outside(x, y, out) {
  out.tone = PAPER
  if (x < -W + 17) {
    if (x > -W + 16) return 0.25
    const row = floor((y + H - BAR - 4) / 5)
    const at = (y + H - BAR - 4) / 5 - row
    return row >= 0 && row < 6 && at < 0.42 && x > -W + 3 && x < -W + 9 + hash(row, 2) * 5 ? (row === 1 ? 0.95 : 0.4) : 0.04
  }
  const [px, py] = [x + W - 20, y + H - BAR - 3]
  if (py > 0 && py < 3) return px < 24 ? 0.85 : 0.04
  if (py > 7 && py < 23) {
    const bar = floor(px / 4)
    return bar >= 0 && bar < 15 && px % 4 < 2.8 && 23 - py < 3 + hash(bar, 6) * 12 ? 0.62 : 0.04
  }
  const line = floor((py - 27) / 4)
  return line >= 0 && line < 3 && (py - 27) % 4 < 1.6 && px > 0 && px < 58 - hash(line, 4) * 20 ? 0.42 : 0.04
}

// What it's made of: one box for each part.
function inside(x, y, now, out) {
  const [gx, gy] = [(x + W - 2) / CW, (y + H - BAR - 2) / CH]
  const [col, row] = [floor(gx), floor(gy)]
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return 0
  const n = owner[row * COLS + col]
  const size = n?.size ?? 1
  const [fx, fy] = [(gx - (n?.col ?? col)) * CW, (gy - (n?.row ?? row)) * CH]
  const [w, h] = [size * CW, size * CH]
  if (min(fx, fy, w - fx, h - fy) < 0.55) return 0
  if (n) {
    out.tone = ACCENT
    const art = glyphs[n.glyph]
    const px = (n.glyph === 'alert' ? h * 0.72 : w * 0.8) / (n.glyph === 'alert' ? art.length : art[0].length)
    const [i, j] = [floor((fx - w / 2) / px + art[0].length / 2), floor((fy - h / 2) / px + art.length / 2)]
    if (art[j]?.[i] === '#') return 0
    return n.size > 1 ? 1.06 + 0.12 * sin(now * 4) : 1.1
  }
  // An ordinary part: a lid and a few lines of what's in it.
  const seed = hash(col + 3, row + 5)
  out.tone = fy < 2 ? ASH : STEEL
  if (fy < 2) return 0.62
  const line = floor((fy - 3) / 1.7)
  return line >= 0 && (fy - 3) % 1.7 < 0.8 && fx > 1.2 && fx < 3 + hash(line + seed * 40, 3) * (CW - 4) ? 0.95 : 0.16
}

const SCALE = 1 / 3
const HEADER = 84 // pixels the window keeps clear of at the top

function paint(ctx, w, h, now, mid) {
  const t = now % CYCLE
  const u = min(h * 0.01, w * 0.0112)
  const middle = max(h * mid, H * u + HEADER * SCALE)
  const scan = scanAt(t)
  dither(ctx, w, h, (px, py, out) => {
    const x = (px + 0.5 - w / 2) / u
    const y = (py + 0.5 - middle) / u
    const [dx, dy] = [abs(x) - W, abs(y) - H]
    if (dx < 0 && dy < 0) {
      const beam = exp(-abs(x - scan) * 0.9)
      if (dx > -0.5 || dy > -0.5) { out.tone = PAPER; return 0.9 }
      if (y < -H + BAR) {
        out.tone = PAPER
        const dot = floor((x + W - 1.5) / 3)
        if (dot >= 0 && dot < 3 && abs(x + W - 1.5 - dot * 3 - 1.5) < 0.8 && abs(y + H - BAR / 2) < 0.8) return 1
        return y > -H + BAR - 0.6 ? 0.8 : 0.06
      }
      const light = x < scan ? inside(x, y, now, out) : outside(x, y, out)
      if (beam > 0.25) out.tone = ACCENT
      return light + beam
    }
    if (dx < 3 && dy < 3) return 0
    // Everything else the app came with, out of focus behind it.
    const [gx, gy] = [floor(px / 8), floor(py / 8)]
    const cell = hash(gx, gy)
    if (px % 8 === 0 || py % 8 === 0) return 0
    if (cell > 0.9) { out.tone = cell > 0.965 ? ACCENT : ASH; return 0.12 + 0.16 * (0.5 + 0.5 * sin(now * (0.4 + cell) + cell * 90)) }
    out.tone = STEEL
    return 0.05
  })
}

// Example findings. line: how far down the window the card points, in u.
const cards = [
  { id: 'critical', level: 'Critical', title: 'Package with a known hole', rows: [['Where', 'app/lib/images'], ['You ship', 'version 4.2'], ['Fix', 'Update to 4.3']], x: 5 * CW - W + 2, line: -H + BAR + 2 + 2 * CH },
  { id: 'high', level: 'High', title: 'Key left inside', rows: [['Where', 'config.js'], ['Fix', 'Replace the key']], x: CW - W + 2, line: -H + BAR + 2 + 0.5 * CH },
  { id: 'medium', level: 'Medium', title: 'Forgotten address', rows: [['Calls', 'old.acme.example'], ['Fix', 'Remove it']], x: -W + 2, line: -H + BAR + 2 + 3.5 * CH },
]
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// mid: how far down the middle of the window sits, 0 to 1. tall is used when the space is taller than wide.
export default function AppScene({ mid = 0.4, tall = 0.24 }) {
  const ref = useRef(null)
  const [shown, setShown] = useState('')
  const draw = useRef((ctx, w, h, now) => paint(ctx, w, h, now, h > w ? tall : mid)).current
  useCanvasLoop(ref, draw, { scale: SCALE, fps: 20 })
  useEffect(() => {
    const look = () => {
      const t = calm() ? 4 : (performance.now() / 1000) % CYCLE
      setShown(cards.map(({ x }) => (scanAt(t) > x + 6 ? 1 : 0)).join(''))
    }
    look()
    const timer = setInterval(look, 100)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="app-scene" style={{ '--mid': mid, '--tall': tall }} aria-hidden="true">
      <canvas ref={ref} />
      <div className="app-cards">
        <p className="app-name">YourApp.exe</p>
        {cards.map(({ id, level, title, rows, line }, index) => shown[index] === '1' && (
          <div key={id} className={`app-card is-${id}`} style={{ '--line': line }}>
            <small>{level}</small>
            <b>{title}</b>
            <dl>{rows.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
          </div>
        ))}
      </div>
    </div>
  )
}
