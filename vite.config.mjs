// React pages, moved over one at a time. Each file in frontend/react/pages/ is one page's
// script; it builds to public/assets/react/<name>.js, which the page's existing HTML loads
// with <script type="module">. The build output is committed, so deploys stay unchanged.
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const pagesDir = fileURLToPath(new URL('./frontend/react/pages/', import.meta.url));
const input = Object.fromEntries(
  readdirSync(pagesDir)
    .filter(file => /\.jsx?$/.test(file))
    .map(file => [file.replace(/\.jsx?$/, ''), pagesDir + file])
);

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  test: { environment: 'jsdom', include: ['tests/react/**/*.test.jsx'] },
  build: {
    outDir: 'public/assets/react',
    emptyOutDir: true,
    target: 'es2020',
    rolldownOptions: {
      input,
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'chunks/[name]-[hash][extname]'
      }
    }
  }
});
