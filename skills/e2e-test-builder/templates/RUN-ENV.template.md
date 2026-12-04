# RUN-ENV: <nama proyek>

## Mode menjalankan
- Pilihan: Docker Compose / Mock API / Campuran / Dev server + DB lokal
- Alasan:

## Tabel port (sumber kebenaran)
| Komponen | Port | Variabel di .env.test |
|---|---|---|
| App | 3100 | E2E_APP_PORT |
| API | | E2E_API_PORT |
| Database tes | 54329 | E2E_DB_PORT |
| Mock API | | E2E_MOCK_PORT |

## Penanda identitas aplikasi
- Endpoint: `/api/health` mengembalikan `{"app":"<E2E_APP_ID>"}`

## Urutan menjalankan
1. `node scripts/preflight.mjs before`   (semua port harus kosong)
2. Nyalakan DB/Docker/mock
3. Nyalakan aplikasi di port E2E
4. `node scripts/preflight.mjs verify`   (harus OK sebelum menguji atau memeriksa UI)
5. `npx playwright test`

## Layanan eksternal yang di-mock
| Layanan | Cara mock | Catatan |
|---|---|---|

## Jika UI tampak salah atau error
Jalankan preflight lagi. Jika `verify` gagal, ada proses lain di port tersebut; hentikan atau ganti port. Jangan menilai UI sebelum `verify` OK.
