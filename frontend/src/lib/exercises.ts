// Latihan hafalan. Semua teks Arab berasal dari ayat asli; tidak ada teks yang dibuat atau diubah di sini.
export type Ayah = { n: number; ar: string; tr: string; id: string };
export type Stage = { no: number; surah: number; latin: string; ar: string; ayahs: Ayah[] };
export type Option = { text: string; correct: boolean };
type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Dua pengecoh: ayat lain di surah yang sama dulu, lalu ayat dari tahap lain. Teks selalu berbeda dari jawaban dan satu sama lain.
function options(correct: string, stage: Stage, all: Stage[], avoid: string[], rng: Rng): Option[] {
  const taken = new Set([correct, ...avoid]);
  const pool = (ayahs: Ayah[]) => shuffle(ayahs.map((a) => a.ar), rng).filter((t) => !taken.has(t));
  const decoys: string[] = [];
  for (const text of [...pool(stage.ayahs), ...pool(all.filter((s) => s !== stage).flatMap((s) => s.ayahs))]) {
    if (decoys.length === 2) break;
    if (!decoys.includes(text)) decoys.push(text);
  }
  return shuffle([{ text: correct, correct: true }, ...decoys.map((text) => ({ text, correct: false }))], rng);
}

export function continueRound(stage: Stage, all: Stage[], rng: Rng = Math.random) {
  const k = Math.floor(rng() * (stage.ayahs.length - 1));
  const prompt = stage.ayahs[k];
  return { prompt, options: options(stage.ayahs[k + 1].ar, stage, all, [prompt.ar], rng) };
}

export function missingRound(stage: Stage, all: Stage[], rng: Rng = Math.random) {
  const hidden = Math.floor(rng() * stage.ayahs.length);
  return { hidden, options: options(stage.ayahs[hidden].ar, stage, all, [], rng) };
}

export function sequenceRound(stage: Stage, rng: Rng = Math.random): Ayah[] {
  const same = (a: Ayah[]) => a.every((x, i) => x.ar === stage.ayahs[i].ar);
  let order = shuffle(stage.ayahs, rng);
  for (let tries = 0; same(order) && tries < 20; tries++) order = shuffle(stage.ayahs, rng);
  return order;
}

// Urutan benar bila teks tiap posisi sama dengan ayat aslinya (ayat kembar boleh tertukar).
export const sequenceCorrect = (stage: Stage, picked: Ayah[]) =>
  picked.length === stage.ayahs.length && picked.every((a, i) => a.ar === stage.ayahs[i].ar);

// Tingkat 0 tampil penuh, 3 tertutup semua. Pola tetap per indeks kata; teks tidak berubah.
export function maskWords(text: string, level: number) {
  return text.split(" ").map((word, i) => ({ word, hidden: level >= 3 || (level === 2 && i % 3 !== 0) || (level === 1 && i % 3 === 2) }));
}

export function matchRound(stage: Stage, rng: Rng = Math.random) {
  const seen = new Set<string>();
  const unique = stage.ayahs.filter((a) => (seen.has(a.ar) || seen.has(a.id) ? false : (seen.add(a.ar), seen.add(a.id), true)));
  return shuffle(unique, rng).slice(0, 4);
}

// Latihan memakai paling banyak 5 ayat berurutan (nomor ayat asli dipertahankan) supaya surah panjang tetap ringan.
export const PRACTICE_SPAN = 5;
export function practiceStage(stage: Stage, rng: Rng = Math.random): Stage {
  if (stage.ayahs.length <= PRACTICE_SPAN) return stage;
  const start = Math.floor(rng() * (stage.ayahs.length - PRACTICE_SPAN + 1));
  return { ...stage, ayahs: stage.ayahs.slice(start, start + PRACTICE_SPAN) };
}

// Ujian singkat "lengkapi surah": tiap soal menyembunyikan satu kata atau separuh akhir sebuah ayat asli.
// Pilihan jawaban selalu potongan ayat asli lain (surah yang sama dulu), tidak pernah teks buatan.
export type ExamPart = { text: string; gap: boolean };
export type ExamQuestion = { n: number; kind: "word" | "tail"; parts: ExamPart[]; answer: string; options: Option[] };
export const EXAM_SIZE = 3;
export const passMark = (total: number) => Math.ceil(total * 0.6);

const isWord = (token: string) => (token.match(/[\u0621-\u064A\u0671]/g) ?? []).length >= 2;
const tailOf = (words: string[]) => words.slice(Math.ceil(words.length / 2)).join(" ");

export function examRound(stage: Stage, all: Stage[], rng: Rng = Math.random): ExamQuestion[] {
  const picks = shuffle(stage.ayahs, rng).slice(0, EXAM_SIZE).sort((a, b) => a.n - b.n);
  const others = all.filter((s) => s !== stage && s.surah !== stage.surah);
  const decoys = (answer: string, own: string[], rest: string[]) => {
    const out: string[] = [];
    for (const text of [...shuffle(own, rng), ...shuffle(rest, rng)]) if (out.length < 2 && text !== answer && !out.includes(text)) out.push(text);
    return out;
  };
  return picks.map((ayah) => {
    const words = ayah.ar.split(" ");
    const candidates = words.map((w, i) => (isWord(w) ? i : -1)).filter((i) => i >= 0);
    const kind = words.length >= 4 && rng() < 0.5 ? "tail" : "word";
    let parts: ExamPart[], answer: string, own: string[], rest: string[];
    if (kind === "tail") {
      const cut = Math.ceil(words.length / 2);
      parts = [{ text: words.slice(0, cut).join(" "), gap: false }, { text: "", gap: true }];
      answer = tailOf(words);
      own = stage.ayahs.map((a) => tailOf(a.ar.split(" ")));
      rest = others.flatMap((s) => s.ayahs.map((a) => tailOf(a.ar.split(" "))));
    } else {
      const at = candidates[Math.floor(rng() * candidates.length)];
      answer = words[at];
      parts = [{ text: words.slice(0, at).join(" "), gap: false }, { text: "", gap: true }, { text: words.slice(at + 1).join(" "), gap: false }].filter((p) => p.gap || p.text);
      const wordsOf = (s: Stage) => s.ayahs.flatMap((a) => a.ar.split(" ")).filter(isWord);
      own = wordsOf(stage);
      rest = others.flatMap(wordsOf);
    }
    const wrong = decoys(answer, own, rest);
    return { n: ayah.n, kind, parts, answer, options: shuffle([{ text: answer, correct: true }, ...wrong.map((text) => ({ text, correct: false }))], rng) };
  });
}
