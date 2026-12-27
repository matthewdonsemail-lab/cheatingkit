import { expect, test } from 'bun:test'
import { drawNight } from '../components/night.js'
import { contactCards, features, steps, workCards } from './data/art.js'
import { comes, countAt, LOOP, oldAccount } from './oldAccount.js'
import { drawIntake } from './scenes/intake.js'
import { drawContact, times as contactTimes } from './scenes/contact.js'
import { drawLeaks } from './scenes/leaks.js'
import { drawTeam, points, times } from './scenes/stories.js'
import { drawCrowd, drawDoors, drawMails, drawMask, drawYears } from './scenes/tiles.js'
import { teamWall } from './teamWall.js'

// Just enough of a canvas to count the dots that aren't the page's black.
const canvas = () => {
  const one = { lit: 0, createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }) }
  one.putImageData = ({ data }) => { one.lit = 0; for (let n = 0; n < data.length; n += 4) if (data[n] > 60) one.lit++ }
  return one
}

test('there is something to see at every moment of the scroll, wide and on a phone', () => {
  for (const [w, h] of [[216, 216], [104, 104], [70, 70]]) {
    const ctx = canvas()
    const seen = () => expect(ctx.lit).toBeGreaterThan(w * h * 0.02)
    for (let step = 0; step < 5; step++) for (let k = step ? 0 : 0.1; k < 1; k += 0.05) { drawContact(ctx, w, h, step, k, 3); seen() }
    for (let story = 0; story < 3; story++) for (let step = 0; step < 4; step++) for (let k = 0; k < 1; k += 0.05) { drawTeam(ctx, w, h, story, step, k, 0, 3); seen() }
    for (let story = 0; story < 2; story++) for (let m = 0.05; m < 1; m += 0.05) { drawTeam(ctx, w, h, story, 3, 0.99, m, 3); seen() }
  }
})

test('the front pages draw at every second, on every size', () => {
  for (const [w, h] of [[453, 266], [130, 160], [107, 170]]) for (const art of [oldAccount, teamWall]) {
    const ctx = canvas()
    for (let now = 0; now < LOOP; now += 0.7) { drawNight(ctx, w, h, now, art); expect(ctx.lit).toBeGreaterThan(w * h * 0.03) }
  }
})

test('the notifications come one by one, and the account is quiet before and after', () => {
  expect([0, ...comes, LOOP - 0.1].map(countAt)).toEqual([0, 1, 2, 3, 4, 0])
})

test('every card row has its time, and every note its place', () => {
  workCards.forEach((story, n) => story.forEach((cards, step) => cards.forEach(({ rows }) => { expect(times[n][step].length).toBeGreaterThan(rows.length) })))
  steps.items.forEach(({ scene: [story, step], rows, card }) => { expect((rows ?? times[story][step]).length).toBeGreaterThan(card.rows.length) })
  contactCards.flat().forEach(({ rows = [] }) => { for (const list of Object.values(contactTimes)) expect(list.length).toBeGreaterThan(rows.length) })
  for (const { steps: each } of features) for (const { note } of each) if (note) expect(points[note.at]).toHaveLength(2)
})

test('the small pictures draw at every second', () => {
  for (const [draw, w, h] of [[drawMails, 125, 72], [drawDoors, 115, 220], [drawCrowd, 125, 72], [drawYears, 125, 72], [drawMask, 125, 72], [drawIntake, 400, 120], [drawIntake, 105, 80], [drawLeaks, 180, 180], [drawLeaks, 110, 130]]) {
    const ctx = canvas()
    for (let now = 1.5; now < 6; now += 0.3) { draw(ctx, w, h, now); expect(ctx.lit).toBeGreaterThan(w * h * 0.02) }
  }
})
