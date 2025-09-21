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
      entry: resolve(__dirname, 'src/server.ts'),
      formats: ['cjs'],
      fileName: 'server',
    },
    rollupOptions: {
      external: ['express', 'cors', 'helmet', 'docs-it-shared'],
      output: {
        entryFileNames: 'server.js',
      },
    },
    target: 'node18',
    minify: 'esbuild',
  },
  server: {
    port: 3001,
  },
});