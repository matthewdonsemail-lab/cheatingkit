import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

// Runs slop-linter over the words on the three sites. slop-linter is a private repo, so this isn't
// part of `npm run check` or CI. Clone and build it next to this repo, or point SLOP_LINTER at it.
const root = resolve(import.meta.dirname, '../..')
const linter = resolve(root, process.env.SLOP_LINTER ?? '../slop-linter', 'dist/index.js')
if (!existsSync(linter)) {
  console.error(`slop-linter isn't built at ${linter}. Clone it there and run npm install, or set SLOP_LINTER to its folder.`)
  process.exit(1)
}
const { describe, findSlop } = await import(pathToFileURL(linter).href)

const places = ['src/cyber', 'src/breach', 'src/data', 'src/components', 'film']
const files = places.flatMap((place) => readdirSync(resolve(root, place), { recursive: true }).map((name) => resolve(root, place, name))).filter((path) => /\.(js|jsx)$/.test(path))
let found = 0
for (const path of [...files, ...['index.html', 'cyber/index.html', 'breach/index.html'].map((name) => resolve(root, name))]) {
  const text = readFileSync(path, 'utf8')
  for (const slop of findSlop(text.replaceAll('’', "'"))) {
    found++
    console.error(`${relative(root, path).split(sep).join('/')}:${text.slice(0, slop.start).split('\n').length}: ${describe(slop)}`)
  }
}
if (found) process.exitCode = 1
else console.log(`No AI phrases found in ${files.length + 3} files.`)
