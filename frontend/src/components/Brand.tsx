// Logo: bulan sabit dan bintang di atas mushaf terbuka (satu ayat, satu langkah).
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg aria-hidden="true" className="logo-mark" height={size} viewBox="0 0 64 64" width={size}>
      <circle cx="30" cy="22" fill="#ffc83d" r="14" />
      <circle cx="36" cy="18" fill="#fff" r="12" />
      <path d="m47 8 1.800 4.200L53 14l-4.200 1.800L47 20l-1.800-4.200L41 14l4.200-1.800z" fill="#ffc83d" />
      <path d="M6 36q13-5 26 3 13-8 26-3v18q-13-5-26 3-13-8-26-3z" fill="#7c4dcc" />
      <path d="M10 38q11-3 22 4 11-7 22-4v12q-11-3-22 4-11-7-22-4z" fill="#f3ecff" />
      <path d="M32 42v14" stroke="#4b2a99" strokeWidth="2" />
      <path d="M15 44q6-1 12 2M15 48q6-1 12 2M37 46q6-3 12-2M37 50q6-3 12-2" fill="none" stroke="#b9a3ec" strokeLinecap="round" strokeWidth="1.600" />
    </svg>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <div className={`brand-lockup${light ? " brand-lockup-light" : ""}`}>
      <LogoMark />
      <span className="brand-wordmark">
        <strong>AYALUNA</strong>
        <small>Satu Ayat, Satu Langkah, Menuju Hafalan Terbaik</small>
      </span>
    </div>
  );
}
