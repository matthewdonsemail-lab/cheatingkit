import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { tint } from '../src/components/dither.js'
import { ease } from '../src/components/stories.js'
import { drawCables, drawChange, drawKeys, drawTree } from '../src/cyber/scenes/tiles.js'
import { Board, frames } from '../src/cyber/VersionBoard.jsx'
import { shots } from './shots.js'

// Draws any moment of the film from its time alone, so HyperFrames can ask for the frames in any order.
tint([255, 138, 61]) // --accent in cyber.css
const [WIDE, HIGH] = [1920, 1080]
const MOVE = 1 // seconds the camera takes to reach a tile
const START = 0.6 // seconds into the move when the tile starts to play
const SHARP = 3 // a tile is drawn this many times its size, because the camera goes in close

const draws = { tree: drawTree, route: drawCables, keys: drawKeys, change: drawChange }
const world = document.getElementById('world')
const tiles = Object.fromEntries([...document.querySelectorAll('.bento article')].map((article) => [article.dataset.tile, article]))
const board = createRoot(tiles.board.querySelector('div'))
const glide = (n) => { const k = Math.min(1, Math.max(0, n)); return k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2 }

// The flap's fall in cyber.css, worked out from how far through its turn it is.
function fold(k) {
  const angle = k < 0.78 ? -180 * ease(k / 0.78) : k < 0.88 ? -180 + 12 * ease((k - 0.78) / 0.1) : -168 - 12 * ease((k - 0.88) / 0.12)
  const shade = k < 0.4 ? k / 0.4 * 0.55 : Math.max(0, 0.55 - (k - 0.4) / 0.4 * 0.55)
  tiles.board.style.cssText += `;--angle:${angle}deg;--shade:${shade};--under:${k < 1 ? 'visible' : 'hidden'};--front:${angle > -90 ? 'visible' : 'hidden'}`
}
function drawBoard(t) {
  let [at, since] = [1, t * 1000] // sheet 0 folds down from the last pair, which would give the ending away
  while (at < frames.length - 1 && since >= frames[at].hold) since -= frames[at++].hold
  flushSync(() => board.render(<Board at={at} />))
  fold(Math.min(1, since / frames[at].turn))
}
function drawTile(id, t) {
  if (id === 'board') return drawBoard(t)
  const canvas = tiles[id].querySelector('canvas')
  const [w, h] = [canvas.clientWidth, canvas.clientHeight]
  if (canvas.width !== w * SHARP) [canvas.width, canvas.height] = [w * SHARP, h * SHARP]
  const ctx = canvas.getContext('2d')
  ctx.setTransform(SHARP, 0, 0, SHARP, 0, 0)
  return draws[id](ctx, w, h, t)
}

// The part of the bento a shot looks at: the middle of it, and how much it's enlarged.
function frameOf({ tile, top, bottom = 0 }) {
  if (!tile) return [world.offsetWidth / 2, world.offsetHeight / 2, 1.06]
  const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = tiles[tile]
  const [first, tall] = [y + h * top, h * (1 - top - bottom)]
  return [x + w / 2, first + tall / 2, Math.min(WIDE * 0.84 / w, HIGH * 0.88 / tall)]
}

function renderAt(time) {
  const n = Math.max(0, shots.findLastIndex(({ from }) => time >= from))
  const shot = shots[n]
  const t = time - shot.from
  const go = n ? glide(t / MOVE) : 1
  const before = frameOf(shots[Math.max(0, n - 1)])
  const [x, y, size] = frameOf(shot).map((to, i) => before[i] + (to - before[i]) * go)
  // Keeps going in slowly while a tile plays. The next move starts from where this one ended.
  const push = (one, seconds) => (one.tile ? 1 + 0.05 * Math.min(1, seconds / (one.to - one.from)) : 1)
  const near = size * (n ? push(shots[n - 1], Infinity) * (1 - go) + push(shot, t) * go : push(shot, t))
  world.style.transform = `translate(${WIDE / 2 - x * near}px, ${HIGH / 2 - y * near}px) scale(${near})`

  for (const [id, article] of Object.entries(tiles)) {
    const own = shots.findIndex(({ tile }) => tile === id)
    const lit = own === n ? go : own === n - 1 ? 1 - go : 0
    article.style.opacity = shot.tile ? 0.25 + 0.75 * lit : Math.max(lit, 0.25 + 0.75 * go)
    // A tile waits empty, plays when the camera comes, then stays on its last moment.
    const since = time - shots[own].from - (own ? START : 0.2)
    drawTile(id, Math.min(shots[own].to - shots[own].from, Math.max(0, since)))
  }
  world.style.setProperty('--words', shot.tile ? 0 : ease((t - 0.7) / 0.5))
}
window.addEventListener('hf-seek', (event) => renderAt(event.detail.time))
window.__hf ??= {}
window.__hf.buildReady ??= {}
window.__hf.buildReady.film = Promise.all(['400 30px "OpenTUI Mono"', '700 30px "OpenTUI Mono"', '400 30px Inter', '600 30px Inter'].map((font) => document.fonts.load(font))).then(() => renderAt(0))
