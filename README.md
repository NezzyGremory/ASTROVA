# AYALUNA

**Satu Ayat, Satu Langkah, Menuju Hafalan Terbaik.** — A Little Journey Through the Qur'an.

Aplikasi web untuk anak SD menghafal surat pendek: dengar, ulangi, baca, latihan, lalu karakter pixel art naik tangga menuju rumah pohon. Adaptasi dari ASTROVA (fondasi Next.js/Postgres dipertahankan). Dokumen: `docs/AYALUNA_*.md`. Cakupan: 38 tahap (Al-Fatihah + Juz 'Amma, An-Nas sampai An-Naba'), 571 ayat, tiap tahap diakhiri ujian singkat "lengkapi surah". Masuk dengan nama panggilan + sandi atau Google (tanpa fitur guru/admin). Login Google butuh `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `frontend/.env.local`, provider Google aktif di Supabase Auth, dan redirect URL `<alamat-situs>/api/v1/auth/google/callback` terdaftar. Jalankan: `cd frontend && npm install && npm run build && npm start` (butuh `DATABASE_URL`, lihat `frontend/.env.example`). Tes: `npm test`.

Sumber konten: teks Al-Qur'an, terjemahan Kemenag, dan transliterasi dari Tanzil Project (tanzil.net, CC BY 3.0, tidak boleh diubah); audio dari EveryAyah.com (Mishary Alafasy). Konten perlu ditinjau guru PAI sebelum rilis.

---
Dokumentasi ASTROVA asli (riwayat):

<div align="center">
  <img src="docs/assets/astrova-logo.svg" width="460" alt="ASTROVA — A Universe of Discovery" />
  <p><strong>Play. Learn. Discover.</strong><br />Petualangan belajar sains untuk siswa, guru, dan pengelola.</p>
</div>

<p align="center">
  <img src="docs/assets/astrova-hero.gif" width="100%" alt="Animasi ASTROVA: dunia sains, quest, dan tanaman yang tumbuh" />
</p>

<p align="center">
  <a href="#fitur"><strong>Fitur</strong></a> ·
  <a href="#web--mobile"><strong>Web & Mobile</strong></a> ·
  <a href="#mulai-lokal"><strong>Mulai lokal</strong></a> ·
  <a href="#arsitektur"><strong>Arsitektur</strong></a> ·
  <a href="#lisensi"><strong>Lisensi</strong></a>
</p>

ASTROVA mengajak anak belajar sains dengan urutan **lihat → jelajahi → pahami**. Siswa membuka dunia, memilih quest, menguji pemahaman, lalu melihat progres belajarnya. Guru mengelola kelas dan tugas; admin meninjau dunia, quest, dan reward.

![Alur belajar ASTROVA: predict, explore, discover](docs/assets/learning-loop.gif)

## Web & Mobile

| Platform | Pengalaman |
| --- | --- |
| Web | Aplikasi Next.js responsif untuk desktop, tablet, dan browser mobile. |
| Mobile | PWA yang bisa ditambahkan ke home screen; navigasi dan layar disusun untuk sentuhan. |
| Native Android/iOS | Belum ada aplikasi store terpisah. Repo ini berisi web app dan PWA. |

Manifest dan service worker sudah ada. Permintaan API tidak dimasukkan ke cache offline agar data akun tidak tersimpan di cache browser.

## Fitur

### Siswa

- Daftar dan masuk memakai nama panggilan; profil tidak meminta data pribadi yang tidak diperlukan.
- Onboarding, pilihan avatar, wardrobe, enam dunia sains, dan daftar quest dalam tiap dunia.
- Progres quest, catatan refleksi, lencana, XP, level, serta item yang terbuka dari aktivitas belajar.
- Enam format kuis: pilihan ganda, benar/salah, gambar, mencocokkan, mengurutkan, dan berbasis situasi.
- Quest dengan lab tanaman: prediksi, percobaan, pencatatan pengamatan, penjelasan, refleksi, dan kuis. Cahaya, air, dan lama pengamatan langsung mengubah tanaman model dan grafik hubungan variabel-hasil. Quest tanpa lab langsung menuju pertanyaan.
- Navigasi siswa: Beranda, Jelajah, Koleksi, Profil. Virtual Lab dibuka dari quest yang memakainya; pengamatan baru dihitung sebagai eksperimen saat siswa menekan "Catat pengamatan".
- Status tugas kelas dan kode untuk bergabung ke kelas.

### Guru

- Membuat beberapa kelas, mengganti nama kelas, dan membagikan kode undangan.
- Menugaskan quest dengan batas waktu opsional.
- Melihat roster dan progres per kelas, penyelesaian tugas, hasil kuis, serta konsep yang perlu didampingi.
- Mengunduh laporan kelas sebagai CSV.

### Admin

- Mengatur peran pengguna.
- Mengubah nama, deskripsi, dan status terbit dunia.
- Membuat quest draft (termasuk memilih pengalaman lab: tanpa lab atau lab tanaman), memeriksa isi dan kunci jawaban, lalu menerbitkan atau menyembunyikan quest.
- Mengubah aturan lencana dan item wardrobe.

> **Catatan konten:** Nature World berisi quest contoh aktif. Lima dunia lain sudah tersedia sebagai pratinjau dan memerlukan isi pelajaran tambahan. Lab pertumbuhan tanaman adalah model pembelajaran sederhana, bukan prediksi ilmiah untuk tanaman nyata. Sumber dan batas modelnya dicatat di [docs/science-sources.md](docs/science-sources.md).

## Tampilan dan arsitektur

ASTROVA menggunakan bidang warna ungu-putih yang solid. Diagram berikut membedakan database development saat ini dari target produksi.

![Arsitektur ASTROVA: aplikasi Next.js, REST API, dan Supabase PostgreSQL](docs/assets/architecture.svg)

**Stack saat ini:** Next.js App Router, React, TypeScript, Tailwind CSS, Next.js Route Handlers, Supabase PostgreSQL (driver `pg`), Three.js, React Three Fiber, Drei, dan PWA.

**Database:** Supabase PostgreSQL. Skema ada di `supabase/schema.sql` (jalankan sekali di SQL Editor), koneksi lewat `DATABASE_URL` di `frontend/.env.local`. Route server memeriksa sesi dan peran, memvalidasi jawaban, lalu menghitung XP dan reward. Saat `npm run dev`, akun demo dan konten awal dibuat otomatis jika kosong.

**Deployment:** Vercel untuk Next.js, isi `DATABASE_URL` di environment variables Vercel. Data demo tidak dibuat di production.

## Karakter 2D dan lab 3D

Karakter anak (wardrobe, onboarding) adalah ilustrasi kartun 2D vektor di `features/avatar/AvatarPreview.tsx`. Warna dan bagiannya mengikuti pilihan rambut, pakaian, sepatu, dan aksesori. Ia berkedip, bernapas, dan melambai pelan, dan gerak itu berhenti saat pengguna memilih gerak dikurangi. Ilustrasi ini buatan sendiri dan belum final; ilustrator dapat menggantinya tanpa mengubah props.

Lab tanaman memakai Three.js, React Three Fiber, dan Drei. Model lab saat ini adalah **placeholder** dari bentuk dasar, bukan aset final. Scene dimuat malas, dirender hanya saat berubah dan saat terlihat di layar, dengan DPR maksimal 1,5. Jika WebGL tidak tersedia atau scene gagal, aplikasi menampilkan gambar 2D dengan pakaian yang sama. Putar dengan geser mendatar, tombol, atau tombol panah keyboard; geser vertikal tetap menggulir halaman.

Aset GLB yang masih dibutuhkan untuk lab (taruh di `frontend/public/assets/3d/`): pot, tanaman bertahap tumbuh, dan matahari untuk lab.

## Mulai lokal

### Persyaratan

- Node.js 24 atau lebih baru
- npm

### Git Bash

```bash
cd /c/Users/Lenovo/Documents/ASTROVA/frontend
cp -n .env.example .env.local
npm install
npm run dev
```

### PowerShell

```powershell
Set-Location C:\Users\Lenovo\Documents\ASTROVA\frontend
Copy-Item .env.example .env.local -ErrorAction SilentlyContinue
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Tidak perlu Docker, PHP, atau phpMyAdmin untuk menjalankan versi lokal.

### Akun demo lokal

Kata sandi untuk ketiga akun: `orbit-astrova`.

| Peran | Nama akun |
| --- | --- |
| Siswa | `astro-student` |
| Guru | `astro-teacher` |
| Admin | `astro-admin` |

Akun demo hanya untuk development lokal. Jangan gunakan kata sandi demo di layanan publik.

## Perintah proyek

Jalankan dari folder `frontend/`:

```bash
npm run dev        # server development
npm run typecheck  # pemeriksaan TypeScript
npm run build      # production build
npm run start      # jalankan production build
```

## Struktur folder

```text
ASTROVA/
├── docs/
│   └── assets/                 # GIF dan SVG README
├── frontend/
│   ├── public/                 # ikon, service worker, aset publik
│   └── src/
│       ├── app/                # Next.js UI, manifest, dan API routes
│       ├── components/         # UI siswa, guru, dan admin
│       ├── features/avatar/    # karakter kartun 2D (SVG)
│       ├── lib/                # autentikasi dan koneksi PostgreSQL
│       ├── services/           # klien API
│       └── types/              # model API TypeScript
├── .gitignore
├── LICENSE
└── README.md
```

## Deployment

Isi `DATABASE_URL` (Supabase, Transaction pooler) di environment variables Vercel. Jangan deploy akun demo sebagai data produksi: seed otomatis hanya jalan di luar production, jadi buat akun admin pertama secara manual.

## Aset visual

- `docs/assets/astrova-hero.gif` — animasi header ASTROVA.
- `docs/assets/learning-loop.gif` — alur belajar Predict → Explore → Discover.
- `docs/assets/astrova-logo.svg` — logo vektor ASTROVA.
- `docs/assets/architecture.svg` — diagram stack dan database.

Semua aset README ini disimpan lokal di repo dan memakai palet solid ASTROVA.

## Lisensi

Proyek ini memakai lisensi [MIT](LICENSE). Aset pihak ketiga, jika ditambahkan kemudian, tetap mengikuti lisensi masing-masing.

## Akun dan kata sandi

Akun anak tidak menyimpan email, jadi tidak ada tautan "lupa sandi lewat email". Guru mengatur ulang sandi siswa di kelasnya (tab Siswa & laporan), admin mengatur ulang sandi siapa pun (tab Pengguna). Sandi sementara tampil satu kali dan semua sesi lama akun itu dicabut. Semua peran dapat mengganti sandi sendiri lewat tombol "Ganti sandi" di header. Masuk dikunci 10 menit setelah 5 kali gagal (penghitung di memori server). Masuk dengan Google dan pindah ke Supabase belum dikerjakan; keduanya butuh proyek Supabase dan klien OAuth Google milik pemilik proyek.
