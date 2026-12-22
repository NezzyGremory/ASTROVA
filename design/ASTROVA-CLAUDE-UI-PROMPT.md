# Prompt Claude: lanjutkan UI/UX ASTROVA

Salin prompt di bawah ke Claude Code dari folder root proyek ASTROVA.

```text
Lanjutkan desain dan implementasi frontend ASTROVA. Fokus pada UI/UX yang ringkas, jelas, responsif, dan terasa seperti produk edukasi sains untuk siswa SD/MI kelas IV–V.

Sebelum mengubah kode, baca AGENTS.md/CLAUDE.md yang berlaku, README, `design/DESIGN.md`, `design/ASTROVA-DESIGN-SYSTEM.md`, `design/ASTROVA-IA.md`, dan `design/ASTROVA-UI-UX-REFERENCE.svg`. Periksa juga layar dan komponen yang sudah ada. Jika tersedia, gunakan skill UI UX Pro Max dan Anti-Slop; jadikan dokumen desain proyek sebagai arah visual. Referensi SVG ini menjadi acuan terbaru bila aturan navigasi di spesifikasi lama berbeda.

Pertahankan stack Next.js, React, TypeScript, Tailwind, dan struktur serta fitur proyek yang sudah bekerja. Kerjakan frontend; jangan mengganti arsitektur, menghapus alur yang ada, atau memindahkan logika bisnis ke komponen UI.

Ikuti visual ASTROVA: ungu dan putih solid, tanpa gradasi, bayangan, glow, blur, atau animasi dekoratif. Pertahankan karakter hangat dan khas melalui ilustrasi sains/karakter, komposisi yang bervariasi, dan motif jalur observasi yang hanya dipakai untuk menjelaskan alur. Gunakan teks Indonesia yang pendek dan mudah dipahami anak.

Sederhanakan UX: maksimal empat tujuan navigasi siswa—Beranda, Jelajah, Koleksi, Profil. Virtual Lab masuk dari alur quest, bukan menu tambahan. Setiap layar punya satu tujuan dan satu tombol utama. Hindari paragraf panjang, menu bertingkat, dashboard yang penuh metrik, kartu berulang, dialog yang tidak perlu, dan istilah teknis untuk siswa.

Rancang quest sebagai: lihat fenomena → buat prediksi → coba eksperimen 3D → amati hasil → baca penjelasan singkat → jawab satu pertanyaan. Jadikan 3D bagian dari aktivitas, dengan kontrol sentuh yang jelas serta fallback 2D saat perangkat tidak mendukung. Progress belajar dan XP tetap terpisah. Adaptasikan dashboard guru/admin agar fitur penting tetap tersedia tanpa menjejalkan informasi.

Pastikan tampilan mobile dan desktop, navigasi keyboard, fokus terlihat, kontras dan target sentuh yang layak, serta state kosong/loading/error yang ringkas. Sebelum selesai, tinjau setiap elemen dengan pertanyaan “apa gunanya bagi pengguna?” dan pastikan desain tetap khas ASTROVA, bukan pola template generik. Laporkan layar/komponen yang diubah dan fitur yang belum bisa diselesaikan.
```

## Acuan visual

[ASTROVA UI/UX Reference](./ASTROVA-UI-UX-REFERENCE.svg) · [Design direction](./DESIGN.md) · [UX map](./ASTROVA-IA.md)
