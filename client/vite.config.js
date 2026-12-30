import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => {
  const serverDir = fileURLToPath(new URL('../server/', import.meta.url))
  const { PORT = '5000' } = loadEnv(mode, serverDir, 'PORT')
  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: '127.0.0.1',
      strictPort: true,
      proxy: { '/api': 'http://127.0.0.1:' + PORT }
    }
  }
})
