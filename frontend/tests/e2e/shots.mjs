// Tangkapan layar tampilan (bukan uji): sambutan, masuk, beranda, panel, ponsel.
import S from "./drive.mjs";
const { ev, shot, send, clickText, waitFor, sleep, BASE, logs } = S;
const nick = "ay-test-" + Math.floor(Math.random() * 1e5);
try {
  await send("Page.navigate", { url: BASE + "/" }); await sleep(2500); await shot("a-welcome");
  await ev(`fetch('/api/v1/auth/register-student',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({nickname:'${nick}',password:'ayaluna-test-1',password_confirmation:'ayaluna-test-1'})}).then(r=>r.status)`);
  await ev(`fetch('/api/v1/journey/complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({stage:1})}).then(r=>r.status)`);
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1500); await clickText("button", "Mulai belajar");
  await waitFor("!!document.querySelector('.journey-world')", "perjalanan"); await sleep(2500); await shot("b-home");
  await ev("window.scrollTo(0, document.body.scrollHeight)"); await sleep(400); await shot("c-home-bottom");
  await clickText(".surah-card.is-current", ""); await waitFor("!!document.querySelector('.learn-panel')", "panel"); await sleep(500); await shot("d-panel");
  await clickText(".learn-panel .primary-button", "Mulai latihan"); await sleep(500); await shot("e-practice");
  console.log("LOGS:", logs.join("\n") || "(tidak ada)"); console.log("NICK", nick);
} catch (e) { console.log(String(e)); process.exitCode = 1; } finally { S.close(); }
