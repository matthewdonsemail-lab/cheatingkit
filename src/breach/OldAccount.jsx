import { useEffect, useRef, useState } from 'react'
import { BLOCK, drawNight, placeAt } from '../components/night.js'
import { rich } from '../components/rich.jsx'
import { useCanvasLoop } from '../components/useCanvasLoop.js'
import { countAt, LOOP, oldAccount } from './oldAccount.js'

// What the notifications say, the first when the account is still quiet. An example: nobody's real account.
const says = [
  ['Your old account', 'You signed out in 2016'],
  ['Someone is trying to sign in', 'With your ==old password=='],
  ['Your passport was used', 'Someone says ==they’re you=='],
  ['$8,200 was taken out', 'From ==your bank account=='],
  ['Your private details were released', '==Anyone== can read them'],
]
const STILL = 1 // with reduced motion: the first notification
const draw = (ctx, w, h, now) => drawNight(ctx, w, h, now, oldAccount)

export default function OldAccount() {
  const ref = useRef(null)
  const [count, setCount] = useState(0)
  const [place, setPlace] = useState(null)
  useCanvasLoop(ref, draw, { scale: 1 / BLOCK, fps: 24 })
  useEffect(() => {
    const sized = new ResizeObserver(([{ target }]) => {
      const { ground, middle } = placeAt(Math.round(target.clientWidth / BLOCK), Math.round(target.clientHeight / BLOCK), oldAccount)
      setPlace({ at: middle * BLOCK, top: ground * BLOCK })
    })
    sized.observe(ref.current)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const look = () => setCount(still.matches ? STILL : countAt((performance.now() / 1000) % LOOP))
    look()
    const timer = setInterval(look, 100)
    return () => { sized.disconnect(); clearInterval(timer) }
  }, [])
  const [title, text] = says[count]
  return (
    <div className="old-account" aria-hidden="true">
      <canvas ref={ref} />
      {place && (
        <div className="site-card" style={{ '--at': `${place.at}px`, top: place.top }}>
          {/* The ones before it stay behind it, like on a phone nobody has looked at. */}
          {Array.from({ length: Math.max(0, count - 1) }, (_, n) => <i key={n} style={{ '--n': count - 1 - n }} />)}
          <span key={count}><em className={`old-account-count${count ? '' : ' is-quiet'}`}>{count}</em><b>{title}</b><small>{rich(text)}</small></span>
        </div>
      )}
    </div>
  )
}
