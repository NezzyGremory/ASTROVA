"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Stage } from "@/lib/exercises";
import { stageStatuses } from "@/lib/journey";
import { buildCharacter, ANIMS, CHAR_K, SPRITE_H, SPRITE_W, type AnimName } from "./character";
import { DOOR, VIEW_H, WORLD_W, landing, restX, surfaceY } from "./geometry";
import { Icon } from "./icons";
import { birdSprite, cloudSprite, renderScene, type SceneLayers } from "./scene";
import type { Pix } from "./pixel";

const SPEED = 40; // piksel logis per detik
// Faktor paralaks: 1 = ikut gulir, <1 = bergerak lebih lambat (lebih jauh).
const PARALLAX = { sky: 0.15, far: 0.35, mid: 0.6, back: 0.8, main: 1, canopy: 1, front: 1 } as const;

export function PixCanvas({ src, scale, className }: { src: Pix; scale: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) { ctx.clearRect(0, 0, src.canvas.width, src.canvas.height); ctx.drawImage(src.canvas, 0, 0); } }, [src]);
  return <canvas aria-hidden="true" className={className} height={src.canvas.height} ref={ref} style={{ width: src.w * scale, height: src.h * scale }} width={src.canvas.width} />;
}

const statusText = { completed: "Selesai", current: "Sekarang", locked: "Terkunci" } as const;
const statusIcon = { completed: "check", current: "star", locked: "lock" } as const;

export function JourneyScene({ stages, completed, reduced, onSelect, onArrive, onAway }: { stages: Stage[]; completed: number[]; reduced: boolean; onSelect: (no: number) => void; onArrive: (done: number) => void; onAway?: (away: boolean) => void }) {
  const total = stages.length, done = completed.length, statuses = stageStatuses(total, completed);
  const [layers, setLayers] = useState<SceneLayers | null>(null);
  const [scale, setScale] = useState(2);
  const [doorOpen, setDoorOpen] = useState(done >= total);
  const [birds, setBirds] = useState<Pix[]>([]);
  const [clouds, setClouds] = useState<Pix[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const charRef = useRef<HTMLCanvasElement>(null);
  const frames = useRef<ReturnType<typeof buildCharacter> | null>(null);
  const sim = useRef({ x: -1, anim: "idle" as AnimName, frame: 0, t: 0, moving: false, until: 0, prevDone: -1, scale: 2 });
  const parallaxEls = useRef<Array<[HTMLElement, number]>>([]);

  useEffect(() => {
    setLayers(renderScene());
    frames.current = buildCharacter();
    setClouds([cloudSprite(0), cloudSprite(1), cloudSprite(2)]);
    setBirds([birdSprite(0), birdSprite(1)]);
    const fit = () => setScale(window.innerWidth < 1100 || window.innerHeight < 740 ? 2 : 3);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => { sim.current.scale = scale; }, [scale]);

  useEffect(() => {
    const box = scroller.current;
    if (!box || !layers) return;
    const els = Array.from(box.querySelectorAll<HTMLElement>("[data-parallax]")).map((el): [HTMLElement, number] => [el, Number(el.dataset.parallax)]);
    parallaxEls.current = els;
    let frame = 0;
    const apply = () => { frame = 0; const sl = box.scrollLeft; onAway?.(sl > 260); for (const [el, f] of els) el.style.transform = `translate3d(${sl * (1 - f)}px,0,0)`; };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(apply); };
    apply();
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => { box.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [layers, scale, onAway]);

  useEffect(() => {
    const canvas = charRef.current, box = scroller.current;
    if (!layers || !canvas || !box || !frames.current) return;
    const s = sim.current, ctx = canvas.getContext("2d")!;
    const place = () => {
      const y = surfaceY(s.x, total);
      canvas.style.transform = `translate3d(${(s.x - SPRITE_W / 2) * s.scale}px,${(y - SPRITE_H) * s.scale}px,0)`;
    };
    const draw = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(frames.current![s.anim][s.frame % frames.current![s.anim].length], 0, 0); };
    const center = (smooth: boolean) => box.scrollTo({ left: s.x * s.scale - box.clientWidth / 2, behavior: smooth && !reduced ? "smooth" : "auto" });
    const set = (anim: AnimName) => { s.anim = anim; s.frame = 0; s.t = 0; draw(); };
    const target = restX(done, total);

    if (s.prevDone < 0) { s.x = target; set(done >= total ? "complete" : "idle"); place(); center(false); }
    else if (done > s.prevDone) {
      if (reduced) { s.x = target; place(); center(false); set(done >= total ? "complete" : "happy"); s.until = performance.now() + 1500; if (done >= total) setDoorOpen(true); onArrive(done); }
      else { s.moving = true; set("walk"); }
    }
    s.prevDone = done;
    place();

    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); // rAF bisa memberi stempel waktu lebih awal dari performance.now()
      last = now;
      const goal = restX(done, total);
      if (s.moving) {
        const step = SPEED * dt, dir = Math.sign(goal - s.x);
        s.x = Math.abs(goal - s.x) <= step ? goal : s.x + dir * step;
        const climbing = surfaceY(s.x + 3, total) !== surfaceY(s.x - 3, total);
        const want: AnimName = climbing ? "climb" : "walk";
        if (s.anim !== want) set(want);
        place();
        box.scrollLeft = s.x * s.scale - box.clientWidth / 2;
        if (s.x === goal) {
          s.moving = false;
          s.until = now + 1800;
          if (done >= total) { setDoorOpen(true); set("celebrate"); box.scrollTo({ left: box.scrollWidth, behavior: "smooth" }); } else set("happy");
          onArrive(done);
        }
      }
      const spec = ANIMS[s.anim];
      if (!reduced || s.moving) {
        s.t += dt;
        const next = Math.floor(s.t * spec.fps);
        if (next !== s.frame && spec.frames.length > 1) { s.frame = next % spec.frames.length; draw(); }
      }
      if (!s.moving && s.until && now > s.until && (s.anim === "happy")) { s.until = 0; set("idle"); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layers, scale, done, total, reduced, onArrive]);

  // Seret dengan mouse; layar sentuh memakai gulir asli.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const down = (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false }; };
  const move = (e: PointerEvent<HTMLDivElement>) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 5) d.moved = true; if (d.moved) e.currentTarget.scrollLeft = d.left - dx; };
  const up = () => { window.setTimeout(() => { drag.current = null; }, 0); };

  const cls = `journey${reduced ? " is-reduced" : ""}`;
  const w = WORLD_W * scale, h = VIEW_H * scale;
  return (
    <div className={cls} style={{ "--s": scale } as CSSProperties}>
      <div
        aria-label="Perjalanan menuju rumah pohon. Geser ke kiri atau kanan untuk melihat semua tahap."
        className="journey-scroll"
        onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault(); } }}
        onPointerDown={down} onPointerLeave={up} onPointerMove={move} onPointerUp={up}
        ref={scroller} role="region" style={{ height: h }} tabIndex={0}
      >
        {!layers ? <p className="journey-loading" role="status">Menyiapkan perjalanan…</p> : (
          <div className="journey-world" style={{ width: w, height: h }}>
            <div className="layer" data-parallax={PARALLAX.sky}>
              <PixCanvas scale={scale} src={layers.sky} />
              {clouds.map((c, i) => <div className="cloud" key={i} style={{ left: [180, 560, 1040][i] * scale, top: [28, 58, 22][i] * scale, animationDuration: `${[90, 120, 105][i]}s` }}><PixCanvas scale={scale} src={c} /></div>)}
              {birds.length > 0 && [0, 1].map((i) => <div className="bird" key={i} style={{ top: (46 + i * 22) * scale, animationDelay: `${i * 17 + 4}s` }}><PixCanvas className="bird-a" scale={scale} src={birds[0]} /><PixCanvas className="bird-b" scale={scale} src={birds[1]} /></div>)}
            </div>
            <div className="layer" data-parallax={PARALLAX.far}><PixCanvas scale={scale} src={layers.far} /></div>
            <div className="layer" data-parallax={PARALLAX.mid}><PixCanvas scale={scale} src={layers.mid} /></div>
            <div className="layer" data-parallax={PARALLAX.back}><PixCanvas scale={scale} src={layers.back} /></div>
            <div className="layer"><PixCanvas scale={scale} src={layers.main} />
              <div className="door" style={{ left: DOOR.x * scale, top: DOOR.y * scale }}><PixCanvas scale={scale} src={doorOpen ? layers.doorOpen : layers.doorClosed} /></div>
            </div>
            <canvas aria-label={`Karakter kamu${done >= total ? " tiba di rumah pohon" : ""}`} className="character" height={SPRITE_H * CHAR_K} ref={charRef} role="img" style={{ width: SPRITE_W * scale, height: SPRITE_H * scale }} width={SPRITE_W * CHAR_K} />
            <div className="layer sway"><PixCanvas scale={scale} src={layers.canopy} /></div>
            <div className="layer"><PixCanvas scale={scale} src={layers.front} /></div>
            <div aria-hidden="true" className="leaves">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ left: (1250 + i * 26) * scale, animationDelay: `${i * 1.7}s`, animationDuration: `${9 + (i % 3) * 2}s` }} />)}</div>
            {done < total && <p className="house-sign" style={{ left: (DOOR.x + DOOR.w / 2) * scale, top: (DOOR.y - 12) * scale }}>Rumah pohon</p>}
            {stages.map((stage, i) => {
              const status = statuses[i], p = landing(stage.no);
              return (
                <button
                  aria-label={`Tahap ${stage.no}, surah ${stage.latin}, ${statusText[status]}`}
                  className={`stage-marker is-${status}`}
                  disabled={status === "locked"}
                  key={stage.no}
                  onClick={() => onSelect(stage.no)}
                  style={{ left: (p.x + 30) * scale, top: (p.y - 44) * scale }}
                  type="button"
                >
                  <span aria-hidden="true" className="stage-marker-badge"><Icon name={statusIcon[status]} size={18} /></span><span className="stage-marker-num">{stage.no}</span>
                  <strong>{stage.latin}</strong>
                  <small>{statusText[status]}</small>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
