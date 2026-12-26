"use client";
import { useEffect, useState } from "react";
import { balloonSprite, trophySprite } from "./scene";
import { PixCanvas } from "./JourneyScene";
import type { Pix } from "./pixel";

const COLORS = ["#c2674a", "#ffd93d", "#ff8fb8", "#6fc7f2", "#6cbf6a", "#ffffff"];

// Perayaan akhir: kartu ucapan, piala, balon, dan confetti ringan (24 kepingan CSS; diam bila gerak dikurangi).
export function Celebration({ name, reduced, onClose }: { name: string; reduced: boolean; onClose: () => void }) {
  const [art, setArt] = useState<{ trophy: Pix; balloons: Pix[] } | null>(null);
  useEffect(() => {
    setArt({ trophy: trophySprite(), balloons: [balloonSprite("#c2674a", "#8c3f2c"), balloonSprite("#ff8fb8", "#d0507f"), balloonSprite("#ffd93d", "#e0a800"), balloonSprite("#6fc7f2", "#3a8fc0")] });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className={`celebration${reduced ? " is-reduced" : ""}`} role="dialog" aria-labelledby="celebrate-title" aria-modal="true">
      <div aria-hidden="true" className="confetti">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 4.3 + 3) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 8) * 0.35}s`, animationDuration: `${3.2 + (i % 5) * 0.5}s` }} />)}</div>
      {art && <div aria-hidden="true" className="balloons">{art.balloons.map((b, i) => <div key={i} style={{ left: `${10 + i * 24}%`, animationDelay: `${i * 0.6}s` }}><PixCanvas scale={5} src={b} /></div>)}</div>}
      <div className="celebration-card">
        {art && <PixCanvas className="trophy" scale={8} src={art.trophy} />}
        <h2 id="celebrate-title">SELAMAT, KAMU HEBAT, {name.toLocaleUpperCase("id-ID")}!</h2>
        <p>Kamu sudah sampai di rumah pohon. Semua tahap hafalan selesai, satu ayat demi satu langkah.</p>
        <button className="primary-button" onClick={onClose} type="button">Lihat perjalananku</button>
      </div>
    </div>
  );
}
