# Strategi Database Tes

Pilih satu strategi bersama user. Aturan wajib untuk semuanya: **database tes terpisah dari development**, nama database/file eksplisit berakhiran `_test`, dan skrip reset menolak berjalan jika connection string tidak mengandung `test`.

## Perbandingan

| | Docker Compose | Database lokal terpisah | SQLite / in-memory |
|---|---|---|---|
| Isolasi | Sangat baik: kontainer sendiri, mudah dibuang | Sedang: berbagi server DB dengan development | Sangat baik: file/memori sendiri |
| Kesamaan dengan produksi | Tinggi (versi DB sama) | Tinggi jika versi sama | Rendah jika produksi bukan SQLite |
| Setup awal | Butuh Docker terpasang | Cukup buat database baru | Hampir nol |
| Konsistensi antar mesin/tim/CI | Sangat baik | Bergantung konfigurasi tiap mesin | Baik |
| Reset | `docker compose down -v` lalu naik lagi | Drop/recreate atau truncate | Hapus file |
| Risiko merusak data dev | Sangat rendah | Ada, jika salah arah koneksi | Sangat rendah |
| Beban mesin | Lebih berat (RAM/disk) | Ringan | Paling ringan |

## Kapan memilih apa
- **Docker Compose**: default yang disarankan jika Docker tersedia dan produksi memakai Postgres/MySQL/MongoDB. Terbaik untuk konsistensi dan CI.
- **Database lokal terpisah**: jika Docker tidak bisa dipasang atau mesin terbatas. Buat database/skema khusus tes dan pakai guard `_test`.
- **SQLite/in-memory**: hanya bila aplikasi memang memakai SQLite atau ORM-nya benar-benar setara di SQLite. Jangan dipakai bila produksi memakai fitur khusus (JSONB, trigger, tipe enum, full-text) karena hasil tes bisa menyesatkan.

## Template docker-compose.test.yml (pilih blok sesuai DB)

```yaml
services:
  db:
    image: postgres:16            # ganti: mysql:8 / mongo:7 sesuai stack
    environment:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: app_test
    ports: ["54329:5432"]         # port tidak bentrok dengan DB dev
    tmpfs: ["/var/lib/postgresql/data"]   # data di memori, cepat dan otomatis bersih
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test -d app_test"]
      interval: 2s
      retries: 20
```

Skill menanyakan versi DB produksi agar `image` cocok. Jangan menebak versi.

## Alur reset yang diminta di RUN-E2E.md
1. Nyalakan DB tes (compose up --wait, atau pastikan DB lokal `_test` hidup).
2. Jalankan migrasi pada DB tes.
3. Seed data dasar (peran, akun tes, data referensi).
4. Sebelum tiap spec/tes yang mengubah data: reset ke seed (truncate + seed ulang, atau transaksi yang di-rollback).
