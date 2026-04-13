import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        '.next/',
        'coverage/',
        '**/*.config.js',
        '**/*.test.js',
      ],
    },
  },
  resolve: {
    alias: [
      { find: /^@\/backend\//, replacement: `${path.resolve(__dirname, './backend')}/` },
      { find: /^@\/features\//, replacement: `${path.resolve(__dirname, './src/features')}/` },
      { find: /^@\/shared\//, replacement: `${path.resolve(__dirname, './src/shared')}/` },
      { find: /^@\/lib\//, replacement: `${path.resolve(__dirname, './lib')}/` },
      { find: /^@\/components\//, replacement: `${path.resolve(__dirname, './components')}/` },
      { find: /^@\/pages\//, replacement: `${path.resolve(__dirname, './pages')}/` },
      { find: /^@\/styles\//, replacement: `${path.resolve(__dirname, './styles')}/` },
      { find: /^@\/public\//, replacement: `${path.resolve(__dirname, './public')}/` },
      { find: /^@\//, replacement: `${path.resolve(__dirname, './src')}/` },
    ],
  },
});
