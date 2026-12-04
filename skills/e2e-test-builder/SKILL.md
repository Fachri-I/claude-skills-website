---
name: e2e-test-builder
description: Menyusun rencana dan file pengujian end-to-end (E2E) lokal untuk website di stack apa pun (UI, fitur, API, backend, database), serta merekomendasikan cara menjalankan live server (Docker Compose, mock API, atau campuran) dan port aman agar tidak bentrok. Menghasilkan TEST-PLAN.md, RUN-ENV.md, tes Playwright, skrip preflight, RUN-E2E.md, dan TEST-REPORT.md. Gunakan setiap kali user ingin menguji website menyeluruh, membuat tes E2E, QA otomatis, Playwright, cek data tersimpan di database, port bentrok, localhost tidak sesuai, atau jalankan live server dengan docker atau mock api, walaupun tidak menyebut kata skill. Also use for E2E test plans from a PRD, design plan, or schema, in any language and stack.
---

# E2E Test Builder

Skill ini menghasilkan **rencana tes dan file tes**. Skill tidak menjalankan tes sendiri: lingkungan chat tidak punya browser, jaringan, atau aplikasi yang berjalan. Eksekusi dilakukan agen coding (misalnya opencode) atau user di komputer lokal. Jangan pernah mengklaim tes sudah lolos jika belum ada laporan hasil dari eksekusi nyata.

## Prinsip

1. **Universal, bukan terkunci ke satu stack.** Semua hal spesifik stack (cara menjalankan app, jenis database, cara seed) ditanyakan atau dibaca dari dokumen, lalu ditaruh di satu tempat konfigurasi.
2. **Tiga lapis per aksi penting**: UI (apa yang terlihat) → API (respons dan status) → database (data benar-benar tersimpan). Tes yang hanya melihat UI tidak dianggap cukup untuk fitur yang menulis data.
3. **Jangan menebak** hal yang tidak ada di dokumen (port, akun tes, perintah seed, jenis DB). Tanyakan. Boleh menebak hanya bila keyakinan tinggi, dan nyatakan asumsinya.
4. **Database tes terpisah dari database development.** Tes tidak boleh menyentuh data asli.
5. **Server yang diuji harus terbukti benar.** Sebelum menguji atau menilai UI, jalankan preflight port dan verifikasi identitas server (lihat `references/port-and-env.md`). Klaim "UI sudah sesuai desain" tanpa bukti dari server yang terverifikasi dianggap belum terbukti.
6. **Tiap tes independen** dan bisa diulang: data awal dibuat lewat seed/reset, bukan bergantung pada tes lain.
7. **Bahasa mengikuti input user.** Dokumen output (TEST-PLAN, RUN-E2E, TEST-REPORT) memakai bahasa yang dipakai user. Nama file, kode, dan nama tes teknis tetap Inggris.

## Alur kerja

### Langkah 1: Kumpulkan input
Baca yang tersedia: PRD, design plan (daftar halaman, mis. P-xx), skema/ERD database, techstack, AGENTS.md atau task.md. Jika user hanya punya repo, baca struktur repo (package.json, router, skema migrasi).

### Langkah 2: Tanya hal yang belum jelas (maks. satu putaran, dikelompokkan)
Minimal pastikan:
- Cara menjalankan aplikasi lokal (perintah dan URL/port).
- Jenis database dan cara akses (connection string via env, bukan ditulis di file).
- Strategi database tes: lihat `references/test-db-strategy.md` dan tawarkan opsi (Docker Compose, database lokal terpisah, SQLite/in-memory).
- Peran pengguna dan akun tes (admin, user, tamu).
- Perintah seed/reset data yang sudah ada, atau perlu dibuatkan.
- Port apa saja yang sedang terpakai di mesin user (Docker, dev server lain). Jika tidak tahu, minta user/agen menjalankan preflight; jangan mengasumsikan port 3000 kosong.
- Ada layanan eksternal (pembayaran, email, OAuth)? Tentukan: di-mock atau memakai mode sandbox.

### Langkah 3: Rekomendasikan lingkungan jalan dan port
Baca `references/port-and-env.md`. Dari repo (package.json, Dockerfile, compose, migrasi, router API) putuskan mode: **Docker Compose**, **mock API**, **campuran** (backend dan DB nyata, hanya layanan eksternal di-mock), atau **dev server + DB lokal**. Lalu:
- Tetapkan blok port khusus E2E (hindari 3000, 3001, 5173, 8080, 5432, dan port populer lain) dan tulis dalam tabel port.
- Sertakan `templates/scripts/preflight.mjs` dan tambahkan permintaan penanda identitas aplikasi (mis. `/api/health`) ke TEST-PLAN.md.
- Hasilkan `RUN-ENV.md` dari `templates/RUN-ENV.template.md`.
- Jelaskan batas mode mock: tidak menguji backend dan database, dan tandai tes yang hanya valid di mode nyata.

### Langkah 4: Buat matriks pengujian
Gunakan `references/test-matrix.md`. Petakan tiap fitur PRD ke lapisan UI, API, DB, peran pengguna, dan prioritas (P0 jalur kritis, P1 penting, P2 pelengkap).

### Langkah 5: Tulis TEST-PLAN.md
Per fitur dan per halaman: ID tes, prasyarat data, langkah, hasil yang diharapkan di UI/API/DB, kasus gagal (input salah, akses tanpa izin, data kosong). Setiap tes menyebut ID fitur PRD dan halaman terkait agar bisa ditelusuri.

### Langkah 6: Hasilkan file tes
Pakai `references/playwright-patterns.md` dan `references/db-verification.md`. Tambahkan satu spec smoke `specs/00-identity.spec.ts` yang memastikan server di `baseURL` adalah aplikasi yang benar sebelum spec lain berjalan. Struktur keluaran:

```
tests/e2e/
├── playwright.config.ts        (dari templates/)
├── helpers/
│   ├── db.ts                   (adapter DB sesuai stack, dari templates/)
│   ├── auth.ts                 (login per peran, simpan storageState)
│   └── seed.ts                 (memanggil perintah seed/reset proyek)
├── scripts/
│   └── preflight.mjs           (cek port kosong dan identitas server)
├── fixtures/                   (data uji)
├── specs/
│   ├── auth.spec.ts
│   ├── <fitur>.spec.ts         (satu spec per fitur)
│   ├── access-control.spec.ts  (cek akses per peran)
│   └── ui-visual.spec.ts       (responsif dan screenshot)
└── .env.test.example
```

Aturan penulisan tes:
- Selector memakai `getByRole`, `getByLabel`, `getByText`, atau `data-testid`; hindari class CSS atau XPath rapuh. Jika `data-testid` belum ada, daftarkan sebagai **permintaan perubahan kode** di TEST-PLAN.md.
- Tunggu kondisi (auto-wait dan `expect`), jangan `waitForTimeout` tetap.
- Tidak ada kredensial asli di file; semua lewat `.env.test`.
- Tiap fitur penulis data: setelah aksi UI, tunggu respons API (`page.waitForResponse`) lalu verifikasi baris di DB lewat helper.

### Langkah 7: Hasilkan RUN-E2E.md
Isi dari `templates/RUN-E2E.template.md`: prasyarat, instalasi, cara menyalakan database tes, perintah seed, perintah menjalankan semua tes atau satu fitur, cara membuka laporan HTML, dan cara debugging (`--ui`, `--debug`, trace).

### Langkah 8: Siapkan format laporan dan loop perbaikan
Minta user/agen menjalankan tes lalu menempelkan ringkasan hasil. Format TEST-REPORT.md ada di `templates/TEST-REPORT.template.md`. Jika ada tes gagal, klasifikasikan penyebabnya:
- **Bug aplikasi** → buat tugas perbaikan kode (beserta file dan fitur terkait).
- **Tes rapuh/salah** → revisi tes.
- **Data/lingkungan** → perbaiki seed atau konfigurasi.
Jangan mengubah tes hanya agar lolos jika penyebabnya bug aplikasi.

### Langkah 9: Restore point
Untuk pekerjaan panjang, akhiri setiap respons dengan blok "Restore point" kumulatif: input yang sudah dikumpulkan, keputusan (stack, strategi DB, peran, mock), file yang sudah dibuat, status tiap tahap, dan langkah berikutnya, sehingga pekerjaan bisa dilanjutkan di akun Claude lain tanpa menyalin seluruh chat.

## Cakupan pengujian minimum

| Area | Yang dicek |
|---|---|
| Fitur/alur | Jalur kritis PRD dari awal sampai akhir (daftar, login, aksi utama, logout) |
| UI | Elemen kunci tampil, validasi form, pesan error, status loading dan kosong, responsif (mobile dan desktop) |
| API/backend | Status code, bentuk respons, validasi input, respons untuk tidak terautentikasi dan tidak berizin |
| Database | Data tersimpan, berubah, atau terhapus sesuai aksi; relasi dan constraint; tidak ada data bocor antar pengguna |
| Keamanan dasar | Akses halaman/endpoint terlarang ditolak, input berbahaya tidak merusak halaman |
| Aksesibilitas (opsional) | Pemeriksaan axe-core pada halaman utama |
| Performa (opsional) | Lighthouse pada halaman utama |

## Batasan yang harus dijelaskan ke user
- Tes ditulis tanpa bisa dijalankan di chat; kualitas terbukti setelah dijalankan lokal. Gunakan loop perbaikan di Langkah 8.
- Aplikasi mobile native butuh alat lain (Appium, Maestro); skill ini fokus ke website.
- Visual regression butuh baseline pertama: tes pertama membuat screenshot acuan, bukan menguji.
