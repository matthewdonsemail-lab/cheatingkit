import { useEffect, useRef, useState } from 'react'
import { useCanvasLoop } from '../components/useCanvasLoop.js'
import Visual, { Frame } from '../components/visuals/Visual.jsx'
import { drawDive, EACH } from './scenes/dive.js'

const steps = [
  ['YourApp.exe', 'The file your customers install.', 'We start with the finished file and map everything in it.'],
  ['packages', 'Parts other people wrote.', 'Most of an app is packages. We go through each one.'],
  ['image reader', 'One package, opened up.', 'This one looks old, so we go further in.'],
  ['version 4.2', 'The line that matters.', 'Version 4.2 has a known problem. Version 4.3 fixes it, so that’s what your report says.'],
]

export default function Dive() {
  const frame = useRef(null)
  const canvas = useRef(null)
  const clock = useRef(null)
  const [step, setStep] = useState(steps.length - 1)
  const draw = useRef((ctx, w, h, now) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clock.current ??= now
    const t = still ? EACH * 3.5 : (now - clock.current) % (EACH * steps.length)
    drawDive(ctx, w, h, t)
    setStep(Math.floor(t / EACH))
  }).current
  useCanvasLoop(canvas, draw, { scale: 1, fps: 30 })
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) clock.current = null })
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [])
  return (
    <Visual id="binary" title="How we read a file." body="A sample app. We don’t have its source code, so we **open the finished file** and keep going in until we reach the exact line.">
      <Frame now={steps.map(([, , text]) => text)} step={step} frameRef={frame}>
        <div className="dive">
          <canvas ref={canvas} aria-hidden="true" />
          <ol>{steps.map(([name, text], n) => <li key={name} className={n === step ? 'is-on' : n < step ? 'is-done' : undefined} style={{ '--n': n }}><b>{name}</b><span>{text}</span></li>)}</ol>
        </div>
      </Frame>
    </Visual>
  )
}
