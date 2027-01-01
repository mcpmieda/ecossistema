import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/student-portal/admin/*.postgres.ts', 'tests/admin-*.postgres.ts'],
    globalSetup: 'tests/student-portal/admin/server-roles-v1.ts',
    hookTimeout: 30_000,
    testTimeout: 15_000,
    fileParallelism: false,
  },
});
