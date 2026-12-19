// Vite build settings: Vue plugin, dev tools, the "@" import alias and the
// base path GitHub Pages serves the site from (TECHNICAL §10).
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// The site lives at https://den-gr.github.io/ThreeRounds/, so every asset URL needs this prefix.
// Change it here only; the PWA manifest (M7) will reuse it.
const REPO_NAME = 'ThreeRounds'

// https://vite.dev/config/
export default defineConfig({
  base: `/${REPO_NAME}/`,
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
