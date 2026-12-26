import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/amiri-quran/arabic-400.css";
import "./globals.css";
import "./ayaluna.css";
import "./theme.css";
import { Scenery } from "@/components/Scenery";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";

export const metadata: Metadata = {
  title: "AYALUNA | A Little Journey Through the Qur'an",
  description: "Satu Ayat, Satu Langkah, Menuju Hafalan Terbaik. Belajar menghafal surat pendek untuk anak SD.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#dca760",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body><Scenery /><ServiceWorkerRegistration />{children}</body>
    </html>
  );
}
