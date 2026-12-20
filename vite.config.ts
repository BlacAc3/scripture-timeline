import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // the three.js chunk (~270 KB gzip) is lazy-loaded only when 3D is on
  build: { chunkSizeWarningLimit: 1100 },
})
