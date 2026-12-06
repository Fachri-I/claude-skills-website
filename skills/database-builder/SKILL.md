---
name: "database-builder"
description: Menyusun rancangan database website atau aplikasi dalam satu file database.md dari PRD dan techstack: daftar entitas, relasi dan ERD Mermaid, detail tabel (kolom, tipe, constraint, index), enum dan status, keamanan data (kolom sensitif, kepemilikan data untuk mencegah IDOR, soft delete, audit), seed data, urutan migrasi, dan tugas DB untuk task.md. Gunakan skill ini setiap kali user ingin merancang database, skema tabel, ERD, relasi antar tabel, atau membuat database.md, atau saat API Contract Builder dan Design Plan Builder membutuhkan skema yang terkunci, walaupun user tidak menyebut kata database.md. Skill ini melanjutkan PRD Builder dan Techstack Recommender, dan menjadi sumber skema bagi API Contract Builder dan Design Plan Builder.
---

# Database Builder

Skill ini mengubah PRD dan techstack menjadi satu dokumen **rancangan database** yang menjadi sumber tunggal skema bagi Backend, API Contract, dan agen coding. Hasilnya satu file `database.md`.

`database.md` adalah turunan dari PRD, bukan bagian dari PRD. PRD menjawab data apa yang dibutuhkan produk; `database.md` menjawab bagaimana data itu disimpan: tabel, kolom, relasi, aturan, dan keamanannya.

Skill ini **hanya menghasilkan `database.md`**. Tidak membuat file `schema.sql`, migrasi, atau kode ORM. Migrasi dan seed dibuat agen coding dari file ini lewat tugas `[DB]` di `task.md`. Karena itu isi `database.md` harus cukup rinci agar agen tidak perlu menebak.

Skill ini berbeda dari skill instruktur database (pembelajaran DBMS, ERD, CDM/PDM, SQL). Di sini tujuannya rancangan skema untuk proyek nyata, bukan pengajaran.

## Posisi dalam alur skill

```
PRD Builder → Techstack Recommender → Database Builder → API Contract Builder → Design Plan Builder → task.md
```

Rujukan template lengkap ada di `references/database-template.md`. Baca file itu sebelum menulis dokumen hasil, dan ikuti urutan bagian serta penomorannya.

## Aturan umum

- **Bahasa:** default Bahasa Indonesia untuk file hasil dan percakapan. Jika user berbahasa Inggris, ikuti user. Nama tabel, kolom, tipe, dan kode tetap bahasa Inggris.
- **Sesuaikan dengan techstack.** DBMS, ORM, tipe data, dan fitur khusus (misalnya JSONB, enum native, row level security) mengikuti `techstack.md`. Jangan memakai fitur yang tidak didukung DBMS yang dipilih. Jika DBMS atau ORM belum tercantum, tandai `[PERLU KONFIRMASI]` dan tanyakan.
- **Jangan mengarang.** Entitas, kolom, atau aturan bisnis yang tidak bisa diturunkan dari PRD atau desain ditandai `[PERLU KONFIRMASI]` dan dilaporkan di akhir. Jangan diam-diam membuat asumsi besar.
- **Satu sumber.** Skema hanya didefinisikan di `database.md`. Dokumen lain (`BACKEND`, `API_CONTRACT`, `task.md`) merujuk ke sini dan tidak menyalin.
- **Penamaan konsisten.** Satu istilah, satu nama. Ikuti glosarium di `DESIGN_PLAN_<project>.md` bila ada; bila tidak, buat glosarium singkat di bagian 1 dokumen.
- **Seperlunya.** Hanya tabel dan kolom yang dibutuhkan fitur di PRD. Fitur yang jelas masuk tahap lanjut (di luar MVP) dicatat sebagai catatan ekstensi, bukan dibuatkan tabel.
- **Tanya satu topik per giliran,** maksimal 3 pertanyaan terkait. Beri tahu user dengan jelas saat ada pertanyaan.

## Alur kerja

Jalankan fase berurutan. Setelah tiap fase selesai, beri ringkasan singkat dan minta persetujuan sebelum lanjut, kecuali user meminta langsung selesai.

### Fase 0: Pengecekan input

Periksa file yang diserahkan user:

| File | Status | Dicari |
|---|---|---|
| `PRD_<project>.md` | Wajib | fitur, role, aturan bisnis, alur utama, data yang disebut |
| `techstack.md` | Wajib | DBMS, ORM, auth, hosting, library validasi |
| `DESIGN_PLAN_<project>.md` atau peta fitur dan halaman | Disarankan | ID fitur F-xx, halaman P-xx, glosarium |
| Folder desain (default `docs/Stitch-design/`) | Bila desain sudah ada | data yang tampil dan field form per halaman |
| `database.md` lama atau skema yang sudah berjalan | Bila ada | dasar untuk mode pembaruan |
| `API_CONTRACT_<project>.md` | Bila ada | endpoint yang bergantung pada skema (untuk analisis dampak) |
| `security.md` | Opsional | ID aturan S-xx untuk dirujuk |

Aturan:
- PRD atau techstack belum ada: hentikan dan sarankan membuatnya dengan skill PRD Builder dan Techstack Recommender.
- Peta fitur belum ada: turunkan daftar F-xx sementara dari PRD, tampilkan ke user, dan minta persetujuan. Jangan lanjut tanpa itu.
- `database.md` sudah ada: pindah ke **Mode pembaruan**.
- Laporkan: apa yang sudah cukup, apa yang kurang, dan bagian mana yang belum bisa disusun karenanya.

### Fase 1: Keputusan dasar

Tanyakan hanya yang belum bisa dibaca dari file:

1. **DBMS dan ORM** bila techstack belum jelas (misalnya PostgreSQL atau MySQL, Prisma atau Drizzle).
2. **Strategi ID:** UUID atau bigint auto increment. Beri rekomendasi singkat sesuai kasus (UUID untuk ID yang terlihat di URL publik, bigint untuk tabel internal).
3. **Kebijakan umum:** soft delete atau hapus permanen, perlu kolom audit (siapa yang mengubah), perlu multi-tenant atau tidak, zona waktu penyimpanan (default UTC), dan mata uang bila ada transaksi.

Catat jawaban di bagian 0 dan 1 dokumen.

### Fase 2: Entitas

Turunkan entitas dari PRD dengan cara:

- Setiap kata benda yang punya data sendiri dan siklus hidup sendiri (pengguna, produk, pesanan) menjadi kandidat entitas.
- Setiap fitur F-xx harus punya minimal satu entitas, dan setiap entitas harus dipakai minimal satu fitur.
- Role dan hak akses di PRD menjadi entitas atau kolom role pada pengguna, sesuai kerumitannya.
- Data yang hanya turunan (total, jumlah) tidak menjadi tabel; tandai sebagai turunan dan tentukan dihitung saat dibaca atau disimpan.

Tampilkan tabel ringkas bagian 2 (`ID ENT-xx | Entitas | Nama tabel | Fitur | Deskripsi singkat`) dan minta persetujuan **sebelum** menulis detail kolom.

### Fase 3: Relasi dan normalisasi

1. Tentukan relasi antar entitas: kardinalitas (1:1, 1:N, N:M), sisi pemilik, wajib atau opsional.
2. Relasi N:M selalu lewat tabel pivot eksplisit; beri nama dan kolom tambahan bila relasinya punya atribut (misalnya `quantity` pada item pesanan).
3. Targetkan bentuk normal ketiga (3NF) sebagai default. Denormalisasi hanya dengan alasan tertulis (performa terukur, atau data historis yang tidak boleh berubah seperti harga saat transaksi).
4. Tentukan perilaku hapus pada tiap foreign key: `RESTRICT`, `CASCADE`, atau `SET NULL`, beserta alasannya.
5. Gambar ERD dengan Mermaid (`erDiagram`).

Tampilkan ERD dan tabel relasi, lalu minta persetujuan.

### Fase 4: Detail tabel

Untuk tiap tabel tulis blok detail sesuai template: tujuan, fitur terkait, daftar kolom (`nama | tipe | null | default | constraint | keterangan`), primary key, foreign key (target dan aksi hapus), unique, check constraint, dan index beserta alasannya.

Aturan:
- Aturan bisnis dari PRD yang bisa dijaga database (nilai tidak negatif, kombinasi unik, status yang valid) ditulis sebagai constraint, bukan hanya di kode aplikasi. Aturan yang tidak bisa dijaga database ditandai `Dijaga di aplikasi` dan dirujuk ke Backend.
- Kolom status dan jenis memakai enum yang didefinisikan di bagian 5, lengkap dengan nilai yang diizinkan dan transisi yang sah.
- Tipe data sesuai DBMS: uang memakai tipe desimal atau bilangan bulat satuan terkecil (tidak pernah float), waktu memakai tipe timestamp dengan zona waktu, teks dengan batas panjang yang masuk akal.
- Tiap field form di desain harus punya kolom, atau ditandai sebagai field turunan atau tidak disimpan.
- Tambahkan index untuk foreign key, kolom yang sering difilter atau diurutkan di halaman daftar, dan kolom pencarian. Jangan menambah index tanpa alasan.
- Untuk dokumen besar (lebih dari sekitar 12 tabel), kerjakan per modul dan minta persetujuan tiap modul, agar konteks tidak membengkak.

### Fase 5: Keamanan data

Susun bagian 7 template:

- **Kolom sensitif:** daftar kolom (password hash, token, data pribadi, nomor identitas, data keuangan), perlakuannya (hash, enkripsi, tidak boleh muncul di respons API, tidak boleh masuk log), dan alasan. Password hanya disimpan sebagai hash, tidak pernah teks asli.
- **Kepemilikan data:** untuk tiap tabel yang berisi data milik pengguna, tentukan kolom pemilik (misalnya `user_id`). Kolom ini dipakai Backend untuk mencegah IDOR. Tabel milik pengguna tanpa kolom pemilik harus dijelaskan alasannya.
- **Soft delete dan audit:** tabel mana yang memakai `deleted_at`, tabel mana yang memakai `created_by` atau `updated_by`, dan tabel log aktivitas bila PRD membutuhkannya.
- **Matriks akses data:** `Tabel × Role` dengan nilai C/R/U/D dan catatan batas (hanya miliknya, hanya baca). Ini aturan tingkat data; aturan tingkat endpoint ada di API Contract.
- **Retensi dan privasi:** data yang harus dihapus atau dianonimkan, masa simpan, dan kebutuhan backup, bila PRD atau regulasi menyebutnya.
- **Row level security** hanya bila DBMS mendukung dan techstack memakainya; jika tidak, tulis bahwa otorisasi dijaga di aplikasi.

Bila `security.md` ada, rujuk ID S-xx pada tiap poin yang relevan. Bila belum ada, catat poin ini sebagai masukan untuk `security.md`.

### Fase 6: Migrasi dan seed

Susun bagian 8:

- **Urutan migrasi** berdasarkan dependensi foreign key (tabel induk dulu), dikelompokkan per modul bila banyak.
- **Seed data:** data referensi yang wajib ada agar aplikasi berjalan (role, status awal, kategori), akun admin awal tanpa kata sandi tertulis (kata sandi lewat variabel lingkungan), dan data contoh realistis untuk pengembangan, dipisah jelas dari seed produksi.
- **Aturan perubahan skema:** setelah TERKUNCI, perubahan hanya lewat persetujuan user, dengan migrasi baru (tidak mengubah migrasi lama yang sudah dijalankan).

Lalu susun bagian 10: blok tugas `[DB]` untuk `task.md` dengan format baku di template (sumber skema TERKUNCI, aturan dilarang mengubah skema, bukti selesai). Bila `task.md` sudah ada, **jangan timpa**: usulkan tugas tambahan dan minta persetujuan.

### Fase 7: Pengecekan konsistensi dan penutup

1. Lengkapi matriks keterlacakan (bagian 9): `Fitur | Entitas/Tabel | Halaman | Kolom penting`.
2. Jalankan daftar periksa dan laporkan temuan:
   - fitur tanpa tabel, atau tabel tanpa fitur
   - field form di desain yang tidak punya kolom dan tidak ditandai turunan
   - foreign key tanpa index, atau tanpa aksi hapus yang eksplisit
   - tabel milik pengguna tanpa kolom pemilik
   - kolom sensitif tanpa perlakuan
   - kolom status tanpa enum dan transisi
   - uang yang memakai tipe float, atau waktu tanpa zona waktu
   - perbedaan nama antara `database.md`, glosarium, dan PRD
   - tipe atau fitur yang tidak didukung DBMS di techstack
   - relasi N:M tanpa tabel pivot
3. Perbaiki temuan, atau tanyakan bila perlu keputusan user.
4. Tetapkan status: `DRAFT`, `DISETUJUI` (user setuju), atau `TERKUNCI` (backend mulai dibangun). Jangan menetapkan DISETUJUI atau TERKUNCI tanpa persetujuan eksplisit.
5. Serahkan file dan ringkas: jumlah tabel, DBMS, status, serta semua `[PERLU KONFIRMASI]`.

### Mode pembaruan

Jika `database.md` sudah ada, jangan dibuat ulang. Baca dulu, lalu:

1. Jelaskan perubahan dan dampaknya: tabel, kolom, relasi, endpoint di `API_CONTRACT_<project>.md`, dan tugas di `task.md` yang terkena. Tunggu persetujuan.
2. Jika status TERKUNCI dan backend sudah berjalan, tulis rencana migrasi baru (bukan mengubah migrasi lama) dan tandai perubahan yang merusak (hapus atau ganti nama kolom, ubah tipe, ubah aksi hapus) secara khusus.
3. Perbarui bagian 2 sampai 10 yang terkena sekaligus, termasuk ERD dan matriks keterlacakan.
4. Naikkan versi skema: PATCH untuk perbaikan teks atau keterangan, MINOR untuk tabel atau kolom baru yang kompatibel, MAJOR untuk perubahan yang merusak.
5. Catat di riwayat perubahan (bagian 12), dan beri tahu user dokumen mana yang perlu diperbarui lewat skill lain (API Contract Builder, Design Plan Builder).

## Integrasi dengan skill lain

- **API Contract Builder:** membaca `database.md` untuk memetakan field API ke kolom. Tiap perubahan skema yang menyentuh field API harus dilaporkan agar kontrak diperbarui.
- **Design Plan Builder:** `BACKEND_<project>.md` menulis "Skema: lihat `database.md`, status TERKUNCI" dan tidak mendefinisikan ulang. `AGENTS.md` proyek menaruh `database.md` sebagai sumber kebenaran dan melarang agen mengubah skema.
- **task.md:** blok `[DB]` dari bagian 10 dipakai apa adanya oleh Design Plan Builder sebagai tugas fase Database.

## Struktur output

```
<project>-database/
└── database.md
```

Satu file. Diagram ERD ditulis sebagai blok Mermaid di dalam file yang sama.

## Daftar periksa sebelum menyerahkan

- [ ] PRD dan techstack dibaca; kekurangan sudah ditanyakan
- [ ] DBMS, strategi ID, dan kebijakan soft delete serta audit sudah diputuskan dan dicatat
- [ ] Daftar entitas disetujui sebelum detail kolom ditulis
- [ ] ERD dan aksi hapus tiap foreign key disetujui
- [ ] Setiap fitur punya tabel dan setiap tabel dipakai fitur
- [ ] Setiap kolom punya tipe, null, default, dan keterangan; uang tidak memakai float
- [ ] Aturan bisnis yang bisa dijaga database sudah menjadi constraint
- [ ] Kolom status memakai enum dengan transisi yang jelas
- [ ] Kolom sensitif, kepemilikan data, soft delete, dan matriks akses data sudah ditulis
- [ ] Urutan migrasi dan seed (produksi terpisah dari contoh) sudah ditulis
- [ ] Blok tugas `[DB]` untuk `task.md` disusun, tanpa menimpa `task.md` yang ada
- [ ] Matriks keterlacakan dan pengecekan konsistensi dijalankan
- [ ] Status dokumen sesuai persetujuan user
- [ ] Semua `[PERLU KONFIRMASI]` dilaporkan di akhir

## Referensi

| File | Dibaca saat |
|---|---|
| `references/database-template.md` | Sebelum menulis dokumen hasil (struktur bagian 0 sampai 12, blok tabel, blok tugas DB) |
