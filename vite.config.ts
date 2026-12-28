import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/implanty/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,webp,bin}'], maximumFileSizeToCacheInBytes: 12_000_000 },
      manifest: {
        name: 'Implanty',
        short_name: 'Implanty',
        description: 'Komponenty, momenty i wiertła dla systemów implantologicznych',
        lang: 'pl',
        display: 'standalone',
        theme_color: '#e9ecee',
        background_color: '#e9ecee',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
