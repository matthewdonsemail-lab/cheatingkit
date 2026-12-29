import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import PayStep, { dollars, plansWith } from './PayStep.jsx'
import { errors, plans } from './reportCopy.js'

const pay = { open: true, state: 'none', first: false, reader: { name: 'Amy', email: 'amy@acme-app.com' } }
const noop = () => {}

test('the payment step has a promo code field and an Apply button', () => {
  const html = renderToStaticMarkup(<PayStep pay={pay} note={null} onProblem={noop} onStale={noop} onBack={noop} />)
  expect(html).toContain('Promo code')
  expect(html).toContain('name=\"promo\"')
  expect(html).toContain('placeholder=\"Enter a code\"')
  expect(html).toContain('>Apply</button>')
  expect(html).toContain('Go to payment')
})

test('a working code replaces the yearly price, and monthly only when the code sets one, with the normal price slashed beside it', () => {
  const both = plansWith({ code: 'BLOOD', yearPrice: 14900, monthPrice: 1900 })
  const year = both.find((p) => p.id === 'year')
  expect(year.price).toBe('$149')
  expect(year.was).toBe('$299')
  const month = both.find((p) => p.id === 'month')
  expect(month.price).toBe('$19')
  expect(month.was).toBe('$150')
  expect(month.first).toBeNull()
  const yearOnly = plansWith({ code: 'HACKMAS', yearPrice: 12900, monthPrice: null })
  expect(yearOnly.find((p) => p.id === 'year').price).toBe('$129')
  expect(yearOnly.find((p) => p.id === 'year').was).toBe('$299')
  expect(yearOnly.find((p) => p.id === 'month').price).toBe('$150')
  expect(yearOnly.find((p) => p.id === 'month').first).toBeTruthy()
  expect(plansWith(null)).toEqual(plans)
})

test('prices with cents show them, whole dollars do not', () => {
  expect(dollars(29900)).toBe('$299')
  expect(dollars(2497)).toBe('$24.97')
})

test('each promo problem has plain words to show', () => {
  for (const word of ['promoEmpty', 'promoWrong', 'promoRevoked', 'tooMany']) expect(errors[word]).toBeTruthy()
})
