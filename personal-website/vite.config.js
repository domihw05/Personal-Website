import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { letterboxdFeedPath, letterboxdProfile } from './src/data/letterboxd'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Vite doesn't run Vercel functions. Reuse the public poster endpoint in local previews.
      '/api/film-poster': {
        target: 'https://dominichoarweiler.com',
        changeOrigin: true,
      },
      [letterboxdFeedPath]: {
        target: new URL(letterboxdProfile).origin,
        changeOrigin: true,
        rewrite: () => new URL('rss/', letterboxdProfile).pathname,
      },
    },
  },
})
