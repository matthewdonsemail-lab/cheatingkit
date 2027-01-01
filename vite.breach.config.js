import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { prerender } from './scripts/maintenance/prerender-product.mjs'
import { reportProxy } from './scripts/maintenance/report-proxy.mjs'

// The report page for breach.cheatingkit.com. Its own small build, mirroring vite.cyber.config.js:
// it uses the landing's components, fonts and styles. `npx vite build -c vite.breach.config.js`
// writes dist-breach/. In dev, /api goes to BreachKit's vector/reportServer.py (port 8791).
const here = import.meta.dirname
const fonts = 'opencode/fonts'
// Every path App.jsx knows. The report server has no fallback, so each one gets its own index.html,
// with its own title and address for link previews.
const pages = {
  product: ['How it works', 'How BreachKit finds your team, checks it against known data breaches, ranks what it finds and helps you shut it off.'],
  'our-data': ['Our data', 'Search the data breaches BreachKit knows, by name or website: when each one happened and what leaked.'],
  check: ['Open your report', 'Open your BreachKit report with your website and the code we sent you.'],
}

export default defineConfig(({ command }) => ({
  root: resolve(here, 'breach'),
  // The dev server cuts the '..' off index.html's '/../src', so it is told where src is.
  resolve: command === 'serve' ? { alias: [{ find: /^\/src\//, replacement: `${resolve(here, 'src').replaceAll('\\', '/')}/` }] } : undefined,
  // Only the fonts are needed from public/, not the landing's installers and robots.txt.
  publicDir: command === 'serve' ? resolve(here, 'public') : false,
  build: { outDir: resolve(here, 'dist-breach'), emptyOutDir: true },
  server: { host: '127.0.0.1', port: 5175, strictPort: true, fs: { allow: [here] }, proxy: reportProxy('http://127.0.0.1:8791') },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'breach-fonts',
      apply: 'build',
      closeBundle: async () => {
        const out = resolve(here, 'dist-breach')
        cpSync(resolve(here, 'public', fonts), resolve(out, fonts), { recursive: true })
        for (const name of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'og.png', 'llms.txt', 'robots.txt', 'sitemap.xml']) cpSync(resolve(here, 'breach', name), resolve(out, name))
        cpSync(resolve(here, 'deploy', '_headers'), resolve(out, '_headers'))
        const home = readFileSync(resolve(out, 'index.html'), 'utf8')
        const homeTitle = home.match(/<title>(.*?)<\/title>/)[1]
        const homeText = home.match(/<meta name="description" content="(.*?)"/)[1]
        for (const [page, [name, text]] of Object.entries(pages)) {
          mkdirSync(resolve(out, page), { recursive: true })
          writeFileSync(resolve(out, page, 'index.html'), home
            .replaceAll(homeTitle, `${name} | BreachKit`)
            .replaceAll(homeText, text)
            .replace(/(rel="canonical" href="|og:url" content=")[^"]*/g, `$1https://breach.cheatingkit.com/${page}/`))
        }
        mkdirSync(resolve(out, 'pricing'), { recursive: true })
        writeFileSync(resolve(out, 'pricing', 'index.html'), home
          .replaceAll(homeTitle, 'CyberKit pricing | $150 a month or $299 a year')
          .replaceAll(homeText, 'CyberKit finds the security problems in what you ship. See how much we found for free, then pay $150 a month or $299 a year to open the full report.')
          .replace(/(rel="canonical" href="|og:url" content=")[^"]*/g, '$1https://cyber.cheatingkit.com/pricing/')
          .replace('<head>', '<head>\n    <meta http-equiv="refresh" content="0; url=https://cyber.cheatingkit.com/pricing/" />'))
        await prerender(here, '/src/breach/App.jsx', ['', ...Object.keys(pages), 'pricing'].map((page) => ({ file: resolve(out, page, 'index.html'), path: `/${page}` })))
      },
    },
  ],
}))
