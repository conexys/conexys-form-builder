import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@conexys/form-builder-schema': fileURLToPath(new URL('../schema/src/index.ts', import.meta.url)),
    },
  },
})
