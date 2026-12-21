# ASTROVA: Arsitektur UX MVP

**Status:** fondasi Phase 1 untuk ditranslasikan ke layar FigCraft
**Pengguna awal:** siswa kelas IV–V SD/MI dan guru; pemetaan kurikulum tetap perlu diverifikasi.
**Prinsip:** pendidikan mendahului gamifikasi; progres pemahaman terpisah dari XP; data anak diminimalkan.

## 1. Model pengalaman

Alur siswa mengikuti **Lihat → Jelajahi → Pahami**. Pada quest yang melibatkan fenomena, siswa **memprediksi → bereksperimen → menemukan penjelasan**, lalu mendapat kesempatan menjawab dan mencoba ulang. Setiap layar belajar menampilkan satu tindakan utama dan tujuan belajar dengan bahasa sederhana.

## 2. Navigasi siswa

Navigasi utama maksimal lima tujuan, dengan label dan ikon yang selalu jelas:

1. **Beranda:** lanjutkan satu quest yang disarankan, pintasan lab, dan ringkasan progres.
2. **Jelajah:** peta dunia, detail dunia, daftar quest.
3. **Lab:** pustaka simulasi MVP dan eksperimen aktif.
4. **Koleksi:** avatar, pakaian, aksesori, trofi, dan achievement.
5. **Profil:** progres belajar, pengaturan, bantuan akun.

Di layar lebar, tujuan yang sama dapat tampil di sidebar. Pada ponsel, gunakan navigasi bawah dengan target sentuh besar. Hindari menu siswa yang bercabang dalam.

## 3. Inventaris layar siswa

| Prioritas | Layar | Isi dan tindakan inti |
|---|---|---|
| P0 | Sambutan dan masuk siswa | Pilih jalur akun kelas/pendamping; instruksi singkat; jangan meminta nama lengkap atau kontak anak. |
| P0 | Profil awal dan avatar | Nama panggilan, avatar awal, pilihan tampilan; simpan dan lanjut tutorial singkat. |
| P0 | Beranda | Salam, avatar, level/XP, satu rekomendasi quest, progres belajar ringkas, pintasan Virtual Lab. |
| P0 | Peta Jelajah | Nature World dan Space Explorer sebagai area MVP; status area lain jelas “direncanakan”, tanpa tombol buntu. |
| P0 | Detail dunia | Tema dunia, tujuan belajar, quest tersedia, progres tujuan belajar. |
| P0 | Quest: pengantar | Konteks cerita singkat, tujuan belajar, visual fenomena, tombol mulai. |
| P0 | Quest: prediksi | Satu pertanyaan prediksi dengan pilihan yang mudah dibandingkan; pilihan tidak diberi nilai benar/salah sebelum eksperimen. |
| P0 | Virtual Lab: eksperimen | Kontrol variabel, hasil visual, instruksi langkah demi langkah, ulangi/reset, teks penjelas. |
| P0 | Quest: temuan | Hasil percobaan, penjelasan konsep, hubungan sebab-akibat, batas penyederhanaan simulasi bila relevan. |
| P0 | Kuis dan feedback | Satu soal per langkah; alasan ilmiah untuk jawaban benar/salah; coba lagi tanpa mempermalukan. |
| P0 | Ringkasan quest | Tujuan belajar yang diselesaikan, konsep untuk ditinjau, reward XP/achievement yang terpisah dari mastery. |
| P1 | Koleksi/wardrobe | Lihat dan pakai item yang dimiliki; item yang belum tersedia menunjukkan cara belajar untuk membukanya, bukan mekanisme acak/pembelian. |
| P1 | Progres belajar | Riwayat quest, hasil evaluasi, indikator tujuan belajar, serta XP pada bagian terpisah. |
| P1 | Profil dan pengaturan | Preferensi, bantuan, pengaturan aksesibilitas/audio, dan mekanisme akun sesuai pendampingan. |

### Urutan quest yang direkomendasikan

**Konteks dan tujuan → Prediksi → Eksperimen → Hasil yang diamati → Penjelasan sains → Pertanyaan penerapan → Feedback dan percobaan ulang → Ringkasan belajar dan reward.** Pengguna selalu dapat kembali ke penjelasan atau mengulang simulasi tanpa kehilangan progres sebelumnya.

### Contoh Virtual Lab: fotosintesis

Tampilkan tanaman dan kondisi awal. Siswa mengubah satu variabel yang bermakna (misalnya ketersediaan cahaya), melihat indikator simulasi berubah, lalu membandingkan dengan kondisi lain. Penjelasan menyebut kebutuhan cahaya, air, dan karbon dioksida serta bahwa model menyederhanakan proses. Hindari klaim bahwa satu perubahan kontrol langsung membuktikan seluruh mekanisme biologis.

## 4. Navigasi guru

1. **Ringkasan:** aktivitas kelas, penyelesaian quest, ringkasan evaluasi.
2. **Kelas:** buat/kelola kelas dan kode undangan.
3. **Siswa:** daftar anggota dan progres individu.
4. **Analitik belajar:** tujuan belajar yang perlu ditinjau dan pola kesalahan.
5. **Tugas:** membagikan quest dan melihat penyelesaian.
6. **Laporan:** ringkasan yang dapat ditinjau/ekspor.

Perangkat MVP dapat menyajikan tugas dan laporan sebagai alur dasar, tetapi jangan menampilkan metrik sebagai diagnosis kemampuan. XP bukan ukuran penguasaan. Cegah tautan dari guru ke detail siswa di luar kelas yang ia kelola.

## 5. Alur tugas utama

### Siswa: mulai dan lanjut belajar

`Masuk melalui mekanisme kelas/pendamping → buat profil minimal → pilih avatar → tutorial → Beranda → lanjutkan quest rekomendasi`

### Siswa: menyelesaikan eksperimen

`Pilih dunia → pilih quest → baca tujuan → buat prediksi → jalankan simulasi → amati perubahan → baca penjelasan → jawab soal → tinjau feedback/coba lagi → lihat progres belajar dan reward`

### Siswa: menggunakan reward

`Beranda/Koleksi → lihat item yang dimiliki → pilih item → pratinjau avatar → pakai/simpan`. Reward harus bisa diperoleh lewat aktivitas bermakna; tidak ada loot box, hukuman karena absen, atau papan peringkat publik.

### Guru: melihat kebutuhan kelas

`Masuk guru → pilih kelas → tinjau ringkasan → buka tujuan belajar dengan banyak jawaban keliru → lihat siswa yang belum menyelesaikan quest → tentukan tindak lanjut`. Hindari menyimpulkan pemahaman dari durasi atau XP saja.

## 6. Hierarki informasi beranda siswa

1. **Apa yang bisa kulakukan sekarang?** Satu quest utama dengan judul dan aksi spesifik.
2. **Apa yang sedang kupelajari?** Dunia/tujuan belajar dan progres quest.
3. **Bagaimana percobaanku?** Ringkasan progres belajar yang tidak dicampur dengan level.
4. **Apa yang bisa kujelajahi berikutnya?** Peta dunia dan pintasan lab.
5. **Apa yang berhasil kukumpulkan?** Satu sorotan achievement, tanpa menjadikan hadiah fokus layar.

## 7. Keadaan dan aksesibilitas yang perlu dirancang

- Baru mulai: belum ada riwayat/progres; sarankan quest pertama.
- Quest tertunda: tawarkan lanjutkan atau mulai lagi tanpa pesan menyalahkan.
- Jawaban salah: jelaskan alasan dan beri coba ulang.
- Simulasi tidak tersedia/perangkat lambat: tampilkan representasi 2D alternatif dan ringkasan hasil.
- Kelas kosong/kode tidak valid: instruksi pemulihan yang jelas untuk guru/pendamping.
- Audio: selalu opsional dan dilengkapi teks.
- Navigasi keyboard, fokus terlihat, kontras cukup, instruksi ringkas, animasi dapat dikurangi.

## 8. Keputusan produk yang masih terbuka

1. Mekanisme akun anak, persetujuan orang tua/wali, pendampingan guru, dan penghapusan data.
2. Pemetaan quest MVP ke CP/fase/kelas dan siapa yang melakukan review ilmiah/kurikulum.
3. Quest spesifik serta batas model ilmiah untuk Nature World, Space Explorer, dan satu simulasi MVP.
4. Arti indikator mastery (aturan, label, dan kapan data dianggap cukup); pisahkan dari XP.
5. Cara guru bergabung, membuat kelas, mengundang siswa, dan mengakses laporan.
6. Pilihan avatar yang inklusif dan batas data personal yang disimpan.
7. Kebutuhan audio, dukungan offline, serta fallback perangkat untuk uji coba sekolah.
8. Apakah tugas dan ekspor laporan harus masuk MVP pertama atau tahap uji coba berikutnya.

## 9. Urutan kerja FigCraft yang disarankan

Mulai dengan peta alur siswa dan guru, lalu susun frame ponsel untuk Beranda → Quest → Lab → feedback → ringkasan. Buat frame desktop guru untuk Ringkasan → Kelas → Analitik. Setelah hierarki tervalidasi, turunkan komponen dan state penting. Ini menjaga kanvas tetap berpusat pada MVP, tidak menggambar enam dunia lengkap sebelum satu alur belajar terbukti jelas.
