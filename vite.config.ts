import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const startedAt = Date.now()

/** Tiny control plane so the UI can report service health and stop the server. */
function studioControl(): Plugin {
  const proc = (globalThis as unknown as { process?: { pid?: number; version?: string; exit?: (code: number) => void } })
    .process

  const handle = (req: { url?: string; method?: string }, res: any): boolean => {
    const path = req.url?.split('?')[0]
    if (path !== '/__studio/status' && path !== '/__studio/shutdown') return false

    res.setHeader('Cache-Control', 'no-store')

    if (path === '/__studio/status') {
      res.setHeader('Content-Type', 'application/json')
      res.end(
        JSON.stringify({
          ok: true,
          service: 'vite',
          pid: proc?.pid ?? null,
          node: proc?.version ?? null,
          startedAt,
          uptimeMs: Date.now() - startedAt,
          now: Date.now(),
        }),
      )
      return true
    }

    if (req.method !== 'POST') {
      res.statusCode = 405
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ ok: false, error: 'Use POST' }))
      return true
    }

    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: true, pid: proc?.pid ?? null }))
    setTimeout(() => proc?.exit?.(0), 250)
    return true
  }

  const install = (server: { middlewares: { use: (fn: any) => void } }) => {
    server.middlewares.use((req: any, res: any, next: any) => {
      if (!handle(req, res)) next()
    })
  }

  return {
    name: 'studio-control',
    configureServer: (server) => install(server),
    configurePreviewServer: (server) => install(server),
  }
}

export default defineConfig({
  plugins: [react(), studioControl()],
  server: { port: 5173, open: true },
  build: { outDir: 'dist' },
})
