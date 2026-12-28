import { useEffect, useRef } from 'react'
import { contact } from '../data/links.js'

// The report holds text from other people's software, so it runs no script, and it must stay that way: NEVER add allow-scripts.
// allow-same-origin only lets this page reach in, to scroll it with Lenis and to place its cards. It also gives the report our own
// address, so there is a second lock: POLICY stands in the report itself, and no script runs in it even if somebody adds allow-scripts.
export const SANDBOX = 'allow-popups allow-popups-to-escape-sandbox allow-same-origin'
const POLICY = "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'"

// The report as srcdoc. It scrolls under our header (cyber.css, .wizard-bar), so its own isn't needed, and --over says how much of it
// ours covers. In a srcdoc a bare #part would open this page instead of scrolling.
// Room at the end lets the last part of a locked one come up above what covers it (PayGate.jsx).
export const framed = (report, locked) => report
  .replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="${POLICY}">`)
  .replace('</head>', `<style>.top{display:none}:root{--over:4.3rem}@media(max-width:58rem){:root{--over:3.5rem}}${locked ? 'body{padding-bottom:22rem}.locked{cursor:pointer}.locked:hover{border-color:var(--accent,#ff8a3d);background:#ff8a3d14}' : ''}</style></head>`)
  .replaceAll('href="#', 'href="about:srcdoc#')

// Whether something under the mouse scrolls by itself, and still can in this direction.
const scrollsInside = (from, down) => {
  for (let at = from; at && at !== from.ownerDocument.body; at = at.parentElement) {
    const room = down > 0 ? at.scrollHeight - at.clientHeight - at.scrollTop : at.scrollTop
    if (room > 1 && at.scrollHeight > at.clientHeight && /auto|scroll/.test(getComputedStyle(at).overflowY)) return true
  }
  return false
}

// How far down they are, as --down on what is around the frame: 0 for the first part of a screen, 1 after most of one. It is looked at
// and not listened for, because Safari hears nothing in a document without scripts.
function follow(frame, left, onPart) {
  const around = frame.parentElement
  let was = -1
  let part = null
  left.addEventListener('abort', () => around.removeAttribute('data-down'))
  const look = () => {
    if (left.aborted) return
    const root = frame.contentDocument?.documentElement
    const down = root ? Math.round(Math.min(1, Math.max(0, root.scrollTop / frame.clientHeight - 0.15) / 0.5) * 50) / 50 : 0
    if (down !== was) {
      around.style.setProperty('--down', was = down)
      around.toggleAttribute('data-down', down > 0)
    }
    // The locked part they are at: the last one that begins in the upper part of what they see.
    const at = down > 0 && [...frame.contentDocument.querySelectorAll('section')].filter((one) => one.querySelector('.locked') && one.getBoundingClientRect().top < frame.clientHeight * 0.5).at(-1)
    if ((at || null) !== part) {
      part = at || null
      onPart(part && { id: part.id, count: part.querySelector('.locked b')?.textContent.trim(), what: part.querySelector('.locked .sub')?.textContent.trim() })
    }
    requestAnimationFrame(look)
  }
  look()
}

// Smooth scrolling and the place of the cards. Without this the report's own CSS does both, only plainer.
async function enhance(frame, left) {
  const doc = frame.contentDocument
  if (!doc) return
  // WebKit (Safari) lets nobody listen in a document without scripts. There the CSS stays in charge.
  let heard = false
  doc.addEventListener('heard', () => { heard = true }, { signal: left })
  doc.dispatchEvent(new Event('heard'))
  if (!heard) return
  const [{ default: Lenis }, { autoUpdate, computePosition, flip, shift, size }] = await Promise.all([import('lenis'), import('@floating-ui/dom')])
  if (left.aborted) return

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const root = doc.documentElement
    const lenis = new Lenis({
      wrapper: root, content: doc.body, eventsTarget: doc, lerp: 0.14, autoRaf: true,
      virtualScroll: ({ event, deltaY }) => !scrollsInside(event.target, deltaY),
    })
    // The scrolling of a whole document is heard on the document, where Lenis doesn't listen.
    doc.addEventListener('scroll', lenis.onNativeScroll, { signal: left })
    doc.addEventListener('click', (event) => {
      const link = event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.target.closest('a[href^="about:srcdoc#"]')
      const part = link && doc.getElementById(link.hash.slice(1))
      if (!part) return
      event.preventDefault()
      lenis.scrollTo(part.getBoundingClientRect().top + root.scrollTop - parseFloat(getComputedStyle(part).scrollMarginTop), { duration: 0.7 })
      // Tab goes on from the part, as after an ordinary jump.
      part.tabIndex = -1
      part.style.outline = 'none'
      part.focus({ preventScroll: true })
    }, { signal: left })
    left.addEventListener('abort', () => lenis.destroy())
  }

  const over = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--over')) * 16
  const padding = { top: over + 8, right: 8, bottom: 8, left: 8 }
  let shown = null
  let stop = () => {}
  const show = ({ target }) => {
    const next = target.closest('.explain') || doc.activeElement?.closest('.explain')
    if (next === shown) return
    stop()
    stop = () => {}
    shown = next
    const [word, card] = next?.children || []
    if (!card) return
    // Only where the card stands. What moves when it opens is inside it.
    Object.assign(card.style, { inset: 'auto', margin: 0, positionArea: 'none', positionTryFallbacks: 'none', justifySelf: 'auto', alignSelf: 'auto' })
    stop = autoUpdate(word, card, async () => {
      const { x, y } = await computePosition(word, card, {
        strategy: 'fixed',
        placement: 'top',
        middleware: [
          flip({ padding, crossAxis: false, fallbackPlacements: ['right', 'left', 'bottom'] }),
          shift({ padding }),
          size({ padding, apply: ({ availableHeight }) => { card.style.maxHeight = `${Math.max(120, Math.min(448, availableHeight))}px` } }),
        ],
      })
      Object.assign(card.style, { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` })
    })
  }
  doc.addEventListener('pointerover', show, { signal: left })
  doc.addEventListener('focusin', show, { signal: left })
  left.addEventListener('abort', () => stop())
}

// The report's own "Book a call" opens our steps over the report (components/MeetWizard.jsx). In Safari, which hears nothing in there,
// it is a link to the same steps in a new tab.
export const bookHere = (event) => {
  if (!event.target.closest('.call a.button')) return
  event.preventDefault()
  window.location.hash = contact
}

// onPart: which locked part they are at. onLocked: they pressed on one (not in Safari, which hears nothing in there).
export default function ReportFrame({ report, title, onPart = () => {}, onLocked }) {
  const leaving = useRef(null)
  useEffect(() => () => leaving.current?.abort(), [])
  const load = (event) => {
    leaving.current?.abort()
    leaving.current = new AbortController()
    follow(event.currentTarget, leaving.current.signal, onPart)
    if (onLocked) event.currentTarget.contentDocument?.addEventListener('click', ({ target }) => { const lock = target.closest('.locked'); if (lock) onLocked(lock.closest('section')?.id) }, { signal: leaving.current.signal })
    event.currentTarget.contentDocument?.addEventListener('click', bookHere, { signal: leaving.current.signal })
    enhance(event.currentTarget, leaving.current.signal).catch(() => {}) // the report works without it
  }
  return <iframe srcDoc={report} title={title} sandbox={SANDBOX} onLoad={load} />
}
