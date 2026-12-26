import S from "./drive.mjs";
import { makeSolve } from "./solve.mjs";
const { ev, shot, send, clickText, must, waitFor, sleep, BASE, logs } = S;
const solveStage = makeSolve(S);
const nick = "ay-fin-" + Math.floor(Math.random() * 1e5);
try {
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1500);
  await ev(`fetch('/api/v1/auth/register-student',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({nickname:'${nick}',password:'ayaluna-test-1',password_confirmation:'ayaluna-test-1'})}).then(r=>r.status)`);
  // selesaikan tahap 1-37 lewat API (urutan dipaksa server), tahap 38 (An-Naba, 40 ayat) lewat UI
  for (let n = 1; n <= 37; n++) { const st = await ev(`fetch('/api/v1/journey/complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({stage:${n}})}).then(r=>r.status)`); await must(st === 200, `API tahap ${n} => ${st}`); }
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1500); await clickText("button", "Mulai belajar");
  await waitFor("!!document.querySelector('.journey-world')", "perjalanan tampil");
  await sleep(1200); await shot("10-nine-done");
  await must(await ev("document.querySelectorAll('.stage-marker.is-completed').length") === 37, "37 tahap selesai");
  await must(await ev("document.body.innerText.includes('Lv. 8') && document.body.innerText.includes('40 / 100 XP')"), "XP 740 (Lv. 8, 40 / 100 XP)");
  await solveStage(38);
  await sleep(2500); await shot("11-walking-to-door");
  await waitFor("!!document.querySelector('.celebration')", "perayaan akhir muncul", 80);
  await sleep(1500); await shot("12-celebration");
  await must(await ev("document.querySelector('#celebrate-title').textContent") === `SELAMAT, KAMU HEBAT, ${nick.toUpperCase()}!`, "pesan: SELAMAT, KAMU HEBAT, [NAMA]!");
  await clickText(".celebration button", "Lihat perjalananku"); await sleep(600);
  await shot("13-finished");
  await must(await ev("document.querySelector('.journey-scroll').scrollLeft > 1000"), "kamera mengikuti karakter ke rumah pohon");
  await must(await ev("document.querySelectorAll('.stage-marker.is-completed').length") === 38 && await ev("document.body.innerText.includes('38 dari 38')"), "semua 38 tahap selesai");
  // tahap lebih dari 10 / ulang selesai tidak menambah XP
  const again = await ev(`fetch('/api/v1/journey/complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({stage:38})}).then(r=>r.json())`);
  await must(again.data.xp === 760 && again.data.xp_awarded === 0, "ulang tahap 38 tidak menambah XP (760 XP)");
  const over = await ev(`fetch('/api/v1/journey/complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({stage:39})}).then(r=>r.status)`);
  await must(over === 422, "tahap 39 ditolak (422)");
  // reduced motion
  await clickText("button", "Kurangi gerak"); await sleep(300);
  await must(await ev("!!document.querySelector('.journey.is-reduced')"), "mode kurangi gerak aktif");
  await must(await ev("getComputedStyle(document.querySelector('.sway')).animationName") === "none", "animasi ambient mati");
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1200); await clickText("button", "Mulai belajar"); await waitFor("!!document.querySelector('.journey-world')", "reload");
  await must(await ev("!!document.querySelector('.journey.is-reduced')"), "preferensi gerak tersimpan");
  console.log("LOGS:", logs.length ? logs.join("\n") : "(tidak ada error konsol)");
  console.log("NICK", nick);
} catch (e) { console.log(String(e)); console.log("LOGS", logs.join("\n")); process.exitCode = 1; } finally { S.close(); }
