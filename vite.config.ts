import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base: the build works at a domain root and in a sub-folder
  // such as https://raxdev-apps.github.io/looloot/ without changes.
  base: './',
  plugins: [react(), tailwindcss()],
  server: { host: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
