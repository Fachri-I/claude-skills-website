# Changelog: database-builder

## [1.0.0] - 2026-12-06

### Added
- Rilis pertama skill `database-builder`: menyusun satu file `database.md` dari PRD dan techstack.
- Alur tujuh fase: pengecekan input, keputusan dasar (DBMS, strategi ID, soft delete), entitas, relasi dan ERD Mermaid, detail tabel, keamanan data, migrasi dan seed, serta pengecekan konsistensi.
- Bagian keamanan data: kolom sensitif, kolom pemilik untuk mencegah IDOR, soft delete dan audit, matriks akses Tabel x Role, retensi, dan row level security bila didukung.
- Mode pembaruan dengan versi skema (PATCH, MINOR, MAJOR) dan penandaan perubahan yang merusak.
- Blok tugas `[DB]` untuk `task.md` yang kompatibel dengan format Design Plan Builder.
- `references/database-template.md` berisi struktur dokumen bagian 0 sampai 12.
