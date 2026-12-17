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
      includeAssets: ['favicon.svg', 'dibujos/**/*'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,woff2,png}'], maximumFileSizeToCacheInBytes: 5_000_000 },
      manifest: {
        name: NOMBRE_APP,
        short_name: NOMBRE_APP,
        lang: 'es',
        display: 'standalone',
        background_color: '#0D0C1D',
        theme_color: '#0D0C1D',
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
  server: { host: true },
  test: { environment: 'node' },
})
