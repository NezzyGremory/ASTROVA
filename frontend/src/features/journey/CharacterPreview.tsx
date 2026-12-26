"use client";
import { useEffect, useRef } from "react";
import { buildCharacter, CHAR_K, SPRITE_H, SPRITE_W } from "./character";

export function CharacterPreview({ scale = 8 }: { scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) ctx.drawImage(buildCharacter().happy[0], 0, 0); }, []);
  return <canvas aria-hidden="true" className="character-preview" height={SPRITE_H * CHAR_K} ref={ref} style={{ width: SPRITE_W * scale, height: SPRITE_H * scale }} width={SPRITE_W * CHAR_K} />;
}
