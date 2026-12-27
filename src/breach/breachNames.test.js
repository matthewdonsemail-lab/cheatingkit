import { expect, test } from 'bun:test'
import list from './data/breaches.json'
import { monthOf, readNames, search } from './breachNames.js'

const all = readNames(list)

test('it finds a breach by its name, its website, an address there and part of a name', () => {
  for (const typed of ['Canva', ' canva.com ', 'https://www.canva.com/login', 'sam@canva.com', 'canv']) expect(search(all, typed)[0].name).toBe('Canva')
  expect(search(all, 'nestle')[0].name).toBe('Nestlé')
  expect(search(all, 'zzzz-not-a-site')).toEqual([])
  expect(search(all, '  ')).toBe(all)
})

test('every breach has a name, a kind of detail and a date that can be read', () => {
  expect(monthOf('2017')).toBe('2017')
  for (const { name, kinds, when } of all) {
    expect(name && kinds).toBeTruthy()
    expect(monthOf(when)).not.toContain('undefined')
  }
})

test('the list holds nobody’s address', () => {
  expect(JSON.stringify(list)).not.toMatch(/[a-z0-9._-]+@[a-z0-9-]+\.[a-z]/i)
})
