"use client";

import { Icon } from "@/features/journey/icons";

export type StudentSection = "home" | "collection" | "surah" | "about" | "settings";

const items: Array<{ id: StudentSection; label: string; icon: "home" | "trophy" | "list" | "info" | "gear" }> = [
  { id: "home", label: "Beranda", icon: "home" },
  { id: "collection", label: "Koleksi", icon: "trophy" },
  { id: "surah", label: "Daftar Surah", icon: "list" },
  { id: "about", label: "Tentang", icon: "info" },
  { id: "settings", label: "Pengaturan", icon: "gear" },
];

export function StudentNav({ active, onSelect, className = "" }: { active: StudentSection; onSelect: (section: StudentSection) => void; className?: string }) {
  return (
    <nav aria-label="Navigasi siswa" className={`student-nav ${className}`}>
      {items.map((item) => (
        <button aria-current={active === item.id ? "page" : undefined} className="student-nav-item" key={item.id} onClick={() => onSelect(item.id)} type="button">
          <Icon name={item.icon} size={24} /><span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
