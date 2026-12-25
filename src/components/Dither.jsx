import { useMemo, useRef } from 'react'
import { ASH, dither, GREEN } from './dither.js'
import { useCanvasLoop } from './useCanvasLoop.js'

const { sin, cos } = Math

const fields = {
  // Drifting green weather, densest at the top right.
  // Each wave is sin(column + row), so its parts are worked out once per column and row, not per dot.
  field: (w, h, t) => {
    const columns = Array.from({ length: w }, (_, x) => [sin(x / h * 3.1), cos(x / h * 3.1), sin(x / h * 1.7), cos(x / h * 1.7), 0.25 + (x / w) * 0.95])
    let row = -1
    let [s1, c1, s2, c2] = [0, 0, 0, 0]
    return (x, y, out) => {
      if (y !== row) {
        row = y
        const a = t * 0.35 + sin(y / h * 4 - t * 0.2) * 1.3
        const b = y / h * 5.2 + t * 0.28
        s1 = sin(a)
        c1 = cos(a)
        s2 = sin(b)
        c2 = cos(b)
      }
      const at = columns[x]
      const wave = (at[0] * c1 + at[1] * s1) * 0.5 + (s2 * at[3] - c2 * at[2]) * 0.5
      out.tone = GREEN
      return (wave * 0.5 + 0.42) * at[4]
    }
  },
  // Fades down from the top of a docs page.
  haze: (w, h, t) => (x, y, out) => {
    const v = y / h
    out.tone = GREEN
    return (0.55 + sin(x * 0.03 + t * 0.4) * 0.16 + sin(x * 0.011 - t * 0.3) * 0.2) * (1 - v) ** 2
  },
  // Grey grain for the research heading.
  grain: (w, h, t) => (x, y, out) => {
    out.tone = ASH
    return (sin(x * 0.045 + t * 0.3) * 0.2 + sin(y * 0.09 + x * 0.02 - t * 0.2) * 0.2 + 0.4) * (0.2 + (x / w) * 0.9) * (1 - (y / h) * 0.5)
  },
}

export function DitherField({ scene }) {
  const ref = useRef(null)
  const draw = useMemo(() => (ctx, w, h, t) => dither(ctx, w, h, fields[scene](w, h, t), null), [scene])
  useCanvasLoop(ref, draw, { scale: 1 / 3, fps: 15 })
  return <canvas ref={ref} className={`dither-field dither-${scene}`} aria-hidden="true" />
}
