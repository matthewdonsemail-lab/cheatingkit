import { rich } from './rich.jsx'
import { useMemo, useRef, useState } from 'react'
import { contactCards } from '../data/sceneCards.js'
import { contacted } from '../data/team.js'
import Button from './Button.jsx'
import SceneCards, { beatAt } from './SceneCards.jsx'
import { contactTimes, drawContact, weakPoint } from './contactScene.js'
import { useCanvasLoop } from './useCanvasLoop.js'
import { useScrollPlace } from './useScrollPlace.js'
import { useSlowScroll } from './useSlowScroll.js'

const LENGTH = 1 // screens of scrolling for each step

// For people we've written to: what happened, why, and what comes next.
// children: more buttons beside the last one.
// times: when the scene's picture turns into the next one, and when each card row fills (SceneCards.jsx).
export default function Contacted({ id, content = contacted, cards = contactCards, scene = drawContact, times = contactTimes, weak = { text: 'Updates', at: weakPoint }, children }) {
  const { title, body, steps, note, cta, href } = content
  const section = useRef(null)
  const canvas = useRef(null)
  const list = useRef(null)
  const [{ step, card, beat }, setView] = useState({ step: 0, card: 0, beat: 0 })
  const placeAt = useScrollPlace(section, LENGTH, steps.length)
  useSlowScroll(section, LENGTH)
  const draw = useMemo(() => (ctx, w, h, now) => {
    const place = placeAt(now)
    const step = Math.min(steps.length - 1, Math.floor(place))
    const k = place - step
    scene(ctx, w, h, step, k, now)
    list.current.style.setProperty('--through', place)
    // The last picture's card stays up, filled in, until the picture has turned.
    const turning = step > 0 && k < times.next[0]
    const card = turning ? step - 1 : step
    const beat = turning ? times.next.length : beatAt(k, step ? times.next : times.first)
    setView((old) => (old.step === step && old.card === card && old.beat === beat ? old : { step, card, beat }))
  }, [placeAt, steps.length, scene, times])
  useCanvasLoop(canvas, draw, { scale: 1 / 3, fps: 24, followScroll: true })
  const goTo = (index) => window.scrollTo({ top: section.current.getBoundingClientRect().top + window.scrollY + (index + 0.9) * LENGTH * window.innerHeight })

  return (
    <section className="contacted" id={id} ref={section} style={{ height: `${steps.length * LENGTH * 100 + 110}svh` }}>
      {steps.map(({ name }, index) => <i key={name} className="contacted-stop" data-stop="" style={{ top: `${(index + 0.5) * LENGTH * 100}svh` }} aria-hidden="true" />)}
      <div className="work-stage">
        <div className="wrap">
          <div className="contacted-text">
            <h2>{title}</h2>
            <p>{rich(body)}</p>
            <ol ref={list}>
              {steps.map(({ name, text }, index) => (
                <li key={name} className={index === step ? 'is-on' : undefined} style={{ '--n': index }}>
                  <button type="button" aria-expanded={index === step} onClick={() => goTo(index)}><span>0{index + 1}</span><b>{name}</b></button>
                  <div className="contacted-more"><div><p>{rich(text)}</p></div></div>
                </li>
              ))}
            </ol>
            <div className="contacted-end"><p>{note}</p><div className="button-row">{children}<Button href={href} arrow>{cta}</Button></div></div>
          </div>
          <div className="work-scene" aria-hidden="true">
            <div className="work-view">
              <canvas ref={canvas} />
              {step === 0 && beat === times.first.length && <p className="work-note" style={{ left: `${weak.at[0]}%`, top: `${weak.at[1]}%` }}>{weak.text}</p>}
              <SceneCards key={card} cards={cards[card]} beat={beat} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
