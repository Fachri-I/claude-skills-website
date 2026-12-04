# Matriks Pengujian

Isi satu baris per fitur PRD. Kolom lapisan diisi dengan apa yang diverifikasi, atau "-" jika tidak relevan.

| ID Fitur | Fitur | Halaman (P-xx) | Peran | UI | API | DB | Kasus gagal | Prioritas |
|---|---|---|---|---|---|---|---|---|
| F-01 | Registrasi | P-02 | Tamu | Form tampil, error validasi | POST /auth/register 201 | Baris user baru, password ter-hash | Email duplikat, password lemah | P0 |
| F-02 | Login | P-03 | Tamu | Redirect ke dashboard | POST /auth/login 200 + sesi | Sesi/token tercatat (jika disimpan) | Password salah, akun terkunci | P0 |
| F-03 | Tambah item | P-05 | User | Item muncul di daftar | POST /items 201 | Baris items dengan owner benar | Field kosong, tanpa login | P0 |

## Aturan prioritas
- **P0**: jalur kritis; kalau rusak, aplikasi tidak berguna. Wajib di tahap pertama.
- **P1**: fitur penting non-kritis dan kontrol akses per peran.
- **P2**: pelengkap (aksesibilitas, performa, visual, kasus langka).

## Matriks akses per peran
Buat tabel peran × halaman/endpoint: diizinkan, ditolak (redirect/403/401). Setiap sel "ditolak" menjadi satu tes.

## Pemetaan ke berkas
Setiap baris menghasilkan: satu bagian di TEST-PLAN.md dan satu spec `specs/<fitur>.spec.ts`.
