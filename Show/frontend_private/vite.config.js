import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // écoute sur toutes les interfaces (0.0.0.0) pour accepter le tunnel
    port: 3000,
    strictPort: true, // évite qu'un autre port soit choisi silencieusement
    allowedHosts: ['.devtunnels.ms'], // autorise l'en-tête Host du domaine Dev Tunnels
    hmr: {
      protocol: 'wss',
      host: '3q1jxg38-5174.uks1.devtunnels.ms',
      clientPort: 443, // le navigateur se connecte au tunnel en HTTPS/WSS (port 443)
    },
  },
});