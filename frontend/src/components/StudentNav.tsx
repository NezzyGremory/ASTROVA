"use client";

export type StudentSection = "home" | "explore" | "lab" | "progress" | "collection" | "profile";

const items: Array<{ id: StudentSection; label: string; icon: string }> = [
  { id: "home", label: "Beranda", icon: "M3.5 10.5 12 3.8l8.5 6.7v9.2a1.3 1.3 0 0 1-1.3 1.3H4.8a1.3 1.3 0 0 1-1.3-1.3z M9 21v-7h6v7" },
  { id: "explore", label: "Jelajah", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M15.8 8.2l-2.1 5.5-5.5 2.1 2.1-5.5z" },
  { id: "lab", label: "Lab", icon: "M9 3h6M10 3v6l-5.2 9a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9V3M7 15h10" },
  { id: "progress", label: "Progres", icon: "M4 19V5m0 14h16M8 15v-4m4 4V7m4 8V9" },
  { id: "collection", label: "Koleksi", icon: "M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z M4.5 7.8l7.5 4.3 7.5-4.3M12 12v8" },
  { id: "profile", label: "Profil", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4.5 20a7.5 7.5 0 0 1 15 0" },
];

export function StudentNav({ active, onSelect, className = "" }: { active: StudentSection; onSelect: (section: StudentSection) => void; className?: string }) {
  return (
    <nav aria-label="Navigasi siswa" className={`student-nav ${className}`}>
      {items.map((item) => (
        <button
          aria-current={active === item.id ? "page" : undefined}
          className="student-nav-item"
          key={item.id}
          onClick={() => onSelect(item.id)}
          type="button"
        >
          <svg aria-hidden="true" fill="none" height="22" viewBox="0 0 24 24" width="22">
            <path d={item.icon} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          </svg>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
