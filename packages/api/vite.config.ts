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
      external: [
        'express', 
        'cors', 
        'helmet', 
        'docs-it-shared',
        // Node.js built-in modules
        'path',
        'fs',
        'os',
        'crypto',
        'util',
        'stream',
        'events',
        'http',
        'https',
        'url',
        'querystring',
        'child_process',
        'cluster',
        'dgram',
        'net',
        'tls',
        'zlib',
        'readline',
        'repl',
        'vm',
        'worker_threads',
        'perf_hooks',
        'async_hooks',
        'buffer',
        'process',
        'timers',
        'tty',
        'v8',
        'assert',
        'constants',
        'domain',
        'punycode',
        'string_decoder',
        'sys',
        'freelist',
        'smalloc',
        'mongoose',
        'jsonwebtoken',
        'bcryptjs',
        'winston',
        'joi',
        'amqplib',
        'redis',
        'aws-sdk',
        'dotenv'
      ],
      output: {
        entryFileNames: 'server.js',
      },
    },
    target: 'node18',
    minify: false, // Disable minification to avoid bundling issues
  },
  server: {
    port: 3001,
  },
});