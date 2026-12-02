import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The live site is served from https://jedijacobevans-ux.github.io/dharma-diary/
  // so built files must be linked from /dharma-diary/. Local dev is unaffected.
  base: process.env.GITHUB_PAGES ? '/dharma-diary/' : '/',
})
