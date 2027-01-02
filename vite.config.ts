/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { localizeSeoPlugin } from './vite.seo.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      localizeSeoPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'favicon.ico', 'favicon-32x32.png', 'og.png', 'apple-touch-icon.png'],
        manifest: {
          id: '/',
          name: 'Localize',
          short_name: 'Localize',
          description:
            'A browser-based JSON and YAML localization editor for developers. Locale data stays on your device.',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          background_color: '#F9F9F9',
          theme_color: '#FA5D19',
          lang: 'en',
          categories: ['productivity', 'developer'],
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-512x512-maskable.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,wasm,webmanifest}'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [
            /^\/sitemap\.xml$/,
            /^\/robots\.txt$/,
            /^\/llms\.txt$/,
            /^\/llms-full\.txt$/,
            /\.md$/,
            /^\/skills\//,
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        'brotli-wasm': path.resolve(
          __dirname,
          mode === 'test'
            ? 'node_modules/brotli-wasm/index.node.js'
            : 'node_modules/brotli-wasm/index.browser.js',
        ),
        ...(mode === 'test'
          ? {
              'json-url': path.resolve(__dirname, 'node_modules/json-url/dist/node/index.js'),
            }
          : {
              'json-url': path.resolve(
                __dirname,
                'node_modules/json-url/dist/browser/json-url-single.js',
              ),
            }),
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      include: ['tests/**/*.{test,spec}.ts', 'tests/**/*.{test,spec}.tsx'],
    },
  }
})
