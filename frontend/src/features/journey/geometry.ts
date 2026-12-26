import quran from "@/content/quran.json";

// Ukuran dunia dalam piksel logis (satu piksel logis = beberapa piksel layar, bilangan bulat).
// Tahap dikelompokkan per tingkat (4 tahap): papan datar di dalam tingkat, satu tangga antar tingkat.
export const STAGE_COUNT = quran.stages.length;
export const VIEW_H = 224;
export const GROUND_Y = 192;
export const LAND_HALF = 16;
export const STAIR_STEPS = 4;
const PER_LEVEL = 4, X0 = 100, DX = 90, Y0 = 182, DY = 13;

export const landing = (no: number) => ({ x: X0 + (no - 1) * DX, y: Y0 - Math.floor((no - 1) / PER_LEVEL) * DY });
// Satu pulau melayang per tingkat; antar pulau dihubungkan tangga kayu.
export const ISLANDS = Array.from({ length: Math.ceil(STAGE_COUNT / PER_LEVEL) }, (_, i) => {
  const a = landing(i * PER_LEVEL + 1), b = landing(Math.min((i + 1) * PER_LEVEL, STAGE_COUNT));
  return { x0: a.x - (i === 0 ? 72 : 30), x1: b.x + 30, y: a.y };
});
const END = landing(STAGE_COUNT).x;
export const PLATFORM_Y = landing(STAGE_COUNT).y;
export const DOOR = { x: END + 82, y: PLATFORM_Y - 24, w: 14, h: 24 };
export const doorFront = DOOR.x + DOOR.w / 2;
export const PLATFORM_END = END + 138;
export const WORLD_W = END + 288;
export const HOUSE_X = END + 36;
// Pohon, rumah, dan kanopi digambar sekali pada koordinat 1162 (tahap terakhir pada rancangan awal), lalu digeser sebesar ini.
export const TREE_SHIFT = END - 1162;

// Tinggi pijakan di posisi x: papan datar di tiap pendaratan, anak tangga di antaranya (datar bila tingkat sama).
export function surfaceY(x: number, total = STAGE_COUNT): number {
  const first = landing(1);
  if (x <= first.x + LAND_HALF) return first.y;
  for (let no = 1; no < total; no++) {
    const a = landing(no), b = landing(no + 1);
    const start = a.x + LAND_HALF, end = b.x - LAND_HALF;
    if (x <= start) return a.y;
    if (x < end) {
      const k = Math.floor(((x - start) / (end - start)) * STAIR_STEPS);
      return a.y - Math.round(((k + 1) * (a.y - b.y)) / STAIR_STEPS);
    }
  }
  return PLATFORM_Y;
}

// Posisi karakter setelah `done` tahap selesai: pendaratan tahap berikutnya, atau pintu bila semua selesai.
export function restX(done: number, total = STAGE_COUNT): number {
  return done >= total ? doorFront : landing(done + 1).x;
}
