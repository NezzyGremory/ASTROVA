// Kanvas vektor 2D bersama: palet hangat tetap, bentuk halus (bukan piksel), terang dari kiri atas.
// Detail dibuat dari lapisan bentuk (bayangan, sorot, kontur), tanpa gradient.
export const C = {
  outline: "#4a2a1e", ink: "#2e1c14", outlineGreen: "#245c3c",
  sky: ["#78c2ee", "#8fcff3", "#a9dbf6", "#c2e6f8", "#dcf1fa"],
  sun: "#ffe38a", sunHi: "#fff4c2",
  cloud: "#ffffff", cloudShade: "#dcefff", cloudDark: "#bddcf2",
  mtn: "#d9b99d", mtnShade: "#bf9a7f", snow: "#fff6ea",
  hillFar: "#a8d8b8", hillFarHi: "#c3e6cc", hillMid: "#72bb8c", hillMidHi: "#8fcd9f", hillMidDark: "#5aa376",
  forest: "#3f9a63", forestDark: "#2f7a4f", forestHi: "#5fb977",
  grass: "#6cc06a", grassHi: "#92d97f", grassDark: "#3f9a56", soil: "#8f5d3d", soilMid: "#744a31", soilDark: "#52352a",
  woodHi: "#f0c08a", wood: "#d19660", woodMid: "#b9794a", woodDark: "#8a5634", woodDeep: "#5a3825",
  leaf: "#4aa86a", leafMid: "#2f8a55", leafDark: "#1f6b46", leafHi: "#7bd08a", leafPale: "#b5ecb0",
  roof: "#c2674a", roofDark: "#8c3f2c", roofHi: "#e58f6e",
  glow: "#ffd98a", glowHi: "#fff0c0", warm: "#ffe9a8",
  stone: "#b9b2a8", stoneDark: "#8d857a", stoneHi: "#dcd6cc",
  flower: ["#ff8fb8", "#ffd93d", "#ffffff", "#ff9f5a"],
};

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];

export class Pix {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  // w,h: ukuran logis (dipakai geometri dunia); k: kepadatan piksel kanvas supaya tepi bentuk tetap halus.
  constructor(readonly w: number, readonly h: number, readonly k = 2) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = Math.round(w * k);
    this.canvas.height = Math.round(h * k);
    this.ctx = this.canvas.getContext("2d")!;
    this.ctx.scale(k, k);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.lineJoin = "round";
    this.ctx.lineCap = "round";
  }
  r(x: number, y: number, w: number, h: number, color: string) { this.ctx.fillStyle = color; this.ctx.fillRect(x, y, w, h); }
  rr(x: number, y: number, w: number, h: number, rad: number, color: string, stroke?: string, lw = 0.8) {
    const c = this.ctx; c.beginPath(); c.roundRect(x, y, w, h, rad); c.fillStyle = color; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }
  disc(cx: number, cy: number, r: number, color: string, stroke?: string, lw = 0.8) { this.oval(cx, cy, r, r, color, 0, stroke, lw); }
  oval(cx: number, cy: number, rx: number, ry: number, color: string, rot = 0, stroke?: string, lw = 0.8) {
    const c = this.ctx; c.beginPath(); c.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); c.fillStyle = color; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }
  poly(points: Pt[], color: string, stroke?: string, lw = 0.8) {
    const c = this.ctx; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = color; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }
  line(x0: number, y0: number, x1: number, y1: number, color: string, lw = 1) {
    const c = this.ctx; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = color; c.lineWidth = lw; c.stroke();
  }
  curve(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, color: string, lw = 1) {
    const c = this.ctx; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.strokeStyle = color; c.lineWidth = lw; c.stroke();
  }
  alpha(a: number, fn: () => void) { this.ctx.save(); this.ctx.globalAlpha = a; fn(); this.ctx.restore(); }
  // Siluet bukit/gunung: isi dari kurva top(x) sampai garis bawah.
  hill(x0: number, x1: number, top: (x: number) => number, bottom: number, color: string, edge?: string) {
    const c = this.ctx; c.beginPath(); c.moveTo(x0, bottom);
    for (let x = x0; x <= x1; x += 4) c.lineTo(x, top(x));
    c.lineTo(x1, bottom); c.closePath(); c.fillStyle = color; c.fill();
    if (edge) { c.beginPath(); for (let x = x0; x <= x1; x += 4) (x === x0 ? c.moveTo(x, top(x)) : c.lineTo(x, top(x))); c.strokeStyle = edge; c.lineWidth = 1.4; c.stroke(); }
  }
  draw(other: Pix, x = 0, y = 0) { this.ctx.drawImage(other.canvas, x, y, other.w, other.h); }
}

type Leaf = { dark: string; mid: string; light: string; hi: string };

// Kelompok daun berlapis: kontur, badan gelap, badan tengah, sorot terang di kiri atas, bintik cahaya.
export function leafBlob(g: Pix, cx: number, cy: number, r: number, pal: Leaf, rand: () => number, outline = C.outlineGreen) {
  const lobes: Array<[number, number, number]> = [[0, 0, r]];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + rand() * 0.6; lobes.push([Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.55, r * (0.48 + rand() * 0.14)]);}
  for (const [dx, dy, lr] of lobes) g.disc(cx + dx, cy + dy, lr + 0.9, outline);
  for (const [dx, dy, lr] of lobes) g.disc(cx + dx, cy + dy, lr, pal.dark);
  for (const [dx, dy, lr] of lobes) g.disc(cx + dx - lr * 0.12, cy + dy - lr * 0.16, lr * 0.84, pal.mid);
  for (const [dx, dy, lr] of lobes) g.disc(cx + dx - lr * 0.3, cy + dy - lr * 0.34, lr * 0.5, pal.light);
  for (let i = 0; i < Math.max(3, r * 0.5); i++) {
    const a = rand() * Math.PI * 2, d = rand() * r * 0.7;
    g.disc(cx - r * 0.2 + Math.cos(a) * d * 0.9, cy - r * 0.3 + Math.sin(a) * d * 0.7, 0.8 + rand() * 0.9, pal.hi);
  }
}
