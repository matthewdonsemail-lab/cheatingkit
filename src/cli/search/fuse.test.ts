import { expect, test } from 'bun:test'
import { bayesFusion, combine, massOf, pignistic } from './fuse.js'

test('a score becomes belief for, against, and unsure that sum to one', () => {
  const mass = massOf(0.8)
  expect(mass.yes).toBeCloseTo(0.56)
  expect(mass.no).toBeCloseTo(0.12)
  expect(mass.yes + mass.no + mass.unsure).toBeCloseTo(1)
})

test('two retrievers that agree raise the belief that a chunk is relevant', () => {
  const one = massOf(0.9)
  const both = combine(one, massOf(0.9)).belief
  expect(pignistic(both)).toBeGreaterThan(pignistic(one))
})

test('a chunk found by both lists outranks one found by a single list', () => {
  const fused = bayesFusion([[{ id: 'a', score: 3 }, { id: 'b', score: 1 }], [{ id: 'a', score: 0.9 }, { id: 'c', score: 0.8 }]], { missed: ['weakNo', 'weakNo'] })
  expect(fused[0].id).toBe('a')
})

test('a retriever with no opinion leaves the ranking to the others', () => {
  const lists = [[{ id: 'a', score: 2 }, { id: 'b', score: 1 }], [{ id: 'a', score: 0.6 }, { id: 'b', score: 0.5 }]]
  const without = bayesFusion(lists).map((item) => item.id)
  const withEmpty = bayesFusion([...lists, []], { missed: [undefined, undefined, 'ignorance'], probability: [false, false, true] }).map((item) => item.id)
  expect(withEmpty).toEqual(without)
})

test('a shared-names vote breaks a tie between chunks the text retrievers rank alike', () => {
  const text = [[{ id: 'a', score: 2 }, { id: 'b', score: 2 }, { id: 'c', score: 1 }], [{ id: 'a', score: 0.7 }, { id: 'b', score: 0.7 }, { id: 'c', score: 0.4 }]]
  const names = [{ id: 'b', score: 1 - Math.exp(-1.5) }]
  const fused = bayesFusion([...text, names], { missed: ['weakNo', 'weakNo', 'ignorance'], probability: [false, false, true], trust: [undefined, undefined, 0.5] })
  expect(fused[0].id).toBe('b')
})
