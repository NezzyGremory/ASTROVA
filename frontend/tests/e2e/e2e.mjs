import S from "./drive.mjs";
import { makeSolve } from "./solve.mjs";
const { ev, shot, send, clickText, must, waitFor, sleep, stages, BASE, logs } = S;
const nick = "ay-test-" + Math.floor(Math.random() * 1e5);
try {
  await send("Page.navigate", { url: BASE + "/" }); await sleep(2500);
  await shot("01-welcome");
  await must((await ev("document.title")).includes("AYALUNA"), "judul tab AYALUNA");
  await must(await ev("document.body.innerText.includes('Satu Ayat, Satu Langkah, Menuju Hafalan Terbaik.')"), "tagline tampil");
  const reg = await ev(`fetch('/api/v1/auth/register-student',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({nickname:'${nick}',password:'ayaluna-test-1',password_confirmation:'ayaluna-test-1'})}).then(r=>r.status)`);
  await must(reg === 200 || reg === 201, "daftar akun uji " + reg);
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1500);
  await clickText("button", "Mulai belajar");
  await waitFor("!!document.querySelector('.journey-world')", "adegan perjalanan tampil");
  await sleep(1500); await shot("02-journey");
  await must(await ev("document.querySelectorAll('.stage-marker').length") === 38, "38 penanda tahap");
  await must(await ev("document.querySelectorAll('.stage-marker.is-current').length") === 1 && await ev("document.querySelectorAll('.stage-marker.is-locked:disabled').length") === 37, "1 current, 37 locked (disabled)");
  await must(await ev("document.body.innerText.includes('0 dari 38')") , "progres 0 dari 38");
  // tahap terkunci tidak bisa dibuka
  await must(!(await clickText(".stage-marker.is-locked", "2")), "tahap terkunci tidak bisa diklik");
  // buka tahap 1
  await clickText(".stage-marker.is-current", "1"); await waitFor("!!document.querySelector('.learn-panel')", "panel belajar terbuka");
  await shot("03-panel");
  await must(await ev("document.querySelectorAll('.ayah-list li').length") === stages[0].ayahs.length, "jumlah ayat panel = 7");
  const arabicOk = await ev(`(${JSON.stringify(stages[0].ayahs.map(a=>a.ar))}).every((t,i)=>document.querySelectorAll('.ayah-list .arabic')[i].textContent===t)`);
  await must(arabicOk, "teks Arab di panel sama persis dengan sumber");
  // audio
  await ev("document.querySelector('.audio-bar .icon-button-main').click()"); await sleep(2500);
  const status = await ev("document.querySelector('.audio-status').textContent");
  console.log("status audio:", status);
  await shot("04-audio");
  // Esc menutup
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await waitFor("!document.querySelector('.learn-panel')", "Esc menutup panel");
  S.failFirst = true; // tahap 1: ujian dijawab salah semua dulu, harus gagal lalu bisa diulang
  const solveStage = makeSolve(S);
  await solveStage(1);
  await sleep(500); await must(await ev("document.querySelector('.toast')?.textContent.includes('+20 XP')"), "toast +20 XP");
  await waitFor("document.querySelectorAll('.stage-marker.is-completed').length===1", "tahap 1 completed");
  await waitFor("document.querySelectorAll('.stage-marker.is-current').length===1 && document.querySelector('.stage-marker.is-current').textContent.includes('An-Nas')", "tahap 2 (An-Nas) menjadi current");
  await must(await ev("document.querySelectorAll('.stage-marker.is-locked').length") === 36, "36 tahap masih terkunci (tidak ada pembukaan tak sengaja)");
  await sleep(4500); await shot("06-after-stage1");
  // muat ulang: progres tetap
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1500); await clickText("button", "Mulai belajar");
  await waitFor("!!document.querySelector('.journey-world')", "perjalanan tampil setelah reload");
  await must(await ev("document.querySelectorAll('.stage-marker.is-completed').length") === 1 && await ev("document.body.innerText.includes('20 XP')"), "progres dan XP bertahan setelah reload");
  await shot("07-reload");
  console.log("LOGS:", logs.length ? logs.join("\n") : "(tidak ada error konsol)");
  console.log("NICK", nick);
} catch (e) { console.log(String(e)); console.log("LOGS", logs.join("\n")); process.exitCode = 1; } finally { S.close(); }
