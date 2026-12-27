import { GROUND } from '../components/blockArt.js'
import { team } from './scenes/stories.js'

// The first scroll story as a hero's picture: your team is found, checked, and the three who are in a breach are put in order.
const EACH = 5 // seconds a step: it plays, then holds
export const teamWall = {
  width: 100,
  height: 84,
  paint(p, { ground, middle, scale }, now) {
    const t = now % (EACH * 3)
    p.clip = [0, 0, Infinity, ground]
    team(p, { x: middle - 50 * scale, y: ground - GROUND * scale, zoom: scale }, Math.floor(t / EACH), Math.min(1, (t % EACH) / 3.4), now)
    p.clip = null
  },
}
