import { useEffect } from 'react'

const BUDGET = 8 // ms of drawing in one frame. What's left waits for the next, so scrolling stays smooth.
const REST = 3 // after drawing for longer than that, every picture waits this many times as long

// Every canvas on the page shares one clock.
const running = new Set()
let frame = 0
let quiet = 0 // no drawing before this, so a slow computer still has most of its time for scrolling
const tick = (now) => {
  frame = running.size ? requestAnimationFrame(tick) : 0
  const start = performance.now()
  if (start < quiet) return
  const due = [...running].filter((one) => now - one.last > one.gap - 2).sort((a, b) => a.last - b.last)
  for (const one of due) {
    const before = performance.now()
    if (before - start > BUDGET) break
    one.paint(now)
    one.last = now
    one.gap = 1000 / one.fps
  }
  const spent = performance.now() - start
  if (spent > BUDGET) quiet = start + spent * (1 + REST)
}
const run = (one) => {
  running.add(one)
  if (!frame) frame = requestAnimationFrame(tick)
}

// Runs draw(ctx, width, height, seconds) while the canvas is on screen.
// scale < 1 draws a small buffer for chunky dots. followScroll redraws stills on scroll.
// Visitors who prefer reduced motion always get a still.
export function useCanvasLoop(ref, draw, { scale = 1, fps = 30, followScroll = false } = {}) {
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return undefined
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let [wide, high] = [0, 0]
    const still = () => motion.matches
    const measure = () => { [wide, high] = [canvas.clientWidth, canvas.clientHeight] }

    const paint = (now) => {
      const ratio = scale === 1 ? Math.min(window.devicePixelRatio || 1, 2) : scale
      const w = Math.round(wide * ratio)
      const h = Math.round(high * ratio)
      if (!w || !h) return
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      const zoom = scale === 1 ? ratio : 1
      ctx.setTransform(zoom, 0, 0, zoom, 0, 0)
      draw(ctx, scale === 1 ? wide : w, scale === 1 ? high : h, still() ? 4 : now / 1000)
    }
    const one = { paint, fps, last: 0, gap: 0 }
    const start = () => {
      running.delete(one)
      if (!visible) return
      if (still()) paint(0)
      else {
        one.gap = 0
        run(one)
      }
    }
    const repaint = () => { if (visible && still()) paint(0) }

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) measure()
      start()
    })
    const sized = new ResizeObserver(() => {
      measure()
      repaint()
    })
    seen.observe(canvas)
    sized.observe(canvas)
    motion.addEventListener('change', start)
    if (followScroll) window.addEventListener('scroll', repaint, { passive: true })
    return () => {
      running.delete(one)
      seen.disconnect()
      sized.disconnect()
      motion.removeEventListener('change', start)
      window.removeEventListener('scroll', repaint)
    }
  }, [ref, draw, scale, fps, followScroll])
}
