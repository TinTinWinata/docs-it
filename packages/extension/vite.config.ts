import { defineConfig } from 'vite';
import { resolve } from 'path';
import chromeExtension from 'vite-plugin-chrome-extension';

export default defineConfig({
  plugins: [chromeExtension()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        entryFileNames: 'content/[name].js',
        chunkFileNames: 'content/[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
    target: 'es2022',
    minify: 'esbuild',
  },
});