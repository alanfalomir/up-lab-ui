import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/predict': 'http://127.0.0.1:5001',
      '/geocode': 'http://127.0.0.1:5001',
      '/health': 'http://127.0.0.1:5001',
    },
  },
})
