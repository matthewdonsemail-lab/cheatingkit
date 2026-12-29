import { expect, test } from 'bun:test'
import { copyName, fetchCopy } from './reportApi.js'

// A server's answer, and what the browser asked for.
const asked = []
const answer = (body, init) => async (url) => {
  asked.push(url)
  return new Response(body, init)
}
const pdf = (more) => answer('%PDF-1.4 ok', { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="superdesign-dev-security-report.pdf"', ...more } })

test('the PDF comes with the name the server gave, and the request is for the PDF', async () => {
  const got = await fetchCopy('pdf', pdf())
  expect(got.name).toBe('superdesign-dev-security-report.pdf')
  expect(await got.blob.text()).toBe('%PDF-1.4 ok')
  expect(asked.at(-1)).toBe('/api/report?save=pdf')
})

test('the web page keeps its old address, and a name for the company', async () => {
  const got = await fetchCopy('html', answer('<!doctype html>', { headers: { 'Content-Type': 'text/html', 'Content-Disposition': 'attachment; filename="acme-security-report.html"' } }))
  expect(got.name).toBe('acme-security-report.html')
  expect(asked.at(-1)).toBe('/api/report?save=html')
})

test('an older server still gives a name: the web page keeps its old name', async () => {
  const got = await fetchCopy('html', answer('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }))
  expect(got.name).toBe('security-report.html')
})

test('a server that makes no PDFs answers with the web page, and that is a polite failure', async () => {
  await expect(fetchCopy('pdf', answer('<!doctype html><p>report</p>', { headers: { 'Content-Type': 'text/html' } })))
    .rejects.toThrow('We couldn’t make the PDF just now. You can still save the web page.')
})

test('a PDF that is busy, failed, or not signed in says so in plain words', async () => {
  const busy = answer('{"error":"busy"}', { status: 429, headers: { 'Content-Type': 'application/json' } })
  await expect(fetchCopy('pdf', busy)).rejects.toThrow('Another PDF is being made. Try again in a minute, or save the web page.')
  const failed = answer('{"error":"noPdf"}', { status: 502, headers: { 'Content-Type': 'application/json' } })
  await expect(fetchCopy('pdf', failed)).rejects.toThrow('We couldn’t make the PDF just now. You can still save the web page.')
  const signedOut = answer('{"error":"signIn"}', { status: 401, headers: { 'Content-Type': 'application/json' } })
  await expect(fetchCopy('pdf', signedOut)).rejects.toThrow('We couldn’t make the PDF just now. You can still save the web page.')
})

test('a web page that fails says so, and the PDF words are not used for it', async () => {
  const failed = answer('{"error":"failed"}', { status: 500, headers: { 'Content-Type': 'application/json' } })
  await expect(fetchCopy('html', failed)).rejects.toThrow('We couldn’t save the report. Try again.')
})

test('being offline is said in plain words', async () => {
  await expect(fetchCopy('pdf', async () => { throw new TypeError('Failed to fetch') })).rejects.toThrow('You’re offline. Try again when you’re connected.')
})

test('a file name is read from the header, and falls back to the old one', () => {
  expect(copyName('attachment; filename="x-security-report.pdf"', 'pdf')).toBe('x-security-report.pdf')
  expect(copyName(null, 'pdf')).toBe('security-report.pdf')
  expect(copyName(null, 'html')).toBe('security-report.html')
})

test('promo checks a code, and checkout sends the applied code with the plan', async () => {
  const { promo, checkout } = await import('./reportApi.js')
  const calls = []
  const real = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) })
    return new Response('{"code":"BLOOD","yearPrice":14900,"monthPrice":1900}', { status: 200, headers: { 'Content-Type': 'application/json' } })
  }
  try {
    expect(await promo(' blood ')).toEqual({ code: 'BLOOD', yearPrice: 14900, monthPrice: 1900 })
    expect(calls.at(-1)).toEqual({ url: '/api/promo', body: { code: ' blood ' } })
    await checkout('year', 'BLOOD')
    expect(calls.at(-1)).toEqual({ url: '/api/checkout', body: { plan: 'year', promo: 'BLOOD' } })
    await checkout('month')
    expect(calls.at(-1).body).toEqual({ plan: 'month' })
  } finally {
    globalThis.fetch = real
  }
})

test('a wrong or revoked promo code comes back as the server word, so the page can say it', async () => {
  const { promo } = await import('./reportApi.js')
  const real = globalThis.fetch
  globalThis.fetch = async () => new Response('{"error":"promoWrong"}', { status: 403, headers: { 'Content-Type': 'application/json' } })
  try {
    await expect(promo('NOPE')).rejects.toThrow('promoWrong')
  } finally {
    globalThis.fetch = real
  }
})
