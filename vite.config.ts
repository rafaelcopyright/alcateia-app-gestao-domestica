import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), tailwindcss(), VitePWA({
    strategies: 'injectManifest', srcDir: 'src/pwa', filename: 'sw.ts', injectRegister: false,
    registerType: 'prompt', includeAssets: ['favicon.svg', 'icons/*.png', 'offline.html'],
    manifest: { id: '/', name: 'Alcateia — Gestão Doméstica', short_name: 'Alcateia', description: 'Compras, agenda e finanças para cuidar da casa juntos.', lang: 'pt-BR', start_url: '/compras', scope: '/', display: 'standalone', theme_color: '#285b48', background_color: '#f7f8f5', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] },
    injectManifest: { globPatterns: ['**/*.{js,css,png,svg,webmanifest}', 'offline.html'], globIgnores: ['index.html'], maximumFileSizeToCacheInBytes: 2_000_000 },
  })],
  build: { rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/, priority: 20 }, { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 10 }] } } } },
  server: { strictPort: true },
  preview: { strictPort: true },
})
