import { useEffect, useRef, useState } from 'react'
import { FRAMES, glitch } from './glitch.js'

const REST = 2600
const STEP = 55

// A word in the report's box that breaks up and comes back as the next one. The box changes with it: grey, then orange.
// It rests while nobody can see it, and with reduced motion it stays on the first word.
export default function GlitchWord({ words }) {
  const box = useRef(null)
  const [{ n, frame }, setAt] = useState({ n: 0, frame: 0 })
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = setTimeout(() => {
      const { top, bottom } = box.current.getBoundingClientRect()
      if (frame === 0 && (document.hidden || bottom < 0 || top > window.innerHeight)) return setAt({ n, frame: 0 })
      return setAt(frame + 1 >= FRAMES ? { n: (n + 1) % words.length, frame: 0 } : { n, frame: frame + 1 })
    }, frame ? STEP : REST)
    return () => clearTimeout(timer)
  })
  const next = (n + 1) % words.length
  const text = glitch(words[n], words[next], frame)
  const Box = (frame > FRAMES / 2 ? next : n) % 2 ? 'mark' : 'span'
  return (
    <>
      <span className="sr-only">{words.join(' and ')}</span>
      <Box ref={box} className={`${Box === 'span' ? 'slab ' : ''}glitch${frame ? ' is-breaking' : ''}`} data-text={text} aria-hidden="true">{text}</Box>
    </>
  )
}
