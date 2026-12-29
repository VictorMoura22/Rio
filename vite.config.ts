import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// O site também é publicado num quadro isolado (sem CORS): script clássico e fontes embutidas funcionam nos dois casos.
const scriptClassico: Plugin = {
  name: 'script-classico',
  enforce: 'post',
  transformIndexHtml: html => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"'),
}

export default defineConfig({
  base: './',
  plugins: [react(), scriptClassico],
  build: {
    modulePreload: false,
    assetsInlineLimit: file => file.endsWith('.woff2'),
    rollupOptions: { output: { format: 'iife' } },
  },
})
