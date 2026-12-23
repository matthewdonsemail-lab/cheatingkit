import { useEffect, useState } from 'react'
import { ramp, useTimeline } from './useTimeline.js'

const PARTS = ['top', 'mid', 'cap', 'hot', 'base']

// Bars that rise, get looked at one by one, then the hot one lights up with its label.
// A bar is built from parts: base, mid, cap, top and hot, each in units of `unit` pixels.
// details: what to show for each bar when it is pointed at, tabbed to or tapped: { icon, figure, caption, rows: [[name, value]] }.
// once: play it through and hold the end, for a page someone is reading.
export default function DayBars({ bars, axis, label, unit = 2.4, once = false, details, ...rest }) {
  const { ref, t, seek } = useTimeline(10)
  useEffect(() => { if (once) seek(0, 10) }, [once, seek])
  const [open, setOpen] = useState(-1)
  const HOT = bars.findIndex((bar) => bar.hot)
  const look = Math.min(HOT, Math.floor((t - 2.1) / 0.28))
  const found = t > 2.1 + HOT * 0.28 + 0.3
  const columns = { gridTemplateColumns: `repeat(${bars.length}, 1fr)` }
  return (
    <div className={`days${found ? ' is-found' : ''}${open >= 0 ? ' is-open' : ''}`} ref={ref} role={details ? 'group' : 'img'} {...rest}>
      <div className="days-bars" style={columns}>
        {bars.map((bar, index) => (
          <div key={index} className={`${t > 2.1 && look === index && !found ? 'is-looking' : ''}${bar.hot ? ' is-hot' : ''}${open === index ? ' is-shown' : ''}`} style={{ transform: `scaleY(${ramp(t, 0.25 + index * 0.09, 0.9)})` }}>
            {PARTS.map((part) => bar[part] && <i key={part} className={`day-${part}`} style={{ height: `${bar[part] * unit}px` }} />)}
          </div>
        ))}
        <p style={{ '--at': (HOT + 0.5) / bars.length, bottom: `calc(${(bars[HOT].base + bars[HOT].hot) * unit}px + 1rem)` }}>{label}</p>
        {details && <BarDetails details={details} columns={columns} open={open} setOpen={setOpen} />}
      </div>
      <div className="days-axis" style={columns} aria-hidden="true">{axis.map((name) => <span key={name}>{name}</span>)}</div>
    </div>
  )
}

// A button over each column, as tall as the chart, so a short bar is as easy to point at as a tall one.
function BarDetails({ details, columns, open, setOpen }) {
  const shown = details[open]
  return (
    <>
      <span className="day-hits" style={columns} onPointerLeave={() => setOpen(-1)}>
        {details.map(({ figure, caption, rows }, index) => (
          <button key={caption} type="button" aria-label={`${figure} ${caption}. ${rows.map((row) => row.join(': ')).join('. ')}`}
            onPointerMove={() => setOpen(index)} onFocus={() => setOpen(index)} onClick={() => setOpen(index)} onBlur={() => setOpen(-1)} />
        ))}
      </span>
      {shown && (
        <span className="day-tip" aria-hidden="true" style={{ '--at': (open + 0.5) / details.length }}>
          <span className="day-tip-head"><img src={shown.icon} alt="" /><b>{shown.figure}</b>{shown.caption}</span>
          {shown.rows.map(([name, value]) => <span className="day-tip-row" key={name}>{name}<b>{value}</b></span>)}
        </span>
      )}
    </>
  )
}
