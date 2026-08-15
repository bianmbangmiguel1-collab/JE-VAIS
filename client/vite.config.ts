import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: false   // Active le Service Worker en développement
      },
      manifest: {
        name: "J'vais aussi - Livraison",
        short_name: "J'vais aussi",
        theme_color: "#E91E63",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" }
        ]
      }
    })
  ],
  server: {
    proxy: {
      '/images': 'http://localhost:3001'  // Redirige les requêtes d'images vers le backend
    }
  }
})