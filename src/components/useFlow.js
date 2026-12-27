import { useReducer } from 'react'
import { initialTransition, transition } from 'xstate'

// Which window is open, by a drawing of all of them (cyber/checkFlow.js and flows.js). A move the drawing doesn't have changes nothing,
// so an answer that comes after somebody went on can't pull them back.
export const start = (flow) => initialTransition(flow)[0]
export const move = (flow, at, event) => transition(flow, at, typeof event === 'string' ? { type: event } : event)[0]
// { view, inside }: the window, and where that window has steps of its own, which one.
export const placeOf = ({ value }) => (typeof value === 'string' ? { view: value } : { view: Object.keys(value)[0], inside: Object.values(value)[0] })

export function useFlow(flow) {
  const [at, go] = useReducer((old, event) => move(flow, old, event), flow, start)
  return [placeOf(at), go]
}
