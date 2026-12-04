import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

// Isi dua nilai ini dari jawaban user (jangan ditebak):
const APP_PORT = process.env.E2E_APP_PORT ?? '3100';   // hindari 3000/5173/8080 (sering bentrok)
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${APP_PORT}`;
// Perintah harus memakai port E2E, mis. `npm run dev -- -p 3100` atau `PORT=3100 npm run dev`
const START_COMMAND = process.env.E2E_START_COMMAND ?? `PORT=${APP_PORT} npm run dev`;

export default defineConfig({
  testDir: './specs',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,          // aktifkan hanya jika tiap tes punya data terisolasi
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './helpers/global-setup.ts',   // migrasi + seed DB tes
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: START_COMMAND,
    url: BASE_URL,
    // Default MATI: jika port sudah dipakai, tes berhenti dengan error, bukan diam-diam memakai server yang salah.
    reuseExistingServer: process.env.E2E_REUSE_SERVER === '1',
    timeout: 120_000,
    env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? '', NODE_ENV: 'test' },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit',  use: { ...devices['Desktop Safari'] } },
  ],
});
