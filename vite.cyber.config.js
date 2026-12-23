import { cpSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// The report page for cyber.cheatingkit.com. It is its own small build that uses
// the landing's components, fonts and styles. `npx vite build -c vite.cyber.config.js`
// writes dist-cyber/. In dev, /api goes to CyberKit's vector/reportServer.py.
const here = import.meta.dirname
const fonts = 'opencode/fonts'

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
      closeBundle: () => {
        const out = resolve(here, 'dist-cyber')
        cpSync(resolve(here, 'public', fonts), resolve(out, fonts), { recursive: true })
        cpSync(resolve(here, 'cyber/og.png'), resolve(out, 'og.png'))
      },
    },
  ],
}))
