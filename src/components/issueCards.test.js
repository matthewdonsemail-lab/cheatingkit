import { expect, test } from 'bun:test'
import issueCards from '../cyber/issueCards.js'

const none = { critical: 0, high: 0, medium: 0, low: 0 }
const summary = { severity: { ...none, critical: 2, low: 3 }, levels: { critical: { fixable: 1, components: 1 }, low: { fixable: 0, components: 2 } }, keys: 0 }

test('each issue to fix first gets a card with its own name, version and fix', () => {
  const cards = issueCards({ ...summary, first: [{ package: 'left', version: '1.0', fix: '1.1', level: 'high', vulnerabilities: 4, attacked: false, logo: '' }, { package: 'right', version: '2.0', fix: '2.2', level: 'critical', vulnerabilities: 1, attacked: true, logo: '' }] })
  expect(cards.map(({ title }) => title)).toEqual(['left', 'right'])
  expect(cards[0].rows).toContainEqual(['Upgrade to', '1.1', 'ok'])
  expect(cards[0].rows.flat()).not.toContain('Attacked for real')
  expect(cards[1].rows).toContainEqual(['Attacked for real', 'Yes', 'bad'])
})

test('a locked report, or an older server, gives counts and no names', () => {
  for (const given of [summary, { ...summary, first: [] }]) expect(issueCards(given).map(({ title }) => title)).toEqual(['2 critical', '3 low'])
})

test('keys come first, and a clean report still has a card', () => {
  expect(issueCards({ ...summary, keys: 2 })[0].title).toBe('2 keys to replace')
  expect(issueCards({ severity: none, levels: {}, keys: 0, keysUnchecked: true })).toHaveLength(1)
})
