# Changelog: api-contract-builder

## [1.0.0] - 2026-12-04

### Added
- Skill baru untuk menyusun kontrak API `API_CONTRACT_<project>.md` dari PRD, techstack, `database.md`, dan peta halaman.
- Alur 7 fase: pengecekan input, keputusan dasar (mode UI-first atau standar), konvensi dan format seragam, daftar endpoint, detail endpoint, mock dan tugas, pengecekan konsistensi.
- Strategi mock API untuk membangun UI lebih dulu: skenario wajib per endpoint, aturan fixtures, dan tabel logika backend yang tidak tercermin di mock.
- Blok tugas `[MOCK]` dan `[BE]` untuk `task.md` serta urutan fase untuk mode UI-first dan mode standar.
- Mode pembaruan dengan aturan SemVer kontrak dan riwayat perubahan.
- Panduan integrasi dengan design-plan-builder (kontrak menjadi sumber tunggal, `AGENTS.md` merujuk ke kontrak).
- `references/api-contract-template.md`: template dokumen lengkap (bagian 0 sampai 12).
