import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

function htmlPartialsPlugin() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre' as const,
      handler(html: string) {
        return html.replace(/<%- ([\w-]+) %>/g, (_, name) => {
          const file = resolve(__dirname, `src/partials/${name}.html`)
          try {
            return readFileSync(file, 'utf-8')
          } catch {
            return ''
          }
        })
      },
    },
    configureServer(server: import('vite').ViteDevServer) {
      server.watcher.add(resolve(__dirname, 'src/partials'))
      server.watcher.on('change', (file) => {
        if (file.includes('/src/partials/')) {
          server.ws.send({ type: 'full-reload' })
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [tailwindcss(), htmlPartialsPlugin()],
})
