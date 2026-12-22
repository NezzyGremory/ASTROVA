# Sumber sains ASTROVA

Catatan sumber untuk materi yang tampil di aplikasi. Perbarui file ini setiap kali menambah atau mengubah klaim sains.

## Lab pertumbuhan tanaman (`lab_kind = plant-growth`)

Angka di lab berasal dari rumus sederhana buatan ASTROVA (`frontend/src/lib/plantModel.ts`). Rumus ini **bukan hasil pengukuran** dan **bukan prediksi tanaman nyata**. Yang didukung sumber hanyalah arah hubungan kualitatifnya:

| Klaim di aplikasi | Sumber |
| --- | --- |
| Cahaya, air, dan karbon dioksida dibutuhkan untuk fotosintesis; laju fotosintesis dibatasi oleh faktor yang paling kurang (cahaya, CO₂, suhu). | [Monash University – Factors affecting photosynthesis](https://www.monash.edu/student-academic-success/biology/photosynthesis/factors-affecting-photosynthesis); [Royal Society of Chemistry – Rate of photosynthesis: limiting factors](https://edu.rsc.org/download?ac=12620) |
| Air yang berlebih membuat tanah kekurangan oksigen sehingga akar rusak dan tanaman sulit menyerap air. Karena itu pada model, air "banyak" memberi hasil lebih rendah daripada "cukup". | [University of Maryland Extension – Houseplant dieback](https://extension.umd.edu/resource/overwatered-indoor-plants); [UConn Extension – Watering Houseplants](https://extension.uconn.edu/2013/12/24/watering-houseplants); [Clemson HGIC – Indoor plants watering](https://hgic.clemson.edu/factsheet/indoor-plants-watering/) |

Batas yang dinyatakan jujur di antarmuka:

- Besaran angka (cm) dan faktor pengali (0,35 / 0,75 / 1 untuk cahaya; 0,3 / 1 / 0,75 untuk air) dipilih agar perbandingan mudah dilihat, bukan hasil eksperimen.
- Sumber yang diperiksa berbeda pendapat tentang seberapa langsung air membatasi fotosintesis (air dipecah pada tahap reaksi terang, tetapi kekurangan air biasanya memengaruhi proses lain lebih dulu, misalnya penutupan stomata). Aplikasi hanya menyatakan bahwa air yang sedikit menghambat pertumbuhan.
- Jenis tanaman, suhu, karbon dioksida, dan nutrisi tidak dimodelkan.

Sumber diperiksa pada 22 Desember 2026. Sumber tambahan yang lebih dekat dengan kurikulum SD (Fase C) belum ditinjau; konten harus ditinjau guru atau ahli kurikulum sebelum dianggap final.

## Quest "Cahaya untuk Tumbuh"

Tujuan belajar ("Tumbuhan menggunakan cahaya, air, dan karbon dioksida untuk membuat makanan") dan penjelasan jawaban memakai sumber fotosintesis di atas.
