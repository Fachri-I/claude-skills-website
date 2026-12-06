# Claude Skills

Kumpulan skill kustom (Agent Skills) untuk Claude. Repositori ini adalah **sumber utama**: semua perubahan dibuat di sini, lalu zip-nya diunggah ke tiap akun Claude.

Aturan lengkap untuk mengubah repositori ini ada di [AGENTS.md](AGENTS.md).

## Daftar skill

| Skill                                                                | Versi | Status | Fungsi singkat                                                                                                                                                              |     |
| -------------------------------------------------------------------- | ----- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| [prd-builder](skills/prd-builder/)                                   | 1.0.0 | aktif  | Menyusun PRD dari nol lewat wawancara, output `PRD_<proyek>.md` + file pendukung                                                                                            |     |
| [techstack-recommender](skills/techstack-recommender/)               | 1.0.0 | aktif  | Membaca PRD lalu merekomendasikan tech stack, output `techstack.md`                                                                                                         |     |
| [database-builder](skills/database-builder/)                         | 1.0.0 | aktif  | Menyusun rancangan database dari PRD dan techstack (entitas, relasi, ERD, tabel, keamanan data, seed), output `database.md`                                                 |     |
| [design-direction-builder](skills/design-direction-builder/)         | 1.3.0 | aktif  | Menyusun tiga arah desain dari PRD dan techstack, mockup HTML, dan mengunci pilihan menjadi `DESIGN.md` resmi Stitch                                                        |     |
| [design-plan-builder](skills/design-plan-builder/)                   | 1.0.0 | aktif  | Rancangan kerja website (UI/UX, Frontend, Backend) + mockup HTML statis                                                                                                     |     |
| [stitch-design-builder](skills/stitch-design-builder/)               | 2.0.0 | aktif  | Mengubah design plan atau gambar referensi menjadi paket siap pakai untuk Google Stitch                                                                                     |     |
| [architecture-diagram-builder](skills/architecture-diagram-builder/) | 1.0.0 | aktif  | Menyiapkan data dan prompt Archify agar arsitektur website/app terbaca manusia, output `ARCHITECTURE_<proyek>.md` + diagram HTML                                            |     |
| [e2e-test-builder](skills/e2e-test-builder/)                         | 1.0.0 | aktif  | Menyusun rencana dan file tes E2E lokal (UI, fitur, API, backend, database), rekomendasi Docker atau mock API dan port, output `TEST-PLAN.md`, `RUN-ENV.md`, tes Playwright |     |
| [api-contract-builder](skills/api-contract-builder/)                 | 1.0.0 | aktif  | Menyusun kontrak API dari PRD, techstack, database.md, dan peta halaman, plus strategi mock UI-first, output `API_CONTRACT_<proyek>.md`                                     |     |

> Kolom **Versi** harus selalu sama dengan entri teratas `CHANGELOG.md` milik skill tersebut.
