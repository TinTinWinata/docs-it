import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    lib: {
      entry: resolve(__dirname, 'src/app.ts'),
      formats: ['cjs'],
      fileName: 'app',
    },
    rollupOptions: {
      external: ['express', 'cors', 'helmet', 'docs-it-shared'],
      output: {
        entryFileNames: 'app.js',
      },
    },
    target: 'node18',
    minify: 'esbuild',
  },
  server: {
    port: 3001,
  },
});