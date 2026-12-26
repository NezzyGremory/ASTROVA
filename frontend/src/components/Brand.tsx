// Logo: bulan sabit (Luna) di atas tiga anak tangga (satu langkah demi satu langkah) dengan tunas hijau di puncak.
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg aria-hidden="true" className="logo-mark" height={size} viewBox="0 0 64 64" width={size}>
      <rect fill="#4a2a1e" height="64" rx="18" width="64" />
      <circle cx="27" cy="25" fill="#f2a23a" r="14" />
      <circle cx="33" cy="21" fill="#4a2a1e" r="12" />
      <rect fill="#fff8ee" height="9" rx="2" width="13" x="10" y="45" />
      <rect fill="#fff8ee" height="15" rx="2" width="13" x="25" y="39" />
      <rect fill="#fff8ee" height="21" rx="2" width="13" x="40" y="33" />
      <path d="M46.500 31c-5-1-6.500-5-5.500-9 4 0 7 2.500 5.500 9z" fill="#4fb04f" />
      <path d="M47 31c1-5 4-7 8-6.500-.500 4-3 6.500-8 6.500z" fill="#7fd07a" />
    </svg>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <div className={`brand-lockup${light ? " brand-lockup-light" : ""}`}>
      <LogoMark />
      <span className="brand-wordmark">
        <strong>AYALUNA</strong>
        <small>A Little Journey Through the Qur&apos;an</small>
      </span>
    </div>
  );
}
