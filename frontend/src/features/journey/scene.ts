// Adegan 2D vektor: digambar sekali dengan kode (bentuk halus berlapis, palet tetap), lalu ditampilkan sebagai kanvas.
import { C, Pix, rng, leafBlob, shade } from "./pixel";
import { DOOR, GROUND_Y, HOUSE_X, ISLANDS, LAND_HALF, PLATFORM_END, PLATFORM_Y, STAGE_COUNT, STAIR_STEPS, TREE_SHIFT, VIEW_H, WORLD_W, landing, surfaceY } from "./geometry";

const W = WORLD_W, H = VIEW_H;
const LEAF = { dark: C.leafDark, mid: C.leafMid, light: C.leaf, hi: C.leafHi };
const LEAF_LIGHT = { dark: C.leafMid, mid: C.leaf, light: C.leafHi, hi: C.leafPale };
const FOREST = { dark: C.forestDark, mid: C.forest, light: C.forestHi, hi: C.leafHi };
const DEEP = { dark: "#2c6a66", mid: "#3d8c78", light: "#5fb58a", hi: "#8fd5a0" };
const TREE_X = 1320; // koordinat rancangan awal; digeser TREE_SHIFT saat digambar
const TREE_ISLAND = { x0: TREE_X + TREE_SHIFT - 100, x1: WORLD_W + 4 };
const HOUSE = { x: HOUSE_X, w: 98, top: 24, peak: 2 };

export type SceneLayers = { sky: Pix; far: Pix; mid: Pix; back: Pix; main: Pix; canopy: Pix; front: Pix; doorClosed: Pix; doorOpen: Pix };

function drawSky(g: Pix) {
  const bounds = [0, 40, 80, 116, 148];
  g.r(0, 0, W, H, C.sky[0]);
  for (let i = 1; i < bounds.length; i++) {
    const c = g.ctx; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 6) c.lineTo(x, bounds[i] + Math.sin(x / 70 + i * 1.7) * 5 + Math.sin(x / 23 + i) * 1.5);
    c.lineTo(W, H); c.closePath(); c.fillStyle = C.sky[i]; c.fill();
  }
  g.alpha(0.22, () => g.disc(150, 50, 40, "#fff"));
  g.alpha(0.3, () => g.disc(150, 50, 31, "#fff"));
  g.disc(150, 50, 19, C.sun, "#f3c75a", 1);
  g.disc(145, 45, 10, C.sunHi);
  for (let i = 0; i < 7; i++) { // berkas cahaya matahari
    const a = 0.25 + i * 0.2;
    g.alpha(0.07, () => g.poly([[150, 50], [150 + Math.cos(a) * 900, 50 + Math.sin(a) * 900], [150 + Math.cos(a + 0.09) * 900, 50 + Math.sin(a + 0.09) * 900]], "#fff"));
  }
  const rand = rng(8);
  for (let x = 30; x < W; x += 110 + Math.floor(rand() * 120)) g.alpha(0.55 + rand() * 0.35, () => g.draw(cloudSprite(Math.floor(rand() * 3)), x, 8 + rand() * 100));
}

function mountain(g: Pix, cx: number, base: number, h: number, half: number, rand: () => number) {
  const peak: [number, number] = [cx, base - h];
  const left: [number, number] = [cx - half, base], right: [number, number] = [cx + half, base];
  const c = g.ctx;
  c.beginPath(); c.moveTo(left[0], left[1]); c.quadraticCurveTo(cx - half * 0.35, base - h * 0.7, peak[0], peak[1]); c.quadraticCurveTo(cx + half * 0.4, base - h * 0.65, right[0], right[1]); c.closePath(); c.fillStyle = C.mtn; c.fill();
  // sisi bayangan di kanan puncak, tepi bergerigi
  const shade: Array<[number, number]> = [[peak[0], peak[1]]];
  for (let i = 1; i <= 6; i++) shade.push([cx + (half * 0.1 + (i / 6) * half * 0.9) + (rand() - 0.5) * 4, peak[1] + (h * i) / 6]);
  shade.push([cx + half, base], [cx + half * 0.18, base]);
  g.poly(shade, C.mtnShade);
  for (let i = 0; i < 5; i++) { const t = 0.25 + i * 0.13, lx = cx - half * t * 0.8, ly = peak[1] + h * (0.2 + i * 0.14); g.line(lx, ly, lx + half * 0.2, ly + h * 0.1, C.mtnShade, 0.9); g.line(lx + half * 0.5, ly - 2, lx + half * 0.65, ly + 4, "#aebbea", 0.8); }
  const sh = h * 0.28;
  g.poly([[cx, peak[1] - 0.5], [cx - sh * 0.9, peak[1] + sh], [cx - sh * 0.5, peak[1] + sh * 0.78], [cx - sh * 0.2, peak[1] + sh * 1.05], [cx + sh * 0.15, peak[1] + sh * 0.8], [cx + sh * 0.55, peak[1] + sh * 1.02], [cx + sh * 0.9, peak[1] + sh]], C.snow);
  g.alpha(0.25, () => g.poly([[cx, peak[1] + 2], [cx + sh * 0.9, peak[1] + sh], [cx + sh * 0.5, peak[1] + sh * 1.02], [cx + sh * 0.15, peak[1] + sh * 0.8]], "#c9b4a0"));
}

// Masjid kecil di kejauhan: penanda identitas, digambar sederhana dan hangat.
function mosque(g: Pix, x: number, y: number) {
  g.alpha(0.92, () => {
    g.rr(x, y - 12, 30, 12, 1.5, "#f6e8d6", "#b99a82", 0.7);
    g.oval(x + 15, y - 12, 11, 10, "#6fb7a0", 0, "#3f8573", 0.8);
    g.disc(x + 12, y - 17, 3.2, "#9ad5c3");
    g.line(x + 15, y - 22, x + 15, y - 26, "#b99a82", 0.8); g.disc(x + 15, y - 27, 1.3, "#f2a23a");
    g.rr(x + 33, y - 30, 5, 30, 1, "#f6e8d6", "#b99a82", 0.7);
    g.poly([[x + 32, y - 30], [x + 35.5, y - 38], [x + 39, y - 30]], "#6fb7a0", "#3f8573", 0.7);
    g.rr(x + 33.5, y - 22, 4, 3, 1.5, "#8c6a55");
    g.rr(x + 11, y - 8, 8, 8, 4, "#8c6a55");
  });
}

function drawFar(g: Pix) {
  const hazeRand = rng(5);
  for (let cx = 90; cx < W; cx += 150 + Math.floor(hazeRand() * 80)) mountain(g, cx, 172, 40 + Math.floor(hazeRand() * 24), 40 + hazeRand() * 20, hazeRand);
  g.ctx.save(); g.ctx.globalCompositeOperation = "source-atop"; g.ctx.fillStyle = "rgba(214, 232, 248, .62)"; g.ctx.fillRect(0, 0, W, H); g.ctx.restore();
  const rand = rng(11);
  for (let cx = 180; cx < W; cx += 220 + Math.floor(rand() * 90)) mountain(g, cx, 172, 70 + Math.floor(rand() * 38), 58 + rand() * 30, rand);
  g.alpha(0.5, () => g.r(0, 150, W, 40, "#ffffff"));
  const top = (x: number) => 152 + Math.sin(x / 90) * 8 + Math.sin(x / 37) * 3;
  g.hill(0, W, top, H, C.hillFar, C.hillFarHi);
  for (let cx = 360; cx < W - 80; cx += 1180) mosque(g, cx, top(cx + 15) + 2);
}

function roundTree(g: Pix, x: number, y: number, r: number, rand: () => number, pal = FOREST) {
  g.rr(x - 1.4, y, 2.8, r * 0.9, 1, C.woodDark);
  leafBlob(g, x, y - r * 0.2, r, pal, rand, "#2a6a45");
}

function drawMid(g: Pix) {
  const rand = rng(23);
  const top = (x: number) => 170 + Math.sin(x / 130 + 1) * 11 + Math.sin(x / 47) * 3;
  for (let x = 4; x < W; x += 20 + Math.floor(rand() * 16)) roundTree(g, x, top(x) - 16 - rand() * 6, 8 + rand() * 5, rand, { dark: "#4d8f86", mid: "#63a99a", light: "#82c3a9", hi: "#a6dcb8" });
  g.hill(0, W, top, H, C.hillMid, C.hillMidHi);
  for (let i = 0; i < W / 5; i++) { const x = rand() * W; g.disc(x, top(x) + 8 + rand() * (H - top(x) - 10), 0.55 + rand() * 0.45, C.flower[Math.floor(rand() * 4)]); }
  g.alpha(0.35, () => g.hill(0, W, (x) => top(x) + 14 + Math.sin(x / 60) * 3, H, C.hillMidDark));
  for (let x = 10; x < W; x += 16 + Math.floor(rand() * 18)) roundTree(g, x, top(x) - 4 - rand() * 6, 9 + rand() * 6, rand, DEEP);
}

function tree(g: Pix, x: number, base: number, trunkH: number, r: number, rand: () => number) {
  // batang meruncing dengan akar, sisi terang kiri dan bayangan kanan
  const top = base - trunkH;
  g.poly([[x - 3, top], [x + 3, top], [x + 4, base - 6], [x + 7, base + 4], [x - 7, base + 4], [x - 4, base - 6]], C.woodMid, C.outline, 0.9);
  g.poly([[x - 3, top], [x - 0.5, top], [x - 1, base - 6], [x - 4, base - 6]], C.wood);
  g.poly([[x + 1.5, top], [x + 3, top], [x + 4, base - 6], [x + 7, base + 4], [x + 3, base + 4]], C.woodDark);
  g.curve(x - 1, top + 6, x + 1, top + 16, x - 1, top + 26, C.woodDark, 0.7);
  leafBlob(g, x, top - r * 0.15, r, FOREST, rand);
}

function drawIslets(g: Pix, rand: () => number) { // pulau mungil melayang di langit
  for (const { x0, x1, y } of ISLANDS) {
    const w = 40 + rand() * 26, cx = x0 + (x1 - x0) * (0.25 + rand() * 0.5);
    for (const iy of [y - 78 - rand() * 16, y + 58 + rand() * 12]) {
      if (iy < 14 || iy > H - 30) continue;
      island(g, cx - w / 2, cx + w / 2, iy, rand, 15, true);
      leafBlob(g, cx - 4 + rand() * 8, iy - 5, 5 + rand() * 3, LEAF, rand);
      g.disc(cx + w / 4, iy - 1, 1.2, C.flower[Math.floor(rand() * 4)]);
    }
  }
}

function drawBack(g: Pix) {
  const rand = rng(37);
  drawIslets(g, rng(71));
  for (const { x0, x1, y } of ISLANDS) for (let x = x0 + 14; x < x1 - 10; x += 60 + Math.floor(rand() * 40)) tree(g, x, y - 2, 30 + Math.floor(rand() * 22), 15 + Math.floor(rand() * 8), rand);
  for (let x = TREE_ISLAND.x0 + 8; x < TREE_X + TREE_SHIFT - 48; x += 40) tree(g, x, GROUND_Y - 2, 26 + Math.floor(rand() * 16), 14 + Math.floor(rand() * 6), rand);
}

// Pulau melayang: badan batu berlapis yang meruncing ke bawah, tutup rumput bergelombang, sulur, panji, dan lampu.
function island(g: Pix, x0: number, x1: number, y: number, rand: () => number, deep = 34, small = false) {
  const c = g.ctx, w = x1 - x0, pts: Array<[number, number]> = [];
  for (let x = x0; x <= x1; x += 3) { const e = Math.max(0, 1 - Math.abs(2 * ((x - x0) / w) - 1) ** 1.5); pts.push([x, y + 8 + e * (deep - 8) + (rand() - 0.5) * 3 * e]); }
  const body = () => { c.beginPath(); c.moveTo(x0 - 2, y); for (const [x, yy] of pts) c.lineTo(x, yy); c.lineTo(x1 + 2, y); c.closePath(); };
  body(); c.fillStyle = C.soil; c.fill();
  c.save(); body(); c.clip();
  for (let yy = y + 8; yy < y + deep + 4; yy += 6) {
    c.beginPath(); for (let x = x0; x <= x1; x += 4) { const py = yy + Math.sin(x / 7 + yy) * 1.2; if (x === x0) c.moveTo(x, py); else c.lineTo(x, py); }
    c.strokeStyle = (yy - y) % 12 < 6 ? C.soilMid : C.soilDark; c.lineWidth = 1.4; c.stroke();
  }
  for (let i = 0; i < w / 12; i++) { const sx = x0 + rand() * w, sy = y + 9 + rand() * (deep - 12); g.oval(sx, sy, 2.4 + rand() * 3, 1.3 + rand(), rand() < 0.5 ? C.stoneDark : C.stone); }
  for (let i = 0; i < w / 40; i++) { // retakan batu
    const rx = x0 + 10 + rand() * (w - 20), ry = y + 9 + rand() * 6;
    g.line(rx, ry, rx + 2 - rand() * 4, ry + 4, C.soilDark, 0.8); g.line(rx + 1, ry + 4, rx + 3 - rand() * 5, ry + 8, C.soilDark, 0.7);
  }
  for (let i = 0; i < w / 30; i++) { const mx = x0 + rand() * w; g.oval(mx, y + 8 + rand() * 4, 3 + rand() * 4, 1.2, C.grassDark); g.oval(mx - 1, y + 7.6, 2, 0.7, C.grass); }
  g.alpha(0.28, () => g.poly([[x1 - w * 0.3, y], [x1 + 2, y], [x1 + 2, y + deep], [x1 - w * 0.12, y + deep]], "#2a1740"));
  c.restore();
  c.beginPath(); c.moveTo(x0 - 2, y); for (const [x, yy] of pts) c.lineTo(x, yy); c.lineTo(x1 + 2, y); c.strokeStyle = C.soilDark; c.lineWidth = 0.9; c.stroke();
  const cap = (d: number, color: string) => {
    c.beginPath(); c.moveTo(x0 - 2, y); c.lineTo(x1 + 2, y);
    for (let x = x1 + 2; x >= x0 - 2; x -= 2) c.lineTo(x, y + d + Math.sin(x / 3.1) * 1.3 + (Math.floor(x / 11) % 3 === 0 ? 2.5 : 0));
    c.closePath(); c.fillStyle = color; c.fill();
  };
  cap(6, C.grassDark); cap(3.6, C.grass);
  g.alpha(0.7, () => g.r(x0 + 4, y + 0.2, w - 8, 1.3, "#f0dca4"));
  c.beginPath(); c.moveTo(x0 - 2, y); c.lineTo(x1 + 2, y); c.strokeStyle = C.grassHi; c.lineWidth = 1.2; c.stroke();
  if (small) return;
  for (let x = x0 + 8; x < x1 - 6; x += 12 + rand() * 14) { // sulur menjuntai
    const len = 4 + rand() * 8; g.line(x, y + 6, x + 0.6, y + 6 + len, C.leafMid, 0.9); g.disc(x + 0.6, y + 6 + len, 1, C.leaf); g.disc(x - 1, y + 6 + len * 0.5, 0.9, C.leafHi);
  }
  const bx = x0 + w * (0.35 + rand() * 0.3); // panji ungu di dinding batu
  g.line(bx, y + 8, bx, y + 10, C.woodDark, 1);
  g.poly([[bx - 3.6, y + 10], [bx + 3.6, y + 10], [bx + 3.6, y + 20], [bx, y + 17.5], [bx - 3.6, y + 20]], C.roof, C.outline, 0.5);
  g.disc(bx - 0.4, y + 13.5, 1.4, "#ffc83d"); g.disc(bx + 0.4, y + 13.1, 1.2, C.roof);
}

function lantern(g: Pix, x: number, y: number) {
  g.rr(x, y - 15, 1.6, 17, 0.6, C.woodDark, C.outline, 0.4);
  g.rr(x - 2, y - 21, 5.6, 7, 1.4, C.glow, C.outline, 0.5); g.r(x - 0.6, y - 19.5, 2.8, 4, C.glowHi);
  g.poly([[x - 3, y - 21], [x + 1, y - 24], [x + 4.6, y - 21]], C.woodDark, C.outline, 0.4);
}

function drawGround(g: Pix) {
  const rand = rng(5);
  for (const { x0, x1, y } of ISLANDS) { island(g, x0, x1, y, rand); lantern(g, Math.max(x0 + 8, x1 - 150), y); }
  island(g, TREE_ISLAND.x0, TREE_ISLAND.x1, GROUND_Y, rand, H - GROUND_Y + 2);
  lantern(g, TREE_ISLAND.x0 + 14, GROUND_Y);
}

function plank(g: Pix, x: number, y: number, w: number) {
  g.alpha(0.2, () => g.r(x, y + 7, w, 2.5, "#000"));
  g.rr(x, y, w, 4.2, 1, C.wood, C.outline, 0.7);
  g.r(x + 0.5, y + 0.6, w - 1, 1, C.woodHi);
  for (let i = 9; i < w - 1; i += 9) g.line(x + i, y + 0.8, x + i, y + 4, C.woodMid, 0.6);
  g.rr(x, y + 4, w, 3, 0.8, C.woodDark, C.outline, 0.6);
  for (let i = 4; i < w; i += 18) g.disc(x + i, y + 2.2, 0.45, C.woodDeep);
}

function flag(g: Pix, px: number, py: number) {
  g.rr(px, py, 1.8, 30, 0.8, C.woodMid, C.outline, 0.5);
  g.disc(px + 0.9, py - 0.4, 1.7, "#ffd35c", C.outline, 0.5);
  g.poly([[px + 1.8, py + 1.5], [px + 11, py + 3.2], [px + 8.2, py + 5.5], [px + 11, py + 8], [px + 1.8, py + 9.2]], C.roof, C.outline, 0.6);
  g.poly([[px + 1.8, py + 5.5], [px + 8.2, py + 5.5], [px + 11, py + 8], [px + 1.8, py + 9.2]], C.roofDark);
  g.disc(px + 4.5, py + 4.2, 1, C.roofHi);
}

function drawWalkway(g: Pix) {
  const start = landing(1).x - LAND_HALF, end = PLATFORM_END;
  for (let no = 1; no < STAGE_COUNT; no++) {
    const a = landing(no), b = landing(no + 1);
    if (a.y === b.y) continue;
    const s = a.x + LAND_HALF, e = b.x - LAND_HALF, tw = (e - s) / STAIR_STEPS;
    g.line(s, a.y + 7, e, b.y + 7, C.woodDark, 2.2); g.line(s, a.y + 8.4, e, b.y + 8.4, C.woodDeep, 0.9);
    for (let k = 0; k < STAIR_STEPS; k++) {
      const x = s + k * tw, y = surfaceY(x + 1);
      g.alpha(0.18, () => g.r(x, y + 6, tw, 2, "#000"));
      g.rr(x, y, tw + 0.4, 3.2, 1, C.wood, C.outline, 0.6); g.r(x + 0.5, y + 0.5, tw - 0.6, 0.9, C.woodHi);
      g.rr(x, y + 3, tw + 0.4, 3.2, 0.8, C.woodDark, C.outline, 0.5);
    }
    g.line(s, a.y - 11, e, b.y - 11, C.woodDark, 1.1); g.line(s, a.y - 7, e, b.y - 7, C.woodMid, 0.8); // tali pegangan
  }
  const last = landing(STAGE_COUNT).x + LAND_HALF;
  plank(g, last, PLATFORM_Y, PLATFORM_END - last);
  const cx = TREE_X + TREE_SHIFT;
  g.line(cx - 36, 112, last + 4, PLATFORM_Y + 6, C.woodDark, 2.6); g.line(cx - 36, 150, last + 2, PLATFORM_Y + 7, C.woodDark, 2.2);
  const rails: number[] = [];
  for (let x = start + 2; x < end; x += 22) {
    if (x > HOUSE.x - 6 && x < HOUSE.x + HOUSE.w + 4) continue;
    if (ISLANDS.some((i) => x >= i.x0 + 6 && x <= i.x1 - 6) || x >= last - 6) rails.push(x);
  }
  rails.forEach((x, i) => {
    const s = surfaceY(x);
    g.rr(x - 0.9, s - 12, 1.8, 12, 0.8, C.woodMid, C.outline, 0.4); g.disc(x, s - 12.4, 1.5, C.woodHi, C.outline, 0.4);
    const nx = rails[i + 1];
    if (nx !== undefined && nx - x < 24 && surfaceY(nx) === s) {
      g.curve(x, s - 11, (x + nx) / 2, s - 6, nx, s - 11, C.woodDark, 1.1);
      g.curve(x, s - 7, (x + nx) / 2, s - 3, nx, s - 7, C.woodMid, 0.8);
    }
  });
  for (let no = 1; no <= STAGE_COUNT; no++) { const a = landing(no); flag(g, a.x + 11, a.y - 30); }
}

function drawTree(g: Pix) {
  const rand = rng(77);
  const cx = TREE_X;
  for (const [x, y, r] of [[1262, 26, 28], [1322, 12, 36], [1384, 26, 32], [1420, 52, 26], [1340, 52, 30]]) leafBlob(g, x, y, r, LEAF, rand);
  const hwAt = (y: number) => 36 + Math.max(0, (y - 150) / 42) ** 2 * 26 + Math.sin(y / 9) * 1.2;
  const ys: number[] = []; for (let y = 20; y <= GROUND_Y + 3; y += 4) ys.push(y);
  const side = (f: number, t: number): Array<[number, number]> => [...ys.map((y): [number, number] => [cx + hwAt(y) * f, y]), ...ys.slice().reverse().map((y): [number, number] => [cx + hwAt(y) * t, y])];
  g.poly(side(-1, 1), C.woodMid, C.outline, 1.2);
  g.poly([...ys.map((y): [number, number] => [cx - hwAt(y), y]), ...ys.slice().reverse().map((y): [number, number] => [cx - hwAt(y) * 0.1, y])], C.wood);
  for (let y = 26; y < GROUND_Y; y += 6) { // serat kulit kayu, lumut, dan sorot
    const hw = hwAt(y), bx = cx - hw * 0.85 + rand() * hw * 1.7, len = 4 + rand() * 7;
    g.line(bx, y, bx + 0.7, y + len, C.woodDark, 0.9);
    if (rand() < 0.5) g.line(bx - 2, y + 1, bx - 1.6, y + len - 1, C.woodHi, 0.7);
    if (rand() < 0.12) { g.oval(bx, y, 3.2, 1.6, C.leafMid); g.oval(bx - 0.6, y - 0.4, 1.8, 0.8, C.leafHi); }
  }
  g.poly([...ys.map((y): [number, number] => [cx - hwAt(y), y]), ...ys.slice().reverse().map((y): [number, number] => [cx - hwAt(y) * 0.78, y])], C.woodHi);
  g.poly([...ys.map((y): [number, number] => [cx + hwAt(y) * 0.4, y]), ...ys.slice().reverse().map((y): [number, number] => [cx + hwAt(y), y])], C.woodDark);
  for (let i = 0; i < 22; i++) { const x = cx - 40 + rand() * 80, y = 30 + rand() * 140; g.curve(x, y, x + (rand() - 0.5) * 6, y + 8, x + (rand() - 0.5) * 3, y + 14 + rand() * 10, rand() < 0.65 ? C.woodDark : C.woodHi, 0.9); }
  g.oval(cx - 8, 124, 6, 8, C.woodDeep, 0, C.outline, 1); g.oval(cx - 8, 126, 4, 5.5, "#2e1c14"); g.disc(cx - 9.5, 123, 1.2, C.glow);
  g.poly([[cx - 56, GROUND_Y + 4], [cx - 44, GROUND_Y - 8], [cx - 30, GROUND_Y + 4]], C.woodMid, C.outline, 0.9);
  g.poly([[cx + 30, GROUND_Y + 4], [cx + 46, GROUND_Y - 8], [cx + 60, GROUND_Y + 4]], C.woodDark, C.outline, 0.9);
  g.poly([[cx - 38, 96], [cx - 92, 90], [cx - 92, 99], [cx - 38, 106]], C.woodMid, C.outline, 0.9);
  g.poly([[cx - 38, 96], [cx - 92, 90], [cx - 92, 92], [cx - 38, 98]], C.woodHi);
  leafBlob(g, cx - 92, 88, 10, LEAF_LIGHT, rand);
}

function drawHouse(g: Pix) {
  const { x, w, top } = HOUSE, bottom = PLATFORM_Y;
  g.rr(x, top, w, bottom - top, 2, C.wood, C.outline, 1.2);
  for (let j = top + 6; j < bottom - 2; j += 6) g.line(x + 1, j, x + w - 1, j, C.woodMid, 0.7);
  g.r(x + 1, top + 1, 3, bottom - top - 2, C.woodHi); g.r(x + w - 5, top + 1, 4, bottom - top - 2, C.woodMid);
  g.r(x + 1, bottom - 5, w - 2, 4, C.woodDark);
  for (const wx of [x + 9, x + w - 22]) { // jendela hangat berbingkai lengkung
    g.rr(wx - 2, top + 11, 16, 20, 7, C.woodDeep, C.outline, 1);
    g.rr(wx, top + 13, 12, 16, 5, C.glow); g.oval(wx + 3.5, top + 18, 2.6, 3.6, C.glowHi);
    g.line(wx + 6, top + 13, wx + 6, top + 29, C.woodDeep, 1); g.line(wx, top + 21, wx + 12, top + 21, C.woodDeep, 1);
    g.rr(wx - 3, top + 31, 18, 4, 1.5, C.woodDark, C.outline, 0.7);
    for (let i = 0; i < 4; i++) { g.disc(wx + 1 + i * 4, top + 30.4, 1.5, C.flower[i % 4]); g.disc(wx + 1 + i * 4, top + 30.4, 0.5, "#fff3b0"); }
  }
  g.rr(DOOR.x - 2.5, DOOR.y - 2.5, DOOR.w + 5, DOOR.h + 3, 6, C.woodDeep, C.outline, 1);
  g.poly([[DOOR.x - 6, DOOR.y - 3], [DOOR.x + DOOR.w + 6, DOOR.y - 3], [DOOR.x + DOOR.w + 3, DOOR.y - 8], [DOOR.x - 3, DOOR.y - 8]], C.roof, C.outline, 0.8);
  g.poly([[DOOR.x - 6, DOOR.y - 3], [DOOR.x + DOOR.w + 6, DOOR.y - 3], [DOOR.x + DOOR.w + 5, DOOR.y - 5], [DOOR.x - 5, DOOR.y - 5]], C.roofDark);
  // atap pelana terakota dengan sirap bersisik
  const cx = x + w / 2, rows = top - HOUSE.peak, ov = 10;
  g.poly([[cx, HOUSE.peak - 3], [x - ov, top + 3], [x + w + ov, top + 3]], C.roof, C.outline, 1.3);
  g.poly([[cx, HOUSE.peak - 3], [cx + 1.5, HOUSE.peak - 3], [x + w + ov, top + 3], [cx + 4, top + 3]], C.roofDark);
  g.poly([[cx, HOUSE.peak - 3], [cx - 3, HOUSE.peak - 3], [x - ov, top + 3], [x - ov + 9, top + 3]], C.roofHi);
  g.ctx.save(); g.ctx.beginPath(); g.ctx.moveTo(cx, HOUSE.peak - 3); g.ctx.lineTo(x - ov, top + 3); g.ctx.lineTo(x + w + ov, top + 3); g.ctx.closePath(); g.ctx.clip();
  for (let j = 0; j < rows / 5; j++) { const y = HOUSE.peak + 4 + j * 5; for (let i = -2; i < w / 7 + 3; i++) { const sx = x - ov + i * 7 + (j % 2) * 3.5; g.ctx.beginPath(); g.ctx.arc(sx, y, 3.4, 0, Math.PI); g.ctx.strokeStyle = C.roofDark; g.ctx.lineWidth = 0.7; g.ctx.stroke(); } }
  g.ctx.restore();
  g.rr(x - ov - 1, top + 2, w + ov * 2 + 2, 3, 1.4, C.roofDark, C.outline, 0.8);
  g.rr(x + w - 26, HOUSE.peak + 6, 8, 14, 1.2, C.stone, C.outline, 0.8); g.r(x + w - 25.4, HOUSE.peak + 6.6, 2.4, 13, C.stoneHi); g.rr(x + w - 27, HOUSE.peak + 4, 10, 3, 1, C.stoneDark, C.outline, 0.6);
  g.alpha(0.55, () => { g.disc(x + w - 22, HOUSE.peak - 2, 3, "#fff"); g.disc(x + w - 19, HOUSE.peak - 7, 4, "#fff"); });
  // bulan sabit di puncak atap
  g.disc(cx, HOUSE.peak - 5, 3.4, "#f2a23a", C.outline, 0.6); g.disc(cx + 1.5, HOUSE.peak - 6, 2.9, C.roof);
  const bx = x + w + ov - 3; // panji bulan sabit di tepi atap
  g.line(bx - 5, top + 4, bx + 5, top + 4, C.woodDark, 1);
  g.poly([[bx - 4.5, top + 4], [bx + 4.5, top + 4], [bx + 4.5, top + 24], [bx, top + 20], [bx - 4.5, top + 24]], C.roof, C.outline, 0.7);
  g.disc(bx - 0.5, top + 11, 2.6, "#ffd35c"); g.disc(bx + 0.6, top + 10.4, 2.3, C.roof);
  g.line(x - 7, top + 4, x - 7, top + 8, C.outline, 0.6); g.rr(x - 9, top + 8, 4, 6, 1.5, C.glow, C.outline, 0.6);
}

function drawDoors(closed: Pix, open: Pix) {
  closed.rr(0, 0, 14, 24, 6, C.woodMid, C.outline, 1);
  for (let i = 3.5; i < 14; i += 3.5) closed.line(i, 3, i, 23, C.woodDark, 0.6);
  closed.rr(1, 1, 5, 22, 4, C.wood); closed.disc(10.5, 13, 1.1, C.glow, C.outline, 0.4); closed.line(1, 12, 13, 12, C.woodDark, 0.6);
  open.rr(0, 0, 14, 24, 6, C.woodDeep, C.outline, 1);
  open.rr(1.5, 1.5, 11, 22.5, 5, C.warm); open.rr(3, 3.5, 8, 20.5, 4, C.glowHi); open.r(1.5, 19, 11, 5, C.glow);
  open.rr(0, 0, 3.4, 24, 1.6, C.woodMid, C.outline, 0.8); open.line(1.5, 3, 1.5, 22, C.woodHi, 0.6);
}

function drawCanopy(g: Pix) {
  const rand = rng(91);
  for (const [x, y, r] of [[1316, 4, 20], [1360, 2, 24], [1402, 14, 20], [1428, 42, 22], [1384, 60, 18]]) leafBlob(g, x, y, r, LEAF_LIGHT, rand);
}

function flower(g: Pix, x: number, y: number, h: number, color: string) {
  g.curve(x, y, x + 0.8, y - h / 2, x, y - h, C.grassDark, 0.8);
  g.disc(x - 0.6, y - h * 0.5, 1, C.leaf);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.disc(x + Math.cos(a) * 1.5, y - h + Math.sin(a) * 1.5, 1.1, color); }
  g.disc(x, y - h, 0.9, "#ffe38a");
}

function drawFront(g: Pix) {
  const rand = rng(63);
  const spots = [...ISLANDS.map(({ x0, x1, y }) => ({ x0, x1, y })), { x0: TREE_ISLAND.x0, x1: TREE_ISLAND.x1, y: GROUND_Y }];
  for (const { x0, x1, y } of spots) {
    for (let x = x0; x < x1; x += 3 + Math.floor(rand() * 6)) {
      const h = 3 + Math.floor(rand() * 5);
      g.poly([[x, y + 4], [x + 0.8, y + 4 - h], [x + 2, y + 4]], rand() < 0.5 ? C.grassDark : C.grass);
    }
    for (let i = 0; i < (x1 - x0) / 28; i++) flower(g, x0 + 6 + Math.floor(rand() * (x1 - x0 - 12)), y + 4, 5 + Math.floor(rand() * 5), C.flower[Math.floor(rand() * 4)]);
    for (let x = x0 + 24; x < x1 - 10; x += 120 + Math.floor(rand() * 60)) leafBlob(g, x, y - 1, 7, LEAF, rand);
  }
}

function shifted(g: Pix, draw: (g: Pix) => void) {
  g.ctx.save(); g.ctx.translate(TREE_SHIFT, 0); draw(g); g.ctx.restore();
}

export function renderScene(): SceneLayers {
  const layers = { sky: new Pix(W, H), far: new Pix(W, H), mid: new Pix(W, H), back: new Pix(W, H), main: new Pix(W, H), canopy: new Pix(W, H), front: new Pix(W, H), doorClosed: new Pix(DOOR.w, DOOR.h, 6), doorOpen: new Pix(DOOR.w, DOOR.h, 6) };
  drawSky(layers.sky); drawFar(layers.far); drawMid(layers.mid); drawBack(layers.back);
  drawGround(layers.main); drawWalkway(layers.main); shifted(layers.main, drawTree); drawHouse(layers.main);
  shifted(layers.canopy, drawCanopy); drawFront(layers.front); drawDoors(layers.doorClosed, layers.doorOpen);
  return layers;
}

export function cloudSprite(variant: number): Pix {
  const g = new Pix(60, 30, 3), parts = [[[14, 16, 8], [27, 11, 11], [41, 16, 8], [29, 18, 9]], [[12, 16, 7], [23, 12, 9], [35, 15, 8]], [[10, 17, 6], [21, 12, 9], [34, 11, 10], [46, 16, 7], [29, 17, 8]]][variant % 3];
  for (const [x, y, r] of parts) g.disc(x, y + 2, r, C.cloudDark);
  for (const [x, y, r] of parts) g.disc(x, y + 1, r, C.cloudShade);
  for (const [x, y, r] of parts) g.disc(x - 1, y - 0.5, r - 1, C.cloud);
  return g;
}

export function birdSprite(frame: number): Pix {
  const g = new Pix(12, 8, 4), c = "#6a5a8a";
  if (frame === 0) { g.curve(0.5, 4, 3, 0, 6, 4, c, 1); g.curve(6, 4, 9, 0, 11.5, 4, c, 1); }
  else { g.curve(0.5, 3, 3, 6, 6, 4, c, 1); g.curve(6, 4, 9, 6, 11.5, 3, c, 1); }
  return g;
}

export function trophySprite(): Pix {
  const g = new Pix(22, 22, 6), gold = "#ffc83d", dark = "#e0a000", hi = "#fff0a0";
  g.poly([[5, 2], [17, 2], [16, 10], [13, 14], [9, 14], [6, 10]], gold, C.outline, 0.9);
  g.poly([[5, 2], [9, 2], [8, 11], [6, 10]], hi);
  g.poly([[14, 2], [17, 2], [16, 10], [13, 13]], dark);
  g.ctx.beginPath(); g.ctx.arc(4.5, 6, 3.2, Math.PI * 0.5, Math.PI * 1.5); g.ctx.strokeStyle = dark; g.ctx.lineWidth = 1.6; g.ctx.stroke();
  g.ctx.beginPath(); g.ctx.arc(17.5, 6, 3.2, -Math.PI * 0.5, Math.PI * 0.5); g.ctx.stroke();
  g.rr(9.2, 14, 3.6, 3, 0.5, dark, C.outline, 0.7); g.rr(6, 17, 10, 3.5, 1.2, C.woodMid, C.outline, 0.8); g.r(6.6, 17.4, 8.8, 0.9, C.woodHi);
  g.poly([[11, 4], [12, 6.3], [14.4, 6.5], [12.6, 8], [13.2, 10.4], [11, 9], [8.8, 10.4], [9.4, 8], [7.6, 6.5], [10, 6.3]], "#fff", dark, 0.5);
  return g;
}

export function balloonSprite(color: string, shade: string): Pix {
  const g = new Pix(14, 24, 5);
  g.oval(7, 8, 5.6, 7, shade, 0, C.outline, 0.6); g.oval(6.3, 7.4, 4.8, 6.2, color); g.oval(4.6, 4.4, 1.5, 2.4, "#ffffffaa", -0.5);
  g.poly([[7, 15], [5.6, 17], [8.4, 17]], shade, C.outline, 0.4); g.curve(7, 17, 5, 20, 7.5, 23.5, C.outline, 0.6);
  return g;
}
