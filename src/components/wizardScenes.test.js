import { expect, test } from 'bun:test'
import { scenes } from '../cyber/scenes/contact.js'
import { standing } from './blockArt.js'
import { drawNight } from './night.js'
import { calendar, locked, talk } from './wizardScenes.js'

// Just enough of a canvas to count the dots that aren't the page's black.
const canvas = () => {
  const one = { lit: 0, createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }) }
  one.putImageData = ({ data }) => { one.lit = 0; for (let n = 0; n < data.length; n += 4) if (data[n] > 60) one.lit++ }
  return one
}

test('every picture beside the steps shows something all the time it plays, on a big and a small window', () => {
  for (const [w, h] of [[176, 234], [106, 160]]) {
    for (const scene of [locked('your report'), talk(['can we talk', 'talk?'], ['yes we can', 'yes']), calendar(false), calendar(true), scenes[0], scenes[2]]) {
      const ctx = canvas()
      const art = standing([scene])
      for (let now = 0; now < 7; now += 0.35) { drawNight(ctx, w, h, now, art); expect(ctx.lit).toBeGreaterThan(w * h * 0.05) }
    }
  }
})
