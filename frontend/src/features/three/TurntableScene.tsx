"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, type KeyboardEvent, type MutableRefObject, type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import type { Group } from "three";

type Rotation = { target: number; current: number; invalidate: (() => void) | null };

let webglSupport: boolean | null = null;
export function webglAvailable() {
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    webglSupport = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

export function usePrefersReducedMotion() {
  const reduced = useRef(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = query.matches;
    const update = () => { reduced.current = query.matches; };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function Rig({ rotation, children }: { rotation: MutableRefObject<Rotation>; children: ReactNode }) {
  const group = useRef<Group>(null);
  const { invalidate } = useThree();
  const reduced = usePrefersReducedMotion();
  useEffect(() => { rotation.current.invalidate = invalidate; }, [invalidate, rotation]);
  useFrame((_, delta) => {
    const state = rotation.current;
    const diff = state.target - state.current;
    if (Math.abs(diff) > 0.002) {
      state.current = reduced.current ? state.target : state.current + diff * Math.min(1, delta * 10);
      invalidate();
    } else {
      state.current = state.target;
    }
    if (group.current) group.current.rotation.y = state.current;
  });
  return <group ref={group}>{children}</group>;
}

export type TurntableProps = {
  label: string;
  hint: string;
  fallback: ReactNode;
  children: ReactNode;
  cameraPosition?: [number, number, number];
  lookAt?: [number, number, number];
  fov?: number;
  ownLights?: boolean;
  className?: string;
  staticView?: boolean;
};

const STEP = Math.PI / 4;

export function TurntableScene({ label, hint, fallback, children, cameraPosition = [0, 1.5, 7], lookAt = [0, 1.4, 0], fov = 30, ownLights = false, className = "", staticView = false }: TurntableProps) {
  const [status, setStatus] = useState<"checking" | "canvas" | "fallback">("checking");
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const frame = useRef<HTMLDivElement>(null);
  const rotation = useRef<Rotation>({ target: 0, current: 0, invalidate: null });
  const drag = useRef<{ x: number; pointer: number } | null>(null);

  useEffect(() => { setStatus(webglAvailable() ? "canvas" : "fallback"); }, []);
  useEffect(() => {
    const element = frame.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function turn(delta: number) {
    rotation.current.target += delta;
    rotation.current.invalidate?.();
  }
  function reset() {
    rotation.current.target = Math.round(rotation.current.target / (Math.PI * 2)) * Math.PI * 2;
    rotation.current.invalidate?.();
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft") { event.preventDefault(); turn(-STEP); }
    else if (event.key === "ArrowRight") { event.preventDefault(); turn(STEP); }
    else if (event.key === "Home") { event.preventDefault(); reset(); }
  }
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!interactive || (event.pointerType === "mouse" && event.button !== 0)) return;
    if ((event.target as HTMLElement).closest("button")) return;
    drag.current = { x: event.clientX, pointer: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointer !== event.pointerId) return;
    const delta = (event.clientX - state.x) * 0.012;
    state.x = event.clientX;
    rotation.current.target += delta;
    rotation.current.current += delta;
    rotation.current.invalidate?.();
  }
  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer === event.pointerId) drag.current = null;
  }

  const interactive = status === "canvas" && !staticView;
  return (
    <div className={`scene-frame ${className}`}>
      <div
        aria-label={interactive ? `${label}. ${hint}` : label}
        className="scene-stage"
        onKeyDown={onKeyDown}
        onPointerCancel={endDrag}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        ref={frame}
        role={staticView ? "img" : "group"}
        tabIndex={interactive ? 0 : undefined}
      >
        {status === "fallback" && fallback}
        {status === "canvas" && <SceneBoundary onError={() => setStatus("fallback")}>
          <Canvas
            aria-hidden="true"
            camera={{ position: cameraPosition, fov }}
            dpr={[1, 1.5]}
            frameloop={visible ? "demand" : "never"}
            gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
            onCreated={({ camera, gl }) => {
              camera.lookAt(...lookAt);
              gl.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); setStatus("fallback"); });
              setReady(true);
            }}
          >
            {!ownLights && <><ambientLight intensity={1.15} /><directionalLight intensity={1.5} position={[3, 5, 5]} /></>}
            <Rig rotation={rotation}>{children}</Rig>
          </Canvas>
        </SceneBoundary>}
        {status === "checking" || (status === "canvas" && !ready) ? <div className="scene-loading" role="status">Menyiapkan model 3D…</div> : null}
      </div>
      {interactive && ready ? <div className="scene-controls">
        <button aria-label="Putar ke kiri" className="scene-button" onClick={() => turn(-STEP)} type="button"><svg aria-hidden="true" fill="none" height="20" viewBox="0 0 24 24" width="20"><path d="M15 5 8 12l7 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" /></svg></button>
        <button className="scene-button scene-button-text" onClick={reset} type="button">Hadap depan</button>
        <button aria-label="Putar ke kanan" className="scene-button" onClick={() => turn(STEP)} type="button"><svg aria-hidden="true" fill="none" height="20" viewBox="0 0 24 24" width="20"><path d="m9 5 7 7-7 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" /></svg></button>
      </div> : null}
      {!staticView && <p className="scene-hint">{status === "fallback" ? "Tampilan 3D tidak tersedia di perangkat ini, jadi kamu melihat gambar 2D." : hint}</p>}
    </div>
  );
}
