import { expect, test } from 'bun:test'
import { contactCards, engagement, features, workCards } from '../cyber/artCopy.js'
import { drawContact, times as contactTimes } from '../cyber/scenes/contact.js'
import { drawShipped } from '../cyber/scenes/shipped.js'
import { drawStory, points, times } from '../cyber/scenes/stories.js'

// Just enough of a canvas to count the dots that aren't the page's black.
const canvas = () => {
  const one = { lit: 0, createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }) }
  one.putImageData = ({ data }) => { one.lit = 0; for (let n = 0; n < data.length; n += 4) if (data[n] > 60) one.lit++ }
  return one
}

test('there is something to see at every moment of the scroll, wide and on a phone', () => {
  for (const [w, h] of [[216, 216], [104, 104], [70, 70]]) {
    const ctx = canvas()
    for (let step = 0; step < 5; step++) for (let k = step ? 0 : 0.1; k < 1; k += 0.05) { drawContact(ctx, w, h, step, k, 3); expect(ctx.lit).toBeGreaterThan(w * h * 0.02) }
    for (let story = 0; story < 2; story++) for (let step = 0; step < 4; step++) for (let k = 0; k < 1; k += 0.05) { drawStory(ctx, w, h, story, step, k, 0, 3); expect(ctx.lit).toBeGreaterThan(w * h * 0.02) }
    for (let m = 0.05; m < 1; m += 0.05) { drawStory(ctx, w, h, 0, 3, 0.99, m, 3); expect(ctx.lit).toBeGreaterThan(w * h * 0.02) }
  }
})

test('the parts that go into your app are there at every moment', () => {
  for (const [w, h] of [[270, 270], [128, 128]]) { const ctx = canvas(); for (let t = 0; t < 26; t += 0.35) { drawShipped(ctx, w, h, t); expect(ctx.lit).toBeGreaterThan(w * h * 0.05) } }
})

test('every card row has its time, and every note its place', () => {
  workCards.forEach((story, n) => story.forEach((cards, step) => cards.forEach(({ rows }) => { expect(times[n][step].length).toBeGreaterThan(rows.length) })))
  engagement.steps.forEach(({ card }, step) => { expect(times[2][step].length).toBeGreaterThan(card.rows.length) })
  contactCards.flat().forEach(({ rows = [] }) => { for (const list of Object.values(contactTimes)) expect(list.length).toBeGreaterThan(rows.length) })
  for (const { steps } of features) for (const { note } of steps) if (note) expect(points[note.at]).toHaveLength(2)
})
