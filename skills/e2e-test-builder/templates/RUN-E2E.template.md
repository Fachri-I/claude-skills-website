# Menjalankan Tes E2E

## Prasyarat
- Node.js, dan Docker (jika memakai Docker Compose) atau database lokal `_test`.

## Instalasi
```bash
npm i -D @playwright/test dotenv <paket-driver-db> @axe-core/playwright
npx playwright install
cp tests/e2e/.env.test.example tests/e2e/.env.test
```

## Database tes
- Docker: `docker compose -f docker-compose.test.yml up -d --wait`
- Lokal: pastikan database `<nama>_test` ada dan `TEST_DATABASE_URL` menunjuk ke sana.

## Sebelum menjalankan (wajib)
```bash
node scripts/preflight.mjs before   # semua port E2E harus kosong
# nyalakan DB dan aplikasi di port E2E (lihat RUN-ENV.md)
node scripts/preflight.mjs verify   # harus OK sebelum tes atau pemeriksaan UI
```

## Menjalankan
```bash
npx playwright test                       # semua tes
npx playwright test specs/<fitur>.spec.ts # satu fitur
npx playwright test --ui                  # mode interaktif
npx playwright test --debug               # debug langkah demi langkah
npx playwright show-report                # buka laporan HTML
```

## Setelah selesai
- Matikan DB Docker: `docker compose -f docker-compose.test.yml down -v`
- Tempel ringkasan hasil ke chat untuk dibuatkan TEST-REPORT.md dan analisis kegagalan.
