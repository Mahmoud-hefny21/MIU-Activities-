// Used by Vitest (npm run test:react). The site itself builds with
// scripts/react-site/build.mjs (npm run build:react), from frontend/react/site/**/*.jsx.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', include: ['tests/react/**/*.test.jsx'] }
});
