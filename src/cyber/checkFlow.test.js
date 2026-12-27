import { expect, test } from 'bun:test'
import { edgesOf, fits, moves, nodesOf, views } from '../../scripts/maintenance/flow-drawing.mjs'
import { breachFlow, meetFlow } from '../components/flows.js'
import { move, placeOf, start } from '../components/useFlow.js'
import { checkFlow } from './checkFlow.js'

const LOOKS = ['going', 'none', 'late', 'notRead', 'ready', 'unfinished']
const eventsOf = (flow) => [...new Set(edgesOf(flow).map(({ event }) => event))].flatMap((type) => (type === 'LOOKED' ? LOOKS.map((state) => ({ type, state })) : [{ type }]))
const key = (at) => JSON.stringify(at.value)

// Every window that can be reached from this one, by trying every event in every window.
function reach(flow, from) {
  const seen = new Map([[key(from), from]])
  for (const at of seen.values()) for (const event of eventsOf(flow)) { const next = move(flow, at, event); if (!seen.has(key(next))) seen.set(key(next), next) }
  return seen
}

for (const flow of [checkFlow, breachFlow, meetFlow]) {
  test(`${flow.id}: every window can be reached, and none is a dead end`, () => {
    const seen = reach(flow, start(flow))
    expect(seen.size).toBe(nodesOf(flow).filter(({ children }) => !children.length).length)
    for (const at of seen.values()) expect([...reach(flow, at).keys()].sort()).toEqual([...seen.keys()].sort())
  })
  test(`${flow.id}: every window and move has words in the drawing`, () => {
    for (const at of reach(flow, start(flow)).values()) { const { view, inside } = placeOf(at); expect(views[flow.id][inside ?? view]).toBeTruthy() }
    for (const { event } of edgesOf(flow)) expect(event in moves || ['SIGNED_OUT', 'REOPENED'].includes(event)).toBe(true)
  })
}

const walk = (...events) => placeOf(events.reduce((at, event) => move(checkFlow, at, event), start(checkFlow)))
const look = (state) => ({ type: 'LOOKED', state })

test('from the website to the whole report', () => {
  const check = ['ASKED', 'EMAIL', 'START', look('going'), look('late'), look('ready')]
  expect(walk(...check)).toEqual({ view: 'check', inside: 'ready' })
  expect(walk(...check, 'READ', 'SUMMARY', 'REPORT', 'PAY')).toEqual({ view: 'pay' })
  expect(walk('PAID', 'SUMMARY', 'REPORT')).toEqual({ view: 'full' }) // the page is a new one after Stripe
})

test('a check that starts again forgets how the last one ended', () => {
  expect(walk('ASKED', 'EMAIL', 'START', look('notRead'), 'ASKED', 'EMAIL', 'START')).toEqual({ view: 'check', inside: 'going' })
})

test('a confirmation that ran out leads back to the email', () => {
  for (const state of LOOKS) expect(walk('ASKED', 'EMAIL', 'START', look(state), 'CONFIRM_AGAIN')).toEqual({ view: 'email' })
})

test('an answer that comes too late moves nobody', () => {
  expect(walk('SEND', 'READ', 'SUMMARY', 'FAILED')).toEqual({ view: 'summary' })
  expect(walk('SEND', 'READ', 'SUMMARY', look('ready'))).toEqual({ view: 'summary' })
  expect(walk('ASKED', 'SUMMARY')).toEqual({ view: 'plan' })
  expect(walk('PAY')).toEqual({ view: 'enter' })
})

test('the drawing in docs/CHECK_FLOW.md is of these machines', () => expect(fits()).toBe(true))
