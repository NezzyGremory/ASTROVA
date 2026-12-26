"use client";

import { FormEvent, useEffect, useState } from "react";
import { Brand, LogoMark } from "@/components/Brand";
import { StudentNav, StudentSection } from "@/components/StudentNav";
import { AUDIO_CREDIT, STAGES, TEXT_CREDIT } from "@/content/stages";
import { Collection } from "@/features/journey/Collection";
import { JourneyScreen } from "@/features/journey/JourneyScreen";
import { ScenePreview } from "@/features/journey/ScenePreview";
import { Ambient } from "@/features/journey/Ambient";
import { Icon } from "@/features/journey/icons";
import { Owl } from "@/features/journey/Owl";
import { ReadingKid } from "@/features/journey/ReadingKid";
import { useReducedMotion } from "@/features/journey/prefs";
import { levelOf } from "@/lib/journey";
import { StageArt } from "@/features/journey/StageArt";
import { ApiError, changePassword, currentUser, login, logout, registerStudent } from "@/services/api";
import type { User } from "@/types/api";

type Screen = "welcome" | "login" | StudentSection;

function messageFor(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "Ada kendala saat menghubungi layanan. Coba lagi.";
}

const AUTHOR = { name: "Nezzy", url: "https://github.com/NezzyGremory/ASTROVA" };

function AboutView() {
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><h1>Tentang AYALUNA</h1><p className="muted-copy">A Little Journey Through the Qur&apos;an</p></div></div>
      <section className="about-panel">
        <h2>Cara belajar</h2>
        <p>Dengarkan bacaannya, ulangi, baca teksnya, lalu latihan mengingat. Setiap tahap yang selesai membawa karakter satu langkah lebih dekat ke rumah pohon.</p>
        <h2>Privasi</h2>
        <p>AYALUNA tidak merekam suara, tidak meminta izin mikrofon, dan tidak menilai bacaan. Belajar membaca dengan guru atau orang tua.</p>
        <h2>Sumber</h2>
        <p>{TEXT_CREDIT}</p>
        <p>{AUDIO_CREDIT}.</p>
      </section>
      <section className="about-panel author-card">
        <span aria-hidden="true" className="author-avatar">{AUTHOR.name.slice(0, 1)}</span>
        <div>
          <h2>Pembuat</h2>
          <p><strong>{AUTHOR.name}</strong>: perancang dan pengembang AYALUNA.</p>
          <p><a className="text-link" href={AUTHOR.url} rel="noreferrer" target="_blank">Lihat proyek di GitHub</a></p>
        </div>
      </section>
    </div>
  );
}

function SettingsView({ user, busy, onLogout }: { user: User; busy: boolean; onLogout: () => void }) {
  const [reduced, setReduced] = useReducedMotion();
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><h1>Pengaturan</h1><p className="muted-copy">Atur tampilan dan akunmu.</p></div></div>
      <section className="about-panel settings-card">
        <h2>Akun</h2>
        <p>Masuk sebagai <strong>{user.nickname}</strong>.</p>
        <div className="button-row">
          <a className="secondary-button" href="/api/v1/auth/google/start?mode=link">Hubungkan Google</a>
          <button className="secondary-button" disabled={busy} onClick={onLogout} type="button">Keluar</button>
        </div>
      </section>
      <section className="about-panel settings-card">
        <h2>Tampilan</h2>
        <label className="switch-row"><input checked={reduced} onChange={(event) => setReduced(event.target.checked)} type="checkbox" />Kurangi gerak (awan, burung, dan animasi dimatikan)</label>
      </section>
      <section className="about-panel settings-card">
        <h2>Keamanan</h2>
        <ChangePasswordPanel />
      </section>
    </div>
  );
}

function Welcome({ onLogin }: { onLogin: () => void }) {
  const ayat = STAGES.reduce((n, s) => n + s.ayahs.length, 0);
  const floating = [STAGES[1], STAGES[3], STAGES[STAGES.length - 1]];
  return (
    <main className="welcome-screen">
      <div aria-hidden="true" className="welcome-bg">
        <Ambient />
        <i className="orb orb-a" /><i className="orb orb-b" /><i className="orb orb-c" />
        <svg className="drift drift-a" viewBox="0 0 120 50"><path d="M20 44a16 16 0 0 1 4-31 22 22 0 0 1 42-4 18 18 0 0 1 30 10 14 14 0 0 1 4 25z" fill="#fff8ee" /></svg>
        <svg className="drift drift-b" viewBox="0 0 120 50"><path d="M20 44a16 16 0 0 1 4-31 22 22 0 0 1 42-4 18 18 0 0 1 30 10 14 14 0 0 1 4 25z" fill="#fff8ee" /></svg>
      </div>
      <header className="welcome-header">
        <Brand light />
        <button className="welcome-header-action" onClick={onLogin} type="button">Masuk</button>
      </header>
      <section className="welcome-hero" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <p className="welcome-kicker">A Little Journey Through the Qur&apos;an</p>
          <h1 id="welcome-title">Satu Ayat, Satu Langkah, Menuju Hafalan Terbaik.</h1>
          <p>Dengar, ulangi, latih, lalu naiki tangga menuju rumah pohon.</p>
          <div className="welcome-actions">
            <button className="welcome-primary" onClick={onLogin} type="button">Mulai belajar</button>
          </div>
          <ul className="welcome-stats" aria-label="Isi aplikasi">
            <li><strong>{STAGES.length}</strong><span>surah</span></li>
            <li><strong>{ayat}</strong><span>ayat</span></li>
            <li><strong>Audio</strong><span>Alafasy</span></li>
          </ul>
        </div>
        <div className="welcome-stage">
          <div className="win-card welcome-scene">
            <div className="win-card-bar"><span>Perjalanan</span><span>{STAGES.length} tahap</span></div>
            <ScenePreview />
          </div>
          {floating.map((st, i) => (
            <div aria-hidden="true" className={`float-card fc-${i}`} key={st.no}>
              <StageArt arabic={st.ar} no={st.no} />
              <strong>{st.latin}</strong>
            </div>
          ))}
          <span aria-hidden="true" className="float-chip">+20 XP</span>
        </div>
      </section>
    </main>
  );
}

const googleMessages: Record<string, string> = {
  gagal: "Masuk dengan Google gagal. Coba lagi.",
  mati: "Masuk dengan Google belum diaktifkan di server ini. Gunakan nama panggilan dan kata sandi.",
  "masuk-dulu": "Masuk dulu, baru hubungkan Google.",
  "sudah-dipakai": "Email Google itu sudah dipakai akun lain.",
};

function LoginForm({ busy, error, onSubmit, onRegister, onBack }: {
  busy: boolean;
  error: string;
  onSubmit: (nickname: string, password: string) => void;
  onRegister: (nickname: string, password: string, confirmation: string) => void;
  onBack: () => void;
}) {
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [googleNote, setGoogleNote] = useState("");
  useEffect(() => {
    const note = new URLSearchParams(window.location.search).get("google");
    if (!note) return;
    window.history.replaceState(null, "", window.location.pathname);
    setGoogleNote(googleMessages[note] ?? "");
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creatingProfile) onRegister(nickname.trim(), password, confirmation);
    else onSubmit(nickname.trim(), password);
  }
  const mode = (register: boolean) => { setCreatingProfile(register); setConfirmation(""); };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <div className="auth-top">
          <button aria-label="Kembali" className="round-button" onClick={onBack} type="button"><svg aria-hidden="true" fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" viewBox="0 0 24 24" width="20"><path d="m15 5-7 7 7 7" /></svg></button>
          <LogoMark size={40} />
        </div>
        <h1 id="login-title">{creatingProfile ? "Buat akun" : "Selamat datang"}</h1>
        <div className="segmented" role="group" aria-label="Pilih">
          <button aria-pressed={!creatingProfile} onClick={() => mode(false)} type="button">Masuk</button>
          <button aria-pressed={creatingProfile} onClick={() => mode(true)} type="button">Daftar</button>
        </div>
        <a className="google-login" href="/api/v1/auth/google/start?mode=login">
          <svg aria-hidden="true" height="20" viewBox="0 0 48 48" width="20"><path d="M43.600 20.100H42V20H24v8h11.300A12 12 0 0 1 24 36a12 12 0 1 1 8-21l5.700-5.700A20 20 0 1 0 44 24c0-1.300-.100-2.600-.400-3.900z" fill="#FFC107" /><path d="m6.300 14.700 6.600 4.800A12 12 0 0 1 32 15l5.700-5.700A20 20 0 0 0 6.300 14.700z" fill="#FF3D00" /><path d="M24 44a20 20 0 0 0 13.500-5.200l-6.200-5.200A12 12 0 0 1 12.700 28l-6.500 5A20 20 0 0 0 24 44z" fill="#4CAF50" /><path d="M43.600 20.100H42V20H24v8h11.300a12 12 0 0 1-4 5.600l6.200 5.200C37 39.200 44 34 44 24c0-1.300-.100-2.600-.400-3.900z" fill="#1976D2" /></svg>
          Lanjut dengan Google
        </a>
        <p className="auth-divider"><span>atau</span></p>
        <form className="login-form" onSubmit={submit}>
          <label className="visually-hidden" htmlFor="nickname">Nama panggilan</label>
          <input autoComplete="username" id="nickname" maxLength={32} onChange={(event) => setNickname(event.target.value)} placeholder="Nama panggilan" required value={nickname} />
          <label className="visually-hidden" htmlFor="password">Kata sandi</label>
          <input autoComplete={creatingProfile ? "new-password" : "current-password"} id="password" minLength={creatingProfile ? 8 : undefined} onChange={(event) => setPassword(event.target.value)} placeholder={creatingProfile ? "Kata sandi (8+ karakter, huruf dan angka)" : "Kata sandi"} required type="password" value={password} />
          {creatingProfile && <><label className="visually-hidden" htmlFor="password-confirmation">Ulangi kata sandi</label><input autoComplete="new-password" id="password-confirmation" minLength={8} onChange={(event) => setConfirmation(event.target.value)} placeholder="Ulangi kata sandi" required type="password" value={confirmation} /></>}
          {(error || googleNote) && <p className="error-message" role="alert">{error || googleNote}</p>}
          <button className="primary-button" disabled={busy} type="submit">{busy ? "Tunggu…" : creatingProfile ? "Buat akun" : "Masuk"}</button>
        </form>
      </section>
      <aside className="auth-art" aria-hidden="true">
        <Ambient tone="light" />
        <i className="orb orb-a" /><i className="orb orb-b" />
        <div className="auth-hero"><ReadingKid /></div>
        <div className="auth-cards">{[STAGES[1], STAGES[2], STAGES[3]].map((st, i) => <div className={`float-card fc-${i}`} key={st.no}><StageArt arabic={st.ar} no={st.no} /></div>)}</div>
        <p>Satu ayat, satu langkah.</p>
      </aside>
    </main>
  );
}

function ChangePasswordPanel() {
  const [values, setValues] = useState({ current: "", next: "", confirmation: "" });
  const [state, setState] = useState<{ kind: "idle" | "busy" | "ok" | "error"; text?: string }>({ kind: "idle" });
  async function submit(event: FormEvent) {
    event.preventDefault();
    setState({ kind: "busy" });
    try { await changePassword(values.current, values.next, values.confirmation); setValues({ current: "", next: "", confirmation: "" }); setState({ kind: "ok", text: "Kata sandi sudah diganti." }); }
    catch (reason) { setState({ kind: "error", text: reason instanceof ApiError ? Object.values(reason.fields ?? {}).flat()[0] ?? reason.message : "Kata sandi belum berhasil diganti. Coba lagi." }); }
  }
  const field = (key: keyof typeof values, label: string) => <label>{label}<input autoComplete={key === "current" ? "current-password" : "new-password"} onChange={(event) => setValues({ ...values, [key]: event.target.value })} required type="password" value={values[key]} /></label>;
  return (
    <details className="password-panel">
      <summary>Ganti sandi</summary>
      <form onSubmit={(event) => void submit(event)}>
        {field("current", "Kata sandi saat ini")}{field("next", "Kata sandi baru")}{field("confirmation", "Ulangi kata sandi baru")}
        {state.kind === "error" && <p className="error-message" role="alert">{state.text}</p>}
        {state.kind === "ok" && <p className="success-message" role="status">{state.text}</p>}
        <button className="primary-button" disabled={state.kind === "busy"} type="submit">{state.kind === "busy" ? "Menyimpan…" : "Simpan sandi baru"}</button>
      </form>
    </details>
  );
}

function AppHeader({ user, xp, onLogout, busy }: { user: User; xp: number | null; onLogout: () => void; busy: boolean }) {
  // Hasil Google (ok/baru/terhubung) tidak perlu spanduk; cukup bersihkan alamatnya.
  useEffect(() => { if (new URLSearchParams(window.location.search).get("google")) window.history.replaceState(null, "", window.location.pathname); }, []);
  const lv = levelOf(xp ?? 0);
  return (
    <header className="app-header">
      <div className="brand-lockup"><span className="brand-wordmark"><strong>AYALUNA</strong><small>Satu Ayat, Satu Langkah, Menuju Hafalan Terbaik</small></span></div>
      <div className="header-right">
        {xp !== null && (
          <p className="xp-pill" aria-label={`Level ${lv.level}, ${lv.into} dari 100 XP`}>
            <Icon name="star" size={26} /><strong>Lv. {lv.level}</strong>
            <span className="xp-bar" aria-hidden="true"><i style={{ width: `${lv.into}%` }} /></span><small>{lv.into} / 100 XP</small>
          </p>
        )}
        <details className="account-dd">
          <summary aria-label="Menu akun"><span className="account-avatar" aria-hidden="true">{user.nickname.slice(0, 1).toUpperCase()}</span><span className="account-name">{user.nickname}</span></summary>
          <div className="account-pop">
            <ChangePasswordPanel />
            <a className="menu-item" href="/api/v1/auth/google/start?mode=link">Hubungkan Google</a>
            <button className="menu-item" disabled={busy} onClick={onLogout} type="button">Keluar</button>
          </div>
        </details>
      </div>
    </header>
  );
}

export function AppShell() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [xp, setXp] = useState<number | null>(null);

  async function openLogin() {
    setError("");
    setBusy(true);
    try {
      setUser(await currentUser());
      setScreen("home");
    } catch (caught) {
      if (!(caught instanceof ApiError && caught.status === 401)) setError(messageFor(caught));
      setScreen("login");
    } finally {
      setBusy(false);
    }
  }

  // Kembali dari Google: berhasil langsung masuk; gagal tampil di formulir masuk dengan alasannya.
  useEffect(() => {
    const note = new URLSearchParams(window.location.search).get("google");
    if (note === "ok" || note === "baru" || note === "terhubung") void openLogin();
    else if (note) setScreen("login");
  }, []);

  async function handleLogin(nickname: string, password: string) {
    setBusy(true);
    setError("");
    try { setUser(await login(nickname, password)); setScreen("home"); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleRegister(nickname: string, password: string, confirmation: string) {
    setBusy(true);
    setError("");
    try {
      setUser(await registerStudent(nickname, password, confirmation));
      setScreen("home");
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleLogout() {
    setBusy(true);
    setError("");
    try {
      await logout();
      setUser(null);
      setScreen("welcome");
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  if (screen === "welcome") return <Welcome onLogin={() => void openLogin()} />;
  if (screen === "login") return <LoginForm busy={busy} error={error} onBack={() => { setScreen("welcome"); setError(""); }} onRegister={(nickname, password, confirmation) => void handleRegister(nickname, password, confirmation)} onSubmit={(nickname, password) => void handleLogin(nickname, password)} />;

  const section: StudentSection = screen;
  const nav = (className = "") => <StudentNav active={section} className={className} onSelect={setScreen} />;
  return (
    <div className="workspace-shell">
      <div className={`student-layout${section === "home" ? " is-home" : ""}`}>
        <aside className="side-col">
          <div className="side-logo"><LogoMark size={72} /></div>
          {nav()}
          <div className="side-owl"><Owl /><p>Ayo lanjut belajar, semangat terus!</p></div>
        </aside>
        <div className="main-col">
          {user && <AppHeader busy={busy} onLogout={() => void handleLogout()} user={user} xp={xp} />}
          <main className="workspace-content" id="main-content" tabIndex={-1}>
            {(section === "home" || section === "surah") && user && <JourneyScreen key={section} nickname={user.nickname} onXp={setXp} view={section} />}
            {section === "collection" && user && <Collection nickname={user.nickname} onXp={setXp} />}
            {section === "settings" && user && <SettingsView busy={busy} onLogout={() => void handleLogout()} user={user} />}
            {section === "about" && <AboutView />}
          </main>
        </div>
      </div>
      {nav("student-nav-mobile")}
    </div>
  );
}
