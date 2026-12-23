import { defineConfig, devices } from '@playwright/test'

if (process.argv.some((a) => /^(-u|--update-snapshots)/.test(a))) throw new Error('Wzorce wyglądu zatwierdza tylko właściciel: npm run wzorce:zatwierdz')

export default defineConfig({
  testDir: 'e2e',
  // Wzorce powstają na Macu, a serwer GitHuba ma inne czcionki, więc wygląd porównujemy tylko lokalnie.
  testIgnore: process.env.CI ? '**/wyglad.spec.ts' : undefined,
  updateSnapshots: 'none',
  snapshotPathTemplate: 'e2e/wzorce/{arg}{ext}', // bez tolerancji: na długim ekranie zmieniona cyfra momentu to ułamek promila pikseli
  fullyParallel: true,
  workers: 2, // axe i PBKDF2 obciążają procesor; przy większej liczbie testy WebKit padają na limitach czasu
  use: { baseURL: 'http://localhost:4173/implanty/', trace: 'retain-on-failure', screenshot: 'only-on-failure', video: 'retain-on-failure', contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'chrome', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 17'] } },
  ],
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4173/implanty/', reuseExistingServer: !process.env.CI },
})
