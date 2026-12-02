import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,          // Échouer si le port 3000 est occupé, éviter de basculer silencieusement vers un autre port
    allowedHosts: ['localhost', '127.0.0.1'],
    // Ne pas configurer ws ou hmr, laisser Vite utiliser la valeur par défaut (ws://localhost:3000)
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: ['localhost', '127.0.0.1'],
  },
})