import { afterEach, expect, test } from 'bun:test'
import { siteFrom } from '../data/meeting.js'
import { book, openTimes } from './calendarApi.js'

const real = globalThis.fetch
afterEach(() => { globalThis.fetch = real })
const answer = (body, status = 200) => { const asked = []; globalThis.fetch = async (url, options) => { asked.push([url, options]); return new Response(JSON.stringify(body), { status }) }; return asked }
const who = { username: 'someone', slug: 'a-call' }
const call = { start: '2027-01-04T08:00:00.000+07:00', zone: 'Asia/Bangkok', name: 'Ada', email: 'ada@example.com', site: 'example.com', from: 'CyberKit' }

test('days without an open time are left out, and the soonest is first', async () => {
  const asked = answer({ data: { '2027-01-05': [{ start: 'b' }], '2027-01-06': [], '2027-01-04': [{ start: 'a' }] } })
  expect(await openTimes(who, 'Asia/Bangkok', Date.UTC(2027, 0, 1))).toEqual([['2027-01-04', ['a']], ['2027-01-05', ['b']]])
  expect(asked[0][0]).toContain('start=2027-01-01&end=2027-01-15')
})

test('no details of the person are in the address of a booking', async () => {
  const asked = answer({ status: 'success' }, 201)
  await book(who, call)
  const [url, { body }] = asked[0]
  expect(url).toBe('https://api.cal.com/v2/bookings')
  expect(JSON.parse(body)).toEqual({ username: 'someone', eventTypeSlug: 'a-call', start: '2027-01-04T01:00:00.000Z', attendee: { name: 'Ada', email: 'ada@example.com', timeZone: 'Asia/Bangkok', language: 'en' }, bookingFieldsResponses: { notes: 'Website: example.com\nBooked on CyberKit' } })
})

test('each way it can go wrong says what to do', async () => {
  const says = (message, status) => { answer({ error: { message } }, status); return book(who, call).catch((error) => error.message) }
  expect(await says('User either already has booking at this time or is not available', 400)).toBe('taken')
  expect(await says('Attempting to book a meeting in the past.', 400)).toBe('taken')
  expect(await says('something else', 400)).toBe('failed')
  expect(await says('', 429)).toBe('tooMany')
  expect(await says('', 502)).toBe('unsure')
  globalThis.fetch = async () => { throw new TypeError('no connection') }
  expect(await book(who, call).catch((error) => error.message)).toBe('unsure')
  expect(await openTimes(who, 'UTC').catch((error) => error.message)).toBe('noTimes')
})

test('a work email says the website, a personal one does not', () => {
  expect(['ada@Example.com', 'ada@gmail.com', 'ada@', 'ada'].map(siteFrom)).toEqual(['example.com', '', '', ''])
})
