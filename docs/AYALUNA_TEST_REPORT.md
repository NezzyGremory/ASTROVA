# AYALUNA — Laporan pengujian (2026-12-24)

Dijalankan nyata: `npm run typecheck`, `npm run build`, `npm test`, dan uji uji-ujung (Chrome headless + `next start`, database Supabase dev) dari `frontend/tests/e2e/`. Data uji (akun `ay-*`, baris `stage_progress`/XP milik `astro-student`) sudah dihapus setelahnya.

| Area | Hasil |
|---|---|
| Typecheck, build produksi | Lolos |
| Unit (`npm test`, 9 tes) | Lolos: aturan tahap berurutan, milestone, URL audio, 38 surah (urutan dan jumlah ayat) dan teks Arab tiap ayat sama persis dengan berkas Tanzil (awalan Bismillah dibuang; 97:1 punya urutan harakat berbeda di kata pertama Bismillah, sisanya identik), validitas latihan berjendela (3 pilihan unik, satu benar) di semua tahap, pengurutan, masking, ujian singkat (3 pilihan unik, satu benar, ayat bisa dipulihkan persis dari jawaban) |
| Audio | 571/571 URL EveryAyah merespons 200 (HEAD; sebagian perlu diulang karena galat jaringan sesaat, bukan HTTP). Di Chrome headless tombol putar masuk status "Memuat audio" saja; **suara belum didengar manusia** |
| Branding | Judul tab, tagline, welcome, header: AYALUNA |
| E2E (satu tahap) | Lolos: 38 penanda (1 current, 37 locked disabled), tahap terkunci tidak bisa diklik, panel + Esc, teks Arab di panel, lima latihan berjendela 5 ayat, ujian singkat (dijawab salah semua: "Belum lulus" dan tahap tidak bisa diselesaikan; ulang ujian: lulus), +20 XP, karakter berjalan ke tahap 2, 36 tahap tetap terkunci, progres bertahan setelah muat ulang, tanpa error konsol |
| E2E (akhir) | Lolos semua langkah: tahap 1–37 lewat API, tahap 38 (An-Naba', 40 ayat) lewat UI termasuk ujian, perayaan "SELAMAT, KAMU HEBAT, [NAMA]!", 760 XP, ulang tahap 38 tidak menambah XP, tahap 39 ditolak (422), "Kurangi gerak" mematikan animasi dan tersimpan setelah muat ulang. Tangkapan dunia 38 tahap (tangga bertingkat, rumah pohon di ujung) diperiksa |
| Login Google | **Belum diuji nyata**: butuh `SUPABASE_URL`/`SUPABASE_ANON_KEY` dan provider Google aktif. Yang diuji hanya turunan nama panggilan dari email dan kompilasi. Rute lama (guru/admin/kelas) sudah dihapus; panggilan ke sana kini 404 |
| Ponsel 390px | Tangkapan diperiksa: tidak ada gulir horizontal halaman, penanda dan panel terbaca |
| Bug ditemukan dan diperbaiki saat uji | (1) stempel waktu rAF negatif membuat indeks bingkai -1 → crash gambar; (2) lapisan paralaks menambah lebar gulir sehingga dunia kosong di kanan → `overflow: hidden` pada dunia |

**Belum diuji / manual:** bunyi audio di perangkat nyata; layar sentuh sungguhan (geser dengan jari); performa di perangkat kelas bawah (belum diukur); keyboard penuh di panel (fokus awal ke panel, Esc menutup; tidak ada penahan fokus); tinjauan teks oleh guru PAI; tampilan layar ujian di ponsel (tangkapan tidak diambil). Seed pengembangan dihapus sehingga masalah `npm run dev` di DB ini ikut hilang (belum dicoba).
