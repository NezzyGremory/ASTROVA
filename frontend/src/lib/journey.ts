// Aturan perjalanan: tahap dibuka berurutan. Dipakai server (validasi) dan klien (tampilan).
export const STAGE_XP = 20;
export const MILESTONE_EVERY = 5;
export type StageStatus = "completed" | "current" | "locked";

export function nextStage(total: number, completed: number[]): number | null {
  const done = new Set(completed);
  for (let no = 1; no <= total; no++) if (!done.has(no)) return no;
  return null;
}

export function stageStatuses(total: number, completed: number[]): StageStatus[] {
  const done = new Set(completed);
  const current = nextStage(total, completed);
  return Array.from({ length: total }, (_, i) => (done.has(i + 1) ? "completed" : i + 1 === current ? "current" : "locked"));
}

export function completionCheck(total: number, completed: number[], no: number): "ok" | "already" | "locked" | "invalid" {
  if (!Number.isInteger(no) || no < 1 || no > total) return "invalid";
  if (completed.includes(no)) return "already";
  return nextStage(total, completed) === no ? "ok" : "locked";
}

export const isMilestone = (completedCount: number) => completedCount > 0 && completedCount % MILESTONE_EVERY === 0;

// Rekaman per ayat: EveryAyah, qari Mishary Alafasy 128kbps.
export const ayahAudioUrl = (surah: number, ayah: number) =>
  `https://everyayah.com/data/Alafasy_128kbps/${String(surah).padStart(3, "0")}${String(ayah).padStart(3, "0")}.mp3`;

export const LEVEL_XP = 100;
export const levelOf = (xp: number) => ({ level: Math.floor(xp / LEVEL_XP) + 1, into: xp % LEVEL_XP });
