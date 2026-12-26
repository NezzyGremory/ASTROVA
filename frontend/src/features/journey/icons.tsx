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
  motion: <><path d="M3 12h4l2-6 4 12 2-6h6" /></>,
};

export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width={size}>
      {paths[name]}
    </svg>
  );
}
