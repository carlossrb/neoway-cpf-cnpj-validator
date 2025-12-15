import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{spec,test}.{ts,tsx}'],
    exclude: ['node_modules', 'dist', '.turbo', '.git'],
  },
  resolve: {
    alias: {
      '@modules': resolve(__dirname, 'src/modules'),
      '@config': resolve(__dirname, 'src/config'),
      '@filters': resolve(__dirname, 'src/filters'),
      '@neoway/shared': resolve(__dirname, '../../packages/shared/src/index.ts'),
    },
  },
})

