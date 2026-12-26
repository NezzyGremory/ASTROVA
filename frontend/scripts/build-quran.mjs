// Membangun src/content/quran.json dari berkas Tanzil di content/source. Teks Arab tidak pernah diketik atau diubah di sini.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const src = (name) => readFileSync(new URL(`../content/source/${name}`, import.meta.url), "utf8");
const STAGES = [[1, "Al-Fatihah"], [114, "An-Nas"], [113, "Al-Falaq"], [112, "Al-Ikhlas"], [111, "Al-Lahab"], [110, "An-Nasr"], [109, "Al-Kafirun"], [108, "Al-Kautsar"], [107, "Al-Ma'un"], [106, "Quraisy"],
  [105, "Al-Fil"], [104, "Al-Humazah"], [103, "Al-'Asr"], [102, "At-Takasur"], [101, "Al-Qari'ah"], [100, "Al-'Adiyat"], [99, "Az-Zalzalah"], [98, "Al-Bayyinah"], [97, "Al-Qadr"], [96, "Al-'Alaq"],
  [95, "At-Tin"], [94, "Al-Insyirah"], [93, "Ad-Duha"], [92, "Al-Lail"], [91, "Asy-Syams"], [90, "Al-Balad"], [89, "Al-Fajr"], [88, "Al-Ghasyiyah"], [87, "Al-A'la"], [86, "At-Tariq"],
  [85, "Al-Buruj"], [84, "Al-Insyiqaq"], [83, "Al-Mutaffifin"], [82, "Al-Infitar"], [81, "At-Takwir"], [80, "'Abasa"], [79, "An-Nazi'at"], [78, "An-Naba'"]];

function parse(name) {
  const map = new Map();
  for (const line of src(name).split(/\r?\n/)) {
    const m = /^(\d+)\|(\d+)\|(.+)$/.exec(line);
    if (m) map.set(`${m[1]}:${m[2]}`, m[3]);
  }
  return map;
}
const arabic = parse("quran-uthmani.txt");
const indo = parse("id.indonesian.txt");
const translit = parse("en.transliteration.txt");
assert.equal(arabic.size, 6236);
assert.equal(indo.size, 6236);
assert.equal(translit.size, 6236);

const suras = [...src("quran-data.js").matchAll(/^\s*\[\d+, (\d+), \d+, \d+, '([^']+)', "[^"]+", '[^']+', '[^']+'\],?$/gm)].map((m) => ({ ayas: Number(m[1]), name: m[2] }));
assert.equal(suras.length, 114);

// Tanzil menempelkan Bismillah di depan ayat 1 surah 2-114; itu bukan bagian ayat 1 (kecuali Al-Fatihah).
const bismillah = arabic.get("1:1");
const stages = STAGES.map(([id, latin], index) => {
  const meta = suras[id - 1];
  const ayahs = [];
  for (let n = 1; n <= meta.ayas; n++) {
    let ar = arabic.get(`${id}:${n}`);
    assert.ok(ar, `ayat ${id}:${n} hilang`);
    if (n === 1 && id !== 1) {
      // Awalan dibuang per kata (4 kata). Kata pertama boleh beda urutan harakat di sumber (mis. 97:1); kata 2-4 harus identik.
      const head = bismillah.split(" "), words = ar.split(" ");
      const base = (w) => w.replace(/[^\u0621-\u064A]/g, "");
      assert.ok(base(words[0]) === base(head[0]) && head.slice(1).every((w, i) => words[i + 1] === w), `awalan Bismillah tidak ditemukan di ${id}:1`);
      ar = words.slice(head.length).join(" ");
    }
    ayahs.push({
      n,
      ar,
      tr: translit.get(`${id}:${n}`).replace(/<[^>]+>/g, ""),
      id: indo.get(`${id}:${n}`),
    });
  }
  return { no: index + 1, surah: id, latin, ar: meta.name, ayahs };
});

writeFileSync(new URL("../src/content/quran.json", import.meta.url), JSON.stringify({ stages }, null, 1) + "\n");
console.log(stages.map((s) => `${s.surah}:${s.ayahs.length}`).join(" "));
