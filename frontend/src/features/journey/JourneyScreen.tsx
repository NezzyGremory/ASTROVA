"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { awardName } from "@/content/awards";
import { STAGES } from "@/content/stages";
import { levelOf, stageStatuses } from "@/lib/journey";
import { ApiError, completeStage, journey, type JourneyState } from "@/services/api";
import { Celebration } from "./Celebration";
import { CharacterPreview } from "./CharacterPreview";
import { Icon } from "./icons";
import { JourneyScene } from "./JourneyScene";
import { LearnPanel } from "./LearnPanel";
import { useReducedMotion } from "./prefs";
import { StageArt } from "./StageArt";

const TOTAL = STAGES.length;
const FILTERS = [["all", "Semua"], ["current", "Berikutnya"], ["completed", "Selesai"], ["locked", "Terkunci"]] as const;
const PER_LEVEL = 4, LEVELS = Math.ceil(TOTAL / PER_LEVEL);
const STATUS_LABEL = { completed: "Selesai", current: "Sekarang", locked: "Terkunci" };

export function JourneyScreen({ nickname, onXp, view = "home" }: { nickname: string; onXp?: (xp: number) => void; view?: "home" | "surah" }) {
  const [state, setState] = useState<JourneyState | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [celebrate, setCelebrate] = useState(false);
  const [away, setAway] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [reduced, setReduced] = useReducedMotion();
  const pendingCelebrate = useRef(false);

  const load = useCallback(async () => {
    setError("");
    try { setState(await journey()); }
    catch (caught) { setError(caught instanceof ApiError ? caught.message : "Perjalanan belum bisa dimuat. Coba lagi."); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (state) onXp?.(state.xp); }, [state, onXp]);
  useEffect(() => { if (!toast) return; const id = window.setTimeout(() => setToast(""), 6000); return () => window.clearTimeout(id); }, [toast]);

  const onArrive = useCallback((done: number) => {
    if (done >= TOTAL && pendingCelebrate.current) { pendingCelebrate.current = false; window.setTimeout(() => setCelebrate(true), reduced ? 300 : 2200); }
  }, [reduced]);

  async function finish() {
    if (open === null) return;
    const result = await completeStage(open);
    pendingCelebrate.current = result.finished && result.xp_awarded > 0;
    setState({ completed: result.completed, xp: result.xp, dates: result.dates });
    setToast(result.xp_awarded > 0 ? `Tahap ${open} selesai! +${result.xp_awarded} XP. Piala "${awardName(open)}" masuk koleksimu.${result.milestone ? " Kelipatan lima: hebat sekali!" : ""}` : "Latihan selesai. Terus mengulang itu baik.");
    setOpen(null);
  }

  if (error) return <section className="state-block state-error" role="alert"><h2>Belum bisa memuat perjalanan</h2><p>{error}</p><button className="secondary-button" onClick={() => void load()} type="button">Coba lagi</button></section>;
  if (!state) return <div aria-live="polite" className="state-block"><span className="state-marker" /><p>Memuat perjalananmu…</p></div>;

  const statuses = stageStatuses(TOTAL, state.completed), done = state.completed.length, focus = STAGES[Math.min(done, TOTAL - 1)], lv = levelOf(state.xp), stage = open === null ? null : STAGES[open - 1];
  const surahList = (
      <section aria-labelledby="surah-title" className="surah-section">
        <h2 id="surah-title">Daftar surah</h2>
        <div className="chip-row" role="group" aria-label="Saring surah">
          {FILTERS.map(([id, label]) => <button aria-pressed={filter === id} className={`chip${filter === id ? " is-on" : ""}`} key={id} onClick={() => setFilter(id)} type="button">{label}</button>)}
        </div>
        <ul className="surah-row">
          {STAGES.filter((st, i) => filter === "all" || statuses[i] === filter).map((st) => {
            const status = statuses[st.no - 1];
            return (
              <li key={st.no}>
                <button aria-label={`Tahap ${st.no}: ${st.latin}, ${STATUS_LABEL[status]}`} className={`surah-card is-${status}`} disabled={status === "locked"} onClick={() => setOpen(st.no)} type="button">
                  <StageArt arabic={st.ar} no={st.no} />
                  <strong>{st.latin}</strong>
                  <small>{st.ayahs.length} ayat · {STATUS_LABEL[status]}</small>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
  );
  const overlays = (
    <>
      {toast && <p className="toast" role="status">{toast}</p>}
      {stage && <LearnPanel completed={state.completed.includes(stage.no)} key={stage.no} onClose={() => setOpen(null)} onFinish={finish} stage={stage} />}
      {celebrate && <Celebration name={nickname} onClose={() => setCelebrate(false)} reduced={reduced} />}
    </>
  );
  if (view === "surah") return <div className="page-stack">
      <div className="page-title-row"><div><h1>Daftar Surah</h1><p className="muted-copy">{TOTAL} surah, mulai dari Al-Fatihah dan Juz &apos;Amma. Surah terbuka satu per satu.</p></div></div>
      {surahList}
      {overlays}
    </div>;
  return (
    <div className="page-stack journey-page">
      <section className="stage-hero">
        <div className={`stage-overlay${away ? " is-away" : ""}`}>
          <article className="greet-card">
            <div aria-hidden="true" className="greet-kid"><CharacterPreview scale={3} /></div>
            <div className="greet-body">
              <h1>Halo, {nickname}!</h1>
              <p>Semangat terus menghafal Al-Qur&apos;an, ya!</p>
              <div className="progress-rail" role="img" aria-label={`${done} dari ${TOTAL} tahap selesai`}><span style={{ width: `${(done / TOTAL) * 100}%` }} /></div>
              <small><strong>{done}</strong> dari <strong>{TOTAL}</strong> tahap selesai{done >= TOTAL && <> · <button className="text-link" onClick={() => setCelebrate(true)} type="button">Lihat perayaan</button></>}</small>
            </div>
            <div className="lv-card">
              <p><Icon name="star" size={30} /><strong>Lv. {lv.level}</strong></p>
              <div className="xp-bar" aria-hidden="true"><i style={{ width: `${lv.into}%` }} /></div>
              <small>{lv.into} / 100 XP</small>
            </div>
          </article>
          <article className="journey-banner">
            <Icon name="book" size={44} />
            <div><p>Perjalanan Hafalan</p><h2>Selesaikan tahap untuk mencapai Rumah Pohon Impian!</h2></div>
            <button className="banner-button" onClick={() => setOpen(focus.no)} type="button">{done >= TOTAL ? "Ulangi" : "Lihat Detail"}<Icon name="arrow" size={18} /></button>
          </article>
        </div>
        <JourneyScene onAway={setAway} completed={state.completed} onArrive={onArrive} onSelect={setOpen} reduced={reduced} stages={STAGES} />
        <button aria-pressed={reduced} className={`toggle-button stage-motion${reduced ? " is-on" : ""}`} onClick={() => setReduced(!reduced)} type="button"><Icon name="motion" size={18} />Kurangi gerak</button>
        <aside className="trophy-card"><Icon name="trophy" size={44} /><p>Kumpulkan semua tahap dan dapatkan piala spesial! <strong>{done}/{TOTAL}</strong></p></aside>
      </section>
      <div className="home-below">
      <section className="home-grid">
        <article className="focus-card">
          <StageArt arabic={focus.ar} no={focus.no} />
          <div className="focus-body">
            <p className="hero-kicker">{done >= TOTAL ? "Semua tahap selesai" : "Lanjutkan belajar"}</p>
            <h2>{focus.latin} <span className="arabic" dir="rtl" lang="ar">{focus.ar}</span></h2>
            <ul className="tag-row"><li className="chip">Tahap {focus.no}</li><li className="chip">{focus.ayahs.length} ayat</li><li className="chip">+20 XP</li></ul>
            <p className="focus-meaning">&ldquo;{focus.ayahs[0].id}&rdquo;</p>
            <div className="button-row">
              <button className="primary-button" onClick={() => setOpen(focus.no)} type="button">{done >= TOTAL ? "Ulangi" : "Mulai belajar"}</button>
              {done >= TOTAL && <button className="secondary-button" onClick={() => setCelebrate(true)} type="button">Lihat perayaan</button>}
            </div>
          </div>
        </article>
        <aside className="levels-card" aria-labelledby="levels-title">
          <h2 id="levels-title">Tingkat</h2>
          <ul className="level-row">
            {Array.from({ length: LEVELS }, (_, i) => {
              const group = STAGES.slice(i * PER_LEVEL, (i + 1) * PER_LEVEL), got = group.filter((s) => state.completed.includes(s.no)).length, frac = got / group.length;
              return (
                <li key={i}>
                  <svg aria-hidden="true" className="lvl-ring" viewBox="0 0 44 44"><circle className="lvl-bg" cx="22" cy="22" r="18" /><circle className="lvl-fg" cx="22" cy="22" r="18" transform="rotate(-90 22 22)" strokeDasharray={`${frac * 113.1} 113.1`} /><text textAnchor="middle" x="22" y="27">{i + 1}</text></svg>
                  <small>{got}/{group.length}</small>
                </li>
              );
            })}
          </ul>
          <dl className="stat-tiles">
            <div><dt>Ayat dipelajari</dt><dd>{STAGES.filter((s) => state.completed.includes(s.no)).reduce((n, s) => n + s.ayahs.length, 0)}</dd></div>
            <div><dt>Tahap tersisa</dt><dd>{TOTAL - done}</dd></div>
          </dl>
        </aside>
      </section>
      {surahList}
      </div>
      {overlays}
    </div>
  );
}
