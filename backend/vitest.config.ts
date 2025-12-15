import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['packages/*/src/**/*.{spec,test}.{ts,tsx}'],
    exclude: ['node_modules', 'dist', '.turbo', '.git']
  },
  resolve: {
    alias: {
      '@neoway/shared': resolve(__dirname, 'packages/shared/src/index.ts')
    }
  }
});
