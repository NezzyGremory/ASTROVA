# AYALUNA — Rencana implementasi

Dasar: `docs/AYALUNA_AUDIT.md`. Tiap fase selesai bila `npm run typecheck` dan `npm run build` lolos, dan perubahan dites manual/otomatis sesuai fase.

| Fase | Isi | File terdampak |
|---|---|---|
| 1. Rebrand | Nama, tagline, metadata, manifest, SW, logo teks/SVG; copy Welcome/Home. Tidak ubah tema warna. | `Brand.tsx`, `layout.tsx`, `manifest.ts`, `sw.js`, `package.json`, `AppShell.tsx` (teks), `README.md`, `public/*icon*` |
| 1b. Pecah AppShell | Pindah view siswa ke `src/features/*` tanpa ubah perilaku. | `AppShell.tsx` → `features/journey`, `features/learn`, `features/auth` |
| 2. Konten Qur'an | Skrip impor Tanzil → `surahs`, `ayahs`; tabel + seed; atribusi; audio EveryAyah (URL per ayat, qari dicatat). | `supabase/schema.sql`, `lib/db.ts`, `scripts/import-tanzil.mjs`, `api route`, `types/api.ts` |
| 3. Learning panel + audio | Panel surah/ayat, Play/Pause/Replay/Next/Prev, error state audio. | `features/learn/*` |
| 4. Latihan | Continue, Sequence, Missing, Progressive, Match; data dari ayat terverifikasi; skor lewat `attempts`/`xp_transactions`. | `features/practice/*`, route |
| 5. Benchmark pixel art | `docs/AYALUNA_ART_DIRECTION.md`, satu adegan benchmark (karakter, pohon, tangga, rumah, tanah, bukit, langit, marker). Disetujui sebelum produksi massal. | `public/ayaluna/*`, docs |
| 6. Dunia side-scroll | Lapisan parallax, kamera drag/swipe, marker completed/current/locked (ikon + label), sprite karakter, animasi ambient, reduced motion. | `features/journey/*` |
| 7. Progresi + perayaan | Karakter berpindah setelah stage selesai, XP, milestone tiap 5 stage, adegan akhir "SELAMAT, KAMU HEBAT, [NAMA]!". | `features/journey/*`, route |
| 8. Pembersihan + tes | Cabut 3D dan dependensinya bila tak terpakai; tes (Vitest + Playwright bila disetujui); `AYALUNA_TEST_REPORT.md`, `AYALUNA_ARCHITECTURE.md`. | `package.json`, tests |

## Urutan kerja

1 → 1b → 2 → 3 → 4 (jalur belajar fungsional dulu), lalu 5 → 6 → 7, terakhir 8.

## Keputusan terbuka (perlu pemilik)

1. Gradient: ikuti PRD (tanpa gradient) atau pertahankan "Jendela Retro"?
2. Qari EveryAyah (mis. Mishary Alafasy 128kbps) dan sumber terjemahan Indonesia (Tanzil menyediakan `id.indonesian`, Kemenag).
3. Daftar surah final dan urutannya (draf: Al-Fatihah, An-Nas, Al-Falaq, Al-Ikhlas, Al-Lahab, An-Nasr, Al-Kafirun, Al-Kautsar, Al-Ma'un, Quraisy).
4. Pembuatan aset pixel art: digambar lewat skrip/SVG di repo (usulan), atau Anda menyediakan.
