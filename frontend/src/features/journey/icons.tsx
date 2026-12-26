import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
  pause: <><rect x="6.5" y="5" width="4" height="14" fill="currentColor" /><rect x="13.5" y="5" width="4" height="14" fill="currentColor" /></>,
  replay: <><path d="M5 12a7 7 0 1 0 2.2-5.1" /><path d="M4 4v4.5h4.5" /></>,
  repeat: <><path d="M4 11V9a3 3 0 0 1 3-3h11" /><path d="m15 3 3 3-3 3" /><path d="M20 13v2a3 3 0 0 1-3 3H6" /><path d="m9 21-3-3 3-3" /></>,
  next: <><path d="M6 5.5v13l9-6.5z" fill="currentColor" /><path d="M18 5v14" /></>,
  prev: <><path d="M18 5.5v13L9 12z" fill="currentColor" /><path d="M6 5v14" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" fillOpacity=".25" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  step: <path d="M5 18h5v-5h5V8h4" />,
  star: <path d="m12 3.2 2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6 6.7 19.5l1.1-5.9L3.4 9.5l6-.8z" fill="currentColor" fillOpacity=".3" />,
  sound: <><path d="M4 10v4h4l5 4V6l-5 4z" fill="currentColor" fillOpacity=".25" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.500a8 8 0 0 1 0 11" /></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="currentColor" fillOpacity=".25" /><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8" /></>,
  home: <><path d="M3.5 10.8 12 3.8l8.5 7v9a1.4 1.4 0 0 1-1.4 1.4H4.9a1.4 1.4 0 0 1-1.4-1.4z" fill="currentColor" fillOpacity=".22" /><path d="M9.5 21v-6.5h5V21" /></>,
  list: <><rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fillOpacity=".22" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  info: <><circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity=".22" /><path d="M12 11v5" /><circle cx="12" cy="7.800" r=".9" fill="currentColor" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800" /></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  book: <><path d="M3 6q4.500-1.500 9 1 4.500-2.500 9-1v13q-4.500-1.500-9 1-4.500-2.500-9-1z" fill="currentColor" fillOpacity=".25" /><path d="M12 7v13" /></>,
  motion: <><path d="M3 12h4l2-6 4 12 2-6h6" /></>,
};

export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width={size}>
      {paths[name]}
    </svg>
  );
}
