import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { prerender } from './scripts/maintenance/prerender-product.mjs'
import { reportProxy } from './scripts/maintenance/report-proxy.mjs'

// The report page for cyber.cheatingkit.com. It is its own small build that uses
// the landing's components, fonts and styles. `npx vite build -c vite.cyber.config.js`
// writes dist-cyber/. In dev, /api goes to CyberKit's vector/reportServer.py.
const here = import.meta.dirname
const fonts = 'opencode/fonts'

export default defineConfig(({ command }) => ({
  root: resolve(here, 'cyber'),
  // The dev server cuts the '..' off index.html's '/../src', so it is told where src is.
  resolve: command === 'serve' ? { alias: [{ find: /^\/src\//, replacement: `${resolve(here, 'src').replaceAll('\\', '/')}/` }] } : undefined,
  // Only the fonts are needed from public/, not the landing's installers and robots.txt.
  publicDir: command === 'serve' ? resolve(here, 'public') : false,
  build: { outDir: resolve(here, 'dist-cyber'), emptyOutDir: true },
  server: { host: '127.0.0.1', port: 5174, strictPort: true, fs: { allow: [here] }, proxy: reportProxy('http://127.0.0.1:8790') },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'cyber-fonts',
      apply: 'build',
      closeBundle: async () => {
        const out = resolve(here, 'dist-cyber')
        cpSync(resolve(here, 'public', fonts), resolve(out, fonts), { recursive: true })
        for (const name of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'logo', 'og.png', 'llms.txt', 'robots.txt', 'sitemap.xml']) cpSync(resolve(here, 'cyber', name), resolve(out, name), { recursive: true })
        cpSync(resolve(here, 'deploy', '_headers'), resolve(out, '_headers'))
        // /pricing/ gets its own index.html, with its own title and address for link previews.
        const home = readFileSync(resolve(out, 'index.html'), 'utf8')
        const homeTitle = home.match(/<title>(.*?)<\/title>/)[1]
        const homeText = home.match(/<meta name="description" content="(.*?)"/)[1]
        mkdirSync(resolve(out, 'pricing'), { recursive: true })
        writeFileSync(resolve(out, 'pricing', 'index.html'), home
          .replaceAll(homeTitle, 'CyberKit pricing | $150 a month or $299 a year')
          .replaceAll(homeText, 'CyberKit finds the security problems in what you ship. See how much we found for free, then pay $150 a month or $299 a year to open the full report.')
          .replace(/(rel="canonical" href="|og:url" content=")[^"]*/g, '$1https://cyber.cheatingkit.com/pricing/'))
        await prerender(here, '/src/cyber/CyberPage.jsx', [{ file: resolve(out, 'index.html'), path: '/' }, { file: resolve(out, 'pricing', 'index.html'), path: '/pricing/' }])
      },
    },
  ],
}))
