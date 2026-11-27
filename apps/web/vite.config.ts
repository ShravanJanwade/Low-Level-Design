import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const root = import.meta.dirname;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
      '@content': path.resolve(root, '../../content'),
    },
  },
  server: {
    port: 5173,
    fs: { allow: [path.resolve(root, '../..')] },
  },
  build: {
    // The two big chunks load only when used: the workspace (about 4.1 MB, almost all Monaco) and the
    // full-text search index (about 3.6 MB). A Monaco chunk of its own was tried: a code-splitting
    // group takes shared dependencies along, so every page then preloaded the editor.
    chunkSizeWarningLimit: 4400,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', '../../content/**/*.test.ts'],
  },
});
