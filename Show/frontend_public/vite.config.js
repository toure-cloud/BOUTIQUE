import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
  host: '0.0.0.0',
  port: 3000,
  strictPort: true,
  allowedHosts: true,   // Autoriser temporairement tous les hosts
  hmr: {
    protocol: 'wss',
    host: '3q1jxg38-3000.uks1.devtunnels.ms',
    clientPort: 443,
  },
},
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: ['.devtunnels.ms', 'localhost', '127.0.0.1'],
  },
})