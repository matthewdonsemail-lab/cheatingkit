import { expect, test } from 'bun:test'
import { calendar, heard, windowOf } from './meeting.js'

const frame = {}
const from = (event, more) => ({ origin: 'https://calendly.com', source: frame, data: { event }, ...more })

test('the calendar opens with the page it is on and nothing about the visitor', () => {
  const url = new URL(windowOf('cyber.cheatingkit.com'))
  expect(url.origin + url.pathname).toBe(calendar.page)
  expect(url.searchParams.get('embed_domain')).toBe('cyber.cheatingkit.com')
  expect([...url.searchParams.keys()].some((key) => /name|email/.test(key))).toBe(false)
})
test('a call counts as booked only when the calendar itself says so', () => {
  expect(heard(from('calendly.event_scheduled'), frame)).toBe('booked')
  expect(heard(from('calendly.event_type_viewed'), frame)).toBe('open')
  expect(heard(from('calendly.page_height'), frame)).toBe(null)
  expect(heard(from('calendly.event_scheduled', { origin: 'https://calendly.com.example.com' }), frame)).toBe(null)
  expect(heard(from('calendly.event_scheduled', { source: {} }), frame)).toBe(null)
  expect(heard(from('calendly.event_scheduled', { data: null }), frame)).toBe(null)
  expect(heard(from('calendly.event_scheduled'), null)).toBe(null)
})
