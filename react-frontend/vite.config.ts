import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(process.env.VITE_API_URL || 'http://localhost:8082')
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'primereact': ['primereact'],
          'primereact-icons': ['primeicons']
        }
      }
    }
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8082',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/students': {
        target: 'http://localhost:8082',
        changeOrigin: true
      },
      '/teachers': {
        target: 'http://localhost:8082',
        changeOrigin: true
      },
      '/staff': {
        target: 'http://localhost:8082',
        changeOrigin: true
      }
    }
  }
})
