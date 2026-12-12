import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 55000,
  workers: 2,
  webServer: {
    command: 'node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3102',
    url: 'http://127.0.0.1:3102',
    timeout: 45000,
  },
  use: {
    baseURL: 'http://127.0.0.1:3102',
    viewport: { width: 1440, height: 900 },
  },
  projects: ['chrome', 'msedge'].map((channel) => ({
    name: channel,
    use: { channel },
  })),
})
