# Verifikasi Database dari Tes E2E

Tujuan: setelah aksi di UI, pastikan data benar-benar ada di database, bukan hanya terlihat di layar.

## Prinsip universal
- Satu modul `helpers/db.ts` dengan antarmuka kecil yang sama untuk semua stack:
  `query(sql, params)` atau `find(collection, filter)`, `reset()`, `close()`.
- Koneksi dibaca dari `process.env.TEST_DATABASE_URL`. Tolak jalan jika nilainya tidak mengandung `test`.
- Verifikasi hal yang bermakna: baris ada/berubah/terhapus, nilai kolom penting, relasi, dan **kepemilikan** (data milik user A tidak terlihat oleh user B).
- Tunggu respons API dulu, baru cek DB, agar tidak balapan waktu.
- Jangan membaca DB untuk menentukan langkah UI; DB hanya untuk asersi.

## Adapter per jenis DB (pilih satu)

| DB | Paket Node | Catatan |
|---|---|---|
| PostgreSQL | `pg` | parameter `$1, $2` |
| MySQL/MariaDB | `mysql2` | parameter `?` |
| SQLite | `better-sqlite3` | sinkron, cocok untuk tes |
| MongoDB | `mongodb` | `find`/`countDocuments` |
| Lewat ORM proyek | Prisma/Drizzle/TypeORM/Sequelize | boleh memakai client ORM proyek untuk membaca, tapi asersi tetap membandingkan nilai mentah |
| Stack non-Node (Python, PHP, Go, dll.) | gunakan paket Node di atas untuk membaca DB yang sama | tes E2E tetap di Playwright; aplikasi boleh berbahasa apa pun |

## Pola asersi

```ts
// Setelah user membuat item lewat UI
const [resp] = await Promise.all([
  page.waitForResponse(r => r.url().includes('/api/items') && r.request().method() === 'POST'),
  page.getByRole('button', { name: 'Simpan' }).click(),
]);
expect(resp.status()).toBe(201);

const rows = await db.query('SELECT title, owner_id FROM items WHERE title = $1', ['Item uji']);
expect(rows).toHaveLength(1);
expect(rows[0].owner_id).toBe(seed.users.alice.id);
```

## Kasus yang wajib dipertimbangkan
- Penghapusan: soft delete vs hard delete; cek kolom `deleted_at` atau barisnya hilang.
- Constraint: duplikat (unique), nilai wajib, foreign key; pastikan UI menampilkan error dan DB tidak berubah.
- Transaksi multi-tabel (mis. pesanan + item pesanan + stok): cek konsistensi semuanya.
- Data sensitif: password harus berupa hash, bukan teks asli.
- Kebocoran data antar peran atau antar pengguna.
