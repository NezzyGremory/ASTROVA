"use client";
import { useCallback, useEffect, useState } from "react";
import { awardName, TIERS, trophySpec } from "@/content/awards";
import { STAGES } from "@/content/stages";
import { ApiError, journey, type JourneyState } from "@/services/api";
import { Certificate, formatDate } from "./Certificate";
import { TrophyArt } from "./TrophyArt";

const TOTAL = STAGES.length;

export function Collection({ nickname, onXp }: { nickname: string; onXp?: (xp: number) => void }) {
  const [state, setState] = useState<JourneyState | null>(null);
  const [error, setError] = useState("");
  const [cert, setCert] = useState<number | "all" | null>(null);
  const load = useCallback(async () => {
    setError("");
    try { const next = await journey(); setState(next); onXp?.(next.xp); }
    catch (caught) { setError(caught instanceof ApiError ? caught.message : "Koleksi belum bisa dimuat. Coba lagi."); }
  }, [onXp]);
  useEffect(() => { void load(); }, [load]);

  if (error) return <section className="state-block state-error" role="alert"><h2>Belum bisa memuat koleksi</h2><p>{error}</p><button className="secondary-button" onClick={() => void load()} type="button">Coba lagi</button></section>;
  if (!state) return <div aria-live="polite" className="state-block"><span className="state-marker" /><p>Memuat koleksimu…</p></div>;

  const got = state.completed.length, all = got >= TOTAL;
  const certStage = typeof cert === "number" ? STAGES[cert - 1] : null;
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><h1>Koleksi Piala</h1><p className="muted-copy">Setiap tahap yang selesai memberi piala dan gelar yang berbeda.</p></div></div>
      <section className="collection-summary">
        <div><strong>{got}</strong><span>dari {TOTAL} piala</span></div>
        <div className="progress-rail" role="img" aria-label={`${got} dari ${TOTAL} piala terkumpul`}><span style={{ width: `${(got / TOTAL) * 100}%` }} /></div>
        <button className="primary-button" disabled={!all} onClick={() => setCert("all")} type="button">{all ? "Lihat sertifikat penamat" : `Sertifikat penamat (${TOTAL - got} tahap lagi)`}</button>
      </section>
      {TIERS.map((tier, t) => {
        const items = STAGES.filter((s) => trophySpec(s.no).tier === t);
        return (
          <section aria-labelledby={`tier-${t}`} className="tier-section" key={tier}>
            <h2 id={`tier-${t}`}>Piala {tier}</h2>
            <ul className="trophy-grid">
              {items.map((s) => {
                const earned = state.completed.includes(s.no);
                return (
                  <li className={`trophy-card-item${earned ? " is-earned" : ""}`} key={s.no}>
                    <TrophyArt locked={!earned} no={s.no} />
                    <strong>{earned ? awardName(s.no) : "Piala terkunci"}</strong>
                    <small>Tahap {s.no} · {s.latin}</small>
                    {earned
                      ? <><small className="trophy-date">Diraih {formatDate(state.dates?.[s.no])}</small><button className="secondary-button" onClick={() => setCert(s.no)} type="button">Sertifikat</button></>
                      : <small className="trophy-date">Selesaikan tahap {s.no}</small>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {cert !== null && <Certificate date={certStage ? state.dates?.[certStage.no] : state.dates?.[TOTAL]} name={nickname} onClose={() => setCert(null)} stage={certStage} total={TOTAL} />}
    </div>
  );
}
