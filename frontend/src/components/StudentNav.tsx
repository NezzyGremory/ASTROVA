"use client";

import type { ReactNode } from "react";

export type StudentSection = "home" | "about";

const items: Array<{ id: StudentSection; label: string; icon: ReactNode }> = [
  { id: "home", label: "Perjalanan", icon: <><path d="M3.5 10.8 12 3.8l8.5 7v9a1.4 1.4 0 0 1-1.4 1.4H4.9a1.4 1.4 0 0 1-1.4-1.4z" fill="currentColor" fillOpacity=".22" /><path d="M9.5 21v-6.5h5V21" /></> },
  { id: "about", label: "Tentang", icon: <><circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity=".22" /><path d="M12 11v5" /><circle cx="12" cy="7.800" r=".9" fill="currentColor" /></> },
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
