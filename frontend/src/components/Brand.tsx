export function Brand({ light = false }: { light?: boolean }) {
  return (
    <div className={`brand-lockup${light ? " brand-lockup-light" : ""}`}>
      <span className="brand-symbol" aria-hidden="true">A</span>
      <span className="brand-wordmark">
        <strong>ASTROVA</strong>
        <small>A Universe of Discovery</small>
      </span>
    </div>
  );
}
