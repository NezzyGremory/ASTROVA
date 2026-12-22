"use client";

import type { ReactNode } from "react";

export type StudentSection = "home" | "explore" | "collection" | "profile";

const items: Array<{ id: StudentSection; label: string; icon: ReactNode }> = [
  { id: "home", label: "Beranda", icon: <><path d="M3.5 10.8 12 3.8l8.5 7v9a1.4 1.4 0 0 1-1.4 1.4H4.9a1.4 1.4 0 0 1-1.4-1.4z" fill="currentColor" fillOpacity=".22" /><path d="M9.5 21v-6.5h5V21" /></> },
  { id: "explore", label: "Jelajah", icon: <><circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity=".22" /><path d="m15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5z" fill="currentColor" /></> },
  { id: "collection", label: "Koleksi", icon: <path d="m12 3.2 2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.600 6.700 19.500l1.100-5.900L3.400 9.500l6-.8z" fill="currentColor" fillOpacity=".28" /> },
  { id: "profile", label: "Profil", icon: <><circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity=".22" /><circle cx="9" cy="10" r=".9" fill="currentColor" /><circle cx="15" cy="10" r=".9" fill="currentColor" /><path d="M8 14.300c1 1.600 2.400 2.300 4 2.300s3-.7 4-2.300" /></> },
];

export function StudentNav({ active, onSelect, className = "" }: { active: StudentSection; onSelect: (section: StudentSection) => void; className?: string }) {
  return (
    <nav aria-label="Navigasi siswa" className={`student-nav ${className}`}>
      {items.map((item) => (
        <button
          aria-current={active === item.id ? "page" : undefined}
          className={`student-nav-item nav-${item.id}`}
          key={item.id}
          onClick={() => onSelect(item.id)}
          type="button"
        >
          <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24">{item.icon}</svg>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
