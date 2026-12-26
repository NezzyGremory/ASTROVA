"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { STAGES } from "@/content/stages";
import { stageStatuses } from "@/lib/journey";
import { ApiError, completeStage, journey, type JourneyState } from "@/services/api";
import { Celebration } from "./Celebration";
import { Icon } from "./icons";
import { JourneyScene } from "./JourneyScene";
import { LearnPanel } from "./LearnPanel";
import { useReducedMotion } from "./prefs";
import { StageArt } from "./StageArt";

const TOTAL = STAGES.length, AYAT = STAGES.reduce((sum, s) => sum + s.ayahs.length, 0);
const FILTERS = [["all", "Semua"], ["current", "Berikutnya"], ["completed", "Selesai"], ["locked", "Terkunci"]] as const;
const PER_LEVEL = 4, LEVELS = Math.ceil(TOTAL / PER_LEVEL);
const STATUS_LABEL = { completed: "Selesai", current: "Mulai di sini", locked: "Terkunci" };

export function JourneyScreen({ nickname }: { nickname: string }) {
  const [state, setState] = useState<JourneyState | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [celebrate, setCelebrate] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [reduced, setReduced] = useReducedMotion();
  const pendingCelebrate = useRef(false);

  const load = useCallback(async () => {
    setError("");
    try { setState(await journey()); }
    catch (caught) { setError(caught instanceof ApiError ? caught.message : "Perjalanan belum bisa dimuat. Coba lagi."); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = window.setTimeout(() => setToast(""), 6000); return () => window.clearTimeout(id); }, [toast]);

  const onArrive = useCallback((done: number) => {
    if (done >= TOTAL && pendingCelebrate.current) { pendingCelebrate.current = false; window.setTimeout(() => setCelebrate(true), reduced ? 300 : 2200); }
  }, [reduced]);

  async function finish() {
    if (open === null) return;
    const result = await completeStage(open);
    pendingCelebrate.current = result.finished && result.xp_awarded > 0;
    setState({ completed: result.completed, xp: result.xp });
    setToast(result.xp_awarded > 0 ? `Tahap ${open} selesai! +${result.xp_awarded} XP.${result.milestone ? " Piala tahap lima: hebat sekali!" : ""}` : "Latihan selesai. Terus mengulang itu baik.");
    setOpen(null);
  }

  if (error) return <section className="state-block state-error" role="alert"><h2>Belum bisa memuat perjalanan</h2><p>{error}</p><button className="secondary-button" onClick={() => void load()} type="button">Coba lagi</button></section>;
  if (!state) return <div aria-live="polite" className="state-block"><span className="state-marker" /><p>Memuat perjalananmu…</p></div>;

  const statuses = stageStatuses(TOTAL, state.completed), done = state.completed.length, focus = STAGES[Math.min(done, TOTAL - 1)], stage = open === null ? null : STAGES[open - 1];
  return (
    <div className="page-stack journey-page">
      <section className="journey-hero">
        <div className="hero-head">
          <div><p className="hero-kicker">Perjalanan hafalan</p><h1>Halo, {nickname}!</h1><p>Satu ayat, satu langkah, menuju hafalan terbaik.</p></div>
          <p className="level-chip">{state.xp} XP</p>
        </div>
        <section className="progress-line" aria-label="Progres perjalanan">
          <p><strong>{done}</strong> dari <strong>{TOTAL}</strong> tahap selesai{done >= TOTAL && <> · <button className="text-link" onClick={() => setCelebrate(true)} type="button">Lihat perayaan</button></>}</p>
          <div className="progress-rail" role="img" aria-label={`${done} dari ${TOTAL} tahap selesai`}><span style={{ width: `${(done / TOTAL) * 100}%` }} /></div>
        </section>
        <div className="hero-foot">
          <span className="chip">{TOTAL} surah</span><span className="chip">{AYAT} ayat</span>
          <button aria-pressed={reduced} className={`toggle-button${reduced ? " is-on" : ""}`} onClick={() => setReduced(!reduced)} type="button"><Icon name="motion" size={18} />Kurangi gerak</button>
        </div>
      </section>
      <JourneyScene completed={state.completed} onArrive={onArrive} onSelect={setOpen} reduced={reduced} stages={STAGES} />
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
      {toast && <p className="toast" role="status">{toast}</p>}
      {stage && <LearnPanel completed={state.completed.includes(stage.no)} key={stage.no} onClose={() => setOpen(null)} onFinish={finish} stage={stage} />}
      {celebrate && <Celebration name={nickname} onClose={() => setCelebrate(false)} reduced={reduced} />}
    </div>
  );
}
