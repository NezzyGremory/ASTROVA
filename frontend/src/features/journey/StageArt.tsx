// Kartu surah: ilustrasi datar dengan warna bergilir per tahap.
const TONES = [["#8a5fdc", "#6a3fb8"], ["#5a8ee0", "#3f6fc0"], ["#b07ae8", "#8a52c8"], ["#6a7ce0", "#4b5cc0"], ["#c58be8", "#9f62c8"]];

export function StageArt({ no, arabic }: { no: number; arabic: string }) {
  const [bg, dark] = TONES[(no - 1) % TONES.length], kind = no % 3;
  return (
    <svg aria-hidden="true" className="stage-art" viewBox="0 0 100 100">
      <rect fill={bg} height="100" width="100" />
      {kind === 1 ? <circle cx="76" cy="24" fill="#fff8ee" r="10" /> : kind === 2 ? <><circle cx="74" cy="24" fill="#fff8ee" r="11" /><circle cx="79" cy="21" fill={bg} r="9" /></> : <circle cx="26" cy="22" fill="#fff8ee" opacity=".9" r="9" />}
      <ellipse cx="22" cy="104" fill={dark} rx="58" ry="40" />
      <ellipse cx="84" cy="108" fill="#fff8ee" fillOpacity=".28" rx="50" ry="36" />
      <rect fill="#2b1b4d" height="16" rx="2" width="5" x={kind === 0 ? 70 : 20} y="58" />
      <circle cx={kind === 0 ? 72.500 : 22.500} cy="54" fill="#2f7d3a" r="12" />
      <circle cx={kind === 0 ? 68 : 18} cy="52" fill="#4fb04f" r="8" />
      <text fill="#fff8ee" fontFamily="'Amiri Quran', serif" fontSize="19" textAnchor="middle" x="50" y="90">{arabic}</text>
    </svg>
  );
}
