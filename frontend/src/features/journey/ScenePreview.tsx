"use client";
import { useEffect, useRef } from "react";
import { buildCharacter, SPRITE_H, SPRITE_W } from "./character";
import { DOOR, STAGE_COUNT, VIEW_H, doorFront, surfaceY, landing } from "./geometry";
import { Pix } from "./pixel";
import { renderScene } from "./scene";

const FROM = landing(STAGE_COUNT).x - 152, WIDTH = 440;

// Potongan statis perjalanan (tangga akhir dan rumah pohon) untuk halaman depan.
export function ScenePreview() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const layers = renderScene(), kids = buildCharacter(), out = new Pix(WIDTH, VIEW_H, 2);
    for (const k of ["sky", "far", "mid", "back", "main"] as const) out.draw(layers[k], -FROM, 0);
    out.draw(layers.doorOpen, DOOR.x - FROM, DOOR.y);
    out.ctx.drawImage(kids.complete[0], doorFront - 22 - SPRITE_W / 2 - FROM, surfaceY(doorFront - 22) - SPRITE_H, SPRITE_W, SPRITE_H);
    out.ctx.drawImage(kids.idle[0], landing(STAGE_COUNT).x - SPRITE_W / 2 - FROM, landing(STAGE_COUNT).y - SPRITE_H, SPRITE_W, SPRITE_H);
    out.draw(layers.canopy, -FROM, 0);
    out.draw(layers.front, -FROM, 0);
    canvas.getContext("2d")!.drawImage(out.canvas, 0, 0);
  }, []);
  return <canvas aria-hidden="true" className="scene-preview" height={VIEW_H * 2} ref={ref} width={WIDTH * 2} />;
}
