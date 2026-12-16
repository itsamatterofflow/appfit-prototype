// Vite config: React plugin + Vitest settings.
// GitHub Pages serves the site from /appfit-prototype/, so that build sets BASE_PATH
// (see .github/workflows/pages.yml). Netlify and local dev serve from "/".
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
