import quran from "./quran.json";
import type { Stage } from "@/lib/exercises";

// Sumber: Tanzil Project (teks Uthmani, terjemahan Kemenag, transliterasi). Dibangun oleh scripts/build-quran.mjs.
export const STAGES = quran.stages as Stage[];
export const AUDIO_CREDIT = "Audio: Mishary Alafasy, EveryAyah.com";
export const TEXT_CREDIT = "Teks Al-Qur'an dan terjemahan: Tanzil Project (tanzil.net), terjemahan Kementerian Agama RI.";
