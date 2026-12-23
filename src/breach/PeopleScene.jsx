import { useEffect, useMemo, useRef, useState } from 'react'
import { ASH, dither, GREEN as ACCENT, hash, PAPER, STEEL } from '../components/dither.js'
import { useCanvasLoop } from '../components/useCanvasLoop.js'

// BreachKit's picture: your team, with leaked records behind it. A scan passes across, and the people
// whose details are in a leak light up. Places are in units of `u` from the middle, so the canvas and
// the labels (breachSite.css) agree at every size.
const { abs, exp, floor, hypot, max, min, sqrt } = Math
const CYCLE = 12
const SCAN = 3.4 // seconds for the scan to cross; a reduced-motion still is taken at 4
const people = [
  // front row first, so it hides the row behind
  { x: -45, y: 4, s: 1 },
  { x: -15, y: 4, s: 1, text: 'CTO', state: 'in 3 breaches' },
  { x: 15, y: 4, s: 1 },
  { x: 45, y: 4, s: 1, text: 'support', state: 'password leaked' },
  { x: -60, y: -19, s: 0.82 },
  { x: -30, y: -19, s: 0.82 },
  { x: 0, y: -19, s: 0.82 },
  { x: 30, y: -19, s: 0.82, text: 'engineer', state: 'password leaked' },
  { x: 60, y: -19, s: 0.82 },
]
const ease = (n) => { const k = min(1, max(0, n)); return k * k * (3 - 2 * k) }
const scanAt = (t) => -110 + (t / SCAN) * 220
const hitAt = (x) => ((x + 110) / 220) * SCAN
const found = (person, t) => (person.text ? ease((t - hitAt(person.x)) / 0.35) * (1 - ease((t - 11) / 0.7)) : 0)

// How brightly a person is lit at a point, 0 in the gap round them, or -1 where they aren't.
function body(x, y, s) {
  const head = hypot(x / (5.4 * s), y / (6.5 * s))
  if (head < 1) return max(0.05, 0.62 * sqrt(1 - head * head) - (x / (5.4 * s)) * 0.34 - (y / (6.5 * s)) * 0.3)
  if (head < 1.16) return 0
  const down = y / s
  if (abs(x) < 2.7 * s && down > 5 && down < 9) return 0.3
  const across = abs(x) / (12.6 * s)
  const up = min(0, (down - 17.5) / 10)
  const r = (across ** 2.6 + abs(up) ** 2.6) ** (1 / 2.6) // squarer than a circle, like shoulders
  if (down < 7 || down > 40 || r > 1.08) return -1
  if (r > 1) return 0
  return max(0.04, 0.52 * sqrt(1 - r * r) - (x / (12.6 * s)) * 0.26 - up * 0.3) * (1 - ease((down - 24) / 16))
}

function paint(ctx, w, h, now, mid) {
  const t = now % CYCLE
  const u = min(h * 0.01, w * 0.0085)
  const scan = scanAt(t)
  const lit = people.map((person) => found(person, t))
  // Worked out once for each column, so each dot only tests the people it could touch.
  const columns = Array.from({ length: w }, (_, px) => {
    const x = (px + 0.5 - w / 2) / u
    const near = people.flatMap((n, i) => (abs(x - n.x) > 14 * n.s ? [] : [i]))
    return { x, near, beam: exp(-abs(x - scan) * 0.55) }
  })
  dither(ctx, w, h, (px, py, out) => {
    const { x, near: close, beam } = columns[px]
    const y = (py + 0.5 - h * mid) / u
    for (const i of close) {
      const n = people[i]
      const light = body(x - n.x, y - n.y, n.s)
      if (light < 0) continue
      if (lit[i] > 0.5) { out.tone = ACCENT; return light * 1.45 }
      out.tone = beam > 0.35 ? ACCENT : PAPER
      return light * (n.s === 1 ? 0.72 : 0.46) + (light ? beam * 0.4 : 0)
    }
    // Leaked records running down into each person they belong to.
    for (const i of close) {
      const n = people[i]
      if (!lit[i] || y > n.y || abs(x - n.x) > 3.4 * n.s) continue
      const row = floor((y - now * 16) / 2.6)
      const inRow = ((y - now * 16) / 2.6) - row
      if (inRow < 0.62 && abs(x - n.x) < (1.4 + hash(row, i) * 2) * n.s) { out.tone = ACCENT; return lit[i] * 0.95 }
      return 0
    }
    // The wall of records.
    if (px % 9 === 0 || py % 4 === 0) return 0
    const cell = hash(floor(px / 9), floor(py / 4))
    if (px % 9 > 2 + cell * 7) return 0
    const near = exp(-abs(y + 6) * 0.022)
    out.tone = beam > 0.12 || cell > 0.9 ? ACCENT : cell > 0.6 ? ASH : STEEL
    return (0.12 + cell * 0.34) * near + beam * 0.8
  })
}

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// mid: how far down the middle of the team sits, 0 to 1. tall is used when the space is taller than wide.
export default function PeopleScene({ mid = 0.38, tall = mid }) {
  const ref = useRef(null)
  const [shown, setShown] = useState('')
  const draw = useMemo(() => (ctx, w, h, now) => paint(ctx, w, h, now, h > w ? tall : mid), [mid, tall])
  useCanvasLoop(ref, draw, { scale: 1 / 3, fps: 20 })
  useEffect(() => {
    const look = () => {
      const t = calm() ? 4 : (performance.now() / 1000) % CYCLE
      setShown(people.map((person) => (found(person, t) > 0.5 ? 1 : 0)).join(''))
    }
    look()
    const timer = setInterval(look, 100)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="people-scene" style={{ '--mid': mid, '--tall': tall }} aria-hidden="true">
      <canvas ref={ref} />
      <div className="people-marks">
        {people.map((n, i) => shown[i] === '1' && (
          <div key={n.x} className={abs(n.x) > 40 ? 'is-edge' : undefined} style={{ '--x': n.x, '--y': n.y, '--s': n.s }}><i /><span>{n.text}<b>{n.state}</b></span></div>
        ))}
      </div>
    </div>
  )
}
