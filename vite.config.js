import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/users': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/agent': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/technicien': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/notifications': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/files': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/profile-pictures': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    }
  }
})