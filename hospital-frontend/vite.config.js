import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Set base for GitHub Pages project site
const isCI = process.env.GITHUB_ACTIONS === 'true'
const base = isCI ? '/CICD_LABEXAM_HMS/' : '/'

export default defineConfig({
  plugins: [react()],
  base,
})
