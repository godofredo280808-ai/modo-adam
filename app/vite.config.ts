/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { NOMBRE_APP } from './src/config.ts'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icono.svg', 'apple-touch-icon.png', 'dibujos/**/*'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,woff2,png}'], maximumFileSizeToCacheInBytes: 5_000_000 },
      manifest: {
        name: NOMBRE_APP,
        short_name: NOMBRE_APP,
        lang: 'es',
        display: 'standalone',
        background_color: '#0D0C1D',
        theme_color: '#0D0C1D',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        start_url: './',
        scope: './',
      },
    }),
  ],
  server: { host: true },
  test: { environment: 'node' },
})
