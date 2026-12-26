// Ilustrasi anak berhijab duduk membaca mushaf: bergoyang pelan, mulut bergerak, mata berkedip, halaman berbalik, cahaya dan kilau naik.
// Halaman hanya berisi hiasan garis; tidak ada teks Al-Qur'an yang digambar.
const PAGE_LINES = [212, 220, 228, 236];

function Page({ side }: { side: "l" | "r" }) {
  const x0 = side === "l" ? 104 : 162, x1 = side === "l" ? 158 : 216;
  const poly = side === "l" ? "104,206 158,200 158,248 104,252" : "162,200 216,206 216,252 162,248";
  return (
    <>
      <polygon fill="#fffdf6" points={poly} stroke="#d9b36a" strokeWidth="1.6" />
      <circle cx={(x0 + x1) / 2} cy="209" fill="none" r="3.2" stroke="#d9b36a" strokeWidth="1.2" />
      {PAGE_LINES.map((y) => <path d={`M${x0 + 8} ${y + (side === "l" ? 0 : 1.5)}h${x1 - x0 - 16}`} key={y} stroke="#c9a15a" strokeLinecap="round" strokeWidth="1.8" />)}
    </>
  );
}

export function ReadingKid() {
  return (
    <svg aria-hidden="true" className="reading-kid" viewBox="0 0 320 300">
      <g className="rk-rays">{Array.from({ length: 12 }, (_, i) => <polygon fill="#ffd35c" key={i} points="160,226 150,-40 170,-40" transform={`rotate(${i * 30} 160 226)`} />)}</g>
      <circle className="rk-glow" cx="160" cy="224" fill="#ffd35c" r="78" />
      <ellipse cx="160" cy="272" fill="#c2674a" rx="124" ry="20" stroke="#4a2a1e" strokeWidth="2.4" />
      <ellipse cx="160" cy="268" fill="#e58f6e" rx="108" ry="12" />
      <g className="rk-body">
        <ellipse cx="160" cy="250" fill="#3f8bc4" rx="86" ry="26" stroke="#4a2a1e" strokeWidth="2.4" />
        <path d="M124 176q-16 36-18 76h108q-2-40-18-76z" fill="#4aa3df" stroke="#4a2a1e" strokeLinejoin="round" strokeWidth="2.4" />
        <path d="M128 182q-6 22-8 44" fill="none" stroke="#7cc2ee" strokeLinecap="round" strokeWidth="5" />
        <path d="M118 150q-14 30-16 46q58 26 116 0q-2-16-16-46z" fill="#e98a9a" stroke="#4a2a1e" strokeLinejoin="round" strokeWidth="2.4" />
        <path d="M122 160q-6 14-8 26" fill="none" stroke="#f6b6c1" strokeLinecap="round" strokeWidth="4" />
        {/* mushaf */}
        <polygon fill="#5a3825" points="98,204 160,196 222,204 222,258 160,252 98,258" stroke="#4a2a1e" strokeLinejoin="round" strokeWidth="2.4" />
        <Page side="l" /><Page side="r" />
        <g className="rk-flip"><Page side="r" /></g>
        <line stroke="#b9945a" strokeWidth="2" x1="160" x2="160" y1="198" y2="250" />
        {/* lengan dan tangan */}
        <path d="M130 184q-24 20-16 50" fill="none" stroke="#4a2a1e" strokeLinecap="round" strokeWidth="19" />
        <path d="M130 184q-24 20-16 50" fill="none" stroke="#4aa3df" strokeLinecap="round" strokeWidth="15" />
        <path d="M190 184q24 20 16 50" fill="none" stroke="#4a2a1e" strokeLinecap="round" strokeWidth="19" />
        <path d="M190 184q24 20 16 50" fill="none" stroke="#4aa3df" strokeLinecap="round" strokeWidth="15" />
        <circle cx="114" cy="238" fill="#f7cfa6" r="7.500" stroke="#4a2a1e" strokeWidth="2" />
        <circle cx="206" cy="238" fill="#f7cfa6" r="7.500" stroke="#4a2a1e" strokeWidth="2" />
        <g className="rk-head">
          <ellipse cx="160" cy="118" fill="#e98a9a" rx="54" ry="60" stroke="#4a2a1e" strokeWidth="2.4" />
          <ellipse cx="160" cy="124" fill="#f7cfa6" rx="35" ry="39" stroke="#4a2a1e" strokeWidth="2.2" />
          <path d="M123 104q37-30 74 0" fill="none" stroke="#e98a9a" strokeLinecap="round" strokeWidth="13" />
          <path d="M126 100q34-24 68 0" fill="none" stroke="#f6b6c1" strokeLinecap="round" strokeWidth="3.500" />
          <path d="M139 113q7-4 13 0M168 113q7-4 13 0" fill="none" stroke="#6a3b24" strokeLinecap="round" strokeWidth="2" />
          <g className="rk-eyes">
            <ellipse cx="146" cy="128" fill="#2e1c14" rx="3.600" ry="4.400" /><circle cx="147.200" cy="126.600" fill="#fff" r="1.200" />
            <ellipse cx="174" cy="128" fill="#2e1c14" rx="3.600" ry="4.400" /><circle cx="175.200" cy="126.600" fill="#fff" r="1.200" />
          </g>
          <ellipse cx="139" cy="141" fill="#f08a7a" opacity=".5" rx="6" ry="3.500" /><ellipse cx="181" cy="141" fill="#f08a7a" opacity=".5" rx="6" ry="3.500" />
          <ellipse className="rk-mouth" cx="160" cy="148" fill="#a64b4b" rx="5" ry="3" />
        </g>
      </g>
      {[[96, 190, 0], [224, 176, 1.2], [140, 160, 2.4], [186, 150, 3.4], [118, 205, 4.4], [208, 200, 5.2]].map(([x, y, d]) => (
        <path className="rk-spark" d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2z" fill="#ffe38a" key={`${x}-${y}`} style={{ animationDelay: `${d}s` }} transform={`translate(${x} ${y})`} />
      ))}
    </svg>
  );
}
