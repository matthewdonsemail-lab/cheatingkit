// Takes the three link previews from the top of each built site, so they always match it.
// Build the sites first, then run: npm run previews. Uses the Chrome that's installed.
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = fileURLToPath(new URL('../../', import.meta.url))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }
const sites = [
  { from: 'dist', to: 'public', name: 'cheatingkit', address: 'cheatingkit.com' },
  { from: 'dist-cyber', to: 'cyber', name: 'cyberkit', address: 'cyber.cheatingkit.com' },
  { from: 'dist-breach', to: 'breach', name: 'breachkit', address: 'breach.cheatingkit.com' },
]
const css = `
  body > *:not(#root), .hero ~ *, header, nav { display: none !important; }
  .hero { height: 630px; min-height: 0 !important; }
  .hero-copy { display: block !important; padding-bottom: 3rem !important; }
  .hero-copy > div:last-child { display: none; }
  .hero h1 { font-size: 4.25rem !important; }
  .preview-name { position: absolute; z-index: 5; top: 2.5rem; right: 0; left: 0; display: flex; justify-content: space-between; padding: 0 2rem; font: 700 1.5rem/1 var(--font-mono); letter-spacing: -.04em; }
  .preview-name span { padding: .5rem .75rem; background: var(--ink); color: var(--paper); }
  .preview-name span + span { font-weight: 400; color: var(--soft); }
`

const browser = await chromium.launch({ channel: 'chrome' })
await Promise.all(sites.map(async ({ from, to, name, address }) => {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://site').pathname
    const file = await readFile(join(root, from, path === '/' ? 'index.html' : path)).catch(() => null)
    response.writeHead(file ? 200 : 404, { 'content-type': types[extname(path)] ?? (path === '/' ? 'text/html' : 'application/octet-stream') }).end(file)
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(`http://127.0.0.1:${server.address().port}/`)
  await page.addStyleTag({ content: css })
  await page.evaluate((words) => {
    const bar = document.createElement('div')
    bar.className = 'preview-name'
    bar.append(...words.map((word) => Object.assign(document.createElement('span'), { textContent: word })))
    document.querySelector('.hero').append(bar)
  }, [name, address])
  await page.waitForTimeout(6000)
  await page.screenshot({ path: join(root, to, 'og.png') })
  server.close()
}))
await browser.close()
