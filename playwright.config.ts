import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 2, // axe i PBKDF2 obciążają procesor; przy większej liczbie testy WebKit padają na limitach czasu
  use: { baseURL: 'http://localhost:4173/implanty/', trace: 'retain-on-failure', screenshot: 'only-on-failure', video: 'retain-on-failure', contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'chrome', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 17'] } },
  ],
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4173/implanty/', reuseExistingServer: !process.env.CI },
})
