import { expect, test } from 'bun:test'
import { clock, rowsOf } from '../components/LiveSteps.jsx'
import { cheapest, checkStep, gate } from './reportCopy.js'

const part = (part, state, more) => ({ part, state, seconds: 5, counts: {}, ...more })
const says = (...parts) => Object.fromEntries(rowsOf({ ran: 9, parts }, checkStep).map((row) => [row.id, row]))

test('it says what the server does at this moment', () => {
  expect(says().turn.state).toBe('going')
  expect(says().website.says).toBe('')
  const at = (now) => says(part('app', 'none'), part('website', 'going', { now })).website.says
  expect(at()).toBe('Finding your pages')
  expect(at({ what: 'found', n: 1312 })).toBe('1,312 links found so far')
  expect(at({ what: 'something newer', n: 3 })).toBe('Finding your pages')
  expect(says(part('website', 'done', { counts: { pages: 104, addresses: 59 } })).website.says).toBe('104 pages, 59 endpoints')
  expect(says(part('team', 'done', { counts: { people: 1 } })).team.says).toBe('1 person')
  expect(says(part('issues', 'failed')).issues.says).toBe('We couldn’t sort them')
  expect(checkStep.beside({ parts: [part('app', 'done', { counts: { pages: 2 } }), part('keys', 'going')] })).toEqual([['Now', 'Keys in the code'], ['Pages', '2', 'ok'], ['Endpoints', 'Next', undefined]])
  expect([clock(4), clock(75), clock(215)]).toEqual(['0:04', '1:15', '3:35'])
})

test('it only says urgent when something is', () => {
  const severity = { critical: 0, high: 0, medium: 4, low: 0 }
  expect(gate({ cves: 0, keys: 0, severity: { ...severity, medium: 0 } })).toBe(null)
  expect(gate({ cves: 4, keys: 0, severity }).text).not.toContain('urgent')
  expect(gate({ cves: 5, keys: 0, severity: { ...severity, high: 1 } }).text).toBe('We found ==5 problems==, and ==1 is urgent==. Your customers could be at risk until it is fixed.')
  expect(gate({ cves: 0, keys: 1, severity: { ...severity, medium: 0 } }).text).toContain('==1 problem==, and ==1 is urgent==')
  expect([cheapest(true), cheapest(false)]).toEqual(['$24.97 for the first month, then $150 a month', 'From $150 a month'])
})
