import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  use: { actionTimeout: 5000, baseURL: 'http://127.0.0.1:4311' },
  webServer: {
    command: 'node scripts/demo.mjs',
    url: 'http://127.0.0.1:4311',
    reuseExistingServer: false,
  },
});
