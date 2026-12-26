# AYALUNA — Arah seni pixel art

Semua aset digambar dengan kode (`frontend/src/features/journey/`), bukan gambar yang diimpor, sehingga satu palet dan satu kerapatan piksel berlaku untuk semuanya.

| Aspek | Standar |
|---|---|
| Kerapatan piksel | 1 piksel logis. Dunia 1450×224 piksel logis, ditampilkan skala bulat 2× (laptop/ponsel) atau 3× (layar tinggi ≥1000px). `image-rendering: pixelated`, tanpa skala non-bulat. |
| Perspektif | Side-view. Jalur kayu naik dari kiri bawah ke rumah pohon di kanan atas. |
| Cahaya | Dari kiri atas (matahari kiri atas). Sisi kiri objek lebih terang, sisi kanan dan bawah lebih gelap. |
| Kontur | Kontur gelap `#3a2545` (ungu-cokelat) hanya untuk objek utama: karakter, pohon besar, rumah, tepi papan. Latar (gunung, bukit, pohon belakang) tanpa kontur agar terasa jauh. |
| Palet | Langit biru 5 pita (dither di batas pita, bukan gradient); hijau hutan/rumput; cokelat kayu 5 tingkat; krem; lavender dan ungu (`#8d5be0`, `#5b32a8`, `#b79cf0`) sebagai aksen identitas: atap, bendera tahap, ransel/baju karakter. Detail di `pixel.ts` (`C`). |
| Karakter | 14×26 piksel, menghadap kanan, kepala besar (proporsi anak). Satu kostum: kaos ungu, celana biru, ransel cokelat. Animasi: idle (2), walk (4), climb (4), happy (2), celebrate (4), complete (1), semua dari bingkai dasar yang sama (`character.ts`). |
| Lapisan | sky (paralaks 0.15), far (0.35), mid (0.6), back (0.8), main (1), canopy (1, bergoyang 1 piksel), front (1). Penanda tahap (HTML) berada di atas semuanya. |
| Animasi ambient | Awan (CSS translate), burung (2 bingkai, lewat jarang), daun jatuh (7 elemen), goyang kanopi. Semuanya CSS ringan; mati bila "Kurangi gerak" atau `prefers-reduced-motion`. |
| Penamaan | Fungsi `drawX` per lapisan di `scene.ts`; sprite `buildCharacter()`, `cloudSprite`, `birdSprite`, `trophySprite`, `balloonSprite`. |
| Ekspor | Tidak ada berkas gambar: kanvas dirender saat dimuat (±7 kanvas 1450×224). |

Benchmark yang dievaluasi sebelum UI dibangun: karakter, segmen pohon, tangga, rumah pohon, tanah, bukit, langit, awan, penanda tahap (lihat tangkapan di sesi pengembangan). Hasil: skala karakter terhadap pintu (26 vs 24 piksel) terbaca, rumah diperbesar setelah benchmark pertama, kanopi depan digeser agar atap terlihat.

## Pembaruan gaya UI (rujukan Kidory)

Atas permintaan pemilik produk, kulit antarmuka diganti mengikuti rujukan aplikasi buku cerita: latar tan (#dca760), kartu putih/krem bersudut 28px tanpa garis tebal, aksen cokelat (#8c4f3d, #4a2a1e), jingga (#f2a23a) dan hijau (#4fb04f), tombol dan chip berbentuk pil, huruf Plus Jakarta Sans, bilah navigasi bawah mengambang di ponsel, kartu surah bergambar (`StageArt`, ilustrasi SVG datar) dalam rak geser dengan chip penyaring. Logo baru: bulan sabit di atas tiga anak tangga dengan tunas hijau (`Brand.tsx`, `public/ayaluna-icon.svg`). Palet dunia pixel art (atap, bendera, baju karakter) ikut diubah dari ungu ke terakota. Ini menggantikan identitas ungu-putih di PRD awal; tetap tanpa gradient dan tanpa ikon emoji.

## Pembaruan: dunia 2D vektor

Pixel art diganti ilustrasi 2D vektor berlapis (kontur cokelat, bayangan, sorot, tekstur kayu dan daun) tanpa gradient, digambar dengan kode di kanvas berkepadatan 2x (karakter 8x) agar tepinya halus. Geometri dunia dan logika tahap tidak berubah. Penambahan: masjid kecil di kejauhan, bulan sabit di puncak rumah pohon, pagar tali, bendera terakota. Halaman sambutan beranimasi (awan, bulatan latar, kartu surah mengambang, masuk bertahap), halaman masuk diringkas (tab Masuk/Daftar, tombol Google, dua isian), beranda ditambah kartu "Lanjutkan belajar" dan "Tingkat" (cincin progres per 4 tahap). Animasi mati bila pengguna memilih gerak dikurangi.
