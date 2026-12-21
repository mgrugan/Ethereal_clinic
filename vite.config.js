import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const config = {
  // GITHUB_PAGES=1 builds the static preview served at /Ethereal_clinic/
  base: process.env.GITHUB_PAGES ? '/Ethereal_clinic/' : '/',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:8787' } },
}

export default defineConfig(({ mode }) => {
  // Safety check: anything named VITE_* is copied into the public browser
  // code. Refuse to build if the fal key (or anything secret-looking) is
  // exposed that way. The key belongs only in FAL_KEY, read by the server.
  const env = loadEnv(mode, process.cwd(), '')
  const falKey = env.FAL_KEY
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith('VITE_')) continue
    if (/KEY|SECRET|TOKEN|PASSWORD|FAL/i.test(name) || (falKey && value.includes(falKey))) {
      throw new Error(`${name} would put a secret into the public site. Remove it; the server reads FAL_KEY itself.`)
    }
  }
  return config
})
