import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // Testcontainers pulls and boots a real Postgres image. The first run on a
    // cold machine downloads ~150 MB, so the default 5s timeout is useless here.
    testTimeout: 180_000,
    hookTimeout: 180_000,
    // Containers are expensive; do not race several suites for ports and CPU.
    fileParallelism: false,
  },
})
