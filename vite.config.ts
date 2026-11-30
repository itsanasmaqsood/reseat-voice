import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' keeps the build portable across Vercel, Netlify Drop, GitHub Pages
// and any static host, so the public demo link never breaks on a subpath.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
