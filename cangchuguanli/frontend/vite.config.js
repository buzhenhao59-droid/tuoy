import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'

const backendTarget = process.env.VITE_BACKEND_URL || 'http://127.0.0.1:3002'

export default defineConfig({
  envDir: path.resolve(__dirname, '../..'),
  plugins: [vue()],
  server: {
    port: Number(process.env.VITE_PORT || 8002),
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/media': { target: backendTarget, changeOrigin: true },
    },
  },
})
