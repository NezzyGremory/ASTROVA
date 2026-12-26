export function makeSolve(S){
 const { ev, shot, send, clickText, must, waitFor, sleep, stages } = S;
  // Jawaban benar = pilihan yang bila mengisi celah membentuk salah satu ayat asli.
  async function solveExam(st, no, wrongFirst = false) {
    const ayat = JSON.stringify(st.ayahs.map((a) => a.ar));
    for (let q = 0; q < Math.min(5, st.ayahs.length); q++) {
      await waitFor("!!document.querySelector('.exam-ayah .gap-box') && !document.querySelector('.choice:disabled')", `tahap ${no}: soal ${q + 1}`);
      const idx = await ev(`(() => { const norm = (t) => t.replace(/\\s+/g, " ").trim(); const text = document.querySelector('.exam-ayah .arabic').textContent; const set = ${ayat}; const opts = [...document.querySelectorAll('.choice')].map((b) => b.textContent);
        return opts.findIndex((o) => set.includes(norm(text.replace("…", o)))); })()`);
      await must(idx >= 0, `tahap ${no}: soal ${q + 1} punya jawaban yang membentuk ayat asli`);
      const pick = wrongFirst ? (idx + 1) % 3 : idx;
      await ev(`document.querySelectorAll('.choice')[${pick}].click()`); await sleep(120);
      await must(await ev("!!document.querySelector('.practice-feedback.is-good')") === !wrongFirst, `tahap ${no}: soal ${q + 1} ${wrongFirst ? "salah ditandai" : "benar"}`);
      await clickText(".practice .primary-button", q + 1 === Math.min(5, st.ayahs.length) ? "Lihat hasil" : "Soal berikutnya"); await sleep(120);
    }
    if (wrongFirst) {
      await must(await ev("document.body.innerText.includes('Belum lulus')"), `tahap ${no}: ujian salah semua tidak lulus`);
      await must(!(await clickText(".practice .primary-button", "Selesaikan tahap")), `tahap ${no}: tidak bisa menyelesaikan tahap sebelum lulus`);
      await clickText(".practice .primary-button", "Ulangi ujian"); await sleep(300);
      return solveExam(st, no, false);
    }
    await must(await ev("document.body.innerText.includes('Lulus ujian singkat')"), `tahap ${no}: lulus ujian`);
  }
  return async function solveStage(no) {
    const st = stages[no - 1];
    await clickText(".stage-marker.is-current", String(no)); await waitFor("!!document.querySelector('.learn-panel')", `panel tahap ${no}`);
    await clickText(".learn-panel .primary-button", "Mulai latihan"); await sleep(300);
    const good = "!!document.querySelector('.practice-feedback.is-good')";
    // 1 lanjutkan
    for (let i = 0; i < 3 && !(await ev(good)); i++) { await ev(`document.querySelectorAll('.choice:not(:disabled)')[0]?.click()`); await sleep(150); }
    await must(await ev(good), `tahap ${no}: lanjutkan ayat selesai`); await clickText(".practice .primary-button", "Lanjut"); await sleep(200);
    // 2 urutan
    // latihan memakai jendela <=5 ayat berurutan: urutkan ayat yang tampil menurut urutan aslinya
    const shown = await ev(`[...document.querySelectorAll('ul[aria-label="Ayat yang tersedia"] button')].map(b=>b.textContent)`);
    const win = st.ayahs.filter((a) => shown.includes(a.ar));
    await must(win.length === Math.min(5, st.ayahs.length), `tahap ${no}: jendela latihan ${win.length} ayat`);
    for (const a of win) await ev(`[...document.querySelectorAll('ul[aria-label="Ayat yang tersedia"] button')].find(b=>b.textContent===${JSON.stringify(a.ar)})?.click()`);
    await sleep(100);
    if (win.length > 1) { await clickText(".practice .secondary-button", "Periksa"); await sleep(200); }
    await must(await ev(good), `tahap ${no}: urutan benar diterima`); await clickText(".practice .primary-button", "Lanjut"); await sleep(200);
    // 3 hilang
    for (let i = 0; i < 3 && !(await ev(good)); i++) { await ev(`document.querySelectorAll('.choice:not(:disabled)')[0]?.click()`); await sleep(150); }
    await must(await ev(good), `tahap ${no}: ayat hilang selesai`); await clickText(".practice .primary-button", "Lanjut"); await sleep(200);
    // 4 bertahap
    for (let i = 0; i < 3; i++) { await clickText(".practice .primary-button", "Tutup lebih banyak"); await sleep(80); }
    await clickText(".practice .primary-button", "Aku sudah ingat"); await sleep(200);
    // 5 cocok
    await must(await ev("document.querySelectorAll('.match-grid').length") === 1, `tahap ${no}: ronde cocokkan tampil`);
    const n = await ev("document.querySelectorAll('.match-grid ul')[0].children.length");
    for (let i = 0; i < n; i++) {
      const t = await ev(`(()=>{const l=[...document.querySelectorAll('.match-grid ul')[0].querySelectorAll('button:not(:disabled)')][0]; l.click(); return l.textContent})()`); await sleep(120);
      const a = st.ayahs.find((x) => x.ar === t);
      await ev(`[...document.querySelectorAll('.match-grid ul')[1].querySelectorAll('button')].find(b=>b.textContent===${JSON.stringify(a.id)}&&!b.disabled).click()`); await sleep(120);
    }
    await must(await ev(good), `tahap ${no}: cocokkan selesai`);
    if (no === 1) await shot("05-match");
    await clickText(".practice .primary-button", "Ke ujian singkat"); await waitFor("!!document.querySelector('.exam-ayah')", `tahap ${no}: ujian singkat tampil`);
    await solveExam(st, no, no === 1 && S.failFirst);
    await clickText(".practice .primary-button", "Selesaikan tahap");
    await waitFor("!document.querySelector('.learn-panel')", `tahap ${no}: panel menutup setelah selesai`);
  }
}
