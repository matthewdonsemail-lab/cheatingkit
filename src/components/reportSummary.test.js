import { expect, test } from 'bun:test'
import { unknownApart } from '../cyber/reportApi.js'

const old = {
  cves: 10,
  severity: { critical: 1, high: 0, medium: 2, low: 7 },
  levels: { critical: { fixable: 1, components: 1 }, high: { fixable: 0, components: 0 }, medium: { fixable: 2, components: 1 }, low: { fixable: 6, components: 3 } },
}

test('problems without a level are taken off low', () => {
  const { severity, levels } = unknownApart({ ...old, unknown: { count: 5, fixable: 4, components: 2, lowComponents: 2 } })
  expect(severity).toEqual({ critical: 1, high: 0, medium: 2, low: 2, unknown: 5 })
  expect(levels.low).toEqual({ fixable: 2, components: 2 })
  expect(levels.unknown).toEqual({ fixable: 4, components: 2 })
  expect(levels.medium).toEqual(old.levels.medium)
})

test('an answer without the new field, or with none of them, stays as it is', () => {
  expect(unknownApart(old)).toEqual(old)
  const none = { ...old, unknown: { count: 0, fixable: 0, components: 0, lowComponents: 3 } }
  expect(unknownApart(none)).toEqual(none)
})
