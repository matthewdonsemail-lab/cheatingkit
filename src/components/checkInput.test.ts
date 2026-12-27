import { expect, test } from 'bun:test'
import { covers, readFile, readText, sizeOf } from './checkInput.js'

test('a website is read from an address, a bare name or a work email', () => {
  for (const text of ['example.com', ' https://www.Example.com/pricing?a=1 ', 'example.com.']) expect(readText(text)).toEqual({ site: 'example.com' })
  expect(readText(' you@mail.example.com ')).toEqual({ site: 'mail.example.com', email: 'you@mail.example.com' })
  expect(readText('https://you@example.com/')).toEqual({ site: 'example.com' })
  expect(readText('app.example.co.uk')).toEqual({ site: 'app.example.co.uk' })
})

test('text that is no website is refused, and a personal address is told apart', () => {
  for (const text of ['', 'acme', 'who is exposed', '127.0.0.1', 'localhost', 'javascript:alert(1)', 'a..b.com']) expect(readText(text)).toEqual({ problem: 'notASite' })
  for (const text of ['someone@gmail.com', 'gmail.com', 'https://www.outlook.com']) expect(readText(text)).toEqual({ problem: 'personal' })
})

test('only an app file with something in it is taken', () => {
  expect(readFile({ name: 'Setup.EXE', size: 125e6 })).toEqual({ file: { name: 'Setup.EXE', size: 125e6 } })
  for (const file of [undefined, { name: 'notes.pdf', size: 9 }, { name: 'app.dmg', size: 0 }]) expect(readFile(file)).toEqual({ problem: 'notAnApp' })
  expect(sizeOf(125e6)).toBe('125 MB')
})

test('a confirmed domain is for its own website only', () => {
  for (const site of ['example.com', 'app.example.com', undefined]) expect(covers('example.com', site)).toBe(true)
  for (const site of ['example.org', 'notexample.com', 'com']) expect(covers('example.com', site)).toBe(false)
  expect(covers('', 'example.com')).toBe(false)
})
