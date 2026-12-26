import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AYALUNA — A Little Journey Through the Qur'an",
    short_name: "AYALUNA",
    description: "Belajar menghafal surat pendek: satu ayat, satu langkah.",
    start_url: "/",
    display: "standalone",
    background_color: "#e9defc",
    theme_color: "#7c4dcc",
    icons: [
      { src: "/ayaluna-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/ayaluna-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
