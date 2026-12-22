// Model belajar sederhana untuk lab tanaman. Dipakai klien (pratinjau langsung) dan server (pencatatan),
// agar angka yang dilihat siswa sama dengan yang dicatat. Ini bukan prediksi tanaman nyata.

export type Level = "low" | "medium" | "high";

export const LIGHT_FACTOR: Record<Level, number> = { low: 0.35, medium: 0.75, high: 1 };
// Air "banyak" sengaja lebih rendah dari "cukup": tanah yang menggenang mengurangi udara untuk akar.
export const WATER_FACTOR: Record<Level, number> = { low: 0.3, medium: 1, high: 0.75 };

export const MIN_DAYS = 1;
export const MAX_DAYS = 7;

export function isLevel(value: unknown): value is Level {
  return value === "low" || value === "medium" || value === "high";
}

export function modelHeightCm(light: Level, water: Level, days: number) {
  return Math.round((1 + days * LIGHT_FACTOR[light] * WATER_FACTOR[water] * 1.7) * 10) / 10;
}

const lightWord: Record<Level, string> = { low: "redup", medium: "sedang", high: "terang" };
const waterWord: Record<Level, string> = { low: "sedikit", medium: "cukup", high: "banyak" };

export function describeRun(light: Level, water: Level, days: number) {
  const height = modelHeightCm(light, water, days);
  const observation = `${days} hari, cahaya ${lightWord[light]}, air ${waterWord[water]}: tanaman pada model tumbuh sekitar ${height} cm.`;
  let reason: string;
  if (water === "low") reason = "Air yang sedikit membuat tanaman sulit tumbuh pada model ini.";
  else if (water === "high") reason = "Air yang terlalu banyak bisa membuat tanah menggenang sehingga akar kekurangan udara. Karena itu hasilnya lebih rendah daripada air cukup.";
  else if (light === "low") reason = "Cahaya yang redup memberi lebih sedikit energi untuk fotosintesis, jadi tanaman tumbuh lebih pelan.";
  else if (light === "high") reason = "Cahaya terang memberi lebih banyak energi. Pada tanaman nyata, pertumbuhan juga dibatasi hal lain seperti karbon dioksida, suhu, dan nutrisi.";
  else reason = "Cahaya dan air yang cukup membantu fotosintesis berjalan baik.";
  return { estimated_height_cm: height, observation, model_note: reason };
}
