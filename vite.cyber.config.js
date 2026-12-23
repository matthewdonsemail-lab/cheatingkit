import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer, defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// The report page for cyber.cheatingkit.com. It is its own small build that uses
// the landing's components, fonts and styles. `npx vite build -c vite.cyber.config.js`
// writes dist-cyber/. In dev, /api goes to CyberKit's vector/reportServer.py.
const here = import.meta.dirname
const fonts = 'opencode/fonts'

// Puts the page's text in its HTML, so search engines and AI tools can read it without running its scripts.
async function prerender(file) {
  const vite = await createServer({ configFile: false, root: here, plugins: [react()], server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
  try {
    const { default: CyberPage } = await vite.ssrLoadModule('/src/cyber/CyberPage.jsx')
    const html = readFileSync(file, 'utf8')
    const empty = '<div id="root"></div>'
    if (!html.includes(empty)) throw new Error('No empty root to fill in the CyberKit page')
    writeFileSync(file, html.replace(empty, () => `<div id="root">${renderToString(createElement(CyberPage))}</div>`))
  } finally {
    await vite.close()
  }
}

export default defineConfig(({ command }) => ({
  root: resolve(here, 'cyber'),
  // Only the fonts are needed from public/, not the landing's installers and robots.txt.
  publicDir: command === 'serve' ? resolve(here, 'public') : false,
  build: { outDir: resolve(here, 'dist-cyber'), emptyOutDir: true },
  server: { host: '127.0.0.1', fs: { allow: [here] }, proxy: { '/api': 'http://127.0.0.1:8790' } },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'cyber-fonts',
      apply: 'build',
      closeBundle: async () => {
        const out = resolve(here, 'dist-cyber')
        cpSync(resolve(here, 'public', fonts), resolve(out, fonts), { recursive: true })
        for (const name of ['og.png', 'llms.txt', 'robots.txt', 'sitemap.xml']) cpSync(resolve(here, 'cyber', name), resolve(out, name))
        await prerender(resolve(out, 'index.html'))
      },
    },
  ],
}))
