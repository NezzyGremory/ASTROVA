// Latar kartun penuh layar: langit berlapis, matahari tersenyum, awan, burung, balon udara, bukit, pohon, bunga, dan kupu-kupu.
// Murni SVG + animasi CSS (tanpa gradient); semua gerak mati bila pengguna memilih gerak dikurangi.
const CLOUD = "M20 44a16 16 0 0 1 4-31 22 22 0 0 1 42-4 18 18 0 0 1 30 10 14 14 0 0 1 4 25z";

function Tree({ x, y, s = 1, tone = 0 }: { x: number; y: number; s?: number; tone?: number }) {
  const dark = ["#2f8f4a", "#3a9a52", "#287a45"][tone % 3], mid = ["#46b862", "#52c26a", "#3da35a"][tone % 3], hi = ["#7fdc8a", "#8fe49a", "#6fd07f"][tone % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="sc-sway" style={{ animationDelay: `${-x / 90}s` }}>
        <rect fill="#8a5634" height="46" rx="5" stroke="#4a2a1e" strokeWidth="3" width="12" x="-6" y="-46" />
        <circle cx="-18" cy="-58" fill={dark} r="24" stroke="#245c3c" strokeWidth="3" />
        <circle cx="18" cy="-58" fill={dark} r="24" stroke="#245c3c" strokeWidth="3" />
        <circle cx="0" cy="-76" fill={mid} r="28" stroke="#245c3c" strokeWidth="3" />
        <circle cx="-8" cy="-84" fill={hi} r="11" opacity=".85" />
        <circle cx="-22" cy="-62" fill={mid} r="8" opacity=".8" />
      </g>
    </g>
  );
}

function Flower({ x, y, c, d }: { x: number; y: number; c: string; d: number }) {
  return (
    <g className="sc-flower" style={{ animationDelay: `${d}s` }} transform={`translate(${x} ${y})`}>
      <path d="M0 0v-16" stroke="#2f8f4a" strokeLinecap="round" strokeWidth="3" />
      {[0, 72, 144, 216, 288].map((a) => <circle cx={Math.cos((a * Math.PI) / 180) * 6} cy={-18 + Math.sin((a * Math.PI) / 180) * 6} fill={c} key={a} r="4.500" />)}
      <circle cx="0" cy="-18" fill="#ffe38a" r="3.500" />
    </g>
  );
}

export function Scenery() {
  return (
    <div aria-hidden="true" className="scenery">
      <svg preserveAspectRatio="xMidYMax slice" viewBox="0 0 1440 900">
        <rect fill="#74c6f1" height="900" width="1440" />
        <path d="M0 300Q360 250 720 300T1440 300V900H0z" fill="#93d5f5" />
        <path d="M0 470Q360 420 720 470T1440 470V900H0z" fill="#b4e3f8" />
        <path d="M0 610Q360 570 720 610T1440 610V900H0z" fill="#d3f0fb" />

        <g className="sc-sun" transform="translate(1170 160)">
          <g className="sc-rays">{Array.from({ length: 14 }, (_, i) => <rect fill="#ffe38a" height="44" key={i} opacity=".75" rx="7" transform={`rotate(${i * (360 / 14)}) translate(0 -112)`} width="14" x="-7" />)}</g>
          <circle fill="#fff3b8" opacity=".5" r="88" />
          <circle fill="#ffd45a" r="64" stroke="#f0a82a" strokeWidth="5" />
          <circle cx="-22" cy="-8" fill="#4a2a1e" r="6" /><circle cx="22" cy="-8" fill="#4a2a1e" r="6" />
          <circle cx="-20" cy="-10" fill="#fff" r="2" /><circle cx="24" cy="-10" fill="#fff" r="2" />
          <ellipse cx="-38" cy="12" fill="#ff9f7a" opacity=".7" rx="10" ry="6" /><ellipse cx="38" cy="12" fill="#ff9f7a" opacity=".7" rx="10" ry="6" />
          <path d="M-18 14q18 20 36 0" fill="none" stroke="#4a2a1e" strokeLinecap="round" strokeWidth="5" />
        </g>

        {[{ y: 120, s: 2.2, d: 0, t: 70 }, { y: 250, s: 1.5, d: -25, t: 95 }, { y: 70, s: 1.2, d: -50, t: 120 }, { y: 380, s: 1.8, d: -12, t: 80 }].map((c, i) => (
          <g className="sc-cloud" key={i} style={{ animationDelay: `${c.d}s`, animationDuration: `${c.t}s` }}>
            <g transform={`translate(0 ${c.y}) scale(${c.s})`}>
              <path d={CLOUD} fill="#fff" stroke="#d3e9f7" strokeWidth="2" />
              <path d="M24 44h72q4-8-6-12-14 12-66 12z" fill="#e3f2fc" />
            </g>
          </g>
        ))}

        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${150 + i * 55})`}>
            <g className="sc-bird" style={{ animationDelay: `${-i * 9}s` }}>
              <g className="sc-flap" style={{ animationDelay: `${i * 0.15}s` }}><path d="M0 0q10-14 20 0q10-14 20 0" fill="none" stroke="#4a2a1e" strokeLinecap="round" strokeWidth="3.500" /></g>
            </g>
          </g>
        ))}

        <g className="sc-balloon">
          <g transform="translate(330 250)">
            <ellipse cx="0" cy="0" fill="#c2674a" rx="46" ry="56" stroke="#4a2a1e" strokeWidth="4" />
            <path d="M-46 0Q-46-56 0-56Q-20-30-18 0Q-20 30 0 56Q-46 56-46 0z" fill="#f2a23a" />
            <path d="M46 0Q46-56 0-56Q20-30 18 0Q20 30 0 56Q46 56 46 0z" fill="#f2a23a" />
            <ellipse cx="-16" cy="-24" fill="#fff" opacity=".35" rx="7" ry="14" />
            <path d="M-18 58l-9 22M18 58l9 22" stroke="#4a2a1e" strokeWidth="3" />
            <rect fill="#b9794a" height="20" rx="5" stroke="#4a2a1e" strokeWidth="3.500" width="40" x="-20" y="78" />
          </g>
        </g>

        <path d="M0 640Q200 560 430 620T850 610T1250 580T1440 620V900H0z" fill="#a9dfb0" />
        <path d="M0 640Q200 560 430 620T850 610T1250 580T1440 620" fill="none" stroke="#c8ecce" strokeWidth="5" />
        <g transform="translate(250 600)">
          <rect fill="#f6e8d6" height="30" rx="4" stroke="#b99a82" strokeWidth="2.500" width="84" x="0" y="-30" />
          <path d="M14-30a28 26 0 0 1 56 0z" fill="#6fb7a0" stroke="#3f8573" strokeWidth="2.500" />
          <rect fill="#f6e8d6" height="78" rx="3" stroke="#b99a82" strokeWidth="2.500" width="14" x="94" y="-78" />
          <path d="M92-78l9-20 9 20z" fill="#6fb7a0" stroke="#3f8573" strokeWidth="2.500" />
          <circle cx="101" cy="-104" fill="#f2a23a" r="4" />
          <rect fill="#8c6a55" height="20" rx="10" width="18" x="33" y="-20" />
        </g>
        <path d="M0 730Q260 650 540 720T1060 700T1440 730V900H0z" fill="#77c783" />
        <path d="M0 730Q260 650 540 720T1060 700T1440 730" fill="none" stroke="#9ce0a6" strokeWidth="6" />
        <Tree s={1.1} tone={0} x={150} y={730} /><Tree s={0.85} tone={1} x={470} y={745} /><Tree s={1.2} tone={2} x={930} y={725} /><Tree s={0.9} tone={0} x={1290} y={735} />
        <path d="M0 820Q300 760 660 815T1260 800T1440 820V900H0z" fill="#4fae5e" />
        <path d="M0 820Q300 760 660 815T1260 800T1440 820" fill="none" stroke="#7fd68b" strokeWidth="7" />
        <path d="M0 880Q360 840 720 880T1440 880V900H0z" fill="#3f9a4e" />
        {[[80, 840, "#ff8fb8"], [210, 850, "#ffd93d"], [360, 835, "#fff"], [560, 850, "#ff9f5a"], [760, 845, "#ff8fb8"], [980, 838, "#ffd93d"], [1150, 850, "#fff"], [1320, 842, "#ff9f5a"]].map(([x, y, c], i) => <Flower c={c as string} d={i * 0.35} key={i} x={x as number} y={y as number} />)}

        {[0, 1].map((i) => (
          <g className="sc-butterfly" key={i} style={{ animationDelay: `${-i * 11}s` }}>
            <g className="sc-wings" style={{ animationDelay: `${i * 0.2}s` }}>
              <ellipse cx="-7" cy="0" fill={i ? "#ff8fb8" : "#ffb84d"} rx="8" ry="6" stroke="#4a2a1e" strokeWidth="1.500" /><ellipse cx="7" cy="0" fill={i ? "#ff8fb8" : "#ffb84d"} rx="8" ry="6" stroke="#4a2a1e" strokeWidth="1.500" />
            </g>
            <rect fill="#4a2a1e" height="10" rx="1.500" width="3" x="-1.500" y="-5" />
          </g>
        ))}
      </svg>
    </div>
  );
}
