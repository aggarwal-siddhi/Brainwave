import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/game': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
