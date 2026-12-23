import { createCamera } from './blocks.js'
import { hash } from './dither.js'

const { min, max, sin, PI } = Math
export const ease = (n) => { const k = min(1, max(0, n)); return k * k * (3 - 2 * k) }

// Scroll stories told with one set of blocks. Each story is (step, k, now) => blocks, always the same
// number of them. Between stories the blocks fly from the end of one to the start of the next.
export function createStories(stories, camera, paint) {
  const { draw, project } = createCamera(...camera)
  const drawStory = (ctx, w, h, story, step, k, m, now) => {
    if (!m) return draw(ctx, w, h, stories[story](step, k, now), paint)
    const [from, to] = [stories[story](3, 1, now), stories[story + 1](0, 0, now)]
    return draw(ctx, w, h, from.map((before, n) => {
      const go = ease((m - hash(n, 4) * 0.35) / 0.65)
      const { tone, glow } = go < 0.5 ? before : to[n]
      const block = { tone, glow }
      for (const key of 'xyzabc') block[key] = before[key] + (to[n][key] - before[key]) * go
      block.y += sin(go * PI) * (hash(n, 8) - 0.2) * 0.8
      block.z += sin(go * PI) * hash(n, 6) * 0.5
      return block
    }), paint)
  }
  return { drawStory, project }
}
