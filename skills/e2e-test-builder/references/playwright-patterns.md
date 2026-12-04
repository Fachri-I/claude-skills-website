# Pola Playwright untuk E2E Lintas Stack

## Konfigurasi inti
- `webServer` di `playwright.config.ts` menyalakan aplikasi otomatis dan menunggu URL siap; `reuseExistingServer` aktif saat lokal.
- Banyak project: `chromium` (wajib), `firefox` dan `webkit` (opsional), plus viewport `mobile` untuk uji responsif.
- `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`.
- Reporter: `list` dan `html`.

## Autentikasi per peran
- `helpers/auth.ts` login sekali per peran lewat UI atau API, simpan `storageState` ke `.auth/<peran>.json`.
- Spec memilih peran dengan `test.use({ storageState: '.auth/admin.json' })`.
- Tetap sediakan satu spec yang menguji alur login/logout lewat UI penuh.

## Struktur tes
- Satu `describe` per fitur; judul tes menyebut ID: `F-03 | Admin dapat menambah produk`.
- `beforeEach`: reset/seed bila tes mengubah data.
- Gunakan `test.step` agar laporan mudah dibaca.

## API
- Uji endpoint langsung dengan `request` (APIRequestContext): status, header penting, bentuk JSON, validasi input salah, dan penolakan tanpa token.
- Uji konsistensi: respons API cocok dengan apa yang tampil di UI dan yang ada di DB.

## UI dan tampilan
- Cek elemen kunci, teks error validasi, status loading/kosong/error.
- Responsif: jalankan spec penting di viewport mobile dan desktop.
- Visual regression: `expect(page).toHaveScreenshot()` untuk halaman stabil; sembunyikan elemen dinamis (tanggal, avatar acak) dengan `mask`.
- Bandingkan dengan desain (mockup/Stitch) sebagai referensi manual; screenshot otomatis hanya membandingkan dengan baseline pertama, bukan dengan desain.

## Layanan eksternal
- Pembayaran/email/OAuth: mock lewat `page.route()` atau pakai mode sandbox. Jangan memanggil layanan produksi.

## Aksesibilitas dan performa (opsional)
- `@axe-core/playwright`: `new AxeBuilder({ page }).analyze()` lalu asersi tidak ada pelanggaran serius.
- Lighthouse dijalankan terpisah (CLI) pada halaman utama; hasil dicatat di laporan, bukan sebagai tes gagal/lolos kecuali user menetapkan ambang.

## Anti-pola
- `waitForTimeout` tetap, selector class CSS, tes yang bergantung urutan, kredensial di kode, dan mengubah asersi demi lolos padahal ada bug.
