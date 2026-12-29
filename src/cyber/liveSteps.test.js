import { expect, test } from 'bun:test'
import { clock, rowsOf } from '../components/LiveSteps.jsx'
import { cheapest, checkStep, gate, money, shownPlans } from './reportCopy.js'
import { worth } from './worth.js'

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

test('a working promo code replaces prices and keeps the old price crossed out', () => {
  expect([money(14900), money(1900), money(2497), money(180000)]).toEqual(['$149', '$19', '$24.97', '$1,800'])
  const both = shownPlans(true, { code: 'BLOOD', yearPrice: 14900, monthPrice: 1900 })
  expect(both.map(({ id, tag, was, price, per }) => ({ id, tag, was, price, per }))).toEqual([
    { id: 'year', tag: 'BLOOD', was: '$299', price: '$149', per: 'a year' },
    { id: 'month', tag: 'BLOOD', was: '$150', price: '$19', per: 'a month' },
  ])
  expect([worth('year', true, { code: 'BLOOD', yearPrice: 14900, monthPrice: 1900 }).value, worth('month', true, { code: 'BLOOD', yearPrice: 14900, monthPrice: 1900 }).value]).toEqual([149, 19])
  // When a code sets only the yearly price, monthly keeps its normal first-month offer.
  const yearOnly = shownPlans(true, { code: 'HACKMAS', yearPrice: 12900, monthPrice: null })
  expect(yearOnly.map(({ id, tag, was, price, per }) => ({ id, tag, was, price, per }))).toEqual([
    { id: 'year', tag: 'HACKMAS', was: '$299', price: '$129', per: 'a year' },
    { id: 'month', tag: 'Limited time only', was: '$150', price: '$24.97', per: 'first month' },
  ])
})
