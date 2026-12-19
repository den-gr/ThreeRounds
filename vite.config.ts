// Vite build settings: Vue plugin, dev tools, the card pack index, the "@" import alias, the app
// version and the base path GitHub Pages serves the site from (TECHNICAL §10).
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { packIndexPlugin } from './vite-plugins/packIndex.plugin.ts'

// The site lives at https://den-gr.github.io/ThreeRounds/, so every asset URL needs this prefix.
// Change it here only; the PWA manifest (M7) will reuse it.
const REPO_NAME = 'ThreeRounds'

// package.json is the only source of the app version (TECHNICAL §10, App version).
const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  base: `/${REPO_NAME}/`,
  plugins: [vue(), vueDevTools(), packIndexPlugin()],
  define: {
    // Replaced by the version text everywhere in the app code (see src/config/app.config.ts).
    __APP_VERSION__: JSON.stringify(version),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
