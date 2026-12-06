# Template database.md

Ikuti urutan dan penomoran bagian di bawah. Hapus petunjuk dalam tanda kurung siku saat mengisi. Bagian yang tidak relevan tetap dicantumkan dengan tulisan "Tidak berlaku" beserta alasannya, agar penomoran stabil bagi dokumen lain yang merujuk.

---

```markdown
# database.md: <Nama Proyek>

## 0. Metadata

| Item | Nilai |
|---|---|
| Proyek | <nama> |
| Versi skema | 0.1.0 |
| Status | DRAFT / DISETUJUI / TERKUNCI |
| Tanggal | YYYY-MM-DD |
| DBMS | <mis. PostgreSQL 16> |
| ORM / alat migrasi | <sesuai techstack> |
| Sumber | PRD_<project>.md, techstack.md, <lainnya> |

## 1. Konvensi

- Nama tabel: snake_case, bentuk jamak (`users`, `order_items`).
- Nama kolom: snake_case, bentuk tunggal. Foreign key: `<tabel_tunggal>_id`.
- Primary key: <UUID / bigint>, kolom `id`.
- Waktu: `created_at`, `updated_at` bertipe timestamp dengan zona waktu, disimpan UTC.
- Uang: <tipe desimal dengan presisi / bilangan bulat satuan terkecil>. Tidak pernah float.
- Soft delete: <ya/tidak>; bila ya, kolom `deleted_at` dan aturan penyaringannya.
- Enum: <enum native / tabel referensi / check constraint>.
- Glosarium: <istilah bisnis -> nama tabel/kolom>

## 2. Daftar entitas

| ID | Entitas | Nama tabel | Fitur | Deskripsi singkat |
|---|---|---|---|---|
| ENT-01 | Pengguna | users | F-01, F-02 | Akun yang bisa masuk |

## 3. Relasi dan ERD

### 3.1 Tabel relasi

| Dari | Ke | Kardinalitas | Wajib? | Aksi hapus | Alasan |
|---|---|---|---|---|---|
| orders.user_id | users.id | N:1 | Ya | RESTRICT | Pesanan tidak boleh kehilangan pemilik |

### 3.2 ERD

~~~mermaid
erDiagram
    users ||--o{ orders : places
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "is listed in"
    users {
        uuid id PK
        string email UK
        string password_hash
    }
    orders {
        uuid id PK
        uuid user_id FK
        string status
    }
~~~

## 4. Detail tabel

### 4.x `<nama_tabel>` (ENT-xx)

- Tujuan: <satu kalimat>
- Fitur: F-xx
- Pemilik data: <kolom pemilik, mis. user_id / tidak ada>
- Soft delete: <ya/tidak>

| Kolom | Tipe | Null | Default | Constraint | Keterangan |
|---|---|---|---|---|---|
| id | uuid | Tidak | gen_random_uuid() | PK | |
| email | varchar(255) | Tidak | | UNIQUE | Huruf kecil semua |
| status | enum order_status | Tidak | 'pending' | | Lihat bagian 5 |
| created_at | timestamptz | Tidak | now() | | |

- Foreign key: <kolom -> tabel.kolom, ON DELETE ...>
- Unique gabungan: <kolom1 + kolom2, alasan>
- Check: <mis. quantity > 0>
- Index: <kolom, alasan (mis. filter di halaman daftar P-xx)>
- Aturan bisnis: <aturan -> dijaga di database (constraint) / dijaga di aplikasi (rujuk Backend)>

## 5. Enum dan status

### 5.x `<nama_enum>`

| Nilai | Arti | Boleh berpindah ke |
|---|---|---|
| pending | Menunggu pembayaran | paid, cancelled |
| paid | Sudah dibayar | shipped, refunded |

Catatan: siapa (role) yang boleh memicu tiap transisi.

## 6. Index dan performa

| Tabel | Index | Jenis | Alasan (query atau halaman) |
|---|---|---|---|
| orders | (user_id, created_at DESC) | btree | Riwayat pesanan pengguna |

Perkiraan volume data: <opsional>. Catatan partisi, arsip, atau pencarian teks bila relevan.

## 7. Keamanan data

### 7.1 Kolom sensitif

| Tabel.kolom | Jenis data | Perlakuan | Boleh di respons API? | Boleh di log? | Rujukan S-xx |
|---|---|---|---|---|---|
| users.password_hash | Kredensial | Hash (argon2/bcrypt), tidak pernah teks asli | Tidak | Tidak | S-01 |

### 7.2 Kepemilikan data (pencegahan IDOR)

| Tabel | Kolom pemilik | Aturan akses |
|---|---|---|
| orders | user_id | Pengguna hanya melihat miliknya; admin melihat semua |

### 7.3 Soft delete dan audit

| Tabel | deleted_at | created_by / updated_by | Catatan |
|---|---|---|---|

### 7.4 Matriks akses data (Tabel x Role)

| Tabel | Guest | User | Admin | Catatan batas |
|---|---|---|---|---|
| orders | - | C R (miliknya) | C R U | User tidak boleh U/D setelah status paid |

C = create, R = read, U = update, D = delete.

### 7.5 Retensi dan privasi

- <data yang dihapus atau dianonimkan, masa simpan, backup>

### 7.6 Row level security

- <dipakai atau tidak; bila tidak: "Otorisasi dijaga di aplikasi">

## 8. Migrasi dan seed

### 8.1 Urutan migrasi

| Urutan | Migrasi | Tabel | Bergantung pada |
|---|---|---|---|
| 1 | create_users | users | - |

### 8.2 Seed produksi

| Tabel | Data | Catatan |
|---|---|---|
| roles | admin, user | Wajib |

Akun admin awal: dibuat lewat variabel lingkungan, kata sandi tidak ditulis di dokumen.

### 8.3 Seed pengembangan

- <data contoh realistis sesuai domain; jumlah dan variasi untuk menguji kondisi kosong, sedikit, dan banyak>

### 8.4 Aturan perubahan skema

- Setelah TERKUNCI, perubahan hanya dengan persetujuan user.
- Perubahan lewat migrasi baru; migrasi lama yang sudah dijalankan tidak diubah.

## 9. Matriks keterlacakan

| Fitur | Tabel | Halaman | Kolom penting |
|---|---|---|---|
| F-01 | users | P-01, P-02 | email, password_hash |

## 10. Tugas [DB] untuk task.md

### T-xx: [DB] <nama migrasi/tabel>
- Sumber skema (TERKUNCI): database.md, bagian <nomor bagian dan nama tabel>
- Aturan: ikuti nama tabel, kolom, tipe, constraint, index, dan relasi persis seperti sumber.
  Dilarang mengubah skema. Jika butuh perubahan, BERHENTI dan tanyakan ke user.
- Bergantung pada: <tugas fondasi / migrasi sebelumnya>
- Bukti selesai: migrasi berhasil dijalankan dari database kosong, seed terisi, dan
  constraint utama teruji (mis. unique dan foreign key menolak data yang salah)

## 11. Hasil pengecekan konsistensi

| Pemeriksaan | Hasil | Tindak lanjut |
|---|---|---|
| Fitur tanpa tabel | Lolos / <temuan> | |

## 12. Riwayat perubahan

| Versi | Tanggal | Perubahan | Dampak ke skill lain |
|---|---|---|---|
| 0.1.0 | YYYY-MM-DD | Draf awal | |

## Pertanyaan terbuka

- [PERLU KONFIRMASI] <butir>
```

Catatan penulisan: pada dokumen hasil, blok Mermaid memakai pagar tiga backtick (di template ini ditulis dengan tanda tilde agar tidak bentrok dengan pagar luar).
