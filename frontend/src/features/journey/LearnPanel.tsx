"use client";
import { useEffect, useRef, useState } from "react";
import { AUDIO_CREDIT, TEXT_CREDIT } from "@/content/stages";
import type { Stage } from "@/lib/exercises";
import { useAyahAudio } from "./audio";
import { Icon } from "./icons";
import { Practice } from "./Practice";

export function LearnPanel({ stage, completed, onClose, onFinish }: { stage: Stage; completed: boolean; onClose: () => void; onFinish: () => Promise<void> }) {
  const [mode, setMode] = useState<"learn" | "practice">("learn");
  const [showHelp, setShowHelp] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const audio = useAyahAudio(stage.surah, stage.ayahs.length);
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function finish() {
    setBusy(true);
    setError("");
    try { await onFinish(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Belum bisa menyimpan. Coba lagi."); setBusy(false); }
  }

  const playing = audio.status === "playing" || audio.status === "loading";
  return (
    <aside aria-label={`Belajar surah ${stage.latin}`} className="learn-panel" ref={panel} role="dialog" tabIndex={-1}>
      <header className="learn-head">
        <div>
          <p className="section-kicker">Tahap {stage.no}{completed ? " · selesai" : ""}</p>
          <h2>{stage.latin} <span className="arabic" dir="rtl" lang="ar">{stage.ar}</span></h2>
          <p className="muted-copy">{stage.ayahs.length} ayat</p>
        </div>
        <button aria-label="Tutup panel belajar" className="icon-button" onClick={onClose} type="button"><Icon name="close" /></button>
      </header>

      {mode === "learn" ? (
        <>
          <ol className="learn-steps" aria-label="Alur belajar"><li className="is-now">Dengar</li><li>Ulangi</li><li>Baca</li><li>Latihan</li><li>Ujian</li></ol>
          <div className="audio-bar" role="group" aria-label="Pemutar audio">
            <button aria-label="Ayat sebelumnya" className="icon-button" disabled={audio.current <= 1} onClick={audio.prev} type="button"><Icon name="prev" /></button>
            <button aria-label={playing ? "Jeda" : "Putar ayat"} className="icon-button icon-button-main" onClick={audio.toggle} type="button"><Icon name={playing ? "pause" : "play"} size={26} /></button>
            <button aria-label="Ulangi dari awal ayat" className="icon-button" onClick={audio.replay} type="button"><Icon name="replay" /></button>
            <button aria-label="Ayat berikutnya" className="icon-button" disabled={audio.current >= stage.ayahs.length} onClick={audio.next} type="button"><Icon name="next" /></button>
            <button aria-pressed={audio.repeat} className={`toggle-button${audio.repeat ? " is-on" : ""}`} onClick={() => audio.setRepeat(!audio.repeat)} type="button"><Icon name="repeat" size={18} />Ulang terus</button>
            <button className="secondary-button" disabled={audio.playingAll} onClick={audio.playAll} type="button">Putar semua ayat</button>
          </div>
          <p aria-live="polite" className="audio-status">
            {audio.status === "error" ? "Audio belum bisa dimuat. Periksa koneksi internet, lalu ketuk putar lagi." : audio.status === "loading" ? "Memuat audio…" : `Ayat ${audio.current} dipilih`}
          </p>
          <label className="switch-row"><input checked={showHelp} onChange={(event) => setShowHelp(event.target.checked)} type="checkbox" />Tampilkan cara baca dan arti</label>
          <ol className="ayah-list">
            {stage.ayahs.map((a) => (
              <li className={audio.current === a.n ? "is-current" : ""} key={a.n}>
                <button aria-label={`Putar ayat ${a.n}`} className="ayah-play" onClick={() => audio.playAyah(a.n)} type="button"><span>{a.n}</span><Icon name="sound" size={18} /></button>
                <div onClick={() => audio.select(a.n)}>
                  <p className="arabic arabic-lg" dir="rtl" lang="ar">{a.ar}</p>
                  {showHelp && <><p className="translit">{a.tr}</p><p className="meaning">{a.id}</p></>}
                </div>
              </li>
            ))}
          </ol>
          <button className="primary-button wide" onClick={() => { audio.pause(); setMode("practice"); }} type="button">Mulai latihan</button>
          <p className="credit">{TEXT_CREDIT} {AUDIO_CREDIT}. Belajar membaca dengan guru; aplikasi ini tidak menilai bacaanmu.</p>
        </>
      ) : (
        <>
          <button className="text-link" onClick={() => setMode("learn")} type="button">Kembali membaca</button>
          <Practice busy={busy} error={error} onDone={() => void finish()} onReread={() => setMode("learn")} stage={stage} />
        </>
      )}
    </aside>
  );
}
