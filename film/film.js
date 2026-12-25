import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { tint } from '../src/components/dither.js'
import { ease } from '../src/components/stories.js'
import { drawCables, drawChange, drawKeys, drawTree } from '../src/cyber/scenes/tiles.js'
import { Board, frames } from '../src/cyber/VersionBoard.jsx'
import { drawBlocks, glide } from './blocks.js'
import { AFTER, BEFORE, shots } from './shots.js'

// Draws any moment of the film from its time alone, so HyperFrames can ask for the frames in any order.
tint([255, 138, 61]) // --accent in cyber.css
const [WIDE, HIGH] = [1920, 1080]
const FILL = 0.94 // how much of the frame's width a picture takes while it holds
const PUSH = 1.1 // seconds the camera takes to go in
const LAST = { tree: 7, route: 8, board: 8, keys: 6.4, change: 6.4 } // seconds after which a tile stays as it is, before it would start again
const AHEAD = 1 // seconds the tiles of the last scene are already playing for

const draws = { tree: drawTree, route: drawCables, keys: drawKeys, change: drawChange }
const blocks = document.getElementById('blocks').getContext('2d')
const scenes = shots.map((shot) => {
  const section = document.getElementById(shot.id)
  const tiles = [...section.querySelectorAll('article')].map((article) => ({
    id: article.dataset.tile, article, canvas: article.querySelector('canvas'),
    board: article.dataset.tile === 'board' && createRoot(article.querySelector('div')),
  }))
  return { ...shot, section, card: section.firstElementChild, tiles }
})

// The flap's fall in cyber.css, worked out from how far through its turn it is.
function fold(article, k) {
  const angle = k < 0.78 ? -180 * ease(k / 0.78) : k < 0.88 ? -180 + 12 * ease((k - 0.78) / 0.1) : -168 - 12 * ease((k - 0.88) / 0.12)
  const shade = k < 0.4 ? k / 0.4 * 0.55 : Math.max(0, 0.55 - (k - 0.4) / 0.4 * 0.55)
  const now = { angle: `${angle}deg`, shade, under: k < 1 ? 'visible' : 'hidden', front: angle > -90 ? 'visible' : 'hidden' }
  for (const [name, value] of Object.entries(now)) article.style.setProperty(`--${name}`, value)
}
function drawTile({ id, article, canvas, board }, t, alone) {
  if (board) {
    let [at, since] = [1, t * 1000] // sheet 0 folds down from the last pair, which would give the ending away
    while (at < frames.length - 1 && since >= frames[at].hold) since -= frames[at++].hold
    flushSync(() => board.render(<Board at={at} />))
    // The falling flap covers a number for a moment, which HyperFrames's check would call a mistake.
    article.querySelectorAll('.flap').forEach((flap) => flap.setAttribute('data-layout-allow-occlusion', ''))
    return fold(article, Math.min(1, since / frames[at].turn))
  }
  const [w, h] = [canvas.clientWidth, canvas.clientHeight]
  const sharp = alone ? 4 : 2 // drawn bigger than it is, because the camera goes in close
  if (canvas.width !== w * sharp) [canvas.width, canvas.height] = [w * sharp, h * sharp]
  const ctx = canvas.getContext('2d')
  ctx.setTransform(sharp, 0, 0, sharp, 0, 0)
  return draws[id](ctx, w, h, t, ...(alone && id === 'route' ? [44] : []))
}

// The launch film's camera: it settles in quickly after the cut and never quite stops. Then it pushes in.
function drawScene({ card, tiles, tile, push, hold = [0.5, 0.5], fill = FILL }, t) {
  const [w, h] = [card.offsetWidth, card.offsetHeight]
  const go = push ? glide((t - push.at) / PUSH) : 0
  const [x, y] = hold.map((from, i) => from + ((push?.on[i] ?? from) - from) * go)
  const settled = (tile ? WIDE * fill / w : 1.03) * (0.95 + 0.05 * (1 - Math.exp(-Math.max(0, t + BEFORE) / 0.2)))
  const size = settled * (1 + ((push?.close ?? 1) - 1) * go) * (1 + 0.008 * Math.max(0, t))
  card.style.transform = `translate(${WIDE / 2 - x * w * size}px, ${HIGH / 2 - y * h * size}px) scale(${size})`
  for (const one of tiles) drawTile(one, Math.min(LAST[one.id], Math.max(0, t + (tile ? 0 : AHEAD))), Boolean(tile))
}

function renderAt(time) {
  scenes.forEach((scene, n) => {
    const t = time - scene.from
    if ((n && t < -BEFORE) || time >= scene.to + AFTER) return
    drawScene(scene, t)
    // The clip belongs to the scene coming in, which is on top of the one going out.
    scene.section.style.clipPath = drawBlocks(blocks, scene.into, (t + BEFORE) / (BEFORE + AFTER))
  })
}
window.addEventListener('hf-seek', (event) => renderAt(event.detail.time))
window.__hf ??= {}
window.__hf.buildReady ??= {}
window.__hf.buildReady.film = Promise.all(['400 30px "OpenTUI Mono"', '700 30px "OpenTUI Mono"', '400 30px Inter', '600 30px Inter'].map((font) => document.fonts.load(font))).then(() => renderAt(0))
