import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * `vite preview` serves the same site-wide security headers as production
 * (public/_headers, Cloudflare Pages format), so the e2e suite exercises the real
 * Content Security Policy. HTTPS-only directives are dropped because the preview
 * server runs on plain http://localhost.
 */
function productionHeaders(): Record<string, string> {
  const lines = readFileSync(new URL('./public/_headers', import.meta.url), 'utf8').split(/\r?\n/)
  const out: Record<string, string> = {}
  let inGlobal = false
  for (const line of lines) {
    if (!line.trim()) continue
    if (!/^\s/.test(line)) { inGlobal = line.trim() === '/*'; continue }
    if (!inGlobal) continue
    const i = line.indexOf(':')
    const key = line.slice(0, i).trim()
    const value = line.slice(i + 1).trim()
    if (key === 'Strict-Transport-Security') continue
    out[key] = key === 'Content-Security-Policy' ? value.replace(/;\s*upgrade-insecure-requests/, '') : value
  }
  return out
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers: productionHeaders() },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion-')) return 'motion'
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react'
        },
      },
    },
  },
})
