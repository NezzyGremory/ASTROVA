// Tangkapan layar Koleksi Piala dan sertifikat.
import S from "./drive.mjs";
const { ev, shot, send, clickText, waitFor, sleep, BASE, logs } = S;
const nick = "ay-test-" + Math.floor(Math.random() * 1e5);
try {
  await send("Page.navigate", { url: BASE + "/" }); await sleep(2000);
  await ev(`fetch('/api/v1/auth/register-student',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({nickname:'${nick}',password:'ayaluna-test-1',password_confirmation:'ayaluna-test-1'})}).then(r=>r.status)`);
  for (const n of [1, 2, 3, 4]) await ev(`fetch('/api/v1/journey/complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({stage:${n}})}).then(r=>r.status)`);
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1500); await clickText("button", "Mulai belajar");
  await waitFor("!!document.querySelector('.journey-world')", "perjalanan");
  await clickText(".side-col .student-nav-item", "Koleksi"); await waitFor("!!document.querySelector('.trophy-grid')", "koleksi"); await sleep(600); await shot("k-koleksi");
  await ev("window.scrollTo(0, 700)"); await sleep(300); await shot("k-koleksi2");
  await clickText(".trophy-card-item .secondary-button", "Sertifikat"); await waitFor("!!document.querySelector('.cert')", "sertifikat"); await sleep(400); await shot("k-sertifikat");
  const txt = await ev("document.querySelector('.cert').innerText");
  if (!txt.includes(nick) || !txt.includes("Pembuka Cahaya")) throw new Error("sertifikat tidak memuat nama akun/gelar: " + txt);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(300);
  if (await ev("!!document.querySelector('.cert')")) throw new Error("Escape tidak menutup sertifikat");
  console.log("OK sertifikat memuat nama dan gelar; Escape menutup"); console.log("LOGS:", logs.join("\n") || "(tidak ada)"); console.log("NICK", nick);
} catch (e) { console.log(String(e)); process.exitCode = 1; } finally { S.close(); }
