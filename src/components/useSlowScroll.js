import { useEffect } from 'react'
import { headingTo, moveTo } from './enhance.js'

const HOLD = 0.9 // seconds each step stays up, however hard someone scrolls
const AHEAD = 0.35 // how much of a step a scroll may run on after the wheel stops

// Slows the page down through a pinned section, like a piston, so no step is skipped.
// Only the wheel and touch are held back. Keys, the scrollbar, links and the steps' own
// buttons move as usual. length: screens of scrolling for each step.
export function useSlowScroll(section, length) {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    let goal = null
    let frame = 0
    let last = 0

    const edges = () => {
      const box = section.current.getBoundingClientRect()
      const start = box.top + window.scrollY
      return [start, start + box.height - window.innerHeight]
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      goal = null
    }
    const glide = (now) => {
      if (goal === null) return
      const [start, end] = edges()
      const y = window.scrollY
      const most = (length * window.innerHeight * Math.min(50, now - last)) / (HOLD * 1000)
      last = now
      const outside = y < start - 1 || y > end + 1
      // At least a pixel at a time: browsers round the position, so less would never arrive.
      const pull = Math.sign(goal - y) * Math.min(Math.abs(goal - y), Math.max(1, Math.abs(goal - y) * 0.14))
      let next = outside ? y + pull : y + Math.max(-most, Math.min(most, pull))
      // Coming in from either side always stops at the edge first.
      if (y < start - 1 && next > start) next = start
      if (y > end + 1 && next < end) next = end
      if (Math.abs(goal - y) <= 1) return stop()
      moveTo(next)
      frame = requestAnimationFrame(glide)
    }

    const onWheel = (event) => {
      if (motion.matches || event.defaultPrevented || event.ctrlKey || event.shiftKey || !event.deltaY) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.target.closest?.('dialog, [role="dialog"], [data-lenis-prevent]')) return
      const delta = event.deltaY * (event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? window.innerHeight : 1)
      const [start, end] = edges()
      const y = window.scrollY
      const to = (goal ?? headingTo()) + delta
      const inside = y >= start - 1 && y <= end + 1
      const entering = (y < start && to > start) || (y > end && to < end)
      const leaving = (delta > 0 && y >= end - 2) || (delta < 0 && y <= start + 2)
      if ((!inside && !entering) || (inside && leaving)) return stop()
      event.preventDefault()
      event.stopImmediatePropagation()
      const run = AHEAD * length * window.innerHeight
      goal = Math.max(start, Math.min(end, inside ? Math.max(y - run, Math.min(y + run, to)) : delta > 0 ? start + run : end - run))
      cancelAnimationFrame(frame)
      if (!last || performance.now() - last > 100) last = performance.now()
      frame = requestAnimationFrame(glide)
    }

    // The steps stop a swipe one at a time. A step already passed lets go, so a short swipe
    // stays where the finger leaves it and isn't pulled back.
    let from = null
    const stops = () => section.current.querySelectorAll(':scope > [data-stop]')
    const onTouch = (event) => {
      stop()
      from = event.touches[0].clientY
      if (!motion.matches) root.classList.add('is-stepping')
    }
    const onDrag = (event) => {
      const moved = from - event.touches[0].clientY
      if (Math.abs(moved) < 6) return
      from = event.touches[0].clientY
      for (const at of stops()) {
        const top = at.getBoundingClientRect().top
        at.style.scrollSnapAlign = (moved > 0 ? top <= 2 : top >= -2) ? 'none' : ''
      }
    }
    // A link or a key goes where it says, without stopping on the way.
    const free = () => {
      stop()
      root.classList.remove('is-stepping')
    }
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchmove', onDrag, { passive: true })
    window.addEventListener('click', free, true)
    window.addEventListener('keydown', free, true)
    return () => {
      free()
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onDrag)
      window.removeEventListener('click', free, true)
      window.removeEventListener('keydown', free, true)
    }
  }, [section, length])
}
