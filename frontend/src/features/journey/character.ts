// Karakter anak 2D vektor (menghadap kanan): satu kostum, satu proporsi; hanya pose sendi yang berbeda antar bingkai.
import { C, Pix, shade } from "./pixel";

export const SPRITE_W = 26;
export const SPRITE_H = 42;
export const CHAR_K = 8;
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

const SKIN = "#f9d3b0", SKIN_D = "#e8b48c", HAIR = "#47302c", HAIR_D = "#2f1f1d", HAIR_H = "#7b5149";
const HOOD = "#8057d4", HOOD_D = "#5f3bb0", HOOD_L = "#a283e6", SLEEVE = "#f6f2ff", SLEEVE_D = "#d7ccf1";
const JEANS = "#34407a", JEANS_D = "#252f5e", CUFF = "#a9b9ec", SHOE = "#8a5fdc", SHOE_D = "#6a3fb8", PACK = "#7c4dcc", PACK_D = "#5a35a8";
const K = 1.3; // koordinat di bawah dalam satuan rancangan; sprite diskalakan K

export function drawFrame(g: Pix, pose: Pose) {
  const c = g.ctx, jump = pose.jump ?? 0, bob = pose.bob ?? 0;
  c.save(); c.scale(K, K);
  const base = SPRITE_H / K - 1, hipX = SPRITE_W / K / 2, hipY = base - 8.6 - jump - bob, shX = hipX + 0.8, shY = hipY - 6.6;
  const dir = (deg: number): [number, number] => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const limb = (x: number, y: number, len: number, deg: number, lw: number, color: string, hi: string) => {
    const [dx, dy] = dir(deg), ex = x + dx * len, ey = y + dy * len;
    g.line(x, y, ex, ey, shade(color, 0.7), lw + 0.9);
    g.line(x, y, ex, ey, color, lw);
    g.line(x - dy * lw * 0.2, y + dx * lw * 0.2, ex - dy * lw * 0.2, ey + dx * lw * 0.2, hi, lw * 0.22);
    return [ex, ey, dx, dy] as const;
  };
  const leg = (angle: number, lift: number, jeans: string, off: number, near: boolean) => {
    const [ex, ey, dx, dy] = limb(hipX + off, hipY, 8 - lift, angle, 3.6, jeans, near ? "#5865a8" : "#3a4580");
    g.line(ex - dx * 2.1, ey - dy * 2.1, ex - dx * 0.5, ey - dy * 0.5, shade(CUFF, 0.75), 4.5); g.line(ex - dx * 2.1, ey - dy * 2.1, ex - dx * 0.5, ey - dy * 0.5, CUFF, 3.9); // ujung celana digulung
    const fy = ey + 0.6 - lift * 0.2;
    c.beginPath(); c.moveTo(ex - 2.2, fy - 1.6); c.quadraticCurveTo(ex - 2.4, fy + 1.8, ex - 1.4, fy + 2.3); c.lineTo(ex + 3.8, fy + 2.3); c.quadraticCurveTo(ex + 5.2, fy + 1.9, ex + 4.4, fy + 0.4); c.quadraticCurveTo(ex + 2.6, fy - 0.6, ex + 1.2, fy - 1.8); c.closePath();
    c.fillStyle = near ? SHOE : SHOE_D; c.fill(); c.strokeStyle = shade(SHOE, 0.62); c.lineWidth = 0.5; c.stroke();
    g.oval(ex + 3.4, fy + 1.1, 1.6, 1.1, "#f6f2ff"); // ujung sepatu putih
    g.rr(ex - 2.1, fy + 1.9, 7, 0.9, 0.45, "#f6f2ff"); // sol
    g.line(ex + 0.1, fy - 0.6, ex + 1.3, fy + 0.2, "#e6dcff", 0.45); g.line(ex + 1, fy - 0.9, ex + 2.2, fy, "#e6dcff", 0.45); // tali
  };
  const arm = (angle: number, near: boolean) => {
    const [ex, ey, dx, dy] = limb(shX, shY + 0.2, 5.6, angle, 3.2, near ? SLEEVE : SLEEVE_D, "#ffffff");
    g.line(ex - dx * 1.3, ey - dy * 1.3, ex - dx * 0.2, ey - dy * 0.2, shade(HOOD, 0.7), 3.9); g.line(ex - dx * 1.3, ey - dy * 1.3, ex - dx * 0.2, ey - dy * 0.2, HOOD, 3.3); // manset
    g.disc(ex + dx * 0.9, ey + dy * 0.9, 1.5, near ? SKIN : SKIN_D, shade(SKIN, 0.75), 0.4);
  };
  const curl = (x: number, y: number, r: number) => { g.disc(x, y, r, HAIR, shade(HAIR, 0.7), 0.3); g.oval(x - r * 0.25, y - r * 0.3, r * 0.55, r * 0.35, HAIR_H, -0.5); g.oval(x + r * 0.2, y + r * 0.5, r * 0.6, r * 0.3, HAIR_D); };

  g.alpha(0.18, () => g.oval(hipX + 1, base + 1.2, 7, 1.2, "#2a1740")); // bayangan di tanah
  // ransel ungu di punggung
  g.rr(2.2, shY - 2.2, 6, 10.4, 2.6, PACK, shade(PACK, 0.7), 0.5); g.rr(2.8, shY - 1.6, 1.7, 8.2, 0.9, "#9a74e0");
  g.rr(2.2, shY - 2.2, 6, 3.6, 2.2, "#9a74e0"); g.disc(5.2, shY + 1.6, 0.8, "#ffd35c");
  g.rr(3, shY + 4.8, 4.6, 3.2, 1.3, PACK_D); g.line(3.4, shY + 5.6, 7.2, shY + 5.6, "#9a74e0", 0.35);
  leg(pose.far, pose.farLift ?? 0, JEANS_D, -1.5, false);
  arm(pose.armFar, false);
  // hoodie: tudung, badan, saku kanguru, bulan sabit, tali, rib bawah
  g.oval(shX - 1.4, shY - 1.8, 4.6, 3, HOOD_D, 0, shade(HOOD_D, 0.7), 0.4);
  g.rr(5.8, shY - 1.8, 9.6, 9.2, 3.8, HOOD, shade(HOOD, 0.7), 0.6);
  g.alpha(0.3, () => g.rr(11.8, shY - 1.8, 3.6, 9.2, 1.8, HOOD_D));
  g.rr(6.6, shY - 1.2, 2.2, 5, 1.1, HOOD_L);
  g.rr(6.2, shY + 5.2, 8.8, 2.3, 1.1, HOOD_D);
  c.beginPath(); c.moveTo(7.4, shY + 4.8); c.quadraticCurveTo(10.4, shY + 6.4, 13.6, shY + 4.8); c.strokeStyle = HOOD_D; c.lineWidth = 0.6; c.stroke(); // saku
  g.disc(10.8, shY + 2.4, 2, "#f6f2ff"); g.disc(11.6, shY + 1.9, 1.75, HOOD); g.disc(12.6, shY + 2.8, 0.45, "#ffd35c"); // bulan sabit dan bintang
  g.line(9.2, shY - 0.4, 9, shY + 2.4, "#f6f2ff", 0.5); g.line(11.6, shY - 0.4, 11.8, shY + 2.4, "#f6f2ff", 0.5);
  g.line(6.2, shY - 0.2, 8.6, shY + 3.2, PACK_D, 1); // tali ransel
  leg(pose.near, pose.nearLift ?? 0, JEANS, 1.6, true);

  const armUp = pose.armNear > 110; // lengan terangkat digambar di belakang kepala agar wajah tidak tertutup
  if (armUp) arm(pose.armNear, true);
  // kepala
  const hx = hipX + 1, hy = shY - 6.6 - bob * 0.3, HR = 6.1;
  g.rr(hx - 1.6, hy + HR - 1.6, 3.2, 2.4, 1, SKIN_D); // leher
  for (const [dx, dy, r] of [[-5.4, -2.2, 3], [-4.6, 2.2, 2.5], [-2.4, -5.6, 3.1], [1.6, -6.1, 3.1], [4.8, -4.2, 2.7], [-6, 0, 2.6]]) curl(hx + dx, hy + dy, r); // rambut belakang
  g.disc(hx, hy, HR, SKIN, shade(SKIN, 0.78), 0.4);
  g.alpha(0.4, () => g.oval(hx - 0.6, hy + HR * 0.55, HR * 0.8, HR * 0.4, SKIN_D)); // dagu
  g.disc(hx - 4.2, hy + 1.2, 1.4, SKIN, shade(SKIN, 0.78), 0.4); g.disc(hx - 4.1, hy + 1.3, 0.6, SKIN_D); // telinga
  // mata, alis, hidung, mulut, pipi
  g.curve(hx + 0.6, hy - 1.5, hx + 2.2, hy - 2.4, hx + 3.9, hy - 1.7, HAIR_D, 0.65);
  if (pose.blink) g.curve(hx + 0.8, hy + 0.9, hx + 2.3, hy + 0.1, hx + 3.8, hy + 0.9, HAIR_D, 0.7);
  else {
    g.oval(hx + 2.3, hy + 0.8, 1.55, 2.05, "#2b1b24"); g.oval(hx + 2.5, hy + 1.3, 1, 1.15, "#5a3a45");
    g.disc(hx + 2.9, hy + 0.1, 0.7, "#ffffff"); g.disc(hx + 1.8, hy + 1.8, 0.36, "#ffffff");
    g.curve(hx + 0.6, hy - 0.4, hx + 2.3, hy - 1.1, hx + 4, hy - 0.2, HAIR_D, 0.8);
  }
  g.curve(hx + 4.6, hy + 2.3, hx + 5, hy + 2.8, hx + 4.4, hy + 3, SKIN_D, 0.4);
  g.alpha(0.5, () => g.oval(hx + 3.2, hy + 2.9, 1.5, 0.9, "#f28fa0"));
  if (pose.open) { g.oval(hx + 2.6, hy + 4, 1.5, 1.1, "#8f3d45"); g.oval(hx + 2.6, hy + 4.4, 0.9, 0.5, "#f27b8a"); g.rr(hx + 1.6, hy + 3.1, 2, 0.6, 0.3, "#fff"); }
  else g.curve(hx + 1.2, hy + 3.6, hx + 2.6, hy + 4.6, hx + 4, hy + 3.5, "#b5584f", 0.6);
  // poni dan ikal depan
  for (const [dx, dy, r] of [[-3.6, -3.8, 2.6], [-1, -5.2, 2.9], [2.2, -5.2, 2.9], [4.8, -3.4, 2.4], [-4.6, -1, 2.1]]) curl(hx + dx, hy + dy, r);
  g.poly([[hx - 4, hy - 3], [hx - 0.6, hy - 2.2], [hx + 3, hy - 3.2], [hx + 5, hy - 2.4], [hx + 5.4, hy - 4.8], [hx, hy - 6.4], [hx - 4.8, hy - 4.6]], HAIR);
  g.curve(hx - 2.4, hy - 4.6, hx - 1.2, hy - 3.4, hx - 0.4, hy - 2.4, HAIR_H, 0.5); g.curve(hx + 1, hy - 5, hx + 2, hy - 3.8, hx + 2.6, hy - 2.6, HAIR_H, 0.5);
  if (!armUp) arm(pose.armNear, true);
  c.restore();
}

export function buildCharacter(): Record<AnimName, HTMLCanvasElement[]> {
  const out = {} as Record<AnimName, HTMLCanvasElement[]>;
  for (const name of Object.keys(ANIMS) as AnimName[]) {
    out[name] = ANIMS[name].frames.map((pose) => { const g = new Pix(SPRITE_W, SPRITE_H, CHAR_K); drawFrame(g, pose); return g.canvas; });
  }
  return out;
}
