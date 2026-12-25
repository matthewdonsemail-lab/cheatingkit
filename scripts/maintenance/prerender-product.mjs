import { readFileSync, writeFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

// Puts each built page's text in its HTML, so search engines and AI tools can read it without running
// its scripts. pages: [{ file, path }], where path is the page's address on the site.
export async function prerender(root, entry, pages) {
  const vite = await createServer({ configFile: false, root, plugins: [react()], server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
  try {
    const { default: Page } = await vite.ssrLoadModule(entry)
    for (const { file, path } of pages) {
      globalThis.window = { location: { pathname: path, hash: '' } }
      const html = readFileSync(file, 'utf8')
      const empty = '<div id="root"></div>'
      if (!html.includes(empty)) throw new Error(`No empty root to fill in ${file}`)
      writeFileSync(file, html.replace(empty, () => `<div id="root">${renderToString(createElement(Page))}</div>`))
    }
  } finally {
    delete globalThis.window
    await vite.close()
  }
}
