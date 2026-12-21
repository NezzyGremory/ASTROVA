# ASTROVA Design System

## Tujuan

Dokumen ini menetapkan bahasa visual untuk desain ASTROVA di FigCraft sebelum kode produk dibuat. Rujukannya adalah arahan Playful Science Futurism pada PRD, hasil pencarian lokal UI/UX Pro Max, dan aturan Anti-Slop. Sistem ini ditujukan untuk siswa SD/MI kelas IV-V sebagai target awal, dengan pemetaan kelas dan kurikulum yang masih perlu diverifikasi.

## Design Read

Reading this as: rangkaian dashboard dan pengalaman quest IPA untuk siswa SD/MI kelas IV-V, dalam bahasa visual science futurism yang hangat dan menyerupai buku lapangan, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

- **ENERGY 2:** antusias melalui ilustrasi fenomena dan satu aksi utama yang terang; tidak ramai pada seluruh layar.
- **RHYTHM 2:** pola komponen konsisten, dengan komposisi berbeda untuk beranda, peta dunia, quest, dan eksperimen.
- **MOTION 1:** animasi hanya mengonfirmasi perubahan keadaan atau mengarahkan perhatian. Tidak ada elemen yang bergerak terus menerus.

## Arah Visual

ASTROVA menggabungkan antarmuka edukasi yang terang dan rapi dengan ilustrasi sains yang terasa seperti tempat eksplorasi. Gunakan bidang warna datar dan bentuk organik yang merujuk ke objek ilmiah. Untuk desain pass ini, gunakan ungu dan putih. Jangan gunakan gradasi, bayangan, glow, blur, atau animasi dekoratif.

| Keputusan | Alasan |
|---|---|
| Kanvas dasar terang dengan ilustrasi sains yang kaya | Membantu keterbacaan instruksi di perangkat sekolah dan memberi ruang bagi objek pelajaran. |
| Satu panel utama per layar | Siswa dapat mengenali tindakan yang perlu dilakukan berikutnya. |
| Variasi susunan sesuai tugas | Quest berfokus pada aksi, lab pada variabel dan hasil, peta pada hubungan antar dunia. |
| Orbit jalur observasi sebagai motif ASTROVA | Garis menghubungkan objek, langkah eksperimen, dan progres sehingga menyampaikan eksplorasi, bukan dekorasi kosmik acak. |
| Ilustrasi objek sains asli | Tanaman, orbit, organ, dan energi menjelaskan materi yang sedang dipelajari. |

## Warna

Batasi warna aktif antarmuka per layar menjadi tiga warna dasar dan satu aksen. Warna dunia pembelajaran muncul sebagai warna konteks pada ilustrasi atau header dunia, satu konteks per layar. Warna status memiliki fungsi tersendiri dan selalu disertai label atau ikon.

| Token | Nilai | Pemakaian |
|---|---|---|
| `primary-purple` | `#7139C8` | Aksi utama, navigasi aktif, dan state terpilih. |
| `secondary-purple` | `#9569E8` | Detail ilustrasi besar, bukan teks kecil. |
| `light-purple` | `#DCCBFF` | Isi ilustrasi dan separator. |
| `deep-purple` | `#241443` | Latar sambutan dan teks kontras tinggi. |
| `text` | `#25213A` | Teks utama dan heading. |
| `white` | `#FFFFFF` | Permukaan utama dan teks pada tombol ungu. |
| `background` | `#F7F5FC` | Latar layar belajar. |

Kontras terhitung: `primary-purple` di atas `white` 6.73:1, `primary-purple` di atas `background` 6.22:1, `deep-purple` di atas `white` 16.72:1, dan `text` di atas `background` 14.31:1. `secondary-purple` di atas putih 3.84:1, jadi gunakan hanya sebagai detail ilustrasi besar. Gunakan pasangan warna yang lulus WCAG AA untuk teks. Status benar, salah, dan selesai harus memakai kata yang terlihat, bukan warna saja.

## Tipografi

Gunakan **Nunito** untuk heading dan **DM Sans** untuk teks isi. UI/UX Pro Max menemukan pairing ini cocok untuk pendidikan anak serta lebih ramah daripada font futuristik geometris yang padat. Heading membangun karakter; body tetap bersih saat dipakai untuk petunjuk dan penjelasan sains.

| Peran | Font dan berat | Ukuran / tinggi baris |
|---|---|---|
| Display | Nunito 800 | 36/44 desktop, 30/38 mobile |
| Judul halaman | Nunito 800 | 28/36 |
| Judul bagian | Nunito 700 | 22/30 |
| Judul kartu | Nunito 700 | 18/26 |
| Body utama | DM Sans 400 | 16/24 |
| Label dan petunjuk | DM Sans 500 | 14/20 |
| Data kecil | DM Sans 700 | minimum 14/20 |

Teks utama mobile tidak boleh di bawah 16 px. Gunakan kalimat pendek dan kata kerja konkret. Hindari label lebar berhuruf kapital penuh serta istilah teknis tanpa penjelasan.

## Tata Letak dan Spasi

Gunakan skala 4 px: `4, 8, 12, 16, 24, 32, 48, 64`. Setiap jarak memberi sinyal kedekatan atau batas antar tugas.

| Area | Arahan |
|---|---|
| Mobile portrait | Frame awal 390 x 844; padding tepi 16 px; empat kolom; gap 12 px; area navigasi bawah selalu menyisakan ruang konten. |
| Tablet | Frame awal 768 x 1024; grid delapan kolom; ringkas navigasi tanpa mengecilkan target sentuh. |
| Desktop | Frame awal 1440 x 1024; grid 12 kolom; lebar konten maksimum sekitar 1200 px; rail navigasi sekitar 216 px; gap kolom 24 px. |
| Target sentuh | Minimum 48 x 48 px untuk aksi utama dan navigasi; beri jarak minimal 8 px antara kontrol berdekatan. |
| Konten | Instruksi penting terlihat tanpa gulir panjang. Baris teks desktop sekitar 60-75 karakter. Jangan membuat scroll horizontal. |

## Bentuk dan Elevasi

- Panel fitur utama: radius 24 px agar terasa ramah dan mudah dikenali.
- Kartu materi: radius 18 px.
- Tombol dan field: radius 12 px.
- Badge hanya memakai bentuk kapsul ketika menyampaikan status ringkas. Jangan membuat semua kontrol berbentuk kapsul.
- Kartu dibedakan dengan bidang putih, batas lembut, dan jarak; jangan gunakan bayangan.
- Gunakan satu token elevasi untuk menu atau dialog yang memang melayang. Dialog mendapat backdrop secukupnya untuk memisahkannya dari tugas di belakang.

## Komponen Inti untuk FigCraft

Buat komponen dengan varian serta state, bukan sebagai gambar statis yang tampak interaktif.

1. **Action button:** utama biru tua dengan teks putih; sekunder memakai outline atau teks; ukuran sentuh minimum 48 px. Label spesifik, misalnya “Uji prediksimu” atau “Lihat hasil percobaan”.
2. **Quest feature:** satu kartu dominan berisi nama quest, tujuan belajar, langkah saat ini, dan satu aksi lanjut. XP tampil sebagai reward terpisah dari pemahaman konsep.
3. **World tile:** setiap dunia memakai komposisi ilustrasi yang sesuai materi. World tersedia, terkunci, dan akan datang memiliki label teks yang jelas.
4. **Progress stepper:** langkah Discover, Explore, Master memakai nama dan status teks. Jangan menyamakan progress quest dengan mastery akademik.
5. **Simulation control:** kontrol variabel diberi label, satuan atau rentang bila relevan, affordance keyboard, dan tombol reset yang jelas.
6. **Feedback panel:** tampilkan hasil prediksi, pengamatan, dan penjelasan sebab-akibat. Jawaban salah mengundang percobaan ulang tanpa menyalahkan siswa.
7. **Achievement:** lencana tampil sebagai apresiasi aktivitas. Hindari leaderboard, streak yang menghukum, atau XP sebagai ukuran kemampuan.
8. **Navigation:** siswa mendapat maksimum lima destinasi utama. Desktop memakai rail; mobile memakai bottom navigation dengan ikon dan label.
9. **Status dan data:** progress, loading, kosong, dan error memiliki state yang dirancang, bukan placeholder abu-abu sebagai isi akhir.

Satu layar hanya memiliki satu aksi primer. Semua kontrol harus mempunyai state default, focus, pressed, disabled, dan loading jika menunggu operasi.

## Ilustrasi dan 2D / 3D

Gunakan 2D untuk navigasi, kartu, penjelasan, kuis, laporan, dan struktur pelajaran. Gunakan ilustrasi orisinal yang menunjukkan objek terkait: lintasan air melalui akar dan daun, hubungan Bumi-Bulan, organ dengan anotasi, atau benda yang bergerak setelah gaya diberikan. Hindari ilustrasi generik yang tidak mengajarkan apa pun.

3D hanya tampil ketika perspektif ruang mendukung tugas: avatar, pratinjau wardrobe, objek tata surya, atau mekanika tertentu. Jangan menaruh 3D berat sebagai latar dashboard. Sediakan gambar poster 2D dan label aksesibel sebagai fallback. Jika avatar muncul, jadikan satu elemen sekunder di beranda atau profil, tidak menyaingi quest.

## Interaksi dan Gerak

| Token | Arahan |
|---|---|
| Feedback tap | Respons visual dalam sekitar 100 ms, tanpa menghalangi aksi berikutnya. |
| Hover / focus | 120-180 ms untuk warna atau outline. State focus jelas dengan ring 2-4 px. |
| Transisi panel | Tanpa animasi. Ganti state langsung dan pertahankan fokus pada tujuan navigasi. |
| Animasi ilustrasi | Tidak digunakan pada desain pass ini. Perubahan variabel ditunjukkan lewat state visual statis. |
| Reduced motion | Tidak ada gerak dekoratif yang perlu dikurangi. |

Motif orbit muncul sebagai garis statis atau progres pada jalur quest. Perubahan variabel ditunjukkan dengan label dan ilustrasi state, bukan animasi.

## Tema

Gunakan tema terang untuk seluruh prototipe siswa. Permukaan stabil menjaga instruksi mudah dibaca di kelas, dan pemilik produk meminta kombinasi ungu-putih pada pass ini. Tema gelap berada di luar scope desain ini.

## Panduan Copy

- Pakai Bahasa Indonesia singkat dan sesuai usia.
- Utamakan kata kerja yang menjelaskan aksi: “Atur cahaya”, “Amati daun”, “Bandingkan hasil”.
- Jelaskan istilah seperti fotosintesis setelah siswa melihat fenomena.
- Beri feedback yang menerangkan alasan ilmiah, bukan hanya jawaban benar atau salah.
- Jangan membuat klaim hasil belajar, keamanan, adopsi guru, atau akurasi kurikulum tanpa bukti.
- Tandai progres contoh sebagai data demo saat desain memperlihatkan nilai sampel.

## Urutan Pembuatan di FigCraft

1. **Foundations:** token warna, teks, spasi, radius, state fokus, dan contoh pasangan kontras.
2. **Core components:** tombol, navigation item, progress stepper, quest feature, world tile, simulation control, feedback panel, achievement.
3. **Student flow:** beranda, peta dunia, detail quest, eksperimen, hasil dan feedback.
4. **Teacher flow:** overview kelas dan detail progres siswa, dengan informasi mastery dipisah dari XP.
5. **Responsive frames:** adaptasikan layar student dan teacher ke mobile, tablet, dan desktop, lalu periksa keterbacaan dan target sentuh.

## Anti-Slop Review untuk Spesifikasi

- **Design Read dan dials:** ditetapkan di atas dan konsisten dengan energi yang terukur.
- **Alasan keputusan visual:** warna, type, layout, kartu, ilustrasi, dan gerak memiliki alasan tertulis.
- **Palette:** maksimum tiga warna dasar dan satu aksen aktif per layar; warna dunia dibatasi pada konteks yang relevan.
- **Template:** tidak memakai susunan hero generik atau grid kartu seragam. Struktur mengikuti tugas belajar.
- **CTA:** label spesifik terhadap aktivitas; tidak memakai tombol generik.
- **Ilustrasi:** setiap gambar terhubung langsung ke topik sains atau langkah belajar.
- **Klaim:** tidak ada testimonial, statistik, atau klaim manfaat yang belum dibuktikan.
- **Fungsi dan aksesibilitas:** semua target interaktif diberi state dan label, tetapi perilaku prototipe serta kontras tiap frame belum dapat dinyatakan lulus sebelum layar final tersedia dan diuji.
