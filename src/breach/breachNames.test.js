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
test('no page names a competitor', async () => {
  const files = [...new Bun.Glob('src/**/*.{js,jsx}').scanSync('.')].filter((file) => !file.includes('.test.'))
  for (const file of files) expect([file, /pwned|dehashed/i.test(await Bun.file(file).text())]).toEqual([file, false])
})
test('each logo has a place on the sheet', async () => {
  const sheet = new DataView(await Bun.file(`${import.meta.dir}/data/breachLogos.png`).arrayBuffer())
  const room = (sheet.getUint32(16) / 96) * (sheet.getUint32(20) / 48)
  const places = all.filter(({ logo }) => logo !== undefined).map(({ logo }) => logo)
  expect(places.length).toBeGreaterThan(900)
  expect(Math.max(...places)).toBeLessThan(room)
})
