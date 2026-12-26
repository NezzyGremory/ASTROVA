import { trophySpec } from "@/content/awards";

type P = { main: string; light: string; dark: string; gem: string };
const PALETTES: P[] = [
  { main: "#cf8d4e", light: "#efbb86", dark: "#8f5a2c", gem: "#ffe0ae" },
  { main: "#aeb8cc", light: "#e3e8f2", dark: "#76829c", gem: "#8fd0ff" },
  { main: "#f2b632", light: "#ffe27a", dark: "#c28410", gem: "#ff7a9c" },
  { main: "#8a5fdc", light: "#c0a6f5", dark: "#5a35a8", gem: "#ffe27a" },
];

function Shape({ shape, p }: { shape: number; p: P }) {
  const star = (cx: number, cy: number, r: number, fill: string) => {
    const pts = Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; }).join(" ");
    return <polygon fill={fill} points={pts} />;
  };
  switch (shape) {
    case 0: return (<>
      <path d="M22 28q-16 2-12 18 4 12 20 14M78 28q16 2 12 18-4 12-20 14" fill="none" stroke={p.dark} strokeLinecap="round" strokeWidth="6" />
      <path d="M26 12h48v26q0 26-24 30-24-4-24-30z" fill={p.main} /><path d="M26 12h20v56q-20-6-20-30z" fill={p.light} opacity=".7" /><path d="M74 12h-12v54q12-6 12-28z" fill={p.dark} opacity=".5" />
      <rect fill={p.dark} height="12" rx="3" width="10" x="45" y="66" />{star(50, 38, 13, p.gem)}</>);
    case 1: return (<>
      {star(50, 42, 38, p.dark)}{star(50, 42, 33, p.main)}{star(50, 42, 22, p.light)}<circle cx="50" cy="42" fill={p.gem} r="6" />
      <rect fill={p.dark} height="16" rx="3" width="9" x="45.500" y="68" /></>);
    case 2: return (<>
      <path d="M50 8 82 19v26q0 24-32 36Q18 69 18 45V19z" fill={p.dark} /><path d="M50 14 76 23v22q0 19-26 30-26-11-26-30V23z" fill={p.main} /><path d="M50 14 24 23v22q0 19 26 30z" fill={p.light} opacity=".6" />
      <circle cx="46" cy="44" fill={p.gem} r="13" /><circle cx="52" cy="40" fill={p.main} r="11" /></>);
    case 3: return (<>
      <path d="M16 70 12 24l24 18 14-26 14 26 24-18-4 46z" fill={p.main} /><path d="M16 70 12 24l24 18 8 26z" fill={p.light} opacity=".6" /><path d="M16 70h68v10H16z" fill={p.dark} />
      <circle cx="12" cy="22" fill={p.gem} r="5" /><circle cx="50" cy="14" fill={p.gem} r="5.500" /><circle cx="88" cy="22" fill={p.gem} r="5" /><circle cx="50" cy="56" fill={p.gem} r="6" /></>);
    case 4: return (<>
      <path d="M28 14h44l16 24-38 46L12 38z" fill={p.dark} /><path d="M30 18h40l13 20-33 40-33-40z" fill={p.main} />
      <path d="M30 18h40l-8 20H38z" fill={p.light} /><path d="M17 38h66L50 78z" fill={p.dark} opacity=".35" /><path d="M38 38 50 78 30 38zM62 38 50 78 70 38z" fill={p.light} opacity=".45" /><circle cx="50" cy="28" fill={p.gem} opacity=".9" r="3.500" /></>);
    case 5: return (<>
      <path d="M40 14q10-12 20 0" fill="none" stroke={p.dark} strokeLinecap="round" strokeWidth="4" /><path d="M30 28 38 16h24l8 12z" fill={p.dark} />
      <rect fill={p.main} height="46" rx="10" width="48" x="26" y="26" /><rect fill={p.gem} height="30" rx="7" width="30" x="35" y="33" /><ellipse cx="50" cy="52" fill="#fff" opacity=".55" rx="6" ry="10" />
      <rect fill={p.light} height="46" opacity=".5" rx="4" width="5" x="29" y="26" /><path d="M26 72h48l-6 10H32z" fill={p.dark} /></>);
    case 6: return (<>
      <path d="M50 26Q30 14 8 22v52q22-6 42 6 20-12 42-6V22Q70 14 50 26z" fill={p.dark} /><path d="M50 28Q32 18 14 25v44q20-4 36 6z" fill={p.light} /><path d="M50 28Q68 18 86 25v44q-20-4-36 6z" fill={p.main} />
      <path d="M22 36q14-2 24 4M22 46q14-2 24 4M22 56q14-2 24 4M78 36q-14-2-24 4M78 46q-14-2-24 4" fill="none" stroke={p.dark} strokeLinecap="round" strokeWidth="2" opacity=".55" />{star(50, 12, 9, p.gem)}</>);
    case 7: return (<>
      <path d="M64 8A38 38 0 1 0 88 62 31 31 0 1 1 64 8z" fill={p.dark} /><path d="M62 14A32 32 0 1 0 82 62 26 26 0 1 1 62 14z" fill={p.main} /><path d="M60 18A28 28 0 0 0 30 64 24 24 0 0 1 60 18z" fill={p.light} opacity=".7" />
      {star(74, 30, 11, p.gem)}</>);
    case 8: return (<>
      <path d="M30 6h14l8 30-14 6zM70 6H56l-8 30 14 6z" fill={p.dark} /><path d="M34 6h8l8 28-8 3z" fill={p.light} opacity=".6" />
      <circle cx="50" cy="56" fill={p.dark} r="31" /><circle cx="50" cy="56" fill={p.main} r="26" /><circle cx="50" cy="56" fill="none" r="19" stroke={p.light} strokeWidth="2.500" />{star(50, 56, 14, p.gem)}</>);
    default: return (<>
      <path d="M50 4q20 18 14 34-4 8-14 12-10-4-14-12Q30 22 50 4z" fill={p.gem} /><path d="M50 18q10 10 6 20-2 5-6 7-4-2-6-7-4-10 6-20z" fill="#fff" opacity=".7" />
      <path d="M26 46h48l-6 18H32z" fill={p.main} /><path d="M26 46h20l-6 18h-8z" fill={p.light} opacity=".6" /><rect fill={p.dark} height="22" rx="4" width="10" x="45" y="62" /></>);
  }
}

export function TrophyArt({ no, locked = false, size = 120 }: { no: number; locked?: boolean; size?: number }) {
  const { shape, tier } = trophySpec(no);
  const p = locked ? { main: "#b9b2cc", light: "#d9d4e6", dark: "#8f88a8", gem: "#e6e1f0" } : PALETTES[tier];
  return (
    <svg aria-hidden="true" className={`trophy-art${locked ? " is-locked" : ""}`} height={size} viewBox="0 0 100 124" width={(size * 100) / 124}>
      <ellipse cx="50" cy="118" fill="#2a1740" opacity=".14" rx="32" ry="4.500" />
      <g transform="translate(0 2)"><Shape p={p} shape={shape} /></g>
      <rect fill={locked ? "#8f88a8" : p.dark} height="16" rx="4" width="56" x="22" y="90" />
      <rect fill={locked ? "#d9d4e6" : p.light} height="11" rx="3" width="48" x="26" y="92" />
      <text fill={locked ? "#6d5f8f" : p.dark} fontFamily="Plus Jakarta Sans Variable, sans-serif" fontSize="10" fontWeight="800" textAnchor="middle" x="50" y="100.500">{no}</text>
      {locked && <g transform="translate(36 36)"><rect fill="#6d5f8f" height="18" rx="4" width="28" y="10" /><path d="M6 10V6a8 8 0 0 1 16 0v4" fill="none" stroke="#6d5f8f" strokeWidth="4" /><circle cx="14" cy="19" fill="#fff" r="2.500" /></g>}
    </svg>
  );
}
