# Lingkungan Jalan dan Port

Tujuan: tes dan pengecekan UI harus selalu mengenai **server yang benar**. Server yang salah bisa terlihat "jalan" tetapi menampilkan hal lain.

## Pelajaran dari kasus nyata (Ruang Tumbuh)
Agen AI melaporkan UI sudah sesuai desain, padahal di browser (localhost:3000) tampilannya salah dan error. Penyebabnya port 3000 bertabrakan dengan Docker; setelah UI diuji di port 3001 hasilnya sesuai. Pelajarannya:
1. Port yang sama bisa dipakai dua proses tanpa pesan error yang jelas (mis. satu mengikat `127.0.0.1`/`::1`, satu lagi `0.0.0.0` milik Docker), sehingga browser mengenai server yang berbeda dari yang dikira.
2. Klaim "UI sudah sesuai" tidak boleh dipercaya sebelum **identitas server** diverifikasi.
3. Mode `reuseExistingServer` bisa diam-diam memakai server yang salah. Default skill ini: **dimatikan**.

## Aturan port
- **Jangan pakai port default populer** untuk aplikasi tes: 3000, 3001, 5173, 4200, 8000, 8080, 5000, dan untuk DB 5432, 3306, 27017, 6379. Port ini paling sering dipakai proses lain, kontainer, atau sisa sesi lama.
- Gunakan **blok port khusus E2E** (contoh, boleh diganti):

| Komponen | Port yang disarankan |
|---|---|
| Frontend/app (dev server) | 3100 |
| API backend (jika terpisah) | 3101 |
| Mock API (MSW/Prism/WireMock) | 4010 |
| PostgreSQL tes | 54329 |
| MySQL tes | 33069 |
| MongoDB tes | 27099 |
| Mail catcher (opsional) | 8026 |

- Beberapa proyek di mesin yang sama: geser blok per proyek (3100, 3200, 3300, dan seterusnya) dan catat di RUN-ENV.md.
- Semua port **dibaca dari `.env.test`** dan dipakai bersama oleh config Playwright, docker-compose, dan skrip preflight. Tidak ada port yang ditulis keras di banyak tempat.
- Wajib ada **satu sumber kebenaran**: tabel port di RUN-ENV.md.

## Preflight (wajib sebelum tes dan sebelum memeriksa UI)
Skill menyertakan `scripts/preflight.mjs`. Dua mode:
1. `before`: memastikan semua port yang dibutuhkan **kosong** di `127.0.0.1` dan `::1`. Jika terpakai, berhenti dan menyarankan port kosong berikutnya, plus perintah untuk melihat siapa pemakainya (`docker ps`, `lsof -i :PORT` di macOS/Linux, `netstat -ano | findstr :PORT` di Windows).
2. `verify`: setelah server menyala, memeriksa **identitas**: endpoint `/api/health` (atau meta tag) harus mengembalikan nama aplikasi yang diharapkan. Jika tidak cocok, berarti server yang menjawab bukan aplikasi ini.

Skill meminta aplikasi menyediakan penanda identitas (permintaan perubahan kode di TEST-PLAN.md), misalnya `GET /api/health` → `{"app":"ruang-tumbuh","env":"test"}`. Jika tidak mungkin, pakai `<meta name="app-id" content="...">` di layout.

## Aturan verifikasi UI oleh agen
Setiap klaim "UI sesuai desain" harus menyertakan bukti dari server yang lolos `verify`: URL, port, hasil preflight, dan screenshot atau hasil tes. Klaim tanpa itu dianggap belum terbukti.

## Memilih mode menjalankan aplikasi
Baca repo (package.json, Dockerfile, compose, migrasi, router API) dan putuskan:

| Kondisi | Rekomendasi |
|---|---|
| Ada backend dan database sendiri | **Docker Compose** (app/DB nyata di port E2E) |
| Hanya frontend, backend belum ada atau di tim lain | **Mock API** (MSW, json-server, atau Prism bila ada OpenAPI) |
| Ada layanan eksternal (pembayaran, email, OAuth) | **Campuran**: backend dan DB nyata, hanya layanan eksternal di-mock (WireMock atau `page.route()`) |
| Docker tidak tersedia | Dev server langsung + database lokal `_test` |

Catatan:
- Mock API **tidak** menguji backend dan database; tandai tes yang hanya valid di mode nyata (verifikasi DB).
- Mock dibuat dari kontrak (OpenAPI atau daftar endpoint), bukan karangan, dan dicatat kapan terakhir disamakan dengan API asli.
- Jika mengubah UI saat Docker sedang jalan, pastikan UI yang dibuka adalah dev server baru (port E2E), bukan kontainer lama yang berisi build lama.

## Isi RUN-ENV.md
Mode terpilih dan alasannya, tabel port, perintah nyala/mati, perintah preflight, penanda identitas, dan daftar layanan yang di-mock.
