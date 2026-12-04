import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vite'

/** Builds the studio into screenshots-as-code's `dist/studio.js`, which the dev server of every SaC project serves. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${path.resolve(import.meta.dirname, 'src')}/` },
      {
        find: /^use-sync-external-store(\/shim(\/index|\/with-selector)?(\.js)?)?$/,
        replacement: path.resolve(import.meta.dirname, 'src/shims/use-sync-external-store.ts'),
      },
    ],
  },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: path.resolve(import.meta.dirname, '../screenshots-as-code/dist'),
    emptyOutDir: false,
    minify: false,
    lib: { entry: path.resolve(import.meta.dirname, 'src/main.tsx'), formats: ['es'], fileName: () => 'studio.js' },
    rolldownOptions: {
      external: [/^react(\/.*)?$/, /^react-dom(\/.*)?$/, 'virtual:sac/project'],
    },
  },
})
