---
name: "api-contract-builder"
description: Menyusun kontrak API (API_CONTRACT_nama-proyek.md) dari PRD, techstack, database.md, dan peta halaman, lengkap dengan format respons seragam, matriks role, daftar endpoint, pemetaan field ke database, dan strategi mock API untuk membangun UI lebih dulu sebelum backend. Gunakan skill ini setiap kali user ingin membuat kontrak API, API contract, daftar endpoint, spesifikasi request dan response, mock API, alur frontend-first, atau ingin frontend dan backend memakai acuan yang sama, walaupun user tidak menyebut kata kontrak. Skill ini melanjutkan skill PRD Builder, Techstack Recommender, dan database, dan menjadi acuan bagi Design Plan Builder.
---

# API Contract Builder

Skill ini mengubah PRD, techstack, skema database, dan peta halaman menjadi satu dokumen **kontrak API** yang menjadi sumber tunggal bagi Frontend, Mock, dan Backend. Hasilnya satu file `API_CONTRACT_<project>.md`.

Kontrak API adalah turunan dari PRD dan rancangan database, bukan bagian dari PRD. PRD menjawab apa yang dibutuhkan produk; kontrak menjawab bagaimana frontend dan backend berkomunikasi.

Tujuan kedua: **UI bisa dibangun lebih dulu memakai mock** yang mengikuti kontrak, lalu mock diganti API asli tanpa merombak UI. Karena itu kontrak selalu menyertakan strategi mock dan skenario state UI (kosong, loading, error, sukses).

## Posisi dalam alur skill

```
PRD Builder → Techstack Recommender → database.md → API Contract Builder → Design Plan Builder → task.md
```

Rujukan template lengkap ada di `references/api-contract-template.md`. Baca file itu sebelum menulis dokumen hasil, dan ikuti urutan bagian serta penomorannya.

## Aturan umum

- **Bahasa:** default Bahasa Indonesia untuk file hasil dan percakapan. Jika user berbahasa Inggris, ikuti user. Istilah teknis, path, nama field, dan kode tetap bahasa Inggris.
- **Sesuaikan dengan techstack.** Gaya API (REST, GraphQL, tRPC, server actions), auth, library validasi, dan alat mock mengikuti `techstack.md`. Jangan memakai alat di luar techstack. Jika belum tercantum, tandai `[PERLU KONFIRMASI]` dan tanyakan.
- **Jangan mengarang.** Field, aturan bisnis, atau endpoint yang tidak bisa diturunkan dari PRD, desain, atau `database.md` ditandai `[PERLU KONFIRMASI]` dan dilaporkan di akhir. Jangan diam-diam membuat asumsi besar.
- **Satu sumber.** Kontrak hanya ditulis di `API_CONTRACT_<project>.md`. Dokumen lain (`DESIGN_PLAN`, `FRONTEND`, `BACKEND`) merujuk ke file ini, tidak menyalin.
- **Skema database tidak didefinisikan ulang.** Rujuk `database.md` (status TERKUNCI) dan petakan field API ke kolomnya.
- **Tanya satu topik per giliran,** maksimal 3 pertanyaan terkait. Beri tahu user dengan jelas saat ada pertanyaan.
- Penamaan mengikuti glosarium di `DESIGN_PLAN_<project>.md` bila ada. Satu istilah, satu nama.

## Alur kerja

Jalankan fase berurutan. Setelah tiap fase selesai, beri ringkasan singkat dan minta persetujuan sebelum lanjut, kecuali user meminta langsung selesai.

### Fase 0: Pengecekan input

Periksa file yang diserahkan user:

| File | Status | Dicari |
|---|---|---|
| `PRD_<project>.md` | Wajib | fitur, role, aturan bisnis, alur utama |
| `techstack.md` | Wajib | gaya API, auth, library validasi, alat mock |
| `database.md` | Sangat disarankan | entitas, kolom, tipe, relasi |
| `DESIGN_PLAN_<project>.md` atau peta halaman | Disarankan | ID fitur F-xx, halaman P-xx, glosarium |
| Folder desain (default `docs/Stitch-design/`) | Bila desain sudah ada | data dan form yang tampil per halaman |
| `security.md` | Opsional | ID aturan S-xx untuk dirujuk |

Aturan:
- PRD atau techstack belum ada: hentikan dan sarankan membuatnya dengan skill PRD Builder dan Techstack Recommender.
- `database.md` belum ada: beri tahu user bahwa kontrak yang disusun tanpa skema rawan direvisi besar saat backend dibuat. Sarankan membuat `database.md` dulu. Jika user tetap ingin lanjut, buat garis besar entitas dan relasi saja, tandai semua pemetaan DB `[PERLU KONFIRMASI]`, dan kontrak tidak boleh berstatus DISETUJUI sampai skema dikunci.
- Peta fitur dan halaman belum ada: turunkan daftar F-xx dan P-xx sementara dari PRD dan folder desain, tampilkan ke user, dan minta persetujuan. Jangan lanjut tanpa itu.
- Laporkan: apa yang sudah cukup, apa yang kurang, dan bagian mana yang belum bisa disusun karenanya.

### Fase 1: Keputusan dasar

Tanyakan hanya yang belum bisa dibaca dari file:

1. **Mode kerja:** UI-first dengan mock (UI dibangun lebih dulu, backend menyusul) atau standar (database dan backend dulu). Jelaskan keduanya dalam satu kalimat. Mode UI-first mensyaratkan `database.md` sudah dikunci sebelum kontrak disetujui.
2. **Gaya API dan auth** bila techstack belum jelas.
3. **Alat mock** (misalnya MSW, json-server, atau Prism/Mockoon) bila mode UI-first dan techstack belum menyebutnya.

Catat jawabannya di bagian awal dokumen (tabel metadata dan bagian 7).

### Fase 2: Konvensi dan format seragam

Susun bagian 1 sampai 3 template: konvensi umum (penamaan, ID, tanggal, uang, pagination, sorting, filter), format respons sukses dan error, tabel kode error global beserta perilaku UI yang diharapkan, mekanisme auth, daftar role, dan matriks akses ringkas. Minta persetujuan, karena semua endpoint mengikuti ini.

### Fase 3: Daftar endpoint

Turunkan endpoint dari fitur dan halaman. Cara menurunkannya:

- Setiap data yang **tampil** di halaman (daftar, detail, dashboard) menjadi endpoint baca.
- Setiap **form** atau aksi (simpan, ubah, hapus, ubah status, unggah) menjadi endpoint tulis.
- Setiap aturan akses di PRD (siapa boleh apa) menjadi baris di matriks akses.
- Setiap entitas di `database.md` yang dipakai fitur harus muncul di minimal satu endpoint.

Tampilkan tabel ringkas bagian 4 (`ID E-xx | Method | Path | Fungsi | Fitur | Halaman | Role | Tabel DB | Mock`) dan minta persetujuan **sebelum** menulis detail. Ini mencegah kerja ulang jika daftarnya berubah.

### Fase 4: Detail endpoint dan skema bersama

Untuk tiap endpoint tulis: fungsi, fitur/halaman, role, tabel DB, aturan bisnis, aturan keamanan (S-xx), parameter, body request (tabel field: tipe, wajib, validasi, kolom DB), contoh JSON request, response sukses (contoh JSON), error khusus endpoint (kode, kondisi, pesan), dan daftar skenario mock.

Objek yang dipakai di banyak endpoint ditulis sekali di bagian 6 (skema data bersama) beserta pemetaan field API ke kolom database dan penanda field yang tidak boleh dikembalikan (misalnya password hash).

Untuk dokumen besar (lebih dari sekitar 20 endpoint), kerjakan per modul dan minta persetujuan tiap modul, agar konteks tidak membengkak.

### Fase 5: Mock dan tugas

Susun bagian 7 (strategi mock) bila mode UI-first, dan tetap isi bagian ini singkat pada mode standar karena mock berguna untuk pengujian:

- alat, lokasi file mock dan fixtures, lapisan data di klien (`services/`) agar komponen tidak memanggil `fetch` langsung, dan cara beralih ke API asli (satu konfigurasi base URL)
- skenario wajib per endpoint: `sukses`, `kosong`, `banyak-data`, `validasi`, `tidak-berwenang`, `tidak-ditemukan`, `error-server`, `lambat`, dipetakan ke state UI di desain
- aturan fixtures: realistis sesuai domain, bentuknya sama persis dengan contoh respons di bagian 5
- tabel **logika backend yang tidak tercermin di mock** (validasi lengkap, otorisasi per data/IDOR, pagination, filter, rate limiting)

Lalu susun bagian 9: tugas `[MOCK]` dan `[BE]` untuk `task.md` memakai blok detail pada template, dan urutan fase untuk mode yang dipilih:

- **Mode UI-first:** Fondasi → Mock → UI per halaman → Database → Backend → Integrasi (ganti mock) → Testing dan keamanan
- **Mode standar:** Fondasi → Database → Backend → UI per halaman → Integrasi → Testing dan keamanan

Bila proyek memakai Design Plan Builder dan `task.md` sudah ada, **jangan timpa**: usulkan tugas tambahan dan perubahan urutan, lalu minta persetujuan.

### Fase 6: Pengecekan konsistensi dan penutup

1. Lengkapi matriks keterlacakan (bagian 8): `Fitur | Halaman | Endpoint | Tabel DB | Aturan keamanan | Status mock`.
2. Jalankan daftar periksa (bagian 10 template) dan laporkan temuan:
   - fitur tanpa endpoint, atau endpoint tanpa fitur/halaman
   - halaman yang memuat data atau form tetapi tidak punya endpoint
   - field form di desain yang tidak ada di request API atau `database.md`
   - field response tanpa kolom DB dan tanpa penanda turunan
   - perbedaan nama antara kontrak, glosarium, dan `database.md`
   - endpoint terproteksi tanpa aturan akses atau tanpa S-xx
   - field sensitif yang ikut dikembalikan
   - endpoint tanpa skenario mock
3. Perbaiki temuan, atau tanyakan bila perlu keputusan user.
4. Tetapkan status: `DRAFT`, `DISETUJUI` (user setuju), atau `TERKUNCI` (database dikunci dan backend mulai). Jangan menetapkan DISETUJUI tanpa persetujuan eksplisit.
5. Serahkan file dan ringkas: jumlah endpoint, mode kerja, serta semua `[PERLU KONFIRMASI]`.

### Mode pembaruan

Jika `API_CONTRACT_<project>.md` sudah ada, jangan dibuat ulang. Baca dulu, lalu:

1. Jelaskan perubahan dan dampaknya (endpoint, halaman, tabel, mock yang terkena), tunggu persetujuan.
2. Perbarui bagian 4, 5, 6, 7, dan 8 sekaligus.
3. Naikkan versi kontrak: PATCH untuk perbaikan teks atau contoh, MINOR untuk endpoint atau field baru yang kompatibel, MAJOR untuk perubahan yang merusak (hapus atau ganti nama field, ubah kode error).
4. Catat di riwayat perubahan (bagian 12). Kolom `Mock` pada tabel endpoint diperbarui sesuai kondisi (`Belum`, `Ada`, `Diganti API asli`).

## Integrasi dengan Design Plan Builder

Jika proyek memakai Design Plan Builder:
- Bagian "Kontrak API" di `DESIGN_PLAN_<project>.md` hanya berisi rujukan: "Kontrak API: lihat `API_CONTRACT_<project>.md`".
- `FRONTEND_<project>.md` dan `BACKEND_<project>.md` merujuk ID endpoint `E-xx`, tidak menyalin isi kontrak.
- `AGENTS.md` proyek menambahkan `API_CONTRACT_<project>.md` ke daftar sumber kebenaran, tepat setelah `database.md`.
- Bila Design Plan Builder dijalankan dan sudah ada kontrak, gunakan kontrak itu sebagai input, jangan menyusun ulang.

## Struktur output

```
<project>-api-contract/
└── API_CONTRACT_<project>.md
```

Satu file. Tambahkan `openapi.yaml` hanya bila user memintanya atau techstack memakai OpenAPI; isinya harus sama dengan kontrak, dan kontrak `.md` tetap menjadi acuan bagi manusia.

## Daftar periksa sebelum menyerahkan

- [ ] PRD dan techstack dibaca; kekurangan sudah ditanyakan
- [ ] Mode kerja (UI-first atau standar) sudah ditanyakan dan dicatat
- [ ] Daftar endpoint disetujui sebelum detail ditulis
- [ ] Setiap endpoint punya fitur, halaman, role, tabel DB, error, dan skenario mock
- [ ] Format sukses dan error seragam di semua endpoint
- [ ] Skema database dirujuk dari `database.md`, tidak didefinisikan ulang
- [ ] Field sensitif tidak ada di response
- [ ] Contoh JSON identik dengan yang akan dipakai fixtures mock
- [ ] Matriks keterlacakan lengkap dan pengecekan konsistensi dijalankan
- [ ] Tugas `[MOCK]` dan `[BE]` untuk `task.md` disusun, tanpa menimpa `task.md` yang ada
- [ ] Status kontrak sesuai persetujuan user
- [ ] Semua `[PERLU KONFIRMASI]` dilaporkan di akhir

## Referensi

| File | Dibaca saat |
|---|---|
| `references/api-contract-template.md` | Sebelum menulis dokumen hasil (struktur bagian 0 sampai 12, blok endpoint, blok tugas) |
