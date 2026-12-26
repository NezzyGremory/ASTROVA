# AYALUNA — Audit repo ASTROVA (Phase 0)

Tanggal: 2026-12-24. Hanya membaca; belum ada kode yang diubah.

## 1. Arsitektur saat ini

| Area | Temuan |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript 5.9, Tailwind 4. `frontend/AGENTS.md` memperingatkan API Next.js berbeda dari yang dikenal: baca `node_modules/next/dist/docs/` sebelum menulis kode routing. |
| Entry | `src/app/page.tsx` (5 baris) hanya merender `AppShell`. Seluruh SPA ada di satu komponen klien. |
| UI | `src/components/AppShell.tsx` (1.420 baris): Welcome, Login, Onboarding, Wardrobe, Home, Explore, World/Quest, Lab, Result, Teacher, Admin. Tidak ada router per halaman; navigasi berbasis state. |
| Backend | Satu route catch-all `src/app/api/v1/[...segments]/route.ts` (966 baris), `dispatch()` mencocokkan path secara manual. Klien: `src/services/api.ts`, tipe: `src/types/api.ts`. |
| Database | Postgres (Supabase) lewat `pg` (`src/lib/db.ts`, helper `all/one/run`, `seedLocalData()` di dev). Skema: `supabase/schema.sql`, RLS menyala tanpa policy (hanya server). |
| Auth | Sesi token ber-hash di tabel `sessions`, nama panggilan + sandi (scrypt), plus Google (`lib/google.ts`, kolom `google_email`). Peran: student, teacher, admin. |
| State | `useState` lokal di `AppShell`; tidak ada library state. |
| Aset | `public/`: `astrova-icon.svg`, `sw.js` (PWA), `assets/`. `docs/assets/`: logo, GIF README. Font: Fredoka + Nunito (fontsource). |
| Test | Tidak ada. Skrip: `dev`, `build`, `start`, `typecheck`. |
| 3D | `three`, `@react-three/fiber`, `drei`; dipakai `features/avatar`, `features/lab`, `features/three`, `lib/plantModel.ts`. |
| Desain | `design/DESIGN.md`: ungu dan putih; bagian "Jendela Retro" menimpa (ada gradient di shell/welcome, bayangan 4px, warna cyan/pink/yellow). |
| MCP/skill | `vfxsmith` (aset VFX/game), `meshy-3d-agent` (3D, tidak cocok), `antislop-pixel`. Tidak ada generator sprite pixel art khusus. `codebase-memory-mcp` dan `figcraft` gagal tersambung. |

## 2. Bisa dipakai ulang

- Auth, sesi, Google login, ganti sandi, `db.ts`, pola API `dispatch`, `services/api.ts`.
- Model world → quest → question/answer_options → quest_progress → attempts → xp_transactions → achievements.
- Enam tipe soal (ordering dan matching cocok untuk Ayah Sequence dan Memory Match).
- Welcome/Login/Onboarding, kerangka AppHeader, TabBar, LoadingBlock/ErrorBlock, StudentNav.
- PWA (manifest, service worker), token tema (`theme.css`), font.

## 3. Perlu diubah

- `Brand.tsx`, `layout.tsx`, `manifest.ts`, `sw.js`, `theme.css`, `package.json` (41 kemunculan "astrova" di 12 file). Nama kunci `astrovaPool`/`astrovaReady` di `db.ts` bersifat internal; ganti hanya bila aman.
- Teks Welcome, Home, Explore (world → surah; quest → stage), `types/api.ts`.
- Penamaan world/quest dipertahankan di DB (kolom), diubah di label UI saja untuk MVP.
- `seedLocalData()` perlu seed surah, ayat, stage.

## 4. Perlu diganti / dibuang dari alur AYALUNA

- Lab tanaman 3D, avatar 3D/wardrobe, `three*`: tidak ada di PRD. Rencana: lepaskan dari alur siswa, hapus dependensi 3D hanya setelah tidak ada impor tersisa.
- Peran guru/kelas/tugas dan panel admin: di luar MVP. Keputusan akhir (atas permintaan pemilik produk): kode guru/admin dihapus seluruhnya; tabelnya tetap ada di database (tidak ada migrasi destruktif).
- Enam dunia sains: diganti satu perjalanan (satu lingkungan).

## 5. Kekurangan terhadap PRD

- Tidak ada data Al-Qur'an (surah, ayat, audio): tabel baru `surahs`, `ayahs`.
- Tidak ada latihan hafalan, pemutar audio, adegan side-scroll, sprite, aset pixel art, perayaan akhir, opsi reduced motion, dan tes.

## 6. Dependensi yang tidak boleh diubah

Next, React, `pg`, Tailwind, framer-motion (boleh dipakai untuk gerak ringan). Tidak menambah engine game.

## 7. Risiko

1. **Konten Al-Qur'an:** teks hanya dari Tanzil (impor skrip dari berkas resmi, tanpa mengetik), audio dari EveryAyah. Lisensi Tanzil mengharuskan atribusi dan teks tidak boleh diubah. Perlu verifikasi guru PAI sebelum rilis.
2. **Aset pixel art:** tidak ada alat generator sprite yang konsisten. Pilihan: menggambar sendiri sebagai SVG/CSS pixel grid atau sprite sheet PNG yang dibuat lewat skrip. Benchmark harus disetujui dulu.
3. **Konflik desain:** PRD melarang gradient; `DESIGN.md` "Jendela Retro" memakainya di shell/welcome. Perlu keputusan pemilik.
4. **`AppShell.tsx` monolit:** memecah file ini sebelum menambah fitur menekan risiko regresi.
5. **Tanpa test dan tanpa `DATABASE_URL`:** dev butuh Postgres/Supabase; verifikasi UI tergantung `.env.local` (jangan dibaca atau di-commit).
6. **Audio EveryAyah** di-stream pihak ketiga; perlu error state dan atribusi, tidak di-cache offline.

## 8. Strategi migrasi

Tambah, jangan hapus. Fase kecil, tiap fase `typecheck` + `build` hijau. Skema: tabel baru `surahs`, `ayahs`; world → "perjalanan", quest → stage dengan `surah_id`. Progres memakai `quest_progress`/`xp_transactions` yang ada.
