import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { build } from 'esbuild'
import { bento } from '../src/cyber/artCopy.js'
import { AFTER, BEFORE, shots } from './shots.js'

// Makes the HyperFrames project in film/build from the site's own bento, its styles and shots.js.
// npm run film            the project, then HyperFrames' check
// npm run film -- render  the project, then film/build/film.mp4
// npm run film -- only    just the project
const here = import.meta.dirname
const out = resolve(here, 'build')
rmSync(resolve(out, 'assets'), { recursive: true, force: true })
mkdirSync(resolve(out, 'assets'), { recursive: true })
cpSync(resolve(here, '../public/opencode/fonts'), resolve(out, 'assets/fonts'), { recursive: true })

// The site's stylesheet, with its fonts by a path that works from a file. Its transitions and animations run
// on a clock, so they come out, and film.js draws the same motion from the film's time.
const fonts = readFileSync(resolve(here, '../src/fonts.css'), 'utf8').replaceAll('/opencode/fonts/', 'fonts/').replaceAll('local(Inter),local(Inter Variable),', '')
const theme = ':root{--font-mono:"OpenTUI Mono",ui-monospace,monospace;--font-sans:Inter,sans-serif}'
const styles = ['../src/site.css', '../src/cyber/cyber.css', 'film.css'].map((path) => readFileSync(resolve(here, path), 'utf8').replace(/(?<![\w-])(transition|animation)[\w-]*:[^;}]+;?/g, ''))
writeFileSync(resolve(out, 'assets/film.css'), [fonts, theme, ...styles].join('\n'))
await build({
  entryPoints: [resolve(here, 'film.js')], outfile: resolve(out, 'assets/film.js'), bundle: true, minify: true, format: 'iife', jsx: 'automatic', loader: { '.js': 'jsx' },
  // React may ask for the time or a random number. Give the same answer in every render.
  define: { 'Math.random': 'filmRandom', 'performance.now': 'filmNow', requestAnimationFrame: 'filmFrame', 'process.env.NODE_ENV': '"production"' },
  banner: { js: 'const filmRandom=()=>0.5,filmNow=()=>0,filmFrame=()=>0;' },
})

// Each number on the board is cut across the middle on purpose, so HyperFrames is told to allow it.
const card = (id, words) => `<article class="bento-${id}" data-tile="${id}"${id === 'board' ? ' data-layout-allow-overflow data-layout-allow-overlap' : ''}>${words}<div>${id === 'board' ? '' : '<canvas></canvas>'}</div></article>`
const all = `<div class="film-card is-all"><header><span class="wordmark">cyberkit</span><p>cyber.cheatingkit.com</p></header><div class="bento">${bento.text.map(([id, title, text]) => card(id, `<p><b>${title}</b> ${text}</p>`)).join('')}</div></div>`
// A scene is on screen a little before its cut and a little after its end, for the transitions on both sides.
const scene = ({ id, tile, from, to, wide }, n) => {
  const start = n ? from - BEFORE : 0
  const end = n < shots.length - 1 ? to + AFTER : to
  const inside = tile ? `<div class="film-card bento" style="width:${wide}px;height:${wide * 9 / 16}px">${card(tile, '')}</div>` : all
  return `<section id="${id}" class="clip" data-start="${+start.toFixed(2)}" data-duration="${+(end - start).toFixed(2)}" data-track-index="${1 + n % 2}">${inside}</section>`
}
writeFileSync(resolve(out, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>CyberKit film</title><link rel="stylesheet" href="assets/film.css"></head>
<body><div id="root" class="home cyber" data-composition-id="main" data-start="0" data-duration="${shots.at(-1).to}" data-width="1920" data-height="1080" data-fps="30" data-no-timeline>
${shots.map(scene).join('\n')}
<canvas id="blocks" width="1920" height="1080"></canvas>
</div><script src="assets/film.js"></script></body></html>
`)

const run = (...args) => spawnSync(`npx --yes hyperframes@0.10.63 ${args.join(' ')}`, { cwd: out, stdio: 'inherit', shell: true }).status
if (process.argv[2] !== 'only') process.exitCode = process.argv[2] === 'render' ? run('render', '--output', 'film.mp4') : run('check')
