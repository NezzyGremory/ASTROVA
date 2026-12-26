// Penghargaan per tahap: nama gelar, tingkat warna (4), dan bentuk piala (10). Tiap tahap mendapat kombinasi unik.
export const AWARDS = [
  "Pembuka Cahaya", "Penjaga Hati", "Pemburu Fajar", "Bintang Ketulusan", "Pemberani Kebenaran", "Pembawa Kemenangan",
  "Teguh Pendirian", "Pemilik Telaga Kebaikan", "Sahabat Kepedulian", "Penjelajah Dua Musim", "Penjaga Rumah Mulia", "Pemilik Lisan Santun",
  "Penghargai Waktu", "Pencari Ilmu Sejati", "Penyimak Peringatan", "Penunggang Pemberani", "Penimbang Kebaikan", "Pencari Bukti Terang",
  "Penjemput Malam Mulia", "Pembaca Pertama", "Penjaga Ciptaan Terbaik", "Pelapang Dada", "Penerang Pagi", "Penjaga Malam Tenang",
  "Penjaga Jiwa Bersih", "Pendaki Jalan Kebaikan", "Penyambut Fajar", "Perenung Alam", "Penyuci Nama Tertinggi", "Pengamat Bintang",
  "Penjaga Gugusan Bintang", "Pejalan Setia", "Penegak Kejujuran", "Penjaga Amanah", "Pengagum Langit", "Penyambut Penuh Senyum",
  "Pelari Semangat", "Pembawa Kabar Agung",
] as const;

export const TIERS = ["Perunggu", "Perak", "Emas", "Permata"] as const;
export const SHAPES = 10;

export function trophySpec(no: number) {
  const i = no - 1;
  return { shape: i % SHAPES, tier: Math.min(TIERS.length - 1, Math.floor(i / SHAPES)) };
}

export const awardName = (no: number): string => AWARDS[no - 1] ?? "Penghafal Hebat";
