import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  workers: 1,
  reporter: 'line',
  projects: [{ name: 'webkit', use: { ...devices['iPhone 13'], browserName: 'webkit' } }],
})
