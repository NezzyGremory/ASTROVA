// Tangkapan layar halaman sambutan dan masuk (tampilan, bukan uji).
import S from "./drive.mjs";
const { shot, send, clickText, sleep, BASE, logs } = S;
try {
  await send("Page.navigate", { url: BASE + "/" }); await sleep(3500); await shot("w-welcome");
  await clickText("button", "Mulai belajar"); await sleep(1500); await shot("w-login");
  await clickText(".segmented button", "Daftar"); await sleep(500); await shot("w-register");
  console.log("LOGS:", logs.join("\n") || "(tidak ada)");
} catch (e) { console.log(String(e)); process.exitCode = 1; } finally { S.close(); }
