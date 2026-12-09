import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const base = loadEnv(mode, '.', 'VITE_').VITE_BASE_PATH || '/'
  return {
    base,
    // The interactive room lives under /interactive/; its tests keep exercising it at the site root.
    define: { 'import.meta.env.VITE_ROOM_BASE': JSON.stringify(mode === 'test' ? base : `${base}interactive/`) },
    build: { rollupOptions: { input: { main: 'index.html', interactive: 'interactive/index.html' } } },
    plugins: [react(), {
      name: 'interactive-dev-fallback',
      configureServer(server) {
        const room = `${base}interactive/`
        server.middlewares.use((request: { url?: string }, _response: unknown, next: () => void) => {
          const path = request.url?.split('?')[0] ?? ''
          if (path.startsWith(room) && !path.slice(room.length).includes('.')) request.url = `${room}index.html`
          next()
        })
      },
    }],
  }
})
