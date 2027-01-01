import { afterEach, expect, test } from 'bun:test'
import worker from '../../deploy/worker.js'

const real = globalThis.fetch
afterEach(() => { globalThis.fetch = real })
const ask = (path, answer, init) => {
  const seen = []
  globalThis.fetch = async (request) => { seen.push(request); return answer() }
  return worker.fetch(new Request(`https://cyber.cheatingkit.com${path}`, init)).then((response) => ({ response, seen }))
}

test('with node03 on, its answer comes back as it is, also when it says no', async () => {
  for (const [status, body] of [[200, { at: 'start' }], [403, { error: 'noMatch' }], [503, { error: 'busy' }], [502, { error: 'stripe' }]]) {
    const { response } = await ask('/api/session', () => Response.json(body, { status, headers: { 'Set-Cookie': 'report=1' } }))
    expect(response.status).toBe(status)
    expect(response.headers.get('Set-Cookie')).toBe('report=1')
    expect(await response.json()).toEqual(body)
  }
})

test('with node03 off, the page hears "offline" and a missing file is a plain 404', async () => {
  const off = [() => new Response('error code: 1033', { status: 530 }), () => new Response('Bad gateway', { status: 502 }), () => { throw new Error('no way there') }]
  for (const answer of off) {
    const api = (await ask('/api/session', answer)).response
    expect(api.status).toBe(503)
    expect(await api.json()).toEqual({ error: 'offline' })
    expect((await ask('/assets/old.js', answer)).response.status).toBe(404)
  }
})

test('what was sent arrives whole, and nobody chooses the address they are counted by', async () => {
  const { seen } = await ask('/api/enter', () => Response.json({}), { method: 'POST', body: '{"code":"x"}', headers: { 'CF-Connecting-IP': '203.0.113.7', 'X-Real-IP': '1.2.3.4' } })
  expect(seen[0].url).toBe('https://cyber.cheatingkit.com/api/enter')
  expect(seen[0].method).toBe('POST')
  expect(await seen[0].text()).toBe('{"code":"x"}')
  expect(seen[0].headers.get('X-Real-IP')).toBe('203.0.113.7')
})
