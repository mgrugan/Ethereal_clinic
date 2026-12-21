import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GITHUB_PAGES=1 builds the static preview served at /Ethereal_clinic/
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/Ethereal_clinic/' : '/',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:8787' } },
})
