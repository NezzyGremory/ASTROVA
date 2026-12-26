"use client";
import { useEffect, useState } from "react";

const KEY = "ayaluna-reduce-motion";

// Pilihan pengguna ("1"/"0") menang atas pengaturan sistem prefers-reduced-motion.
export function useReducedMotion(): [boolean, (value: boolean) => void] {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem(KEY); } catch { /* penyimpanan dinonaktifkan */ }
    setReduced(stored === null ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : stored === "1");
  }, []);
  const update = (value: boolean) => {
    setReduced(value);
    try { localStorage.setItem(KEY, value ? "1" : "0"); } catch { /* abaikan */ }
  };
  return [reduced, update];
}
