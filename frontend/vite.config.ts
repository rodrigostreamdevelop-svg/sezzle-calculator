import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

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
  test: {
    // jsdom simula un navegador (document, window) dentro de Node.
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
    },
  },
})
