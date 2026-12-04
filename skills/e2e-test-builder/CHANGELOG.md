# Changelog: e2e-test-builder

## [1.0.0] - 2026-12-04
### Added
- Skill baru: menyusun rencana dan file pengujian end-to-end lokal (UI, fitur, API, backend, database) untuk website di stack apa pun, berbasis Playwright.
- Rekomendasi lingkungan jalan: Docker Compose, mock API, campuran (backend dan database nyata, layanan eksternal di-mock), atau dev server dengan database lokal.
- Rekomendasi port khusus E2E dan skrip preflight (`templates/scripts/preflight.mjs`) untuk memeriksa port kosong dan identitas server sebelum tes atau pemeriksaan UI.
- Referensi: strategi database tes, verifikasi database, pola Playwright, matriks pengujian, port dan lingkungan.
- Template: konfigurasi Playwright, helper DB/auth/setup, docker-compose, env, TEST-PLAN, RUN-ENV, RUN-E2E, TEST-REPORT.
