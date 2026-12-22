import type { AvatarConfig } from "@/types/api";

export const itemSwatch: Record<string, string> = {
  "hair-comet": "#5B3A9E", "hair-orbit": "#241443", "hair-puff": "#7A4A2E",
  "outfit-starter": "#7B2FF7", "outfit-garden": "#2FBF71", "outfit-lab": "#FFFFFF",
  "shoes-starter": "#241443", "shoes-orbit": "#FF4FB4",
  "accessory-none": "#F7F5FC", "topi-penjelajah": "#FFD93D", "kacamata-lab": "#241443",
};

// Warna avatar dipakai bersama oleh model 3D dan gambar 2D cadangan agar keduanya selalu sama.
export const avatarLook = (config: AvatarConfig) => {
  const hair = ({ "hair-comet": "#5B3A9E", "hair-orbit": "#241443", "hair-puff": "#7A4A2E" } as Record<string, string>)[config.hair] ?? "#5B3A9E";
  const outfit = ({
    "outfit-starter": { body: "#7B2FF7", trim: "#FFC9E8" },
    "outfit-garden": { body: "#2FBF71", trim: "#FFC9E8" },
    "outfit-lab": { body: "#FFFFFF", trim: "#7B2FF7" },
  } as Record<string, { body: string; trim: string }>)[config.outfit] ?? { body: "#7B2FF7", trim: "#FFC9E8" };
  const shoes = config.shoes === "shoes-orbit" ? { body: "#FF4FB4", sole: "#FFFFFF" } : { body: "#241443", sole: "#FFC9E8" };
  return { skin: "#FFCDA2", pants: "#3B2A66", ink: "#241443", hair, outfit, shoes };
};
