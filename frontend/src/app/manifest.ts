import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ASTROVA — A Universe of Discovery",
    short_name: "ASTROVA",
    description: "Jelajahi sains melalui quest dan eksperimen interaktif.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#7139C8",
    icons: [
      { src: "/astrova-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/astrova-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
