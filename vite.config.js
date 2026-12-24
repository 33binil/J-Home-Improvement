import { globSync } from 'node:fs'
import { defineConfig, version } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      input: globSync(['*.html', '{shop,services,renovations,about,contact,cart,order}/**/*.html']),
    },
  },
  define: { __VITE_VERSION__: JSON.stringify(version) },
})
