import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// The report page for breach.cheatingkit.com. Its own small build, mirroring vite.cyber.config.js:
// it uses the landing's components, fonts and styles. `npx vite build -c vite.breach.config.js`
// writes dist-breach/. In dev, /api goes to BreachKit's vector/reportServer.py (port 8791).
const here = import.meta.dirname
const fonts = 'opencode/fonts'
// Every path App.jsx knows. The report server has no fallback, so each one gets its own index.html,
// with its own title and address for link previews.
const pages = { product: 'How it works', 'our-data': 'Our data', check: 'Open your report' }

export default defineConfig(({ command }) => ({
  root: resolve(here, 'breach'),
  // Only the fonts are needed from public/, not the landing's installers and robots.txt.
  publicDir: command === 'serve' ? resolve(here, 'public') : false,
  build: { outDir: resolve(here, 'dist-breach'), emptyOutDir: true },
  server: { host: '127.0.0.1', fs: { allow: [here] }, proxy: { '/api': 'http://127.0.0.1:8791' } },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'breach-fonts',
      apply: 'build',
      closeBundle: () => {
        const out = resolve(here, 'dist-breach')
        cpSync(resolve(here, 'public', fonts), resolve(out, fonts), { recursive: true })
        cpSync(resolve(here, 'breach/og.png'), resolve(out, 'og.png'))
        const home = readFileSync(resolve(out, 'index.html'), 'utf8')
        const homeTitle = home.match(/<title>(.*?)<\/title>/)[1]
        for (const [page, name] of Object.entries(pages)) {
          mkdirSync(resolve(out, page), { recursive: true })
          writeFileSync(resolve(out, page, 'index.html'), home
            .replaceAll(homeTitle, `${name} | BreachKit`)
            .replaceAll('"https://breach.cheatingkit.com/"', `"https://breach.cheatingkit.com/${page}/"`))
        }
      },
    },
  ],
}))
