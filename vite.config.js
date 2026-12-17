import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

const configuredBasePath = process.env.VITE_BASE_PATH || '/'
const basePath = configuredBasePath.endsWith('/')
  ? configuredBasePath
  : `${configuredBasePath}/`

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        id: basePath,
        name: 'Mancauno',
        short_name: 'Mancauno',
        description: 'Find a match, join a team, or organise your own.',
        theme_color: '#e36414',
        background_color: '#ffffff',
        lang: 'en',
        display: 'standalone',
        scope: basePath,
        start_url: basePath,
        icons: [
          {
            src: `${basePath}pwa-192x192.png`,
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: `${basePath}pwa-512x512.png`,
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: `${basePath}pwa-512x512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{css,html,ico,png,svg,woff2,js}'],
        navigateFallbackDenylist: [/^\/rest\/v1\//, /^\/auth\/v1\//],
        runtimeCaching: [],
      },
    }),
  ],
})
