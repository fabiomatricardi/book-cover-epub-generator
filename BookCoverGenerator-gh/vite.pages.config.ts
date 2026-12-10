import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * GitHub Pages build.
 *
 * Kept in BookCoverGenerator-gh/ so the local app (vite.config.ts + start.ps1)
 * is untouched. Run from the repository root with:
 *
 *   npm run build:pages
 *
 * `base: './'` makes the app work at any sub-path, i.e.
 * https://<user>.github.io/<repo>/
 */
export default defineConfig({
  base: './',
  plugins: [react()],
  envDir: 'BookCoverGenerator-gh',
  publicDir: 'BookCoverGenerator-gh/public',
  build: {
    outDir: 'BookCoverGenerator-gh/dist',
    emptyOutDir: true,
  },
})
