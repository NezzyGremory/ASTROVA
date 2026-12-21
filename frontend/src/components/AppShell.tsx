"use client";

import dynamic from "next/dynamic";
import { FormEvent, useState } from "react";
import { Brand } from "@/components/Brand";
import { StudentNav, StudentSection } from "@/components/StudentNav";
import {
  adminDashboard,
  ApiError,
  createAdminQuest,
  createTeacherAssignment,
  createTeacherClassroom,
  currentUser,
  joinStudentClass,
  login,
  logout,
  observePhotosynthesis,
  quests,
  publishAdminQuest,
  registerStudent,
  renameTeacherClassroom,
  saveStudentProfile,
  studentCollection,
  studentDashboard,
  studentProfile,
  studentProgress,
  submitQuestAttempt,
  type StructuredAnswer,
  teacherDashboard,
  updateAdminUserRole,
  updateAdminAchievement,
  updateAdminItem,
  updateAdminWorld,
  worlds as getWorlds,
} from "@/services/api";
import type {
  AdminDashboard,
  AvatarConfig,
  AttemptResult,
  CollectionItem,
  Quest,
  QuestionType,
  SimulationObservation,
  StudentCollection,
  StudentDashboard,
  StudentProgress,
  TeacherDashboard,
  User,
  World,
} from "@/types/api";

const AvatarPreview = dynamic(() => import("@/features/avatar/AvatarPreview"), {
  ssr: false,
  loading: () => <div className="avatar-loading" aria-label="Menyiapkan pratinjau avatar" />,
});

type Screen = "welcome" | "login" | "onboarding" | StudentSection | "world" | "quest" | "result" | "teacher" | "admin";
type LightLevel = SimulationObservation["light_level"];
const starterAvatar: AvatarConfig = {
  presentation: "explorer",
  hair: "hair-comet",
  outfit: "outfit-starter",
  shoes: "shoes-starter",
  accessory: "accessory-none",
};
const lightOptions: Array<{ value: LightLevel; label: string }> = [
  { value: "low", label: "Redup" },
  { value: "medium", label: "Sedang" },
  { value: "high", label: "Terang" },
];
const waterOptions: Array<{ value: LightLevel; label: string }> = [
  { value: "low", label: "Sedikit" },
  { value: "medium", label: "Cukup" },
  { value: "high", label: "Banyak" },
];

function messageFor(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "Ada kendala saat menghubungi layanan. Coba lagi.";
}

function downloadTeacherReport(dashboard: TeacherDashboard) {
  const fields = ["Siswa", "Quest selesai", "Quest tersedia", "Percobaan kuis", "Jawaban benar", "XP"];
  const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const rows = dashboard.students.map((student) => [student.nickname, student.quests_completed, student.quests_total, student.quiz_attempts, student.correct_answers, student.xp]);
  const csv = `\uFEFF${[fields, ...rows].map((row) => row.map(quote).join(",")).join("\r\n")}`;
  const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  const safeClassName = (dashboard.class_name ?? "kelas").toLocaleLowerCase("id-ID").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  link.href = url;
  link.download = `laporan-astrova-${safeClassName || "kelas"}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function Welcome({ onLogin }: { onLogin: (role: "student" | "teacher" | "admin") => void }) {
  return (
    <main className="welcome-screen">
      <header className="welcome-header">
        <Brand light />
        <button className="welcome-header-action" onClick={() => onLogin("student")} type="button">Masuk ke ruang belajar</button>
      </header>
      <section className="welcome-hero" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <p className="welcome-kicker">A Universe of Discovery</p>
          <h1 id="welcome-title">Sains terasa dekat saat kamu bisa mencobanya.</h1>
          <p>Lihat fenomena, buat prediksi, lalu amati sendiri lewat quest dan simulasi sains.</p>
          <div className="welcome-actions">
            <button className="welcome-primary" onClick={() => onLogin("student")} type="button">Masuk sebagai siswa</button>
            <button className="welcome-secondary" onClick={() => onLogin("teacher")} type="button">Saya guru</button>
          </div>
        </div>
        <div className="phone-stage" aria-label="Pratinjau layar ASTROVA">
          <svg className="flat-waves" viewBox="0 0 900 520" preserveAspectRatio="none" aria-hidden="true">
            <path fill="#7139C8" d="M0 90C160 155 285 54 444 103c177 55 281 78 456 18v399H0Z" />
            <path fill="#9569E8" d="M0 388c164-80 292-10 442 44 164 60 304 29 458-41v129H0Z" />
            <path fill="#241443" d="M0 474c180-51 302-21 458 15 151 34 297 24 442-12v43H0Z" />
            <circle cx="60" cy="245" r="11" fill="#DCCBFF" />
            <circle cx="839" cy="181" r="16" fill="#DCCBFF" />
          </svg>
          <div className="phone-row" aria-hidden="true">
            <div className="phone phone-side">
              <div className="phone-screen">
                <span className="phone-brand">ASTROVA</span>
                <h2>Mulai dari rasa ingin tahu.</h2>
                <p>Lihat. Jelajahi. Pahami.</p>
                <PlantIllustration />
                <span className="phone-caption">Quest sains</span>
              </div>
            </div>
            <div className="phone phone-center">
              <div className="phone-screen">
                <span className="phone-brand">ASTROVA</span>
                <p className="phone-greeting">Halo, Bintang!</p>
                <h2>Apa yang ingin kamu temukan hari ini?</h2>
                <div className="phone-quest"><strong>Quest belajar</strong><span>Cahaya untuk tumbuh</span><small>Nature World</small></div>
                <PlantIllustration />
                <span className="phone-caption">Pratinjau layar</span>
              </div>
            </div>
            <div className="phone phone-side">
              <div className="phone-screen">
                <span className="phone-brand">ASTROVA</span>
                <h2>Pilih dunia</h2>
                <p>Mulai dari topik yang ingin kamu amati.</p>
                <div className="phone-world"><strong>Nature World</strong><span>Tumbuhan dan alam</span></div>
                <div className="phone-world"><strong>Space Explorer</strong><span>Bumi dan benda langit</span></div>
                <span className="phone-caption">Pratinjau layar</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <footer className="welcome-footer">Play. Learn. Discover. <button className="text-link" onClick={() => onLogin("admin")} type="button">Admin</button></footer>
    </main>
  );
}

function PlantIllustration() {
  return (
    <svg className="plant-illustration" viewBox="0 0 180 130" fill="none" role="img" aria-label="Ilustrasi tanaman dan cahaya">
      <circle cx="137" cy="28" r="15" stroke="currentColor" strokeWidth="3" />
      <path d="M137 47 106 61M89 115V65M89 82C62 82 48 68 49 49c23 0 40 12 40 33ZM89 97c25 0 39-12 39-30-22 0-39 10-39 30ZM64 117h51l-7 12H71z" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LoginForm({
  intendedRole,
  busy,
  error,
  onSubmit,
  onRegister,
  onBack,
}: {
  intendedRole: "student" | "teacher" | "admin";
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creatingProfile) onRegister(nickname.trim(), password, confirmation);
    else onSubmit(nickname.trim(), password);
  }

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="login-title">
        <Brand />
        <button className="text-link auth-back" onClick={onBack} type="button">Kembali</button>
        <p className="section-kicker">{intendedRole === "student" ? "Ruang siswa" : intendedRole === "teacher" ? "Ruang guru" : "Ruang admin"}</p>
        <h1 id="login-title">{creatingProfile ? "Buat profil siswa" : "Masuk ke ASTROVA"}</h1>
        <p className="muted-copy">{creatingProfile ? "Gunakan nama panggilan. Tidak perlu nama lengkap atau email." : "Gunakan akun yang diberikan oleh kelas atau pendampingmu."}</p>
        <form className="login-form" onSubmit={submit}>
          <label htmlFor="nickname">{intendedRole === "student" ? "Nama panggilan" : "Nama akun"}</label>
          <input autoComplete="username" id="nickname" maxLength={32} onChange={(event) => setNickname(event.target.value)} required value={nickname} />
          <label htmlFor="password">Kata sandi</label>
          <input autoComplete={creatingProfile ? "new-password" : "current-password"} id="password" minLength={creatingProfile ? 8 : undefined} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
          {creatingProfile && <><label htmlFor="password-confirmation">Ulangi kata sandi</label><input autoComplete="new-password" id="password-confirmation" minLength={8} onChange={(event) => setConfirmation(event.target.value)} required type="password" value={confirmation} /></>}
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button" disabled={busy} type="submit">{busy ? (creatingProfile ? "Membuat profil…" : "Memeriksa akun…") : (creatingProfile ? "Buat profil" : "Masuk")}</button>
        </form>
        {intendedRole === "student" && <button className="text-link auth-register-toggle" onClick={() => { setCreatingProfile((current) => !current); setConfirmation(""); }} type="button">{creatingProfile ? "Sudah punya akun? Masuk" : "Belum punya akun? Buat profil siswa"}</button>}
        <p className="privacy-note">Jangan bagikan kata sandi kepada teman.</p>
      </section>
      <aside className="auth-art" aria-hidden="true"><PlantIllustration /><p>Amati. Coba. Temukan.</p></aside>
    </main>
  );
}

function OnboardingWizard({
  busy,
  error,
  onComplete,
}: {
  busy: boolean;
  error: string;
  onComplete: (avatar: AvatarConfig) => void;
}) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<AvatarConfig>(starterAvatar);
  const steps = ["Pilih karakter", "Pilih pakaian awal", "Kenali dunia"];
  return (
    <main className="onboarding-page">
      <section className="onboarding-panel" aria-labelledby="onboarding-title">
        <Brand />
        <p className="section-kicker">Langkah {step + 1} dari 3</p>
        <h1 id="onboarding-title">Mulai petualanganmu</h1>
        <div className="onboarding-steps" aria-label="Langkah onboarding">
          {steps.map((label, index) => <span className={index === step ? "is-current" : index < step ? "is-done" : ""} key={label}>{label}</span>)}
        </div>
        {step === 0 && <div className="onboarding-choice-grid">
          {(["explorer", "explorerine"] as const).map((presentation) => <button aria-pressed={draft.presentation === presentation} className="onboarding-choice" key={presentation} onClick={() => setDraft({ ...draft, presentation })} type="button">
            <AvatarPreview config={{ ...draft, presentation }} />
            <strong>{presentation === "explorer" ? "Karakter laki-laki" : "Karakter perempuan"}</strong>
            <span>Pilih karakter awal. Kamu dapat mengubah tampilannya kapan saja.</span>
          </button>)}
        </div>}
        {step === 1 && <div className="onboarding-outfits">
          <AvatarPreview config={draft} />
          <div className="wardrobe-options">
            {[
              ["outfit-starter", "Jaket Penjelajah", "#7139C8"],
              ["outfit-garden", "Pakaian Penjaga Tunas", "#4E8D6A"],
            ].map(([key, label, color]) => <button aria-pressed={draft.outfit === key} className="wardrobe-option" key={key} onClick={() => setDraft({ ...draft, outfit: key })} type="button"><span className="wardrobe-swatch" style={{ backgroundColor: color }} /><strong>{label}</strong></button>)}
          </div>
          <p className="muted-copy">Semua pakaian awal tersedia tanpa syarat.</p>
        </div>}
        {step === 2 && <div className="onboarding-worlds">
          <p className="muted-copy">Di ASTROVA, kamu melihat fenomena, mencoba simulasi, lalu menemukan penjelasan ilmiahnya.</p>
          <div className="onboarding-world-list">
            {["Nature World", "Space Explorer", "Human Lab", "Physics Lab", "Earth Explorer", "Tech & Engineering"].map((world, index) => <div className={index === 0 ? "is-ready" : ""} key={world}><span>{index === 0 ? "Dapat dijelajahi" : "Segera hadir"}</span><strong>{world}</strong></div>)}
          </div>
          <p className="science-note">Quest pertamamu mengajakmu mengamati kebutuhan tumbuhan untuk tumbuh.</p>
        </div>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <div className="onboarding-actions">
          {step > 0 && <button className="secondary-button" disabled={busy} onClick={() => setStep((current) => current - 1)} type="button">Kembali</button>}
          {step < 2 ? <button className="primary-button" onClick={() => setStep((current) => current + 1)} type="button">Lanjut</button> : <button className="primary-button" disabled={busy} onClick={() => onComplete(draft)} type="button">{busy ? "Menyimpan…" : "Mulai quest pertama"}</button>}
        </div>
      </section>
    </main>
  );
}

function WardrobeView({
  avatar,
  items,
  busy,
  error,
  onApply,
  onJoinClass,
  onRetry,
}: {
  avatar: AvatarConfig;
  items: StudentCollection["items"];
  busy: boolean;
  error: string;
  onApply: (avatar: AvatarConfig) => void;
  onJoinClass: (inviteCode: string) => void;
  onRetry: () => void;
}) {
  const [draft, setDraft] = useState(avatar);
  const [slot, setSlot] = useState<CollectionItem["slot"]>("outfit");
  const [inviteCode, setInviteCode] = useState("");
  const slots: Array<{ id: CollectionItem["slot"]; label: string }> = [
    { id: "hair", label: "Rambut" }, { id: "outfit", label: "Pakaian" }, { id: "shoes", label: "Sepatu" }, { id: "accessory", label: "Aksesori" },
  ];
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Identitas penjelajah</p><h1>Avatar & pakaian</h1><p className="muted-copy">Item khusus terbuka lewat aktivitas belajar.</p></div></div>
      {error ? <ErrorBlock message={error} onRetry={onRetry} /> : <div className="wardrobe-layout">
        <section className="wardrobe-preview"><AvatarPreview config={draft} /><p>Pratinjau karakter 3D. Tarik untuk memutar.</p></section>
        <section className="wardrobe-editor" aria-label="Pengaturan pakaian">
          <div className="wardrobe-tabs" role="tablist" aria-label="Kategori pakaian">{slots.map((option) => <button aria-selected={slot === option.id} className="wardrobe-tab" key={option.id} onClick={() => setSlot(option.id)} role="tab" type="button">{option.label}</button>)}</div>
          <div className="wardrobe-options">
            {items.filter((item) => item.slot === slot).map((item) => {
              const selected = draft[slot] === item.option_key;
              return <button aria-pressed={selected} className={`wardrobe-option${selected ? " is-selected" : ""}${item.unlocked ? "" : " is-locked"}`} disabled={!item.unlocked} key={item.id} onClick={() => setDraft({ ...draft, [slot]: item.option_key })} type="button">
                <span className="wardrobe-swatch" aria-hidden="true">{item.unlocked ? "✓" : "🔒"}</span><strong>{item.title}</strong><small>{item.unlocked ? item.is_default ? "Pakaian awal" : "Terbuka" : `Terbuka setelah ${item.quests_required} quest selesai`}</small>
              </button>;
            })}
          </div>
          <p className="science-note">Tidak ada loot box atau pembelian acak. Item didapat dari pencapaian belajar.</p>
          <button className="primary-button" disabled={busy} onClick={() => onApply(draft)} type="button">{busy ? "Menyimpan…" : "Terapkan pakaian"}</button>
        </section>
      </div>}
      <section className="teacher-section">
        <div className="section-heading"><div><p className="section-kicker">Ruang kelas</p><h2>Gabung dengan kode guru</h2></div></div>
        <form className="teacher-inline-form" onSubmit={(event) => { event.preventDefault(); onJoinClass(inviteCode.trim()); }}>
          <label className="sr-only" htmlFor="class-invite-code">Kode kelas</label><input autoCapitalize="characters" id="class-invite-code" maxLength={12} onChange={(event) => setInviteCode(event.target.value)} placeholder="Masukkan kode kelas" value={inviteCode} />
          <button className="secondary-button" disabled={busy || inviteCode.trim().length < 4} type="submit">Gabung kelas</button>
        </form>
      </section>
    </div>
  );
}

function ProgressView({ progress, busy, error, onRetry }: { progress: StudentProgress | null; busy: boolean; error: string; onRetry: () => void }) {
  if (busy) return <LoadingBlock label="Memuat catatan belajar…" />;
  if (error) return <ErrorBlock message={error} onRetry={onRetry} />;
  if (!progress) return <ErrorBlock message="Catatan belajar belum tersedia." onRetry={onRetry} />;
  const summary = progress.summary;
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Catatan belajarmu</p><h1>Progres belajar</h1><p className="muted-copy">XP dan level adalah reward aktivitas. Bagian ini menunjukkan kegiatan dan tujuan yang sudah dicoba.</p></div></div>
      <section className="progress-metric-grid" aria-label="Ringkasan aktivitas belajar">
        <div><span>Quest selesai</span><strong>{summary.quests_completed} / {summary.quests_total}</strong></div>
        <div><span>Percobaan kuis</span><strong>{summary.quiz_attempts}</strong></div>
        <div><span>Jawaban benar</span><strong>{summary.correct_answers}</strong></div>
        <div><span>Eksperimen</span><strong>{summary.experiments}</strong></div>
      </section>
      <section className="collection-section"><div className="section-heading"><div><p className="section-kicker">Tujuan pembelajaran</p><h2>Yang sudah dipelajari</h2></div></div>
        <ul className="progress-objectives">{progress.objectives.map((objective) => <li key={objective.quest_id}><span className={`objective-marker${objective.completed ? " is-complete" : ""}`} aria-hidden="true">{objective.completed ? "✓" : "·"}</span><div><strong>{objective.title}</strong><p>{objective.learning_objective}</p><small>{objective.correct} jawaban benar dari {objective.attempts} percobaan</small></div><span className="collection-state">{objective.completed ? "Selesai" : "Dijelajahi"}</span></li>)}</ul>
      </section>
      <section className="collection-section"><div className="section-heading"><div><p className="section-kicker">Riwayat</p><h2>Aktivitas terakhir</h2></div></div>
        {progress.history.length ? <ul className="progress-history">{progress.history.map((entry) => <li key={entry.id}><span><strong>{entry.quest_title}</strong>{entry.reflection_text && <small>Catatanmu: {entry.reflection_text}</small>}</span><strong>{entry.is_correct ? "Jawaban benar" : "Percobaan tersimpan"}</strong></li>)}</ul> : <p className="empty-copy">Aktivitas kuis akan muncul setelah kamu mencoba quest.</p>}
      </section>
      <section className="collection-section"><div className="section-heading"><div><p className="section-kicker">Pencapaian</p><h2>Riwayat lencana</h2></div></div>
        {progress.achievement_history.length ? <ul className="progress-history">{progress.achievement_history.map((achievement) => <li key={`${achievement.title}-${achievement.unlocked_at}`}><strong>{achievement.title}</strong><span>{new Date(achievement.unlocked_at).toLocaleDateString("id-ID")}</span></li>)}</ul> : <p className="empty-copy">Lencana akan tercatat setelah kamu menyelesaikan tujuan belajar.</p>}
      </section>
    </div>
  );
}

function CollectionView({ collection, busy, error, onRetry }: { collection: StudentCollection | null; busy: boolean; error: string; onRetry: () => void }) {
  if (busy) return <LoadingBlock label="Memuat koleksimu…" />;
  if (error) return <ErrorBlock message={error} onRetry={onRetry} />;
  if (!collection) return <ErrorBlock message="Koleksi belum tersedia." onRetry={onRetry} />;

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Perjalanan belajarmu</p><h1>Koleksi</h1><p className="muted-copy">Lencana dicatat dari aktivitas belajar yang selesai.</p></div></div>
      <section className="collection-section" aria-labelledby="achievement-title">
        <div className="section-heading"><div><p className="section-kicker">Pencapaian belajar</p><h2 id="achievement-title">Lencana</h2></div></div>
        {collection.achievements.length === 0 ? <p className="empty-copy">Belum ada lencana yang tersedia.</p> : <ul className="collection-list">{collection.achievements.map((achievement) => <li className="collection-row" key={achievement.id}><span aria-hidden="true" className={`collection-symbol${achievement.unlocked ? " is-unlocked" : ""}`}>{achievement.unlocked ? "A" : "·"}</span><span><strong>{achievement.title}</strong><small>{achievement.description}</small></span><span className="collection-state">{achievement.unlocked ? "Didapat" : "Belum didapat"}</span></li>)}</ul>}
      </section>
      <section className="collection-section" aria-labelledby="inventory-title">
        <div className="section-heading"><div><p className="section-kicker">Avatar</p><h2 id="inventory-title">Barang yang dimiliki</h2></div></div>
        {collection.items.length === 0 ? <p className="empty-copy">Belum ada barang di koleksi. Selesaikan aktivitas belajar untuk membuka item.</p> : <ul className="collection-list">{collection.items.map((item) => <li className="collection-row" key={item.id}><span aria-hidden="true" className="collection-symbol is-unlocked">A</span><span><strong>{item.title}</strong><small>{item.category}</small></span><span className="collection-state">Tersedia</span></li>)}</ul>}
      </section>
    </div>
  );
}

function AppHeader({ user, onLogout, busy }: { user: User; onLogout: () => void; busy: boolean }) {
  return (
    <header className="app-header">
      <Brand />
      <div className="account-menu">
        <span className="account-avatar" aria-hidden="true">{user.nickname.slice(0, 1).toUpperCase()}</span>
        <span className="account-name">{user.nickname}</span>
        <button className="text-link" disabled={busy} onClick={onLogout} type="button">Keluar</button>
      </div>
    </header>
  );
}

function LoadingBlock({ label }: { label: string }) {
  return <div aria-live="polite" className="state-block"><span className="state-marker" /><p>{label}</p></div>;
}

function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <section className="state-block state-error" role="alert">
      <h2>Belum bisa memuat data</h2>
      <p>{message}</p>
      {onRetry && <button className="secondary-button" onClick={onRetry} type="button">Coba lagi</button>}
    </section>
  );
}

function StudentHome({
  dashboard,
  avatar,
  worlds,
  collection,
  busy,
  error,
  onRetry,
  onOpenQuest,
  onOpenProgress,
  onOpenWardrobe,
  onOpenLab,
  onOpenExplore,
}: {
  dashboard: StudentDashboard | null;
  avatar: AvatarConfig;
  worlds: World[];
  collection: StudentCollection | null;
  busy: boolean;
  error: string;
  onRetry: () => void;
  onOpenQuest: (quest: Quest) => void;
  onOpenProgress: () => void;
  onOpenWardrobe: () => void;
  onOpenLab: () => void;
  onOpenExplore: () => void;
}) {
  if (busy) return <LoadingBlock label="Memuat perjalanan belajarmu…" />;
  if (error) return <ErrorBlock message={error} onRetry={onRetry} />;
  if (!dashboard) return <ErrorBlock message="Data dashboard belum tersedia." onRetry={onRetry} />;

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Ruang belajar sains</p><h1>Halo, {dashboard.nickname}!</h1><p className="muted-copy">Quest yang bisa kamu lanjutkan ada di sini.</p></div><span className="data-tag">Data dari akunmu</span></div>
      <section className="student-stat-strip" aria-label="Level dan XP">
        <div><span>Level</span><strong>{dashboard.level}</strong></div>
        <div><span>XP terkumpul</span><strong>{dashboard.xp} XP</strong></div>
        <button className="text-link" onClick={onOpenProgress} type="button">Lihat catatan belajar</button>
      </section>
      <section className="featured-quest" aria-labelledby="featured-title">
        <div className="featured-copy">
          <p className="section-kicker">Quest yang disarankan</p>
          {dashboard.recommended_quest ? <>
            <h2 id="featured-title">{dashboard.recommended_quest.title}</h2>
            <p>{dashboard.recommended_quest.learning_objective}</p>
            <button className="primary-button" onClick={() => onOpenQuest(dashboard.recommended_quest!)} type="button">Lanjutkan quest</button>
          </> : <>
            <h2 id="featured-title">Belum ada quest yang tersedia</h2>
            <p>Guru atau pendamping dapat menambahkan quest setelah materi siap.</p>
          </>}
        </div>
        <div className="featured-illustration"><PlantIllustration /><span>Prediksi → Eksperimen → Temukan</span></div>
      </section>
      <div className="home-columns">
        <section className="learning-progress" aria-labelledby="progress-title">
          <div className="section-heading"><div><p className="section-kicker">Perjalanan belajar</p><h2 id="progress-title">Progres aktivitas</h2></div><span className="data-tag">Dari akunmu</span></div>
          <div className="progress-count"><strong>{dashboard.completed_quests}</strong><span>dari</span><strong>{dashboard.total_quests}</strong><span>quest selesai</span></div>
          <div className="progress-rail" role="img" aria-label={`${dashboard.completed_quests} dari ${dashboard.total_quests} quest selesai`}><span style={{ width: `${dashboard.total_quests > 0 ? Math.min(100, (dashboard.completed_quests / dashboard.total_quests) * 100) : 0}%` }} /></div>
          <p className="muted-copy">XP adalah reward aktivitas, bukan ukuran pemahaman.</p>
        </section>
        <section className="avatar-panel" aria-label="Pratinjau avatar"><AvatarPreview config={avatar} /><button className="secondary-button" onClick={onOpenWardrobe} type="button">Ubah avatar</button></section>
      </div>
      <section className="home-shortcuts" aria-label="Lanjutkan belajar">
        <button className="shortcut-card" onClick={onOpenLab} type="button"><span>Virtual Science Lab</span><strong>Amati pertumbuhan tanaman</strong><small>Ubah cahaya, air, dan lama pengamatan</small></button>
        <button className="shortcut-card" onClick={onOpenProgress} type="button"><span>Catatan belajar</span><strong>{dashboard.completed_quests} quest selesai</strong><small>Progres belajar tidak diukur dari XP saja</small></button>
        <div className="shortcut-card achievement-preview"><span>Pencapaian</span><strong>{collection?.achievements.filter((achievement) => achievement.unlocked).length ?? 0} lencana didapat</strong><small>{collection?.items.filter((item) => item.unlocked && !item.is_default).length ?? 0} item khusus terbuka</small></div>
      </section>
      {dashboard.assignments.length > 0 && <section className="teacher-section"><div className="section-heading"><div><p className="section-kicker">Dari gurumu</p><h2>Tugas kelas</h2></div></div><ul className="assignment-list">{dashboard.assignments.map((assignment) => <li key={assignment.id}><span><strong>{assignment.title}</strong><small>{assignment.quest_title} · {assignment.due_at ? `Batas ${assignment.due_at}` : "Tanpa batas waktu"}</small></span><strong className={assignment.status === "completed" ? "assignment-complete" : "assignment-pending"}>{assignment.status === "completed" ? "Selesai" : "Belum selesai"}</strong></li>)}</ul></section>}
      <section className="home-worlds"><div className="section-heading"><div><p className="section-kicker">Jelajah</p><h2>Dunia sains</h2></div><button className="text-link" onClick={onOpenExplore} type="button">Lihat semua dunia</button></div><div className="home-world-tags">{worlds.map((world) => <span className={world.available ? "is-ready" : ""} key={world.id}>{world.name}</span>)}</div></section>
      <section className="teacher-note"><strong>Belajar dengan caramu.</strong><span>Kalau belum yakin, kamu bisa mencoba simulasi lagi.</span></section>
    </div>
  );
}

function ExploreView({ worlds, busy, error, onRetry, onOpenWorld }: { worlds: World[]; busy: boolean; error: string; onRetry: () => void; onOpenWorld: (world: World) => void }) {
  if (busy) return <LoadingBlock label="Memuat dunia sains…" />;
  if (error) return <ErrorBlock message={error} onRetry={onRetry} />;
  if (worlds.length === 0) return <section className="empty-panel"><h2>Belum ada dunia yang diterbitkan</h2><p>Materi akan muncul setelah ditinjau dan diterbitkan oleh pengelola.</p></section>;

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Jelajah sains</p><h1>Pilih dunia</h1><p className="muted-copy">Setiap dunia berisi hal baru untuk diamati.</p></div></div>
      <div className="world-list">
        {worlds.map((world) => <article className="world-row" key={world.id}>
          <div className={`world-symbol world-symbol-${world.slug}`} aria-hidden="true"><WorldGlyph slug={world.slug} /></div>
          <div><h2>{world.name}</h2><p>{world.description}</p></div>
          <div className="world-card-state"><span>{world.quests_count} quest tersedia</span>{world.available ? <button className="secondary-button" onClick={() => onOpenWorld(world)} type="button">Lihat quest</button> : <span className="world-status">Pratinjau konten · segera hadir</span>}</div>
        </article>)}
      </div>
    </div>
  );
}

function WorldQuestView({ world, quests: worldQuests, completedQuestIds, busy, error, onRetry, onBack, onOpenQuest }: {
  world: World | null;
  quests: Quest[];
  completedQuestIds: number[];
  busy: boolean;
  error: string;
  onRetry: () => void;
  onBack: () => void;
  onOpenQuest: (quest: Quest) => void;
}) {
  if (busy) return <LoadingBlock label="Memuat quest dunia…" />;
  if (error) return <ErrorBlock message={error} onRetry={onRetry} />;
  if (!world) return <section className="empty-panel"><h2>Dunia belum dipilih</h2><p>Kembali ke jelajah untuk memilih dunia.</p><button className="secondary-button" onClick={onBack} type="button">Kembali ke dunia</button></section>;
  return <div className="page-stack">
    <div className="page-title-row"><div><p className="section-kicker">{world.name}</p><h1>Quest di dunia ini</h1><p className="muted-copy">{world.description}</p></div><button className="secondary-button" onClick={onBack} type="button">Semua dunia</button></div>
    {worldQuests.length ? <div className="world-quest-list">{worldQuests.map((quest, index) => {
      const completed = completedQuestIds.includes(quest.id);
      return <article className="world-quest-card" key={quest.id}><span className="world-quest-index">{String(index + 1).padStart(2, "0")}</span><div><p className="section-kicker">{quest.curriculum_phase} · Kelas {quest.grade_band}</p><h2>{quest.title}</h2><p>{quest.learning_objective}</p><small>{quest.summary}</small></div><div className="world-quest-action"><span className={completed ? "quest-status-complete" : "quest-status-open"}>{completed ? "Selesai" : "Belum dimulai"}</span><button className="secondary-button" onClick={() => onOpenQuest(quest)} type="button">{completed ? "Ulangi quest" : "Mulai quest"}</button></div></article>;
    })}</div> : <section className="empty-panel"><h2>Belum ada quest di {world.name}</h2><p>Quest akan muncul setelah pengelola menambahkan dan meninjau konten.</p></section>}
  </div>;
}

function OrbitIllustration() {
  return <svg viewBox="0 0 48 48" fill="none" role="img" aria-label="Planet dan orbit"><circle cx="24" cy="24" r="7" stroke="currentColor" strokeWidth="2" /><ellipse cx="24" cy="24" rx="20" ry="9" stroke="currentColor" strokeWidth="2" transform="rotate(-25 24 24)" /></svg>;
}

function WorldGlyph({ slug }: { slug: string }) {
  if (slug === "nature") return <PlantIllustration />;
  if (slug === "space") return <OrbitIllustration />;
  const glyphs: Record<string, string> = { human: "H", physics: "F", earth: "E", engineering: "T" };
  return <span>{glyphs[slug] ?? "S"}</span>;
}

function QuestView({ quest, prediction, onPrediction, onBegin, busy, error }: { quest: Quest | null; prediction: string; onPrediction: (value: string) => void; onBegin: () => void; busy: boolean; error: string }) {
  if (!quest) return <section className="empty-panel"><h2>Quest belum dipilih</h2><p>Buka dunia yang tersedia untuk memilih quest.</p></section>;
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">{quest.world_slug}</p><h1>{quest.title}</h1><p className="muted-copy">{quest.learning_objective}</p></div></div>
      <div className="learning-stepper" aria-label="Langkah belajar"><strong>Kenali</strong><span /><span>Coba</span><span /><span>Temukan</span></div>
      <section className="lesson-panel">
        <div className="lesson-illustration"><PlantIllustration /></div>
        <div className="lesson-content">
          <p className="section-kicker">{quest.presentation_mode} · {quest.curriculum_phase} · Kelas {quest.grade_band}</p>
          <h2>{quest.summary}</h2>
          <p>{quest.learning_objective}</p>
          <fieldset className="prediction-group">
            <legend>Menurutmu, apa yang berubah saat cahaya dibuat lebih redup?</legend>
            {[
              ["less-light", "Cahaya yang tersedia untuk fotosintesis berkurang."],
              ["roots", "Akar langsung berubah menjadi daun."],
              ["same", "Tidak ada yang berubah."],
            ].map(([value, label]) => <label className={`prediction-choice${prediction === value ? " is-selected" : ""}`} key={value}>
              <input checked={prediction === value} name="prediction" onChange={() => onPrediction(value)} type="radio" value={value} />
              <span>{label}</span>
            </label>)}
          </fieldset>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button" disabled={!prediction || busy} onClick={onBegin} type="button">{busy ? "Menyiapkan eksperimen…" : "Coba eksperimen"}</button>
        </div>
      </section>
    </div>
  );
}

function LabView({ level, water, days, observation, busy, error, onSetLevel, onSetWater, onSetDays, onRetry, onContinue }: {
  level: LightLevel;
  water: LightLevel;
  days: number;
  observation: SimulationObservation | null;
  busy: boolean;
  error: string;
  onSetLevel: (value: LightLevel) => void;
  onSetWater: (value: LightLevel) => void;
  onSetDays: (value: number) => void;
  onRetry: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Virtual Science Lab · Nature World</p><h1>Eksperimen pertumbuhan tanaman</h1><p className="muted-copy">Atur cahaya, air, dan lama pengamatan untuk membandingkan hasil model.</p></div></div>
      <div className="lab-layout">
        <div className="lab-visual" aria-label="Model pertumbuhan tanaman"><span className={`light-beam beam-${level}`} aria-hidden="true" /><div className="plant-model" style={{ transform: `scale(${observation ? Math.max(0.72, Math.min(1.35, observation.estimated_height_cm / 8)) : 0.9})` }}><PlantIllustration /></div><span className="plant-height">{observation ? `${observation.estimated_height_cm} cm · perkiraan model` : "Atur kondisi pengamatan"}</span></div>
        <section className="lab-controls">
          <h2>Variabel eksperimen</h2>
          <label className="lab-variable-label">Cahaya</label>
          <div className="light-options" role="group" aria-label="Tingkat cahaya">
            {lightOptions.map((option) => <button aria-pressed={level === option.value} className="light-option" disabled={busy} key={option.value} onClick={() => onSetLevel(option.value)} type="button">{option.label}</button>)}
          </div>
          <label className="lab-variable-label">Air</label>
          <div className="light-options" role="group" aria-label="Ketersediaan air">
            {waterOptions.map((option) => <button aria-pressed={water === option.value} className="light-option" disabled={busy} key={option.value} onClick={() => onSetWater(option.value)} type="button">{option.label}</button>)}
          </div>
          <label className="lab-variable-label" htmlFor="duration-days">Lama pengamatan: {days} hari</label>
          <input disabled={busy} id="duration-days" max={7} min={1} onChange={(event) => onSetDays(Number(event.target.value))} type="range" value={days} />
          {busy ? <LoadingBlock label="Mengamati perubahan…" /> : error ? <ErrorBlock message={error} onRetry={onRetry} /> : observation ? <div className="observation-result" aria-live="polite"><strong>{observation.observation}</strong><p>{observation.explanation}</p></div> : <p className="empty-copy">Pilih tingkat cahaya untuk memulai pengamatan.</p>}
          <p className="science-note">Model pembelajaran ini disederhanakan dan bukan prediksi pertumbuhan tanaman nyata.</p>
          <button className="primary-button" disabled={!observation || busy} onClick={onContinue} type="button">Lihat temuanku</button>
        </section>
      </div>
    </div>
  );
}

function ResultView({ quest, reflection, onReflection, attempt, selectedAnswerId, busy, error, onAnswer, onRepeat, onComplete }: { quest: Quest | null; reflection: string; onReflection: (value: string) => void; attempt: AttemptResult | null; selectedAnswerId: number | null; busy: boolean; error: string; onAnswer: (answerId: number, answerValue?: StructuredAnswer) => void; onRepeat: () => void; onComplete: () => void }) {
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<string[]>(() => quest?.question?.ordering_items ?? []);
  if (!quest?.question) return <section className="empty-panel"><h2>Belum ada pertanyaan untuk quest ini</h2><p>Guru dapat menambahkan pertanyaan setelah materi ditinjau.</p></section>;
  const question = quest.question;
  const structured = question.question_type === "matching" || question.question_type === "ordering";
  const submissionId = question.options[0]?.id;
  const questionLabels: Record<QuestionType, string> = {
    multiple_choice: "Pilihan ganda",
    true_false: "Benar atau salah",
    image: "Amati gambar",
    matching: "Pasangkan",
    ordering: "Susun urutan",
    scenario: "Situasi sains",
  };
  const moveOrder = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= order.length) return;
    const next = [...order];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    setOrder(next);
  };
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Hasil percobaan</p><h1>Temuanmu</h1><p className="muted-copy">Baca penjelasan, lalu cek pemahamanmu.</p></div></div>
      <section className="result-panel">
        <div className="result-copy"><h2>{quest.learning_objective}</h2><p>Hasil simulasi berasal dari layanan pembelajaran dan menjelaskan model yang dipakai.</p></div>
        <div className="answer-area">
          <label className="reflection-label" htmlFor="experiment-reflection">Apa yang kamu pelajari dari perubahan cahaya dan air?</label>
          <textarea id="experiment-reflection" maxLength={400} onChange={(event) => onReflection(event.target.value)} placeholder="Tuliskan pengamatanmu dengan kalimatmu sendiri." value={reflection} />
          <p className="section-kicker">{questionLabels[question.question_type]}</p>
          {question.scenario_text && <div className="question-scenario"><strong>Situasi</strong><p>{question.scenario_text}</p></div>}
          {question.image_url && <img className="question-image" src={question.image_url} alt={`Gambar untuk pertanyaan: ${question.prompt}`} />}
          <h2>{question.prompt}</h2>
          {question.question_type === "matching" ? <div className="matching-list">{question.matching_left.map((left) => <label className="matching-row" key={left}><strong>{left}</strong><select aria-label={`Pasangan untuk ${left}`} disabled={busy} onChange={(event) => setMatches({ ...matches, [left]: event.target.value })} value={matches[left] ?? ""}><option value="">Pilih pasangan</option>{question.matching_options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>)}</div>
            : question.question_type === "ordering" ? <ol className="ordering-list">{order.map((item, index) => <li key={item}><span>{item}</span><div><button aria-label={`Pindahkan ${item} ke atas`} className="secondary-button" disabled={busy || index === 0} onClick={() => moveOrder(index, -1)} type="button">↑</button><button aria-label={`Pindahkan ${item} ke bawah`} className="secondary-button" disabled={busy || index === order.length - 1} onClick={() => moveOrder(index, 1)} type="button">↓</button></div></li>)}</ol>
              : <div className="answer-list">{question.options.map((option) => <button aria-pressed={selectedAnswerId === option.id} className="answer-option" disabled={busy} key={option.id} onClick={() => onAnswer(option.id)} type="button">{option.text}</button>)}</div>}
          {structured && <button className="primary-button structured-submit" disabled={busy || !submissionId || (question.question_type === "matching" ? question.matching_left.some((left) => !matches[left]) : order.length < 3)} onClick={() => { if (submissionId) onAnswer(submissionId, question.question_type === "matching" ? { matches } : { order }); }} type="button">Periksa susunan</button>}
          {busy && <LoadingBlock label="Memeriksa jawaban…" />}
          {error && <ErrorBlock message={error} onRetry={() => { if (selectedAnswerId !== null) onAnswer(selectedAnswerId, question.question_type === "matching" ? { matches } : question.question_type === "ordering" ? { order } : undefined); }} />}
          {attempt && <div className={`attempt-feedback${attempt.correct ? " is-correct" : ""}`} aria-live="polite"><strong>{attempt.correct ? "Jawaban diterima" : "Coba lagi"}</strong><p>{attempt.feedback}</p>{attempt.correct && <p>XP yang diberikan server: {attempt.xp_awarded}</p>}</div>}
          <div className="result-actions"><button className="primary-button" disabled={!attempt?.correct} onClick={onComplete} type="button">Selesaikan quest</button><button className="secondary-button" disabled={!attempt?.correct} onClick={onRepeat} type="button">Ulangi simulasi</button></div>
        </div>
      </section>
    </div>
  );
}

function TeacherHome({ dashboard, busy, error, onRetry, onCreateClassroom, onRenameClassroom, onSelectClassroom, onCreateAssignment }: {
  dashboard: TeacherDashboard | null;
  busy: boolean;
  error: string;
  onRetry: () => void;
  onCreateClassroom: (name: string) => void;
  onRenameClassroom: (classroomId: number, name: string) => void;
  onSelectClassroom: (classroomId: number) => void;
  onCreateAssignment: (title: string, questId: number, dueAt: string, classroomId: number) => void;
}) {
  const [className, setClassName] = useState("");
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentQuest, setAssignmentQuest] = useState("");
  const [assignmentDue, setAssignmentDue] = useState("");
  if (busy && !dashboard) return <LoadingBlock label="Memuat ringkasan kelas…" />;
  if (error && !dashboard) return <ErrorBlock message={error} onRetry={onRetry} />;
  if (!dashboard) return <ErrorBlock message="Ringkasan kelas belum tersedia." onRetry={onRetry} />;
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Ruang guru</p><h1>Ringkasan kelas</h1><p className="muted-copy">Aktivitas belajar dan tujuan yang perlu ditinjau.</p></div></div>
      {error && <p className="admin-error-banner" role="alert">{error}</p>}
      {dashboard.classrooms.length > 1 && <label className="teacher-class-picker" htmlFor="teacher-classroom"><span>Pilih kelas</span><select id="teacher-classroom" onChange={(event) => onSelectClassroom(Number(event.target.value))} value={dashboard.classroom_id ?? ""}>{dashboard.classrooms.map((classroom) => <option key={classroom.id} value={classroom.id}>{classroom.name}</option>)}</select></label>}
      <section className="teacher-overview">
        <div className="teacher-class-name"><span>Kelas aktif</span><strong>{dashboard.class_name ?? "Belum ada kelas"}</strong>{dashboard.invite_code && <p>Kode kelas <strong>{dashboard.invite_code}</strong></p>}</div>
        <dl className="teacher-metrics">
          <div><dt>Siswa</dt><dd>{dashboard.students_count}</dd></div>
          <div><dt>Quest selesai</dt><dd>{dashboard.quest_completions}</dd></div>
          <div><dt>Tujuan belajar perlu ditinjau</dt><dd>{dashboard.objectives_to_review}</dd></div>
        </dl>
        <p className="science-note">XP menunjukkan aktivitas gamifikasi, bukan ukuran penguasaan materi.</p>
      </section>
      <section className="teacher-section">
        <div className="section-heading"><div><p className="section-kicker">Kelola kelas</p><h2>Buat kelas baru</h2></div></div>
        <form className="teacher-inline-form" onSubmit={(event) => { event.preventDefault(); onCreateClassroom(className.trim()); setClassName(""); }}>
          <label className="sr-only" htmlFor="new-class-name">Nama kelas</label><input id="new-class-name" maxLength={80} onChange={(event) => setClassName(event.target.value)} placeholder="Contoh: Kelas Sains 5A" required value={className} />
          <button className="secondary-button" disabled={busy} type="submit">Tambah kelas</button>
        </form>
        {dashboard.classrooms.length > 0 && <ul className="classroom-list">{dashboard.classrooms.map((classroom) => <li className={classroom.id === dashboard.classroom_id ? "is-active" : ""} key={classroom.id}><strong>{classroom.name}</strong><span>{classroom.students_count} siswa · kode {classroom.invite_code}</span></li>)}</ul>}
        {dashboard.classroom_id && dashboard.class_name && <RenameClassroomForm key={dashboard.classroom_id} classroomId={dashboard.classroom_id} name={dashboard.class_name} disabled={busy} onSave={onRenameClassroom} />}
      </section>
      <section className="teacher-section">
        <div className="section-heading"><div><p className="section-kicker">Tugas belajar</p><h2>Berikan quest</h2></div></div>
        {dashboard.available_quests.length && dashboard.classroom_id ? <form className="teacher-assignment-form" onSubmit={(event) => { event.preventDefault(); onCreateAssignment(assignmentTitle.trim(), Number(assignmentQuest || dashboard.available_quests[0].id), assignmentDue, dashboard.classroom_id!); setAssignmentTitle(""); }}>
          <label htmlFor="assignment-quest">Quest</label><select id="assignment-quest" onChange={(event) => setAssignmentQuest(event.target.value)} value={assignmentQuest || dashboard.available_quests[0].id}>{dashboard.available_quests.map((quest) => <option key={quest.id} value={quest.id}>{quest.title}</option>)}</select>
          <label htmlFor="assignment-title">Nama tugas (opsional)</label><input id="assignment-title" maxLength={100} onChange={(event) => setAssignmentTitle(event.target.value)} placeholder="Contoh: Amati kebutuhan tanaman" value={assignmentTitle} />
          <label htmlFor="assignment-due">Batas waktu (opsional)</label><input id="assignment-due" onChange={(event) => setAssignmentDue(event.target.value)} type="date" value={assignmentDue} />
          <button className="primary-button" disabled={busy} type="submit">{busy ? "Menyimpan…" : "Berikan tugas"}</button>
        </form> : <p className="empty-copy">{dashboard.classroom_id ? "Belum ada quest yang bisa ditugaskan. Konten akan tersedia setelah diterbitkan." : "Buat atau pilih kelas terlebih dahulu untuk memberikan tugas."}</p>}
        {dashboard.assignments.length > 0 && <ul className="assignment-list">{dashboard.assignments.map((assignment) => <li key={assignment.id}><span><strong>{assignment.title}</strong><small>{assignment.quest_title} · {assignment.due_at ? `Batas ${assignment.due_at}` : "Tanpa batas waktu"}</small></span><strong>{assignment.completed_students}/{assignment.students_count} selesai</strong></li>)}</ul>}
      </section>
      <section className="teacher-section">
        <div className="section-heading"><div><p className="section-kicker">Perkembangan siswa</p><h2>Aktivitas kelas</h2></div><button className="secondary-button" disabled={!dashboard.students.length} onClick={() => downloadTeacherReport(dashboard)} type="button">Unduh laporan CSV</button></div>
        {dashboard.students.length ? <div className="teacher-table-wrap"><table className="teacher-table"><thead><tr><th>Siswa</th><th>Quest</th><th>Kuis</th><th>Jawaban benar</th><th>XP</th></tr></thead><tbody>{dashboard.students.map((student) => <tr key={student.id}><td>{student.nickname}</td><td>{student.quests_completed}/{student.quests_total}</td><td>{student.quiz_attempts}</td><td>{student.correct_answers}</td><td>{student.xp}</td></tr>)}</tbody></table></div> : <p className="empty-copy">Belum ada siswa di kelas ini. Bagikan kode kelas untuk mengundang mereka.</p>}
      </section>
      <section className="teacher-section">
        <div className="section-heading"><div><p className="section-kicker">Hasil terbaru</p><h2>Jawaban kuis</h2></div></div>
        {dashboard.recent_attempts.length ? <ul className="progress-history">{dashboard.recent_attempts.map((attempt) => <li key={attempt.id}><span>{attempt.nickname} · {attempt.quest_title}</span><strong>{attempt.is_correct ? "Benar" : "Perlu ditinjau"}</strong></li>)}</ul> : <p className="empty-copy">Hasil kuis akan muncul setelah siswa mengerjakan quest.</p>}
      </section>
      <section className="teacher-section">
        <div className="section-heading"><div><p className="section-kicker">Konsep yang perlu didampingi</p><h2>Tinjau jawaban kelas</h2></div></div>
        {dashboard.difficult_concepts.length ? <ul className="progress-history">{dashboard.difficult_concepts.map((concept) => <li key={`${concept.quest_title}-${concept.prompt}`}><span><strong>{concept.quest_title}</strong><small>{concept.prompt}</small></span><strong>{concept.incorrect_answers} percobaan belum tepat</strong></li>)}</ul> : <p className="empty-copy">Belum ada konsep yang perlu ditinjau dari percobaan siswa.</p>}
      </section>
    </div>
  );
}

function RenameClassroomForm({ classroomId, name, disabled, onSave }: { classroomId: number; name: string; disabled: boolean; onSave: (classroomId: number, name: string) => void }) {
  const [nextName, setNextName] = useState(name);
  return <form className="teacher-inline-form teacher-rename-form" onSubmit={(event) => { event.preventDefault(); onSave(classroomId, nextName.trim()); }}>
    <label className="sr-only" htmlFor={`rename-class-${classroomId}`}>Ubah nama kelas {name}</label><input id={`rename-class-${classroomId}`} maxLength={80} minLength={2} onChange={(event) => setNextName(event.target.value)} required value={nextName} />
    <button className="secondary-button" disabled={disabled || nextName.trim() === name} type="submit">Ubah nama</button>
  </form>;
}

function AdminHome({ dashboard, busy, error, onRetry, onCreateQuest, onPublish, onChangeRole, onUpdateAchievement, onUpdateItem, onUpdateWorld }: {
  dashboard: AdminDashboard | null;
  busy: boolean;
  error: string;
  onRetry: () => void;
  onCreateQuest: (input: Parameters<typeof createAdminQuest>[0]) => void;
  onPublish: (questId: number, published: boolean) => void;
  onChangeRole: (userId: number, role: "student" | "teacher" | "admin") => void;
  onUpdateAchievement: (id: number, input: { title: string; description: string; quests_required: number; published: boolean }) => void;
  onUpdateItem: (id: number, input: { title: string; category: string; quests_required: number; published: boolean }) => void;
  onUpdateWorld: (id: number, input: { title: string; description: string; published: boolean }) => void;
}) {
  const [worldSlug, setWorldSlug] = useState("nature");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [objective, setObjective] = useState("");
  const [presentationMode, setPresentationMode] = useState<Quest["presentation_mode"]>("simulation");
  const [curriculumPhase, setCurriculumPhase] = useState("Fase C");
  const [gradeBand, setGradeBand] = useState("4–5");
  const [prompt, setPrompt] = useState("");
  const [explanation, setExplanation] = useState("");
  const [answers, setAnswers] = useState(["", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [questionType, setQuestionType] = useState<QuestionType>("multiple_choice");
  const [imageUrl, setImageUrl] = useState("");
  const [scenarioText, setScenarioText] = useState("");
  const [structuredText, setStructuredText] = useState("");
  if (busy && !dashboard) return <LoadingBlock label="Memuat panel pengelolaan…" />;
  if (error && !dashboard) return <ErrorBlock message={error} onRetry={onRetry} />;
  if (!dashboard) return <ErrorBlock message="Data pengelolaan belum tersedia." onRetry={onRetry} />;
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="section-kicker">Panel administrator</p><h1>Konten ASTROVA</h1><p className="muted-copy">Kelola dunia dan quest. Konten baru disimpan sebagai draft agar dapat ditinjau sebelum terbit.</p></div></div>
      <section className="progress-metric-grid" aria-label="Ringkasan pengelolaan"><div><span>Pengguna</span><strong>{dashboard.users_count}</strong></div><div><span>Siswa</span><strong>{dashboard.students}</strong></div><div><span>Guru</span><strong>{dashboard.teachers}</strong></div><div><span>Kelas</span><strong>{dashboard.classrooms}</strong></div></section>
      {error && <p className="admin-error-banner" role="alert">{error}</p>}
      <section className="teacher-section"><div className="section-heading"><div><p className="section-kicker">Tinjauan konten</p><h2>Dunia belajar</h2></div></div><div className="admin-world-editors">{dashboard.worlds.map((world) => <AdminWorldRule key={world.id} world={world} disabled={busy} onSave={onUpdateWorld} />)}</div></section>
      <section className="teacher-section"><div className="section-heading"><div><p className="section-kicker">Authoring</p><h2>Buat quest draft</h2></div></div>
        <form className="admin-quest-form" onSubmit={(event) => { event.preventDefault(); const lines = structuredText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean); onCreateQuest({ world_slug: worldSlug, title, summary, learning_objective: objective, presentation_mode: presentationMode, curriculum_phase: curriculumPhase, grade_band: gradeBand, prompt, explanation, question_type: questionType, image_url: imageUrl, scenario_text: scenarioText, matching_pairs: lines.map((line) => { const [left, ...right] = line.split("|"); return { left: left?.trim() ?? "", right: right.join("|").trim() }; }), ordering_items: lines, answer_options: answers.filter((answer) => answer.trim()), correct_index: correctIndex }); }}>
          <label htmlFor="admin-world">Dunia</label><select id="admin-world" onChange={(event) => setWorldSlug(event.target.value)} value={worldSlug}>{dashboard.worlds.map((world) => <option key={world.id} value={world.slug}>{world.title}</option>)}</select>
          <label htmlFor="admin-quest-title">Judul quest</label><input id="admin-quest-title" minLength={4} onChange={(event) => setTitle(event.target.value)} required value={title} />
          <label htmlFor="admin-quest-summary">Pengantar singkat</label><textarea id="admin-quest-summary" minLength={10} onChange={(event) => setSummary(event.target.value)} required value={summary} />
          <label htmlFor="admin-objective">Tujuan belajar</label><textarea id="admin-objective" minLength={10} onChange={(event) => setObjective(event.target.value)} required value={objective} />
          <label htmlFor="admin-presentation-mode">Mode penyajian</label><select id="admin-presentation-mode" onChange={(event) => setPresentationMode(event.target.value as Quest["presentation_mode"])} value={presentationMode}><option value="visualization">Visualisasi</option><option value="simulation">Simulasi</option><option value="story">Cerita</option><option value="analogy">Analogi</option><option value="challenge">Tantangan</option></select>
          <label htmlFor="admin-curriculum-phase">Fase kurikulum</label><input id="admin-curriculum-phase" maxLength={40} onChange={(event) => setCurriculumPhase(event.target.value)} required value={curriculumPhase} />
          <label htmlFor="admin-grade-band">Rentang kelas</label><input id="admin-grade-band" maxLength={24} onChange={(event) => setGradeBand(event.target.value)} required value={gradeBand} />
          <label htmlFor="admin-question-type">Format kuis</label><select id="admin-question-type" onChange={(event) => { const nextType = event.target.value as QuestionType; setQuestionType(nextType); if (nextType === "true_false") setAnswers(["Benar", "Salah"]); else if (questionType === "true_false") setAnswers(["", "", ""]); }} value={questionType}><option value="multiple_choice">Pilihan ganda</option><option value="true_false">Benar atau salah</option><option value="image">Berdasarkan gambar</option><option value="matching">Pasangkan</option><option value="ordering">Susun urutan</option><option value="scenario">Berbasis situasi</option></select>
          <label htmlFor="admin-question">Pertanyaan</label><textarea id="admin-question" minLength={10} onChange={(event) => setPrompt(event.target.value)} required value={prompt} />
          {questionType === "image" && <><label htmlFor="admin-question-image">Alamat gambar</label><input id="admin-question-image" onChange={(event) => setImageUrl(event.target.value)} placeholder="https://..." required type="url" value={imageUrl} /></>}
          {questionType === "scenario" && <><label htmlFor="admin-question-scenario">Situasi singkat</label><textarea id="admin-question-scenario" maxLength={1000} minLength={10} onChange={(event) => setScenarioText(event.target.value)} required value={scenarioText} /></>}
          {questionType === "matching" && <><label htmlFor="admin-question-structure">Pasangan kiri | kanan</label><textarea id="admin-question-structure" onChange={(event) => setStructuredText(event.target.value)} placeholder={"Cahaya | Energi\nAkar | Menyerap air"} required value={structuredText} /><small>Masukkan satu pasangan per baris, pisahkan sisi kiri dan kanan dengan tanda |.</small></>}
          {questionType === "ordering" && <><label htmlFor="admin-question-structure">Langkah dalam urutan benar</label><textarea id="admin-question-structure" onChange={(event) => setStructuredText(event.target.value)} placeholder={"Biji menyerap air\nAkar mulai tumbuh\nTunas muncul"} required value={structuredText} /><small>Masukkan satu langkah per baris dari awal hingga akhir.</small></>}
          {(questionType === "multiple_choice" || questionType === "true_false" || questionType === "image" || questionType === "scenario") && answers.map((answer, index) => <div className="admin-answer-row" key={index}><label htmlFor={`admin-answer-${index}`}>Jawaban {index + 1}</label><input disabled={questionType === "true_false"} id={`admin-answer-${index}`} onChange={(event) => setAnswers(answers.map((current, itemIndex) => itemIndex === index ? event.target.value : current))} required value={answer} /><label className="admin-correct-label"><input checked={correctIndex === index} name="correct-answer" onChange={() => setCorrectIndex(index)} type="radio" /> Benar</label></div>)}
          <label htmlFor="admin-explanation">Penjelasan jawaban</label><textarea id="admin-explanation" minLength={10} onChange={(event) => setExplanation(event.target.value)} required value={explanation} />
          <p className="science-note">Quest baru dibuat sebagai draft. Pastikan isi sains dan pemetaan kurikulumnya ditinjau sebelum diterbitkan.</p>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button" disabled={busy} type="submit">Simpan draft</button>
        </form>
      </section>
      <section className="teacher-section"><div className="section-heading"><div><p className="section-kicker">Status konten</p><h2>Quest</h2></div></div>
        <div className="admin-content-list">{dashboard.quests.map((quest) => <article key={quest.id}><div className="admin-quest-review"><strong>{quest.title}</strong><small>{quest.world_title} · {quest.xp_reward} XP · {quest.curriculum_phase}, kelas {quest.grade_band} · {quest.review_status === "reviewed" ? "Ditinjau" : "Menunggu tinjauan"}</small>
          <details className="admin-review-details"><summary>Periksa materi dan jawaban</summary><p><strong>Pengantar:</strong> {quest.summary}</p><p><strong>Tujuan belajar:</strong> {quest.learning_objective}</p>{quest.question ? <><p><strong>{quest.question.question_type.replaceAll("_", " ")}:</strong> {quest.question.prompt}</p>{quest.question.scenario_text && <p><strong>Situasi:</strong> {quest.question.scenario_text}</p>}{quest.question.image_url && <p><a href={quest.question.image_url} rel="noreferrer" target="_blank">Buka gambar soal</a></p>}{quest.question.answer_options.length > 0 && <ul>{quest.question.answer_options.map((option, index) => <li key={`${option.label}-${index}`}>{option.label} {option.is_correct ? "· Kunci jawaban" : ""}</li>)}</ul>}{quest.question.matching_pairs.length > 0 && <ul>{quest.question.matching_pairs.map((pair) => <li key={pair.left}>{pair.left} → {pair.right}</li>)}</ul>}{quest.question.ordering_items.length > 0 && <ol>{quest.question.ordering_items.map((item) => <li key={item}>{item}</li>)}</ol>}<p><strong>Penjelasan:</strong> {quest.question.explanation}</p></> : <p>Quest ini belum memiliki pertanyaan.</p>}</details>
        </div>{quest.published ? <button className="secondary-button" disabled={busy} onClick={() => onPublish(quest.id, false)} type="button">Sembunyikan</button> : <button className="secondary-button" disabled={busy} onClick={() => onPublish(quest.id, true)} type="button">Tinjau & terbitkan</button>}</article>)}</div>
      </section>
      <section className="teacher-section"><div className="section-heading"><div><p className="section-kicker">Akun dan peran</p><h2>Pengguna</h2></div></div>
        <div className="admin-content-list">{dashboard.users.map((account) => <AdminUserRole key={account.id} account={account} disabled={busy} onSave={onChangeRole} />)}</div>
      </section>
      <section className="teacher-section"><div className="section-heading"><div><p className="section-kicker">Reward belajar</p><h2>Lencana dan item</h2></div></div>
        <div className="admin-reward-editors"><div><h3>Lencana</h3>{dashboard.achievements.map((achievement) => <AdminAchievementRule key={achievement.id} achievement={achievement} disabled={busy} onSave={onUpdateAchievement} />)}</div><div><h3>Wardrobe</h3>{dashboard.items.map((item) => <AdminItemRule key={item.id} item={item} disabled={busy} onSave={onUpdateItem} />)}</div></div>
      </section>
    </div>
  );
}

function AdminWorldRule({ world, disabled, onSave }: { world: AdminDashboard["worlds"][number]; disabled: boolean; onSave: (id: number, input: { title: string; description: string; published: boolean }) => void }) {
  const [title, setTitle] = useState(world.title);
  const [description, setDescription] = useState(world.description);
  const [published, setPublished] = useState(world.published);
  return <form className="admin-world-form" onSubmit={(event) => { event.preventDefault(); onSave(world.id, { title, description, published }); }}>
    <div className="admin-world-form-heading"><strong>{world.slug}</strong><small>{world.quests_count} quest</small></div>
    <label htmlFor={`world-title-${world.id}`}>Nama dunia</label><input id={`world-title-${world.id}`} maxLength={60} minLength={3} onChange={(event) => setTitle(event.target.value)} required value={title} />
    <label htmlFor={`world-description-${world.id}`}>Deskripsi</label><textarea id={`world-description-${world.id}`} maxLength={280} minLength={12} onChange={(event) => setDescription(event.target.value)} required value={description} />
    <label className="admin-publish-toggle"><input checked={published} onChange={(event) => setPublished(event.target.checked)} type="checkbox" /> Dunia tersedia untuk siswa</label>
    <button className="secondary-button" disabled={disabled} type="submit">Simpan dunia</button>
  </form>;
}

function AdminAchievementRule({ achievement, disabled, onSave }: { achievement: AdminDashboard["achievements"][number]; disabled: boolean; onSave: (id: number, input: { title: string; description: string; quests_required: number; published: boolean }) => void }) {
  const [title, setTitle] = useState(achievement.title);
  const [description, setDescription] = useState(achievement.description);
  const [required, setRequired] = useState(String(achievement.quests_required));
  const [published, setPublished] = useState(achievement.published);
  return <form className="admin-reward-form" onSubmit={(event) => { event.preventDefault(); onSave(achievement.id, { title, description, quests_required: Number(required), published }); }}>
    <label htmlFor={`achievement-title-${achievement.id}`}>Nama lencana</label><input id={`achievement-title-${achievement.id}`} maxLength={80} minLength={3} onChange={(event) => setTitle(event.target.value)} required value={title} />
    <label htmlFor={`achievement-description-${achievement.id}`}>Deskripsi</label><textarea id={`achievement-description-${achievement.id}`} maxLength={240} minLength={8} onChange={(event) => setDescription(event.target.value)} required value={description} />
    <label htmlFor={`achievement-required-${achievement.id}`}>Quest yang diselesaikan</label><input id={`achievement-required-${achievement.id}`} max={100} min={1} onChange={(event) => setRequired(event.target.value)} required type="number" value={required} />
    <label className="admin-publish-toggle"><input checked={published} onChange={(event) => setPublished(event.target.checked)} type="checkbox" /> Tersedia untuk siswa</label>
    <button className="secondary-button" disabled={disabled} type="submit">Simpan lencana</button>
  </form>;
}

function AdminItemRule({ item, disabled, onSave }: { item: AdminDashboard["items"][number]; disabled: boolean; onSave: (id: number, input: { title: string; category: string; quests_required: number; published: boolean }) => void }) {
  const [title, setTitle] = useState(item.title);
  const [category, setCategory] = useState(item.category);
  const [required, setRequired] = useState(String(item.quests_required));
  const [published, setPublished] = useState(item.published);
  return <form className="admin-reward-form" onSubmit={(event) => { event.preventDefault(); onSave(item.id, { title, category, quests_required: Number(required), published }); }}>
    <label htmlFor={`item-title-${item.id}`}>Nama item</label><input id={`item-title-${item.id}`} maxLength={80} minLength={3} onChange={(event) => setTitle(event.target.value)} required value={title} />
    <label htmlFor={`item-category-${item.id}`}>Kategori</label><input id={`item-category-${item.id}`} maxLength={40} minLength={2} onChange={(event) => setCategory(event.target.value)} required value={category} />
    <label htmlFor={`item-required-${item.id}`}>Quest untuk membuka</label><input id={`item-required-${item.id}`} max={100} min={0} onChange={(event) => setRequired(event.target.value)} required type="number" value={required} />
    <label className="admin-publish-toggle"><input checked={published} onChange={(event) => setPublished(event.target.checked)} type="checkbox" /> Tersedia untuk siswa</label>
    <button className="secondary-button" disabled={disabled || item.is_default} type="submit">Simpan item</button>
    {item.is_default && <small>Item awal tetap tersedia sebagai pilihan dasar.</small>}
  </form>;
}

function AdminUserRole({ account, disabled, onSave }: { account: AdminDashboard["users"][number]; disabled: boolean; onSave: (userId: number, role: "student" | "teacher" | "admin") => void }) {
  const [role, setRole] = useState(account.role);
  return <article><div><strong>{account.nickname}</strong><small>{account.role}</small></div><form className="admin-role-form" onSubmit={(event) => { event.preventDefault(); onSave(account.id, role); }}><select aria-label={`Peran ${account.nickname}`} onChange={(event) => setRole(event.target.value as typeof role)} value={role}><option value="student">Siswa</option><option value="teacher">Guru</option><option value="admin">Admin</option></select><button className="secondary-button" disabled={disabled || role === account.role} type="submit">Simpan peran</button></form></article>;
}

export function AppShell() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [loginRole, setLoginRole] = useState<"student" | "teacher" | "admin">("student");
  const [user, setUser] = useState<User | null>(null);
  const [dashboard, setDashboard] = useState<StudentDashboard | null>(null);
  const [teacher, setTeacher] = useState<TeacherDashboard | null>(null);
  const [admin, setAdmin] = useState<AdminDashboard | null>(null);
  const [collection, setCollection] = useState<StudentCollection | null>(null);
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [avatar, setAvatar] = useState<AvatarConfig>(starterAvatar);
  const [worldList, setWorldList] = useState<World[]>([]);
  const [activeWorld, setActiveWorld] = useState<World | null>(null);
  const [worldQuests, setWorldQuests] = useState<Quest[]>([]);
  const [completedQuestIds, setCompletedQuestIds] = useState<number[]>([]);
  const [quest, setQuest] = useState<Quest | null>(null);
  const [prediction, setPrediction] = useState("");
  const [lightLevel, setLightLevel] = useState<LightLevel>("medium");
  const [waterLevel, setWaterLevel] = useState<LightLevel>("medium");
  const [durationDays, setDurationDays] = useState(3);
  const [observation, setObservation] = useState<SimulationObservation | null>(null);
  const [attempt, setAttempt] = useState<AttemptResult | null>(null);
  const [selectedAnswerId, setSelectedAnswerId] = useState<number | null>(null);
  const [reflection, setReflection] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function openLogin(role: "student" | "teacher" | "admin") {
    setLoginRole(role);
    setError("");
    setBusy(true);
    try {
      const existingUser = await currentUser();
      await enterWorkspace(existingUser);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        setScreen("login");
      } else {
        setError(messageFor(caught));
        setScreen("login");
      }
    } finally {
      setBusy(false);
    }
  }

  async function enterWorkspace(nextUser: User) {
    setUser(nextUser);
    setError("");
    if (nextUser.role === "teacher") {
      setScreen("teacher");
      await loadTeacherDashboard();
    } else if (nextUser.role === "admin") {
      setScreen("admin");
      await loadAdminDashboard();
    } else {
      const student = await studentProfile();
      setAvatar(student.avatar);
      setScreen(student.onboarding_complete ? "home" : "onboarding");
      if (student.onboarding_complete) await loadStudentDashboard();
    }
  }

  async function handleLogin(nickname: string, password: string) {
    setBusy(true);
    setError("");
    try {
      const signedInUser = await login(nickname, password);
      await enterWorkspace(signedInUser);
    } catch (caught) {
      setError(messageFor(caught));
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(nickname: string, password: string, confirmation: string) {
    setBusy(true);
    setError("");
    try {
      const signedInUser = await registerStudent(nickname, password, confirmation);
      setUser(signedInUser);
      setAvatar(starterAvatar);
      setScreen("onboarding");
    } catch (caught) {
      setError(messageFor(caught));
    } finally {
      setBusy(false);
    }
  }

  async function loadStudentDashboard() {
    setBusy(true);
    setError("");
    try {
      const [nextDashboard, nextWorlds, nextCollection] = await Promise.all([studentDashboard(), getWorlds(), studentCollection()]);
      setDashboard(nextDashboard);
      setWorldList(nextWorlds);
      setCollection(nextCollection);
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function loadTeacherDashboard(classroomId?: number) {
    setBusy(true);
    setError("");
    try { setTeacher(await teacherDashboard(classroomId)); } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function loadAdminDashboard() {
    setBusy(true);
    setError("");
    try { setAdmin(await adminDashboard()); } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleCreateClassroom(name: string) {
    setBusy(true);
    setError("");
    try {
      const created = await createTeacherClassroom(name);
      setTeacher(await teacherDashboard(created.id));
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleRenameClassroom(classroomId: number, name: string) {
    setBusy(true);
    setError("");
    try { await renameTeacherClassroom(classroomId, name); setTeacher(await teacherDashboard(classroomId)); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleCreateAssignment(title: string, questId: number, dueAt: string, classroomId: number) {
    setBusy(true);
    setError("");
    try {
      await createTeacherAssignment(title, questId, dueAt, classroomId);
      setTeacher(await teacherDashboard(classroomId));
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleJoinClass(inviteCode: string) {
    setBusy(true);
    setError("");
    try {
      await joinStudentClass(inviteCode);
      setDashboard(await studentDashboard());
      setScreen("profile");
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleCreateAdminQuest(input: Parameters<typeof createAdminQuest>[0]) {
    setBusy(true);
    setError("");
    try { await createAdminQuest(input); setAdmin(await adminDashboard()); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handlePublishAdminQuest(questId: number, published: boolean) {
    setBusy(true);
    setError("");
    try { await publishAdminQuest(questId, published); setAdmin(await adminDashboard()); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleChangeAdminRole(userId: number, role: "student" | "teacher" | "admin") {
    setBusy(true);
    setError("");
    try { await updateAdminUserRole(userId, role); setAdmin(await adminDashboard()); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleUpdateAchievement(id: number, input: { title: string; description: string; quests_required: number; published: boolean }) {
    setBusy(true);
    setError("");
    try { await updateAdminAchievement(id, input); setAdmin(await adminDashboard()); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleUpdateItem(id: number, input: { title: string; category: string; quests_required: number; published: boolean }) {
    setBusy(true);
    setError("");
    try { await updateAdminItem(id, input); setAdmin(await adminDashboard()); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function handleUpdateWorld(id: number, input: { title: string; description: string; published: boolean }) {
    setBusy(true);
    setError("");
    try { await updateAdminWorld(id, input); setAdmin(await adminDashboard()); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function loadCollection() {
    setScreen("collection");
    setBusy(true);
    setError("");
    try { setCollection(await studentCollection()); } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function loadProgress() {
    setScreen("progress");
    setBusy(true);
    setError("");
    try { setProgress(await studentProgress()); } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function loadProfile() {
    setScreen("profile");
    setBusy(true);
    setError("");
    try {
      const [nextProfile, nextCollection] = await Promise.all([studentProfile(), studentCollection()]);
      setAvatar(nextProfile.avatar);
      setCollection(nextCollection);
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function loadWorlds() {
    setScreen("explore");
    setBusy(true);
    setError("");
    try { setWorldList(await getWorlds()); } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function openWorld(world: World) {
    setActiveWorld(world);
    setScreen("world");
    setBusy(true);
    setError("");
    try {
      const [nextQuests, nextProgress] = await Promise.all([quests(world.slug), studentProgress()]);
      setWorldQuests(nextQuests);
      setCompletedQuestIds(nextProgress.objectives.filter((objective) => objective.completed).map((objective) => objective.quest_id));
      setProgress(nextProgress);
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function beginExperiment() {
    if (!quest) return;
    setScreen("lab");
    await updateExperiment("medium", "medium", 3);
  }

  async function updateExperiment(light: LightLevel, water: LightLevel, days: number) {
    setLightLevel(light);
    setWaterLevel(water);
    setDurationDays(days);
    setBusy(true);
    setError("");
    try { setObservation(await observePhotosynthesis(light, water, days)); }
    catch (caught) { setObservation(null); setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function finishOnboarding(nextAvatar: AvatarConfig) {
    setBusy(true);
    setError("");
    try {
      const profile = await saveStudentProfile(nextAvatar);
      setAvatar(profile.avatar);
      const firstQuest = await quests("nature");
      if (firstQuest[0]) {
        setQuest(firstQuest[0]);
        setPrediction("");
        setAttempt(null);
        setReflection("");
        setScreen("quest");
      } else {
        setScreen("home");
        setDashboard(await studentDashboard());
      }
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function applyAvatar(nextAvatar: AvatarConfig) {
    setBusy(true);
    setError("");
    try {
      const profile = await saveStudentProfile(nextAvatar);
      setAvatar(profile.avatar);
      setScreen("profile");
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function answerQuestion(answerId: number, answerValue?: StructuredAnswer) {
    if (!quest) return;
    setSelectedAnswerId(answerId);
    setBusy(true);
    setError("");
    setAttempt(null);
    try { setAttempt(await submitQuestAttempt(quest.id, answerId, reflection, answerValue)); }
    catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  async function completeQuest() {
    setScreen("home");
    await loadStudentDashboard();
  }

  async function handleLogout() {
    setBusy(true);
    setError("");
    try {
      await logout();
      setUser(null);
      setDashboard(null);
      setTeacher(null);
      setCollection(null);
      setProgress(null);
      setAvatar(starterAvatar);
      setScreen("welcome");
    } catch (caught) { setError(messageFor(caught)); }
    finally { setBusy(false); }
  }

  function selectSection(section: StudentSection) {
    if (section === "home") {
      setScreen("home");
      void loadStudentDashboard();
    } else if (section === "explore") {
      void loadWorlds();
    } else if (section === "lab") {
      setScreen("lab");
      void updateExperiment("medium", waterLevel, durationDays);
    } else if (section === "collection") {
      void loadCollection();
    } else if (section === "progress") {
      void loadProgress();
    } else if (section === "profile") {
      void loadProfile();
    } else {
      setScreen(section);
    }
  }

  if (screen === "welcome") return <Welcome onLogin={(role) => void openLogin(role)} />;
  if (screen === "login") return <LoginForm busy={busy} error={error} intendedRole={loginRole} onBack={() => { setScreen("welcome"); setError(""); }} onRegister={(nickname, password, confirmation) => void handleRegister(nickname, password, confirmation)} onSubmit={(nickname, password) => void handleLogin(nickname, password)} />;
  if (screen === "onboarding") return <OnboardingWizard busy={busy} error={error} onComplete={(nextAvatar) => void finishOnboarding(nextAvatar)} />;

  if (user?.role === "teacher") {
    return (
      <div className="workspace-shell">
        <AppHeader busy={busy} onLogout={() => void handleLogout()} user={user} />
        <main className="workspace-content">
          <TeacherHome busy={busy} dashboard={teacher} error={error} onRetry={() => void loadTeacherDashboard(teacher?.classroom_id ?? undefined)} onSelectClassroom={(classroomId) => void loadTeacherDashboard(classroomId)} onCreateClassroom={(name) => void handleCreateClassroom(name)} onRenameClassroom={(classroomId, name) => void handleRenameClassroom(classroomId, name)} onCreateAssignment={(title, questId, dueAt, classroomId) => void handleCreateAssignment(title, questId, dueAt, classroomId)} />
        </main>
      </div>
    );
  }

  if (user?.role === "admin") {
    return (
      <div className="workspace-shell">
        <AppHeader busy={busy} onLogout={() => void handleLogout()} user={user} />
        <main className="workspace-content"><AdminHome dashboard={admin} busy={busy} error={error} onRetry={() => void loadAdminDashboard()} onCreateQuest={(input) => void handleCreateAdminQuest(input)} onPublish={(questId, published) => void handlePublishAdminQuest(questId, published)} onChangeRole={(userId, role) => void handleChangeAdminRole(userId, role)} onUpdateAchievement={(id, input) => void handleUpdateAchievement(id, input)} onUpdateItem={(id, input) => void handleUpdateItem(id, input)} onUpdateWorld={(id, input) => void handleUpdateWorld(id, input)} /></main>
      </div>
    );
  }

  const currentSection: StudentSection = screen === "quest" || screen === "result" || screen === "world" ? "explore" : screen as StudentSection;
  return (
    <div className="workspace-shell">
      {user && <AppHeader busy={busy} onLogout={() => void handleLogout()} user={user} />}
      <div className="student-layout">
        <StudentNav active={currentSection} onSelect={selectSection} />
        <main className="workspace-content" id="main-content" tabIndex={-1}>
          {screen === "home" && <StudentHome dashboard={dashboard} avatar={avatar} worlds={worldList} collection={collection} busy={busy} error={error} onRetry={() => void loadStudentDashboard()} onOpenQuest={(nextQuest) => { setQuest(nextQuest); setPrediction(""); setAttempt(null); setReflection(""); setSelectedAnswerId(null); setScreen("quest"); }} onOpenProgress={() => void loadProgress()} onOpenWardrobe={() => void loadProfile()} onOpenLab={() => { setScreen("lab"); void updateExperiment("medium", waterLevel, durationDays); }} onOpenExplore={() => void loadWorlds()} />}
          {screen === "explore" && <ExploreView worlds={worldList} busy={busy} error={error} onRetry={() => void loadWorlds()} onOpenWorld={(world) => void openWorld(world)} />}
          {screen === "world" && <WorldQuestView world={activeWorld} quests={worldQuests} completedQuestIds={completedQuestIds} busy={busy} error={error} onRetry={() => activeWorld && void openWorld(activeWorld)} onBack={() => void loadWorlds()} onOpenQuest={(nextQuest) => { setQuest(nextQuest); setPrediction(""); setAttempt(null); setReflection(""); setSelectedAnswerId(null); setScreen("quest"); }} />}
          {screen === "quest" && <QuestView quest={quest} prediction={prediction} onPrediction={setPrediction} busy={busy} error={error} onBegin={() => void beginExperiment()} />}
          {screen === "lab" && <LabView level={lightLevel} water={waterLevel} days={durationDays} observation={observation} busy={busy} error={error} onSetLevel={(level) => void updateExperiment(level, waterLevel, durationDays)} onSetWater={(water) => void updateExperiment(lightLevel, water, durationDays)} onSetDays={(days) => void updateExperiment(lightLevel, waterLevel, days)} onRetry={() => void updateExperiment(lightLevel, waterLevel, durationDays)} onContinue={() => { setScreen("result"); setAttempt(null); setError(""); }} />}
          {screen === "result" && <ResultView key={quest?.id ?? "no-question"} quest={quest} reflection={reflection} onReflection={setReflection} attempt={attempt} selectedAnswerId={selectedAnswerId} busy={busy} error={error} onAnswer={(answerId, answerValue) => void answerQuestion(answerId, answerValue)} onRepeat={() => { setScreen("lab"); void updateExperiment("medium", waterLevel, durationDays); }} onComplete={() => void completeQuest()} />}
          {screen === "collection" && <CollectionView collection={collection} busy={busy} error={error} onRetry={() => void loadCollection()} />}
          {screen === "progress" && <ProgressView progress={progress} busy={busy} error={error} onRetry={() => void loadProgress()} />}
          {screen === "profile" && user && <WardrobeView avatar={avatar} items={collection?.items ?? []} busy={busy} error={error} onRetry={() => void loadProfile()} onApply={(nextAvatar) => void applyAvatar(nextAvatar)} onJoinClass={(code) => void handleJoinClass(code)} />}
        </main>
      </div>
      <StudentNav active={currentSection} className="student-nav-mobile" onSelect={selectSection} />
    </div>
  );
}
