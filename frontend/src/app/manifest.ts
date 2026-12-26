import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AYALUNA — A Little Journey Through the Qur'an",
    short_name: "AYALUNA",
    description: "Belajar menghafal surat pendek: satu ayat, satu langkah.",
    start_url: "/",
    display: "standalone",
    background_color: "#dca760",
    theme_color: "#8c4f3d",
    icons: [
      { src: "/ayaluna-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/ayaluna-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
