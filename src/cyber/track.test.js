import { afterEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { clean, CONTAINER, EVENTS, track } from '../components/track.js'
import { worth } from './worth.js'

afterEach(() => { delete globalThis.window })

test('nothing about a person or a company goes out', () => {
  expect(clean({ step: 'pay', kind: 'site', email: 'sam@acme.com', website: 'acme.com', part: 'vulnerabilities', value: 299 })).toEqual({ step: 'pay', kind: 'site', part: 'vulnerabilities', value: 299 })
  for (const said of ['acme.com', 'sam@acme.com', '0'.repeat(32), 'https://acme.com']) expect(clean({ step: said, part: said, result: said, plan: said, from: said, kind: said, value: said, currency: said })).toEqual({})
  globalThis.window = { dataLayer: [] }
  track('pay_box_seen', { part: 'keys' })
  track('sign_out')
  expect(window.dataLayer[1].event).toBe('sign_out')
  expect('part' in window.dataLayer[1] && window.dataLayer[1].part).toBe(undefined) // or the layer keeps the one from before
  expect(() => track('something_new')).toThrow()
})

test('what a plan is worth is what they pay today', () => {
  expect([worth('month', true).value, worth('month', false).value, worth('year', true).value, worth('')]).toEqual([24.97, 150, 299, {}])
})

test('the container knows every event', () => {
  const { containerVersion } = JSON.parse(readFileSync(new URL('../../deploy/tagManager.json', import.meta.url), 'utf8'))
  expect(containerVersion.container.publicId).toBe(CONTAINER)
  const [{ customEventFilter: [{ parameter }] }] = containerVersion.trigger
  expect(parameter.find(({ key }) => key === 'arg1').value).toBe(`^(${EVENTS.join('|')})$`)
  expect(containerVersion.tag.every(({ type }) => ['googtag', 'gaawe'].includes(type))).toBe(true) // none with code of its own: our pages do not run it
})
