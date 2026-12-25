import { readdirSync, readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'

// Fails when a text colour is too close to the page's black. The W3C's minimum is 4.5:1
// (https://www.w3.org/TR/WCAG22/#contrast-minimum). It reads `color:` in the CSS and the colours
// canvases write with. It can't see what a picture puts behind text, so look at that in a browser.
const root = resolve(import.meta.dirname, '../..')
const LEAST = 4.5
const PAGE = '#171717' // --panel, the lightest black that ordinary text sits on
const INK = 1.6 // below this it's the ink itself, for text on white or on an accent
const allowed = [
  // Meant to be unreadable: the scrambled half of BreachKit's sample report.
  ['src/breach/breachSite.css', '.unlock dd'],
  // Dark grey on white.
  ...['.flow-track .is-ran small', '.harness-grid p', '.tools-list p', '.install-card > p', '.home .install-tabs button'].map((selector) => ['src/site.css', selector]),
]

const light = (hex) => {
  const full = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1, 7)
  const [r, g, b] = [0, 2, 4].map((at) => {
    const v = parseInt(full.slice(at, at + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)

const names = {}
const problems = []
const files = readdirSync(resolve(root, 'src'), { recursive: true }).map((name) => resolve(root, 'src', name)).filter((path) => /\.(css|js|jsx)$/.test(path) && !path.includes(`${sep}cli${sep}`))
const sources = files.map((path) => [relative(root, path).split(sep).join('/'), readFileSync(path, 'utf8')])
for (const [, text] of sources) for (const [, name, hex] of text.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{3,8})\b/gi)) names[name] ??= hex

const test = (path, text, at, colour) => {
  const hex = colour.startsWith('#') ? colour : names[colour.slice(4, -1)]
  if (!hex || ratio(hex, PAGE) >= LEAST || ratio(hex, PAGE) < INK) return
  problems.push(`${path}:${text.slice(0, at).split('\n').length}: ${colour} is ${ratio(hex, PAGE).toFixed(2)}:1 on ${PAGE}, and text needs ${LEAST}:1`)
}
let count = 0
for (const [path, text] of sources) {
  if (path.endsWith('.css')) {
    for (const match of text.matchAll(/(?<![\w-])color:\s*(#[0-9a-f]{3,8}|var\(--[\w-]+\))/gi)) {
      const rule = text.slice(text.lastIndexOf('}', match.index) + 1, match.index)
      if (allowed.some(([file, selector]) => file === path && rule.trim().startsWith(`${selector} {`))) continue
      count++
      test(path, text, match.index, match[1])
    }
    continue
  }
  // The last colour set before each fillText, whether by fillStyle or by a scene's own text() or pen().
  for (const { index } of text.matchAll(/\.fillText\(/g)) {
    const before = text.slice(Math.max(0, index - 700), index)
    const set = [...before.matchAll(/fillStyle = ([^\n;]+)|\b(?:pen|text)\(ctx,([^\n]+)/g)].at(-1)
    for (const [hex] of (set?.[1] ?? set?.[2] ?? '').matchAll(/#[0-9a-f]{3,8}\b/gi)) {
      count++
      test(path, text, index, hex)
    }
  }
}
if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else console.log(`Contrast verified for ${count} text colours.`)
