import { expect, test } from 'bun:test'
import { readText } from './checkInput.js'
import { fromBreachKit, toCyberKit, toCyberKitPricing } from './handOver.js'

const land = (site) => fromBreachKit(new URL(toCyberKit(site)).hash)

test('the website typed on BreachKit arrives at CyberKit', () => {
  for (const typed of ['acme.com', 'https://www.acme.com/pricing', 'sam@acme.com']) expect(land(readText(typed).site)).toEqual({ site: 'acme.com' })
  expect(land()).toEqual({ site: undefined })
})

test('nobody’s email is in the address', () => {
  expect(toCyberKit(readText('sam@acme.com').site)).not.toContain('sam')
})

test('pricing goes to CyberKit, not cheatingkit.com', () => {
  expect(new URL(toCyberKitPricing()).pathname).toBe('/pricing/')
})

test('anything else in the address opens nothing', () => {
  for (const hash of ['', '#work', '#teams', '#check=acme.com']) expect(fromBreachKit(hash)).toBe(null)
  for (const hash of ['#team=%', '#team=<script>', '#team=gmail.com', '#team=localhost']) expect(fromBreachKit(hash)).toEqual({ site: undefined })
})
