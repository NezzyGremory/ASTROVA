# ASTROVA: spesifikasi frame FigCraft

**Status:** handoff desain terperinci untuk alur MVP. Ini spesifikasi kanvas, bukan aplikasi. Nilai progres dan hasil di bawah hanya data demo untuk memperlihatkan susunan layar, bukan data siswa nyata atau klaim hasil belajar.

## Arah visual yang dipakai

Reading this as: alur belajar sains untuk siswa SD/MI kelas IV–V, dengan bahasa science futurism yang hangat seperti buku lapangan; dial ENERGY 2 / RHYTHM 2 / MOTION 1.

Gunakan sistem visual ASTROVA di `DESIGN.md`: Nunito untuk heading, DM Sans untuk isi, `primary-purple #7139C8`, `deep-purple #241443`, `white #FFFFFF`, `background #F7F5FC`, dan `light-purple #DCCBFF`. Tidak ada gradasi, bayangan, glow, blur, atau animasi dekoratif. Jarak dasar 4/8/12/16/24/32 px; padding frame mobile 16 px; tombol utama minimal 48 px tinggi; radius panel besar 24 px, kartu 18 px, tombol/field 12 px. Tampilkan state dengan teks dan bentuk selain warna.

Motif ASTROVA adalah jalur observasi: garis tipis yang menghubungkan objek sains atau langkah eksperimen. Pakai sebagai penjelas alur, bukan ornamen berulang. Hanya satu aksi utama per frame. Semua teks mobile minimum 16 px untuk body. Kontras dicek pada warna akhir sebelum desain dianggap final.

## Grid dan aturan umum

### Siswa mobile

- Semua frame portrait: **390 × 844 px**.
- Gutter kiri/kanan: **16 px**, area konten **358 px**.
- Header tanpa judul: area x16, y16, lebar358, tinggi48 px.
- Area isi: x16, y80, lebar358, sampai y756 px; bila isi lebih tinggi, konten yang scroll, header dan navigasi tetap terlihat.
- Navigasi bawah: x0, y772, lebar390, tinggi72 px. Beranda, Jelajah, Lab, Koleksi, Profil; ikon berlabel, target tiap item sekurangnya48×48 px. Sisakan 16 px ruang di atas navigasi dari konten.
- Frame onboarding tidak memakai navigasi bawah.

### Guru desktop

- Semua frame: **1440 × 1024 px**.
- Rail kiri: x0, y0, lebar216 px, tinggi1024 px. Header rail memuat wordmark; menu vertikal memakai label dan ikon.
- Header konten: x240, y24, lebar maksimum1160 px, tinggi64 px.
- Konten: x240, y112, lebar maksimum1160 px. Grid 12 kolom, gutter24 px. Hindari teks isi lebih lebar sekitar75 karakter.
- Data contoh wajib diberi label **“Data demo”** dekat ringkasan atau tabel. Jangan gunakan nama anak nyata, foto profil, peringkat, statistik pemasaran, atau diagnosis kemampuan.

## Daftar frame dan spesifikasi

### M01 · Sambutan dan jalur masuk

**Frame:** 390 × 844 px. **Tujuan:** memperkenalkan pengalaman dan menawarkan jalur masuk yang tidak meminta data berlebih.

**Susunan:**

1. Wordmark ASTROVA di x16/y20; descriptor kecil “A Universe of Discovery”.
2. Ilustrasi sains utama sekitar x38/y120/w314/h220: seorang penjelajah kecil mengamati daun dengan garis orbit/jalur pengamatan. Ilustrasi perlu dibuat sebagai aset orisinal; placeholder diberi label `Ilustrasi karakter menyusul` pada file kerja.
3. Judul: **“Sains dimulai dari rasa ingin tahu.”**
4. Isi: **“Lihat fenomena, coba sendiri, lalu temukan penjelasannya.”**
5. Panel pilihan akun: tombol utama **“Saya siswa”** dan tombol sekunder **“Saya guru”**. Di bawahnya, teks bantu: **“Siswa dapat bergabung melalui kelas atau pendamping.”**
6. Catatan privasi: **“Gunakan nama panggilan. Jangan tulis nama lengkap atau informasi pribadi.”**
7. Teks kecil: **“Target awal: kelas IV–V. Materi perlu ditinjau sesuai kurikulum.”**

**Komponen/state:** default; focus keyboard terlihat; tombol disabled hanya bila transisi loading; state loading memakai teks “Menyiapkan ruang belajar…” dan slot ukuran tetap. Jangan membuat formulir kredensial palsu.

**Prototipe:** `Saya siswa` → M02. `Saya guru` → D01. Wordmark tidak perlu menjadi tautan.

### M02 · Nama panggilan dan pilihan avatar

**Frame:** 390 × 844 px. **Tujuan:** memberi identitas visual tanpa menambah pengumpulan data personal.

**Susunan:**

1. Tombol kembali **“Kembali”**; indikator dua langkah: **“Langkah 1 dari 2”**.
2. Heading **“Pilih nama panggilanmu”**.
3. Field berlabel **“Nama panggilan”**, contoh di dalam field bukan label: `Bintang`. Helper: **“Jangan gunakan nama lengkap.”**
4. Heading **“Pilih penjelajah”** dan satu panel pratinjau avatar. Mulai dengan dua siluet karakter ilustratif yang dapat dipilih; opsi penampilan tidak diberi asumsi gender. Label **“Karakter 1”** dan **“Karakter 2”** sampai desain karakter ditetapkan.
5. Pilihan pakaian awal ditampilkan sebagai preview, tanpa harga atau mekanisme pembelian.
6. Tombol utama sticky: **“Simpan pilihan”**. Di bawahnya: **“Kamu bisa mengganti tampilan nanti.”**

**Komponen/state:** nama kosong; nama valid; batas panjang nama; karakter belum dipilih; karakter terpilih; tombol fokus/pressed/disabled. Validasi ramah: **“Tulis nama panggilan agar kami bisa menyapamu.”** Jangan menampilkan error sampai submit atau blur.

**Prototipe:** kembali → M01. Pilih karakter mengubah outline dan pratinjau. `Simpan pilihan` → M03. Profil demo yang ditunjukkan di frame berikutnya harus menyebut **“Data demo”**.

### M03 · Beranda siswa

**Frame:** 390 × 844 px. **Tujuan:** menjawab “apa yang bisa kulakukan sekarang?” dengan satu quest utama.

**Susunan:**

1. Header: salam **“Halo, Bintang!”** dan label status kecil **“Profil demo”**. Avatar kecil 40×40 px di kanan. Nama ini contoh tampilan, bukan nama akun nyata.
2. Bar ringkas di bawah header: **“Level 2”**, **“120 XP · data demo”**; XP visual tidak menempati lebih banyak ruang daripada quest.
3. Kartu quest utama tinggi sekitar270 px dengan ilustrasi daun dan cahaya: label konteks **“Nature World · data demo”**, judul **“Cahaya untuk tumbuh”**, tujuan **“Cari tahu mengapa cahaya dibutuhkan tanaman.”**, langkah **“Langkah: buat prediksi”**, tombol **“Lanjutkan quest”**.
4. Ringkasan belajar sederhana: judul **“Perjalanan belajarmu”**, teks **“2 dari 5 aktivitas selesai · data demo”**, stepper berlabel **Kenali / Coba / Pahami**. Jangan menafsirkan ini sebagai nilai atau mastery.
5. Pintasan Lab: **“Ingin mencoba eksperimen?”**, tombol **“Masuk Virtual Lab”**.
6. Satu achievement preview kecil: **“Lencana: Pengamat Teliti · data demo”**. Hindari streak dan peringkat.
7. Navigasi bawah dengan **Beranda** aktif.

**Komponen/state:** quest direkomendasikan; quest selesai (CTA menjadi **“Lihat ringkasan”**); progress kosong untuk pengguna baru; loading content menjaga dimensi kartu; state gagal memuat menampilkan **“Quest belum bisa dibuka”** dan **“Coba lagi”**.

**Prototipe:** `Lanjutkan quest` → M05. `Masuk Virtual Lab` → M06. `Jelajah` → M04. `Lab` → M06. Navigasi lain mengarah ke frame koleksi/profil bila tersedia; bila frame itu belum ada, tampil sebagai spesifikasi komponen, bukan kontrol mati.

### M04 · Peta dunia

**Frame:** 390 × 844 px. **Tujuan:** membantu memilih lingkungan belajar yang tersedia.

**Susunan:**

1. Header dengan kembali dan judul **“Pilih dunia”**.
2. Intro **“Setiap dunia berisi misi sains yang bisa kamu jelajahi.”**
3. Kartu Nature World sebagai fokus utama dengan ilustrasi daun/ekosistem; label **“Tersedia · data demo”**, deskripsi **“Tumbuhan, hewan, dan hubungan di alam.”**, aksi **“Lihat quest”**.
4. Kartu pratinjau Space Explorer: ilustrasi orbit Bumi-Bulan, teks **“Bumi, Bulan, dan benda langit.”**, status **“Quest sedang disiapkan”**. Jangan tampilkan aksi sebelum tujuan belajar dan quest Space dirancang.
5. Bagian **“Dunia lain sedang dirancang”** dengan Human Lab, Physics Lab, Earth Explorer, Tech & Engineering sebagai daftar informatif non-interaktif. Jangan tampilkan gembok atau klaim terkunci yang menyiratkan sistem unlock.
6. Navigasi bawah dengan **Jelajah** aktif.

**Komponen/state:** tersedia; belum ada quest; dunia yang direncanakan non-interaktif; state ilustrasi 2D fallback. Beri teks pendamping pada semua ikon.

**Prototipe:** `Nature World · Lihat quest` → M05. Kembali → M03. Item dunia rencana tidak memiliki interaksi.

### M05 · Quest: prediksi

**Frame:** 390 × 844 px. **Tujuan:** membuat prediksi sebelum siswa mengubah variabel.

**Susunan:**

1. Header: kembali, label **“Nature World”**, progress quest **“1 dari 4 langkah”**.
2. Stepper berlabel teks **Kenali** (aktif), **Coba**, **Temukan**.
3. Judul **“Cahaya untuk tumbuh”**; tujuan **“Amati peran cahaya pada tanaman.”**
4. Ilustrasi tanaman dan arah cahaya; caption **“Tanaman membutuhkan cahaya, air, dan karbon dioksida untuk fotosintesis.”**
5. Prompt **“Menurutmu, apa yang berubah saat cahaya dibuat lebih redup?”**
6. Pilihan radio, satu kolom, tanpa status benar/salah: **“Cahaya yang tersedia untuk fotosintesis berkurang.”**, **“Akar langsung berubah menjadi daun.”**, **“Tidak ada yang berubah.”**
7. Tombol utama disabled sampai pilihan dipilih, label **“Coba eksperimen”**.

**Komponen/state:** belum memilih; pilihan terfokus; pilihan terpilih; state keyboard; CTA disabled/enabled. Jangan beri XP sebelum percobaan.

**Prototipe:** pilih opsi lalu `Coba eksperimen` → M06. Kembali → M04. Stepper adalah indikator, bukan tautan lompat.

### M06 · Virtual Lab: kontrol cahaya

**Frame:** 390 × 844 px. **Tujuan:** menguji satu variabel secara terlihat dan dapat diulang.

**Susunan:**

1. Header: **“Virtual Lab”**, tombol **“Keluar”** kembali ke M05.
2. Judul **“Atur cahaya”**; instruksi **“Geser pengatur, lalu amati cahaya yang diterima tanaman.”**
3. Canvas simulasi 358×280 px dengan tanaman, sumber cahaya, arah sinar, dan caption **“Model sederhana fotosintesis”**. Tanaman tidak langsung layu atau tumbuh karena perubahan slider. Yang berubah hanya kondisi cahaya pada visual dan label keadaan.
4. Kontrol bernama **“Cahaya”** dengan tiga tingkat kualitatif: **Redup / Sedang / Terang**. Tampilkan nilai teks terpilih, bukan persen yang tampak sebagai pengukuran nyata. Gunakan kontrol keyboard-accessible dan label untuk setiap tingkat.
5. Panel observasi yang berubah mengikuti tingkat: **“Cahaya yang tersedia: sedikit / sedang / banyak.”** Label kecil **“Simulasi ini menyederhanakan proses; cahaya bukan satu-satunya kebutuhan tanaman.”**
6. Link/tombol sekunder **“Mulai ulang”** mengembalikan tingkat awal `Sedang`.
7. Tombol utama **“Lihat temuanku”**.

**Komponen/state:** tingkat redup, sedang, terang; satu fokus visual pada perubahan sinar; state reset; loading yang mempertahankan ukuran canvas; error fallback berisi gambar statis dan teks instruksi. Motion hanya transisi pendek pada sinar, tanpa loop. Reduced motion menampilkan hasil akhir langsung.

**Prototipe:** tingkat kontrol mengubah tiga state visual. `Mulai ulang` → state awal M06. `Lihat temuanku` → M07. `Keluar` → M05 dengan prediksi tersimpan sebagai pilihan, bukan dinilai.

### M07 · Hasil dan feedback

**Frame:** 390 × 844 px. **Tujuan:** menghubungkan prediksi, pengamatan, penjelasan, dan pertanyaan pemahaman.

**Susunan:**

1. Header: **“Temuanmu”**; progress stepper menandai **Coba** selesai dan **Temukan** aktif.
2. Panel **“Yang kamu amati”**: **“Saat cahaya lebih redup, lebih sedikit energi cahaya tersedia untuk fotosintesis.”**
3. Panel **“Mengapa?”**: **“Tumbuhan menggunakan cahaya, air, dan karbon dioksida untuk membuat gula. Dalam simulasi ini, kamu mengubah tingkat cahaya saja.”**
4. Cek pemahaman: **“Apa yang dibutuhkan tanaman untuk fotosintesis?”** dengan pilihan **“Cahaya, air, dan karbon dioksida.”**, **“Tanah saja.”**, **“Oksigen saja.”**
5. CTA sesudah soal: **“Selesai quest”**; reward terpisah: **“+20 XP · data demo”**. Jangan tampilkan mastery dari satu soal.

**State varian:** belum menjawab; salah: **“Coba lagi. Petunjuk: tanaman memakai energi dari cahaya dan bahan dari air serta udara.”**; benar: **“Benar. Cahaya, air, dan karbon dioksida terlibat dalam proses fotosintesis.”**; selesai: tombol **“Kembali ke beranda”**. Bentuk dan teks ikut memberi status, bukan warna saja.

**Prototipe:** `Coba ulang` kembali ke M06 dengan tombol reset. Jawaban mengubah ke state salah/benar M07. `Selesai quest` memunculkan state selesai M07. `Kembali ke beranda` → M03.

### D01 · Dashboard guru: ringkasan kelas

**Frame:** 1440 × 1024 px. **Tujuan:** membantu guru menemukan tujuan belajar yang perlu ditinjau tanpa menjadikan aktivitas sebagai diagnosis.

**Rail kiri (216 px):** wordmark, menu **Ringkasan** aktif, **Kelas**, **Siswa**, **Analitik belajar**, **Tugas**, **Laporan**. Bagian bawah **Bantuan** dan **Profil guru**.

**Konten utama:**

1. Header **“Ringkasan kelas”**, subjudul **“Lihat aktivitas dan tujuan belajar yang sedang dipelajari.”**
2. Select class **“Kelas contoh”**; chip status **“Data demo”** terlihat dekat judul dan terus terlihat pada area data.
3. Tiga kartu ringkasan tidak menilai siswa: **“Quest selesai” · “14 dari 24 · contoh”**, **“Evaluasi dijawab” · “18 · contoh”**, **“Tujuan belajar perlu ditinjau” · “2 · contoh”**. Cantumkan bahwa nilainya hanya data contoh desain.
4. Section **“Tujuan belajar”**: dua baris **“Kebutuhan tanaman” · “Sedang dipelajari · contoh”** dan **“Fotosintesis” · “Perlu ditinjau · contoh”**. Gunakan label status plus bentuk, tanpa ranking.
5. Section **“Aktivitas terbaru”** dengan pseudonim **“Siswa 01 (contoh)”**, **“Quest Cahaya untuk tumbuh”**, **“Terakhir dibuka · contoh”**. Hindari jam, detail pribadi atau klaim performa.
6. Panel info **“XP menunjukkan aktivitas gamifikasi, bukan ukuran pemahaman.”**

**Komponen/state:** pemilih kelas; data kosong **“Belum ada aktivitas pada kelas ini.”**; loading; error **“Ringkasan belum dapat dimuat”** dengan aksi **“Coba lagi”**; filter yang dipilih terlihat. Tidak perlu grafik jika sampel terlalu sedikit.

**Prototipe:** klik baris `Siswa 01 (contoh)` → D02. Klik `Kelas` → daftar kelas (placeholder non-interaktif hanya bila layar belum ada). Klik `Siswa` → daftar siswa. Sidebar item yang tidak memiliki frame jangan diberi aksi palsu dalam prototype. Entry teacher dari M01 `Saya guru` → D01.

### D02 · Detail progres siswa

**Frame:** 1440 × 1024 px. **Tujuan:** meninjau aktivitas dan tujuan belajar siswa tertentu dengan konteks, privasi, dan caveat.

**Rail kiri:** sama dengan D01; **Siswa** aktif.

**Konten utama:**

1. Breadcrumb **“Ringkasan / Kelas contoh / Siswa 01”**. Label tetap **“Data demo”**.
2. Heading **“Siswa 01 (contoh)”** dan subjudul **“Ringkasan aktivitas belajar, bukan penilaian kecerdasan.”** Tidak memakai foto, nama lengkap, email, atau kelas nyata.
3. Dua panel sejajar: **“Tujuan belajar”** (bagian pemahaman) dan **“Aktivitas & XP”** (bagian gamifikasi). Jangan letakkan level di panel mastery.
4. Panel tujuan belajar: **“Fotosintesis” · “Sedang dipelajari · contoh”**; catatan **“Lihat jawaban dan penjelasan quest untuk menentukan tindak lanjut.”**
5. Panel aktivitas: **“Cahaya untuk tumbuh” · “Selesai · contoh”**, **“Percobaan ulang” · “1 · contoh”**, **“XP” · “20 · contoh”**.
6. Panel **“Jawaban terakhir”**: **“Cahaya, air, dan karbon dioksida.”**, label **“Contoh jawaban demo”**; tombol **“Lihat quest terkait”** kembali membuka M05.
7. Tombol kembali **“Kembali ke ringkasan”**.

**Komponen/state:** data demo; data belum cukup: **“Belum cukup aktivitas untuk menampilkan ringkasan tujuan belajar.”**; loading; error dan retry. Jangan menampilkan mastery definitif dari satu hasil.

**Prototipe:** breadcrumb ringkasan dan tombol kembali → D01. `Lihat quest terkait` → M05 sebagai referensi konten, bukan mode siswa aktif.

## Sambungan prototype end-to-end

Siswa: `M01 Saya siswa → M02 → M03 → M04 → M05 → M06 → M07 → M03`.

Jalur cepat dari beranda: `M03 Lanjutkan quest → M05`; eksperimen ulang: `M07 Coba ulang → M06`; keluar eksperimen: `M06 Keluar → M05` dengan prediksi tetap terlihat.

Guru: `M01 Saya guru → D01 → D02 → D01`.

## Komponen FigCraft yang harus dibuat sebagai component/variants

- `Button`: primary, secondary, text; default, focus, pressed, disabled, loading.
- `NavItem`: active/inactive dan icon+label.
- `QuestProgress`: Kenali, Coba, Temukan dengan status teks.
- `WorldCard`: tersedia, belum ada quest, direncanakan (yang terakhir non-interaktif).
- `ChoiceRow`: idle, hover/focus, selected, feedback-correct, feedback-try-again.
- `LightControl`: redup, sedang, terang; focus dan reset.
- `FeedbackPanel`: observation, explanation, correct, retry, empty/error.
- `TeacherDataLabel`: selalu terikat dengan nilai demo.

## Pemeriksaan sebelum handoff desain dianggap selesai

1. Ukuran frame sesuai 390×844 dan 1440×1024.
2. Tidak ada teks/angka demo tanpa label yang terlihat.
3. Tidak ada nama, foto, atau data anak nyata.
4. Seluruh tombol dan link prototype mengarah ke frame/state yang dijelaskan.
5. Dunia yang direncanakan bukan kontrol mati.
6. Mastery dan XP berada pada area berbeda.
7. Kondisi salah, kosong, loading, error, dan reduced motion dirancang.
8. Kontras AA serta ukuran target sentuh dicek pada komposisi akhir.
9. Tidak ada frame yang mengklaim kurikulum atau efektivitas belajar tervalidasi.
