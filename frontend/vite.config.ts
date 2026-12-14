import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, todo lo que empiece con /api se reenvía al backend de Go.
    // Así el navegador cree que front y back están en el mismo origen y no hay problemas de CORS.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
