// Karakter anak 2D vektor (menghadap kanan): satu kostum, satu proporsi; hanya pose sendi yang berbeda antar bingkai.
import { C, Pix } from "./pixel";

export const SPRITE_W = 20;
export const SPRITE_H = 30;
export const CHAR_K = 8; // kepadatan piksel kanvas karakter
export type AnimName = "idle" | "walk" | "climb" | "happy" | "celebrate" | "complete";
// far/near: sudut kaki (derajat, + = maju); lift: kaki terangkat; armFar/armNear: sudut lengan dari lurus ke bawah (+ = ke depan, 180 = lurus ke atas)
type Pose = { far: number; near: number; farLift?: number; nearLift?: number; armFar: number; armNear: number; bob?: number; jump?: number; blink?: boolean; open?: boolean };
const rest = { far: -5, near: 7, armFar: -8, armNear: 8 };
export const ANIMS: Record<AnimName, { fps: number; frames: Pose[] }> = {
  idle: { fps: 2, frames: [{ ...rest }, { ...rest, blink: true, bob: 0.3 }] },
  walk: { fps: 8, frames: [{ far: -26, near: 26, armFar: 24, armNear: -24 }, { far: -8, near: 10, nearLift: 2, armFar: 8, armNear: -8, bob: 0.8 }, { far: 26, near: -26, armFar: -24, armNear: 24 }, { far: 10, near: -8, farLift: 2, armFar: -8, armNear: 8, bob: 0.8 }] },
  climb: { fps: 7, frames: [{ far: -14, near: 34, nearLift: 3, armFar: 40, armNear: -10 }, { far: -4, near: 14, nearLift: 1, armFar: 20, armNear: 10, bob: 1 }, { far: 34, near: -14, farLift: 3, armFar: -10, armNear: 40 }, { far: 14, near: -4, farLift: 1, armFar: 10, armNear: 20, bob: 1 }] },
  happy: { fps: 4, frames: [{ ...rest, armNear: 150, open: true }, { ...rest, armNear: 125, open: true }] },
  celebrate: { fps: 6, frames: [{ ...rest, armFar: 165, armNear: 165, open: true }, { ...rest, armFar: 150, armNear: 150, open: true, jump: 3, nearLift: 1, farLift: 1 }, { ...rest, armFar: 165, armNear: 165, open: true, jump: 4.5, nearLift: 2, farLift: 2 }, { ...rest, armFar: 150, armNear: 150, open: true, jump: 1.5 }] },
  complete: { fps: 1, frames: [{ ...rest, armFar: 160, armNear: 160, open: true }] },
};

const SKIN = "#f7cfa6", SKIN_D = "#e6b088", HAIR = "#5a3320", HAIR_H = "#7a4a2e", SHIRT = C.roof, SHIRT_D = C.roofDark, PANTS = "#4a6fa5", PANTS_D = "#36557f", SHOE = "#8a5634", PACK = "#e8b06a", PACK_D = "#b9794a";
const OUT = C.outline;

export function drawFrame(g: Pix, pose: Pose) {
  const c = g.ctx, jump = pose.jump ?? 0, bob = pose.bob ?? 0;
  const base = SPRITE_H - 1.2, hipX = 10, hipY = base - 9 - jump - bob, shX = 10.6, shY = hipY - 6;
  const dir = (deg: number): [number, number] => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const limb = (x: number, y: number, len: number, deg: number, lw: number, color: string, outline = true) => {
    const [dx, dy] = dir(deg), ex = x + dx * len, ey = y + dy * len;
    if (outline) g.line(x, y, ex, ey, OUT, lw + 1.1);
    g.line(x, y, ex, ey, color, lw);
    return [ex, ey] as const;
  };
  const leg = (angle: number, lift: number, color: string, shoe: string, off: number) => {
    const [ex, ey] = limb(hipX + off, hipY, 8.2 - lift, angle, 3.1, color);
    g.oval(ex + 1.1, ey + 0.2 - lift * 0.2, 2.6, 1.5, shoe, 0, OUT, 0.7);
  };
  const arm = (angle: number, color: string, hand: string) => {
    const [ex, ey] = limb(shX, shY, 6, 180 - angle, 2.5, color);
    g.disc(ex, ey, 1.5, hand, OUT, 0.6);
  };

  leg(pose.far, pose.farLift ?? 0, PANTS_D, "#6d4126", -1.4);
  arm(pose.armFar, SHIRT_D, SKIN_D);
  // ransel
  g.rr(3.4, shY - 0.8, 4.6, 8.4, 1.8, PACK, OUT, 0.8); g.rr(3.9, shY + 0.1, 1.5, 6, 0.8, PACK_D); g.rr(3.4, shY + 5.2, 4.6, 2.4, 1.2, PACK_D, OUT, 0.5);
  // badan
  g.rr(6.4, shY - 1.2, 8.4, 8.6, 3.2, SHIRT, OUT, 0.9);
  g.rr(6.9, shY + 4.6, 7.4, 2.6, 1.6, SHIRT_D); g.rr(7.2, shY - 0.6, 2.6, 5, 1.3, C.roofHi);
  g.rr(6.5, shY + 6.6, 8.2, 1.7, 0.8, "#f2a23a");
  g.rr(9, shY - 2, 3, 2.4, 1, SKIN_D);
  leg(pose.near, pose.nearLift ?? 0, PANTS, SHOE, 1.7);
  // kepala
  const hx = 10.8, hy = shY - 6.4 - bob * 0.3;
  g.disc(hx, hy, 5.6, SKIN, OUT, 0.9);
  c.save(); c.beginPath(); c.arc(hx, hy, 5.6, 0, Math.PI * 2); c.clip();
  g.poly([[hx + 4.4, hy - 6.5], [hx + 4.8, hy - 2.8], [hx + 2.4, hy - 3.6], [hx + 0.2, hy - 2.4], [hx - 1.8, hy - 0.6], [hx - 2.8, hy + 1.4], [hx - 3.2, hy + 3.6], [hx - 6.5, hy + 3.6], [hx - 6.5, hy - 6.5]], HAIR);
  g.poly([[hx - 1, hy - 6.5], [hx + 3, hy - 5.4], [hx + 0.6, hy - 3.6], [hx - 3, hy - 3]], HAIR_H);
  c.restore();
  c.beginPath(); c.arc(hx, hy, 5.6, 0, Math.PI * 2); c.strokeStyle = OUT; c.lineWidth = 0.9; c.stroke();
  g.disc(hx - 2.2, hy + 1.4, 1.3, SKIN, OUT, 0.6); // telinga
  // wajah
  if (pose.blink) g.line(hx + 1.8, hy + 0.6, hx + 3.4, hy + 0.6, OUT, 0.8);
  else { g.oval(hx + 2.6, hy + 0.5, 0.9, 1.25, C.ink); g.disc(hx + 2.9, hy + 0.1, 0.35, "#fff"); }
  g.alpha(0.55, () => g.oval(hx + 3.2, hy + 2.6, 1.3, 0.8, "#f08a7a"));
  if (pose.open) g.oval(hx + 3.4, hy + 3.5, 1.1, 0.9, "#a64b4b"); else g.curve(hx + 2.4, hy + 3.3, hx + 3.2, hy + 4, hx + 4, hy + 3.2, "#a64b4b", 0.6);
  arm(pose.armNear, SHIRT, SKIN);
}

export function buildCharacter(): Record<AnimName, HTMLCanvasElement[]> {
  const out = {} as Record<AnimName, HTMLCanvasElement[]>;
  for (const name of Object.keys(ANIMS) as AnimName[]) {
    out[name] = ANIMS[name].frames.map((pose) => { const g = new Pix(SPRITE_W, SPRITE_H, CHAR_K); drawFrame(g, pose); return g.canvas; });
  }
  return out;
}
