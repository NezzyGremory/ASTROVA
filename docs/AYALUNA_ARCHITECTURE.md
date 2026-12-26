# AYALUNA — Arsitektur

Stack tetap ASTROVA: Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, Postgres (`pg`).

```
content/source/*.txt        Berkas Tanzil asli (teks Uthmani, terjemahan Kemenag, transliterasi, metadata), tidak diubah
scripts/build-quran.mjs     Membangun src/content/quran.json (38 surah: Al-Fatihah + Juz 'Amma) dengan pemeriksaan otomatis
src/content/stages.ts       STAGES bertipe + atribusi
src/lib/journey.ts          Aturan tahap berurutan, XP, milestone, URL audio (murni, dipakai server dan klien)
src/lib/exercises.ts        Pembuat latihan dari ayat asli (murni)
src/features/journey/       geometry, pixel, character, scene (seni); JourneyScene, JourneyScreen, LearnPanel, Practice, Celebration, audio
src/app/api/v1/[...segments] journey (GET), journey/complete (POST)
src/components/AppShell.tsx Welcome, Login (nama panggilan + Google), siswa → JourneyScreen
```

**Data.** Satu tabel baru `stage_progress(user_id, stage_no, completed_at)`, dibuat idempoten oleh `db.ts` (`init()`) dan ada di `supabase/schema.sql`. XP memakai `xp_transactions` yang ada (`quest_id` kosong, `dedupe_key = stage:user:no`). Teks ayat tidak disimpan di database; ia berada di JSON bertanda sumber agar tak bisa berubah lewat aplikasi. Tabel ASTROVA lama (quest, avatar, kelas) tidak diubah atau dihapus.

**Aturan server.** `journey/complete` menolak tahap tak dikenal (422) dan tahap yang belum terbuka (409); mengulang tahap selesai aman (tanpa XP ganda). Server tidak dapat memverifikasi bahwa latihan dikerjakan (latihan berjalan di klien); ini diterima untuk MVP tanpa penilaian.

**Privasi.** Tidak ada mikrofon, rekaman, atau penilaian suara. Audio hanya diputar dari EveryAyah (Alafasy 128kbps).

**Dihapus.** Lab/avatar 3D, `three`, `@react-three/*`, `framer-motion`, endpoint simulasi fotosintesis, layar siswa sains lama. Fitur guru, admin, kelas, dan endpoint sains lama juga dihapus dari kode (route, API klien, UI, seed). Tabel lama di database tidak disentuh (tanpa migrasi destruktif). Hanya ada satu jenis pengguna: akun biasa, masuk dengan nama panggilan + sandi atau Google. Login Google pertama kali otomatis membuat akun (nama dari bagian depan email; sandi acak yang tidak diketahui siapa pun).

**Dunia 38 tahap.** Tahap dikelompokkan 4 per tingkat: papan datar di dalam tingkat, tangga di antara tingkat; rumah pohon bergeser mengikuti jumlah tahap (`geometry.ts`).

**Latihan dan ujian.** Latihan memakai jendela ≤5 ayat berurutan (`practiceStage`). Setelah lima latihan ada **Ujian singkat: lengkapi surah** (`examRound`): ≤5 soal dari seluruh surah, menyembunyikan satu kata atau separuh akhir ayat; pilihan selalu potongan ayat asli. Lulus bila benar ≥60%; belum lulus boleh mengulang tanpa hukuman. Tahap hanya bisa diselesaikan setelah lulus ujian (di klien).
