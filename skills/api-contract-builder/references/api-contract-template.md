# API_CONTRACT_<project>.md

> Kontrak API proyek **<nama proyek>**. Dokumen ini adalah **sumber tunggal** bagi Frontend, Mock, dan Backend.
> Diturunkan dari PRD, `techstack.md`, dan `database.md`. Selaras dengan alur skill website: PRD → techstack → database → **kontrak API** → design plan → task.md.

| Kolom | Nilai |
|---|---|
| Proyek | `<nama proyek>` |
| Versi kontrak | `0.1.0` |
| Status | `DRAFT` / `DISETUJUI` / `TERKUNCI` |
| Tanggal | `YYYY-MM-DD` |
| Gaya API | `REST` (jika techstack bukan REST, lihat bagian 0.3) |
| Base URL (dev/mock) | `http://localhost:<port>/api/v1` |
| Base URL (produksi) | `[PERLU KONFIRMASI]` |

---

## 0. Aturan dokumen

### 0.1 Sumber input (baca sebelum mengubah kontrak)

| File | Dipakai untuk | Status |
|---|---|---|
| `PRD_<project>.md` | fitur (F-xx), role, aturan bisnis | wajib |
| `techstack.md` | gaya API, auth, library validasi | wajib |
| `database.md` | entitas, field, tipe, relasi | wajib bila ada (TERKUNCI) |
| `DESIGN_PLAN_<project>.md` | peta halaman (P-xx), glosarium | wajib |
| `<folder-desain>/` | form dan data yang tampil per halaman | wajib bila desain ada |

### 0.2 Aturan utama

1. **Satu sumber.** Kontrak ditulis di file ini saja. `DESIGN_PLAN`, `FRONTEND`, dan `BACKEND` **merujuk** ke sini, tidak menyalin ulang.
2. **Penamaan mengikuti glosarium** di `DESIGN_PLAN_<project>.md`. Satu istilah, satu nama. Field API dipetakan ke kolom `database.md` di bagian 6.
3. **Jangan mengarang.** Field atau aturan yang tidak ada di PRD, desain, atau `database.md` ditandai `[PERLU KONFIRMASI]`.
4. **Perubahan setelah status DISETUJUI** hanya lewat persetujuan user, lalu naikkan versi kontrak dan catat di bagian 12. Mock dan dokumen turunan diperbarui bersamaan.
5. Setiap endpoint harus punya minimal satu fitur (F-xx) dan satu halaman (P-xx) atau penanda `INTERNAL`.

### 0.3 Bila bukan REST

Jika `techstack.md` memakai GraphQL, tRPC, atau server actions, pertahankan struktur dokumen ini tetapi ganti "endpoint" dengan operasi (query/mutation/procedure/action), dan ganti kolom Method/Path dengan nama operasi.

---

## 1. Konvensi umum

| Hal | Aturan |
|---|---|
| Versi API | prefix path `/api/v1` |
| Format data | JSON, `Content-Type: application/json` |
| Penamaan field | `camelCase` (`[PERLU KONFIRMASI]` bila techstack menuntut lain) |
| Penamaan path | kebab-case, kata benda jamak: `/orders`, `/order-items` |
| ID | `<uuid / integer>` sesuai `database.md` |
| Tanggal dan waktu | ISO 8601 UTC, contoh `2026-12-02T08:30:00Z` |
| Uang | integer satuan terkecil + kode mata uang, contoh `{"amount": 150000, "currency": "IDR"}` |
| Boolean | `true` / `false`, bukan `0/1` |
| Pagination | `?page=1&limit=20` (default 20, maksimal 100) |
| Sorting | `?sort=createdAt&order=desc` |
| Filter | `?status=active&q=kata` (daftar filter diizinkan ditulis per endpoint) |
| Idempotensi | `GET`, `PUT`, `DELETE` idempoten; `POST` tidak, kecuali dinyatakan |

---

## 2. Format respons seragam

### 2.1 Sukses (objek tunggal)

```json
{
  "success": true,
  "data": { },
  "message": "Opsional, pesan singkat"
}
```

### 2.2 Sukses (daftar)

```json
{
  "success": true,
  "data": [ ],
  "meta": {
    "page": 1,
    "limit": 20,
    "totalItems": 135,
    "totalPages": 7
  }
}
```

### 2.3 Error

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Pesan yang aman ditampilkan ke pengguna",
    "details": [
      { "field": "email", "message": "Format email tidak valid" }
    ]
  }
}
```

`details` hanya ada untuk error validasi. Pesan error tidak boleh membocorkan detail internal (stack trace, query, nama tabel). Lihat `security.md`.

### 2.4 Kode error global

| HTTP | `error.code` | Arti | Perilaku UI yang diharapkan |
|---|---|---|---|
| 400 | `BAD_REQUEST` | Request tidak dapat dipahami | tampilkan pesan umum |
| 401 | `UNAUTHENTICATED` | Belum login / token tidak valid | arahkan ke halaman login |
| 403 | `FORBIDDEN` | Role tidak berhak | tampilkan halaman/pesan akses ditolak |
| 404 | `NOT_FOUND` | Data tidak ada | tampilkan state kosong / 404 |
| 409 | `CONFLICT` | Data bentrok (duplikat, status tidak valid) | tampilkan pesan spesifik |
| 422 | `VALIDATION_ERROR` | Input gagal validasi | tampilkan error per field |
| 429 | `RATE_LIMITED` | Terlalu banyak request | tampilkan pesan tunggu |
| 500 | `INTERNAL_ERROR` | Kesalahan server | tampilkan pesan gagal + opsi coba lagi |

Kode error khusus fitur ditambahkan per endpoint di bagian 5.

---

## 3. Autentikasi dan role

| Hal | Nilai |
|---|---|
| Mekanisme | `<cookie sesi httpOnly / Bearer JWT>` (sesuai `techstack.md`) |
| Header | `Authorization: Bearer <token>` atau cookie `<nama>` |
| Masa berlaku | `[PERLU KONFIRMASI]` |
| Refresh | `[PERLU KONFIRMASI]` |

### Daftar role (dari PRD)

| Role | Deskripsi |
|---|---|
| `guest` | belum login |
| `<role-1>` | `<deskripsi>` |
| `<role-2>` | `<deskripsi>` |

### Matriks akses ringkas

`Y` = boleh, `N` = tidak, `O` = hanya data miliknya sendiri (cegah IDOR).

| Endpoint | guest | `<role-1>` | `<role-2>` |
|---|---|---|---|
| E-01 `POST /auth/login` | Y | Y | Y |
| E-02 `GET /orders` | N | O | Y |

---

## 4. Daftar endpoint (ringkasan)

Satu baris per endpoint. ID `E-xx` dipakai di `task.md`, mock, dan matriks keterlacakan.

| ID | Method | Path | Fungsi | Fitur | Halaman | Role | Tabel DB | Mock |
|---|---|---|---|---|---|---|---|---|
| E-01 | POST | `/auth/login` | Login | F-01 | P-01 | guest | `users` | Belum |
| E-02 | GET | `/orders` | Daftar pesanan | F-03 | P-04 | `<role>` | `orders` | Belum |
| E-xx | | | | | | | | |

Kolom **Mock**: `Belum` / `Ada` / `Diganti API asli`.

---

## 5. Detail endpoint

Salin blok ini untuk tiap endpoint. Urutan mengikuti tabel di bagian 4.

### E-01: `POST /auth/login`

| Hal | Nilai |
|---|---|
| Fungsi | Login pengguna |
| Fitur / Halaman | F-01 / P-01 |
| Role | guest |
| Tabel DB | `users` (lihat `database.md`) |
| Aturan bisnis | `<dari PRD, contoh: akun terkunci setelah 5 kali gagal>` |
| Aturan keamanan | S-01, S-02 (lihat `security.md`) |

**Request**

Header: `Content-Type: application/json`

Body:

| Field | Tipe | Wajib | Validasi | Dipetakan ke (DB) |
|---|---|---|---|---|
| `email` | string | ya | format email, maks 255 | `users.email` |
| `password` | string | ya | min 8 karakter | `users.password_hash` (tidak dikembalikan) |

```json
{
  "email": "user@example.com",
  "password": "rahasia123"
}
```

**Response sukses: `200 OK`**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "7b1f...",
      "name": "Nama Pengguna",
      "email": "user@example.com",
      "role": "admin"
    },
    "token": "<jwt>"
  }
}
```

**Error khusus endpoint**

| HTTP | `error.code` | Kondisi | Pesan |
|---|---|---|---|
| 401 | `INVALID_CREDENTIALS` | email atau password salah | "Email atau password salah" |
| 423 | `ACCOUNT_LOCKED` | terlalu banyak percobaan | "Akun dikunci sementara" |
| 422 | `VALIDATION_ERROR` | input tidak valid | per field |

**Skenario mock:** `sukses`, `kredensial-salah`, `akun-terkunci`, `validasi`, `error-server`, `lambat` (lihat bagian 7).

---

### E-xx: `<METHOD> <path>` (template kosong)

| Hal | Nilai |
|---|---|
| Fungsi | |
| Fitur / Halaman | F-xx / P-xx |
| Role | |
| Tabel DB | |
| Aturan bisnis | |
| Aturan keamanan | S-xx |

**Parameter path/query**

| Nama | Lokasi | Tipe | Wajib | Keterangan |
|---|---|---|---|---|

**Request body**

| Field | Tipe | Wajib | Validasi | Dipetakan ke (DB) |
|---|---|---|---|---|

```json
{ }
```

**Response sukses: `<kode>`**

```json
{ }
```

**Error khusus endpoint**

| HTTP | `error.code` | Kondisi | Pesan |
|---|---|---|---|

**Skenario mock:** `<daftar>`

---

## 6. Skema data bersama dan pemetaan ke database

Objek yang dipakai di banyak endpoint ditulis **sekali** di sini. Skema database **tidak didefinisikan ulang**: tulis "Skema: lihat `database.md`, status TERKUNCI". Jika `database.md` belum ada, tandai `[PERLU KONFIRMASI]` dan sepakati garis besar entitas dulu sebelum kontrak dikunci.

### 6.1 Objek `User`

| Field API | Tipe | Kolom DB | Dikembalikan ke klien? | Catatan |
|---|---|---|---|---|
| `id` | string | `users.id` | ya | |
| `name` | string | `users.name` | ya | |
| `email` | string | `users.email` | ya | |
| `role` | enum: `<...>` | `users.role` | ya | |
| (tidak ada) | | `users.password_hash` | **tidak** | jangan pernah dikembalikan |

### 6.2 Enum bersama

| Nama | Nilai |
|---|---|
| `OrderStatus` | `pending`, `paid`, `cancelled` |

---

## 7. Strategi mock (mode UI-first)

Mock dipakai agar UI Frontend bisa dibangun dan diuji sebelum Backend dan database selesai. Mock **mengikuti kontrak ini**, bukan sebaliknya.

| Hal | Aturan |
|---|---|
| Alat | `<MSW / json-server / Prism-Mockoon>` `[PERLU KONFIRMASI]` sesuai `techstack.md` |
| Lokasi file mock | `<src/mocks/>` |
| Lokasi fixtures | `<src/mocks/fixtures/>` |
| Lapisan data di klien | `<src/services/>`: komponen **tidak** memanggil `fetch` langsung |
| Pergantian ke API asli | cukup ubah `<VITE_API_BASE_URL>` / matikan mock; tidak ada perubahan di komponen |
| Delay simulasi | 300 sampai 1200 ms agar state loading terlihat |

### 7.1 Skenario wajib per endpoint

Setiap endpoint punya skenario di bawah ini yang relevan, dan tiap skenario dipetakan ke state UI di desain (kosong, loading, error, sukses):

| Skenario | Untuk | Hasil |
|---|---|---|
| `sukses` | semua | respons normal dari bagian 5 |
| `kosong` | endpoint daftar | `data: []`, `totalItems: 0` |
| `banyak-data` | endpoint daftar | 100+ item, teks panjang, karakter khusus |
| `validasi` | endpoint tulis | 422 dengan `details` per field |
| `tidak-berwenang` | endpoint terproteksi | 401 dan 403 |
| `tidak-ditemukan` | endpoint detail | 404 |
| `error-server` | semua | 500 |
| `lambat` | semua | delay panjang untuk uji loading |

### 7.2 Aturan fixtures

- Data realistis sesuai domain proyek, bukan lorem ipsum.
- Bentuk fixtures sama persis dengan contoh respons di bagian 5 (nama field, tipe, enum).
- Setiap fixture mencantumkan komentar `// E-xx` agar mudah dilacak.

### 7.3 Logika backend yang tidak tercermin di mock

Catat di sini agar tidak terlupa saat Backend dibuat:

| Logika | Endpoint | Cara mock menyederhanakan | Wajib di backend asli |
|---|---|---|---|
| Validasi lengkap | semua tulis | validasi dasar saja | ya |
| Otorisasi per data (IDOR) | `GET /orders/:id` | tidak dicek | ya, lihat S-xx |
| Pagination, filter, sort | endpoint daftar | data statis | ya |
| Rate limiting | `/auth/login` | tidak ada | ya |

---

## 8. Matriks keterlacakan

| Fitur | Halaman | Endpoint | Tabel DB | Aturan keamanan | Status mock |
|---|---|---|---|---|---|
| F-01 | P-01 | E-01 | `users` | S-01, S-02 | Belum |

---

## 9. Hubungan dengan `task.md`

Kontrak ini menghasilkan tugas berikut di `task.md` (format blok detail mengikuti skill `design-plan-builder`).

| Fase | Tugas | Sumber |
|---|---|---|
| A. Fondasi | setup proyek, token desain, struktur folder, lapisan `services/` | `DESIGN.md` |
| B. Mock | `[MOCK]` satu tugas per kelompok endpoint (misalnya per modul) | bagian 5 dan 7 |
| D. UI per halaman | satu tugas per halaman P-xx, memanggil mock lewat `services/` | folder desain + bagian 4 |
| B'. Database | migrasi dan seed dari `database.md` | `database.md` (TERKUNCI) |
| C. Backend/API | `[BE]` satu tugas per endpoint E-xx | bagian 5 |
| E. Integrasi | ganti mock ke API asli per modul, ubah kolom Mock menjadi `Diganti API asli` | bagian 4 |
| F. Testing dan keamanan | uji tiap endpoint dengan contoh dari kontrak | `security.md` |

> Catatan urutan: skill `design-plan-builder` secara default memakai urutan database-first. Mode UI-first di atas diperbolehkan oleh aturan "UI boleh memakai data statis dulu lalu dihubungkan di fase E", **dengan syarat** `database.md` sudah dikunci sebelum kontrak ini berstatus DISETUJUI, supaya bentuk data di kontrak tidak berubah saat Backend dibuat.

### Blok detail tugas mock (untuk `task.md`)

```
### T-xx: [MOCK] <modul/kelompok endpoint>
- Sumber kontrak: API_CONTRACT_<project>.md, bagian 5 dan 7 (E-xx sampai E-xx)
- Aturan: bentuk request/response dan kode error persis seperti kontrak.
  Dilarang menambah field, mengganti nama field, atau mengubah kode error.
  Perlu perubahan kontrak? BERHENTI dan tanyakan ke user.
- Skenario wajib: sukses, kosong, validasi, tidak-berwenang, error-server, lambat
- Bukti selesai: tiap endpoint dapat dipanggil lewat services/ dan semua skenario berjalan
```

### Blok detail tugas backend (menyesuaikan skill)

```
### T-xx: [BE] <METHOD /path> (E-xx)
- Sumber kontrak: API_CONTRACT_<project>.md, bagian 5 (E-xx)
- Sumber skema (TERKUNCI): database.md
- Aturan: request, response, dan kode error persis seperti kontrak.
  Aturan akses mengikuti security.md (S-xx).
- Bukti selesai: endpoint diuji dengan contoh request/response dari kontrak,
  hasilnya sama dengan skenario `sukses` di mock
```

---

## 10. Daftar periksa konsistensi

Jalankan sebelum status diubah ke DISETUJUI, dan setiap kali kontrak berubah.

- [ ] Setiap fitur F-xx yang butuh data punya minimal satu endpoint
- [ ] Setiap endpoint punya fitur dan halaman (atau penanda `INTERNAL`)
- [ ] Setiap halaman P-xx yang memuat data/form punya endpoint-nya
- [ ] Setiap field form di desain ada di request API dan di `database.md`
- [ ] Setiap field di response punya kolom DB, atau ditandai turunan/hitungan
- [ ] Nama entitas dan field sesuai glosarium
- [ ] Format sukses dan error seragam di semua endpoint
- [ ] Setiap endpoint terproteksi punya aturan akses di bagian 3 dan di `security.md`
- [ ] Field sensitif (password, token internal) tidak ada di response
- [ ] Setiap endpoint punya skenario mock, termasuk kosong dan error
- [ ] Contoh JSON di bagian 5 sama dengan fixtures mock
- [ ] Kontrak di `DESIGN_PLAN`, `FRONTEND`, dan `BACKEND` hanya merujuk ke file ini
- [ ] Semua `[PERLU KONFIRMASI]` sudah dilaporkan ke user

---

## 11. Perubahan kontrak

Proses saat kontrak perlu diubah setelah DISETUJUI:

1. Jelaskan alasan dan dampaknya (endpoint, halaman, tabel, mock yang terkena).
2. Tunggu persetujuan user.
3. Perbarui bagian 4, 5, 6, 7, dan 8 sekaligus.
4. Naikkan versi: `PATCH` untuk perbaikan teks/contoh, `MINOR` untuk endpoint atau field baru yang kompatibel, `MAJOR` untuk perubahan yang merusak (hapus/ganti nama field, ubah kode error).
5. Catat di bagian 12 dan perbarui mock serta `task.md`.

---

## 12. Riwayat perubahan

| Versi | Tanggal | Ringkasan | Disetujui oleh |
|---|---|---|---|
| 0.1.0 | YYYY-MM-DD | Draft awal | |
