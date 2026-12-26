"use client";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { LogoMark } from "@/components/Brand";
import { awardName, TIERS, trophySpec } from "@/content/awards";
import type { Stage } from "@/lib/exercises";
import { TrophyArt } from "./TrophyArt";

export const formatDate = (iso?: string) => (iso ? new Date(iso) : new Date()).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

// stage = null: sertifikat penamat untuk seluruh perjalanan.
export function Certificate({ name, stage, date, total, onClose }: { name: string; stage: Stage | null; date?: string; total: number; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const no = stage ? stage.no : total;
  const title = stage ? awardName(stage.no) : "Penghafal Juz 'Amma";
  return createPortal(
    <div className="cert-overlay" onClick={onClose} role="presentation">
      <div aria-label={`Sertifikat ${title} untuk ${name}`} aria-modal="true" className="cert-dialog" onClick={(event) => event.stopPropagation()} role="dialog">
        <article className="cert">
          <div className="cert-frame">
            <header className="cert-head"><LogoMark size={46} /><strong>AYALUNA</strong></header>
            <p className="cert-kicker">Sertifikat Penghargaan</p>
            <p className="cert-given">Diberikan dengan bangga kepada</p>
            <h2 className="cert-name">{name}</h2>
            <div className="cert-rule" />
            {stage ? (
              <p className="cert-text">atas keberhasilannya menghafal <strong>Surah {stage.latin}</strong> <span className="arabic" dir="rtl" lang="ar">{stage.ar}</span> ({stage.ayahs.length} ayat) dan lulus ujian singkatnya, dengan gelar <strong>{title}</strong>.</p>
            ) : (
              <p className="cert-text">atas keberhasilannya menamatkan seluruh perjalanan hafalan: <strong>{total} surah</strong>, dari Al-Fatihah hingga An-Naba&apos;, sampai di rumah pohon impian.</p>
            )}
            <div className="cert-trophy"><TrophyArt no={no} size={112} /><p>{stage ? `Piala ${TIERS[trophySpec(stage.no).tier]} · ${title}` : "Piala Penamat"}</p></div>
            <footer className="cert-foot"><span>{formatDate(date)}</span><span>Tim AYALUNA</span></footer>
          </div>
        </article>
        <div className="cert-actions">
          <button className="primary-button" onClick={() => window.print()} type="button">Cetak sertifikat</button>
          <button className="secondary-button" onClick={onClose} type="button">Tutup</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
