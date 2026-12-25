import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    proxy: {
      '/activity': 'http://127.0.0.1:8025',
      '/ask': 'http://127.0.0.1:8025',
      '/decide': 'http://127.0.0.1:8025',
      '/review': 'http://127.0.0.1:8025',
      '/prove': 'http://127.0.0.1:8025',
      '/check': 'http://127.0.0.1:8026',
      '/health': 'http://127.0.0.1:8025',
      '/parts': 'http://127.0.0.1:8026',
      '/registry': 'http://127.0.0.1:8026',
    },
  },
})
