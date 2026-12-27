import { expect, test } from 'bun:test'
import { page } from '../cyber/reportCopy.js'
import { FRAMES, glitch } from './glitch.js'

test('it starts on one word and ends on the next, a little longer or shorter each time', () => {
  for (const [from, to] of [['hackers', 'AI agents'], ['AI agents', 'hackers']]) {
    expect(glitch(from, to, 0)).toBe(from)
    expect(glitch(from, to, FRAMES)).toBe(to)
    for (let frame = 1; frame < FRAMES; frame++) {
      const text = glitch(from, to, frame, () => 0.999)
      expect(text).not.toBe(from)
      expect(text.length).toBeLessThanOrEqual(9)
      expect(text.length).toBeGreaterThanOrEqual(7)
    }
  }
})

test('the title holds the word that changes, once', () => expect(page.title[1].split(page.words[0])).toHaveLength(2))
