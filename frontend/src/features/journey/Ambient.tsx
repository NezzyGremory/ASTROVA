// Latar bergerak: bintang berkelip, titik cahaya naik, bulan sabit melayang, awan lewat. Posisi tetap (tanpa acak) agar server dan klien sama.
const at = (i: number, a: number, b: number) => ((i * a + b) % 97) + 1;

export function Ambient({ tone = "warm" }: { tone?: "warm" | "light" }) {
  return (
    <div aria-hidden="true" className={`ambient ambient-${tone}`}>
      {Array.from({ length: 16 }, (_, i) => <i className="amb-star" key={`s${i}`} style={{ left: `${at(i, 37, 5)}%`, top: `${at(i, 23, 11) * 0.8}%`, animationDelay: `${(i % 7) * 0.6}s`, animationDuration: `${2.6 + (i % 4)}s`, ["--sz" as string]: `${6 + (i % 4) * 3}px` }} />)}
      {Array.from({ length: 14 }, (_, i) => <i className="amb-dot" key={`d${i}`} style={{ left: `${at(i, 29, 17)}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${12 + (i % 5) * 3}s`, ["--sz" as string]: `${4 + (i % 3) * 3}px` }} />)}
      {[0, 1].map((i) => (
        <svg className={`amb-moon amb-moon-${i}`} key={`m${i}`} viewBox="0 0 40 40"><circle cx="18" cy="20" fill="currentColor" r="14" /><circle cx="25" cy="16" fill="var(--moon-cut)" r="12" /></svg>
      ))}
      {[0, 1, 2].map((i) => (
        <svg className={`amb-cloud amb-cloud-${i}`} key={`c${i}`} viewBox="0 0 120 50"><path d="M20 44a16 16 0 0 1 4-31 22 22 0 0 1 42-4 18 18 0 0 1 30 10 14 14 0 0 1 4 25z" fill="currentColor" /></svg>
      ))}
    </div>
  );
}
