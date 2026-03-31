import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const base = '/ultradian-rhythm-manager/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Serene Focus',
        short_name: 'Serene',
        description: 'An ultradian rhythm manager for deep focus and restorative breaks.',
        theme_color: '#0d1324',
        background_color: '#0d1324',
        display: 'standalone',
        start_url: base,
        icons: [
          {
            src: 'app-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: `${base}index.html`
      }
    })
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js'
  }
})
