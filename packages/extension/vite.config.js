import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        background: resolve(__dirname, 'src/background/background.js'),
        content: resolve(__dirname, 'src/content/content.js'),
        options: resolve(__dirname, 'src/options/options.html'),
        welcome: resolve(__dirname, 'src/welcome.html'),
        sidepanel: resolve(__dirname, 'src/sidepanel/sidepanel.html')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'background') return 'background/background.js';
          if (chunkInfo.name === 'content') return 'content/content.js';
          if (chunkInfo.name === 'options') return 'options/options.js';
          if (chunkInfo.name === 'sidepanel') return 'sidepanel/sidepanel.js';
          if (chunkInfo.name === 'welcome') return 'welcome.js';
          return '[name].js';
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          let extType = assetInfo.name.split('.').pop();
          if (extType === 'css') {
            if (info.includes('sidepanel')) return 'sidepanel/sidepanel.css';
            if (info.includes('options')) return 'options/options.css';
          }
          return 'assets/[name]-[hash].[ext]';
        }
      }
    },
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1000
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@/shared': resolve(__dirname, 'src/shared'),
      '@/assets': resolve(__dirname, 'src/assets')
    }
  },
  server: {
    port: 3000,
    strictPort: true,
    hmr: {
      port: 3000
    }
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development')
  }
});