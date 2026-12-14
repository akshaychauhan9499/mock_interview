import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves this project from /mock_interview/.
export default defineConfig({
  base: '/mock_interview/',
  plugins: [react()],
})
