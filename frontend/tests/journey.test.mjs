import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nextStage, stageStatuses, completionCheck, isMilestone, ayahAudioUrl } from "../src/lib/journey.ts";
import { AWARDS, awardName, trophySpec } from "../src/content/awards.ts";
import { continueRound, missingRound, sequenceRound, sequenceCorrect, maskWords, matchRound, shuffle, practiceStage, examRound, passMark, PRACTICE_SPAN } from "../src/lib/exercises.ts";

const { stages } = JSON.parse(readFileSync(new URL("../src/content/quran.json", import.meta.url), "utf8"));
const source = readFileSync(new URL("../content/source/quran-uthmani.txt", import.meta.url), "utf8");
const bismillah = stages[0].ayahs[0].ar;

test("tahap dibuka berurutan dan status benar", () => {
  assert.deepEqual(stageStatuses(3, []), ["current", "locked", "locked"]);
  assert.deepEqual(stageStatuses(3, [1]), ["completed", "current", "locked"]);
  assert.equal(nextStage(3, [1, 2, 3]), null);
  assert.equal(completionCheck(3, [], 2), "locked");
  assert.equal(completionCheck(3, [], 1), "ok");
  assert.equal(completionCheck(3, [1], 1), "already");
  assert.equal(completionCheck(3, [], 4), "invalid");
  assert.equal(completionCheck(3, [], 1.5), "invalid");
  assert.deepEqual(stageStatuses(3, [1]).map((s) => s === "completed"), [true, false, false]); // tahap 1 selesai tidak membuka tahap 3
});

test("milestone tiap lima tahap", () => {
  assert.deepEqual([0, 4, 5, 10].map(isMilestone), [false, false, true, true]);
});

test("URL audio EveryAyah", () => {
  assert.equal(ayahAudioUrl(1, 2), "https://everyayah.com/data/Alafasy_128kbps/001002.mp3");
  assert.equal(ayahAudioUrl(112, 4), "https://everyayah.com/data/Alafasy_128kbps/112004.mp3");
});

test("konten: jumlah ayat dan teks sama dengan sumber Tanzil", () => {
  // Al-Fatihah lalu Juz 'Amma dari An-Nas (114) naik ke An-Naba' (78), 38 tahap.
  assert.deepEqual(stages.map((s) => s.surah), [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)]);
  const total = (n) => source.split(/\r?\n/).filter((l) => l.startsWith(`${n}|`)).length;
  for (const s of stages) {
    assert.equal(s.ayahs.length, total(s.surah));
    s.ayahs.forEach((a, i) => {
      assert.equal(a.n, i + 1);
      const line = source.split(/\r?\n/).find((l) => l.startsWith(`${s.surah}|${a.n}|`));
      const raw = line.split("|").slice(2).join("|");
      if (s.surah !== 1 && a.n === 1) { // 97:1 di Tanzil menulis harakat kata pertama Bismillah dengan urutan lain; sisanya harus sama persis
        const head = bismillah.split(" ");
        assert.deepEqual(raw.split(" ").slice(1, 4), head.slice(1));
        assert.equal(raw.split(" ").slice(4).join(" "), a.ar);
      } else assert.equal(raw, a.ar);
      assert.ok(a.id.length > 0 && a.tr.length > 0 && !/[<>]/.test(a.tr));
    });
  }
});

test("latihan: pilihan valid di semua tahap", () => {
  for (const full of stages) for (let i = 0; i < 50; i++) {
    const s = practiceStage(full);
    assert.ok(s.ayahs.length === Math.min(PRACTICE_SPAN, full.ayahs.length));
    s.ayahs.forEach((a, j) => assert.equal(a.n, s.ayahs[0].n + j)); // berurutan, nomor asli
    const c = continueRound(s, stages);
    const next = full.ayahs[c.prompt.n].ar; // prompt.n (nomor asli) adalah indeks ayat berikutnya
    assert.equal(c.options.length, 3);
    assert.equal(new Set(c.options.map((o) => o.text)).size, 3);
    assert.deepEqual(c.options.filter((o) => o.correct).map((o) => o.text), [next]);
    assert.ok(!c.options.some((o) => !o.correct && o.text === c.prompt.ar));
    const m = missingRound(s, stages);
    assert.equal(m.options.length, 3);
    assert.equal(new Set(m.options.map((o) => o.text)).size, 3);
    assert.deepEqual(m.options.filter((o) => o.correct).map((o) => o.text), [s.ayahs[m.hidden].ar]);
    const seq = sequenceRound(s);
    assert.equal(seq.length, s.ayahs.length);
    assert.equal(sequenceCorrect(s, s.ayahs), true);
    if (new Set(s.ayahs.map((a) => a.ar)).size > 1) assert.equal(sequenceCorrect(s, seq), false);
    const pairs = matchRound(s);
    assert.ok(pairs.length >= 2 && pairs.length <= 4);
    assert.equal(new Set(pairs.map((p) => p.ar)).size, pairs.length);
  }
});

test("pengurutan: urutan benar diterima, salah ditolak", () => {
  const s = stages[7];
  assert.equal(sequenceCorrect(s, [...s.ayahs].reverse()), false);
  assert.equal(sequenceCorrect(s, s.ayahs.slice(0, 2)), false);
});

test("masking tidak mengubah kata", () => {
  const text = stages[3].ayahs[0].ar;
  for (const level of [0, 1, 2, 3]) assert.equal(maskWords(text, level).map((w) => w.word).join(" "), text);
  assert.equal(maskWords(text, 0).some((w) => w.hidden), false);
  assert.equal(maskWords(text, 3).every((w) => w.hidden), true);
});

test("shuffle mempertahankan isi", () => {
  assert.deepEqual(shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
});

test("ujian singkat: soal valid dan jawaban membentuk ayat asli", () => {
  assert.equal(passMark(5), 3);
  assert.equal(passMark(3), 2);
  for (const s of stages) for (let i = 0; i < 8; i++) {
    const exam = examRound(s, stages);
    assert.equal(exam.length, Math.min(3, s.ayahs.length));
    assert.equal(new Set(exam.map((q) => q.n)).size, exam.length);
    for (const q of exam) {
      const original = s.ayahs[q.n - 1].ar;
      assert.equal(q.options.length, 3);
      assert.equal(new Set(q.options.map((o) => o.text)).size, 3);
      assert.deepEqual(q.options.filter((o) => o.correct).map((o) => o.text), [q.answer]);
      assert.equal(q.parts.filter((p) => p.gap).length, 1);
      assert.equal(q.parts.map((p) => (p.gap ? q.answer : p.text)).join(" "), original); // ayat bisa dipulihkan persis
    }
  }
});

test("penghargaan: tiap tahap punya gelar dan piala berbeda", () => {
  assert.equal(AWARDS.length, stages.length);
  assert.equal(new Set(AWARDS).size, stages.length);
  const combos = stages.map((s) => { const t = trophySpec(s.no); return `${t.tier}-${t.shape}`; });
  assert.equal(new Set(combos).size, stages.length);
  assert.equal(awardName(1), "Pembuka Cahaya");
});
