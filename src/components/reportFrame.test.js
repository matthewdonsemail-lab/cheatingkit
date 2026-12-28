import { expect, test } from 'bun:test'
import { bookHere, framed, SANDBOX } from '../cyber/ReportFrame.jsx'

const page = '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>x</title></head><body><a href="#keys">Keys</a><a href="https://cal.com/x">Call</a></body></html>'

// The report has our own address, so these two locks are all that stands between its text and the visitor's session.
test('the report can never run a script', () => {
  expect(SANDBOX.split(' ')).not.toContain('allow-scripts')
  expect(SANDBOX).not.toContain('allow-top-navigation')
  expect(SANDBOX).not.toContain('allow-forms')
  const policy = framed(page).match(/<head><meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1] // first in the head, before any text of the report
  expect(policy).toContain("default-src 'none'")
  expect(policy).not.toContain('script-src')
})

test('a link of the menu stays in the report', () => {
  expect(framed(page)).toContain('<a href="about:srcdoc#keys">')
  expect(framed(page)).toContain('<a href="https://cal.com/x">')
})

test('book a call in the report opens our own steps, and no other link does', () => {
  const press = (inside) => {
    let stopped = false
    globalThis.window = { location: { hash: '' } }
    bookHere({ target: { closest: (what) => (what === '.call a.button' ? inside : null) }, preventDefault: () => { stopped = true } })
    const { hash } = globalThis.window.location
    delete globalThis.window
    return [stopped, hash]
  }
  expect(press({})).toEqual([true, '#meet'])
  expect(press(null)).toEqual([false, ''])
})
