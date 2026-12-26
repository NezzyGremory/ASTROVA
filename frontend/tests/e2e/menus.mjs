// Tangkapan layar halaman menu: Daftar Surah, Tentang, Pengaturan.
import S from "./drive.mjs";
const { ev, shot, send, clickText, waitFor, sleep, BASE, logs } = S;
const nick = "ay-test-" + Math.floor(Math.random() * 1e5);
try {
  await send("Page.navigate", { url: BASE + "/" }); await sleep(2000);
  await ev(`fetch('/api/v1/auth/register-student',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({nickname:'${nick}',password:'ayaluna-test-1',password_confirmation:'ayaluna-test-1'})}).then(r=>r.status)`);
  await send("Page.navigate", { url: BASE + "/" }); await sleep(1500); await clickText("button", "Mulai belajar");
  await waitFor("!!document.querySelector('.journey-world')", "perjalanan");
  for (const [label, name] of [["Daftar Surah", "m-surah"], ["Tentang", "m-tentang"], ["Pengaturan", "m-pengaturan"]]) {
    await clickText(".side-col .student-nav-item", label); await sleep(900); await shot(name);
  }
  console.log("LOGS:", logs.join("\n") || "(tidak ada)"); console.log("NICK", nick);
} catch (e) { console.log(String(e)); process.exitCode = 1; } finally { S.close(); }
