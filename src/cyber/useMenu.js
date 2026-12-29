import { useEffect, useRef, useState } from 'react'

// A menu under a button over the report. A mouse opens it by standing on it. A finger or a key opens it with one press and closes it
// with the next. An iPhone gives a button no focus when it is tapped, so leaving is also heard as a press anywhere else.
export function useMenu() {
  const root = useRef(null)
  const over = useRef(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return undefined
    const elsewhere = (event) => { if (!root.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('pointerdown', elsewhere)
    return () => document.removeEventListener('pointerdown', elsewhere)
  }, [open])
  const mouse = (is) => (event) => { if (event.pointerType === 'mouse') { over.current = is; setOpen(is) } }
  return {
    open,
    press: () => setOpen(over.current || !open),
    menu: {
      ref: root,
      className: `send${open ? ' is-open' : ''}`,
      onPointerEnter: mouse(true),
      onPointerLeave: mouse(false),
      onBlur: (event) => { if (!root.current.contains(event.relatedTarget) && !over.current) setOpen(false) },
      onKeyDown: (event) => {
        if (event.key !== 'Escape' || !open) return
        event.preventDefault() // close the menu, not the report
        setOpen(false)
      },
    },
  }
}
