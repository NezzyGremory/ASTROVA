"use client";

import { useFrame } from "@react-three/fiber";
import { type ReactElement, type ReactNode, useMemo, useRef } from "react";
import { BackSide, Color, DataTexture, DoubleSide, NearestFilter, Quaternion, RedFormat, Vector3, type Group, type Mesh } from "three";
import { usePrefersReducedMotion, TurntableScene } from "@/features/three/TurntableScene";
import type { Level } from "@/lib/plantModel";

const SOIL_BASE = 0.72;
const CM_TO_UNITS = 0.14;
const LEAF_SLOTS = 7;
const INK = "#2A1458";
const levelIndex: Record<Level, number> = { low: 1, medium: 2, high: 3 };

// Bayangan 4 tingkat (gaya kartun): murah dihitung, tetap tajam di layar HP.
let toonMap: DataTexture | null = null;
function getToonMap() {
  if (!toonMap) {
    toonMap = new DataTexture(new Uint8Array([90, 150, 215, 255]), 4, 1, RedFormat);
    toonMap.minFilter = NearestFilter;
    toonMap.magFilter = NearestFilter;
    toonMap.needsUpdate = true;
  }
  return toonMap;
}

function Mat({ color }: { color: string }) {
  return <meshToonMaterial color={color} gradientMap={getToonMap()} />;
}

// Bentuk berwarna kartun dengan garis tepi dari cangkang terbalik. Geometri dibuat dua kali (isi dan garis).
function Toon({ geometry, color, outline = 0.05, ...rest }: { geometry: ReactElement; color: string; outline?: number; position?: [number, number, number]; rotation?: [number, number, number]; scale?: [number, number, number] }) {
  return (
    <group {...rest}>
      <mesh>{geometry}<Mat color={color} /></mesh>
      {outline > 0 && <mesh scale={1 + outline}>{geometry}<meshBasicMaterial color={INK} side={BackSide} /></mesh>}
    </group>
  );
}

const fresnelVertex = `
varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main(){
  vUv = uv;
  vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

// Matahari: warna dari pusat ke tepi, dan cangkang cahaya lembut di luarnya.
const sunFragment = `
uniform vec3 uInner; uniform vec3 uOuter; uniform float uAlpha; uniform float uPower;
varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main(){
  float d = abs(dot(normalize(vN), normalize(vV)));
  gl_FragColor = vec4(mix(uOuter, uInner, pow(d, uPower)), uAlpha * pow(d, uPower));
}`;

// Berkas cahaya: memudar di kedua ujung dan di tepi supaya terlihat seperti sinar, bukan batang.
const beamFragment = `
uniform vec3 uColor; uniform float uAlpha;
varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main(){
  float fade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
  float soft = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
  gl_FragColor = vec4(uColor, uAlpha * fade * soft);
}`;

const shadowFragment = `
varying vec2 vUv;
void main(){
  float r = length(vUv - 0.5) * 2.0;
  gl_FragColor = vec4(0.16, 0.08, 0.35, (1.0 - smoothstep(0.25, 1.0, r)) * 0.32);
}`;
const planeVertex = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

function Beam({ from, to, alpha }: { from: [number, number, number]; to: [number, number, number]; alpha: number }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const direction = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize()),
      length: direction.length(),
    };
  }, [from, to]);
  const uniforms = useMemo(() => ({ uColor: { value: new Color("#FFE15A") }, uAlpha: { value: alpha } }), [alpha]);
  return (
    <mesh position={position} quaternion={quaternion} renderOrder={2}>
      <cylinderGeometry args={[0.2, 0.05, length, 20, 1, true]} />
      <shaderMaterial depthWrite={false} fragmentShader={beamFragment} side={DoubleSide} transparent uniforms={uniforms} vertexShader={fresnelVertex} />
    </mesh>
  );
}

function Plant({ heightCm, water }: { heightCm: number; water: Level }) {
  const stem = useRef<Mesh>(null);
  const leaves = useRef<Array<Group | null>>([]);
  const shown = useRef({ height: 1, droop: water === "low" ? 0.6 : 0 });
  const reduced = usePrefersReducedMotion();
  const droopTarget = water === "low" ? 0.6 : 0;

  useFrame(({ invalidate }, delta) => {
    const state = shown.current;
    const heightDiff = heightCm - state.height;
    const droopDiff = droopTarget - state.droop;
    const moving = Math.abs(heightDiff) > 0.01 || Math.abs(droopDiff) > 0.005;
    if (moving) {
      const factor = reduced.current ? 1 : Math.min(1, delta * 4);
      state.height += heightDiff * factor;
      state.droop += droopDiff * factor;
      invalidate();
    } else {
      state.height = heightCm;
      state.droop = droopTarget;
    }
    const stemHeight = 0.2 + state.height * CM_TO_UNITS;
    if (stem.current) {
      stem.current.scale.y = stemHeight;
      stem.current.position.y = SOIL_BASE + stemHeight / 2;
    }
    leaves.current.forEach((leaf, index) => {
      if (!leaf) return;
      const unlock = 1 + index * 1.7;
      const grow = Math.max(0, Math.min(1, (state.height - unlock) / 1.2));
      const side = index % 2 === 0 ? -1 : 1;
      leaf.visible = grow > 0.01;
      leaf.position.y = SOIL_BASE + stemHeight * (0.3 + 0.68 * (index / (LEAF_SLOTS - 1)));
      leaf.scale.setScalar(Math.max(0.001, grow));
      leaf.rotation.z = side * (0.3 + state.droop);
    });
  });

  return (
    <group>
      <mesh ref={stem}><cylinderGeometry args={[0.05, 0.065, 1, 10]} /><Mat color="#1FA85A" /></mesh>
      {Array.from({ length: LEAF_SLOTS }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        return <group key={index} ref={(node) => { leaves.current[index] = node; }}>
          <Toon color={index % 2 ? "#2FD27A" : "#2FBF71"} geometry={<sphereGeometry args={[1, 18, 12]} />} outline={0.09} position={[side * 0.28, 0, 0]} scale={[0.32, 0.07, 0.17]} />
        </group>;
      })}
    </group>
  );
}

function Sun({ light, target }: { light: Level; target: [number, number, number] }) {
  const position: [number, number, number] = [-1.7, 2.9, 0];
  const radius = [0.26, 0.34, 0.44][levelIndex[light] - 1];
  const glow = [1.9, 2.4, 3][levelIndex[light] - 1];
  const beamCount = levelIndex[light];
  const beamAlpha = [0.4, 0.5, 0.6][levelIndex[light] - 1];
  const core = useMemo(() => ({ uInner: { value: new Color("#FFF7B8") }, uOuter: { value: new Color("#FFB000") }, uAlpha: { value: 1 }, uPower: { value: 1.1 } }), []);
  const halo = useMemo(() => ({ uInner: { value: new Color("#FFE066") }, uOuter: { value: new Color("#FFD23F") }, uAlpha: { value: 0.5 }, uPower: { value: 2.4 } }), []);
  return (
    <group>
      <group position={position}>
        <mesh><sphereGeometry args={[radius, 28, 20]} /><shaderMaterial fragmentShader={sunFragment} uniforms={core} vertexShader={fresnelVertex} /></mesh>
        <mesh renderOrder={1} scale={glow}><sphereGeometry args={[radius, 24, 16]} /><shaderMaterial depthWrite={false} fragmentShader={sunFragment} side={BackSide} transparent uniforms={halo} vertexShader={fresnelVertex} /></mesh>
      </group>
      {Array.from({ length: beamCount }, (_, index) => {
        const offset = (index - (beamCount - 1) / 2) * 0.22;
        return <Beam alpha={beamAlpha} from={[position[0] + 0.5, position[1] - 0.4 + offset * 0.4, 0]} key={index} to={[target[0] - 0.1, target[1] + 0.5 + offset, 0]} />;
      })}
    </group>
  );
}

function WaterGauge({ water }: { water: Level }) {
  const fill = { low: 0.25, medium: 0.65, high: 1 }[water];
  const tube = 1.3;
  return (
    <group position={[-1.25, 0, 0.3]}>
      <Toon color="#F7F5FC" geometry={<boxGeometry args={[0.22, tube, 0.12]} />} outline={0.12} position={[0, tube / 2 + 0.05, 0]} />
      <mesh position={[0, 0.05 + (tube * fill) / 2, 0.07]}><boxGeometry args={[0.15, tube * fill, 0.05]} /><Mat color="#12A8F0" /></mesh>
    </group>
  );
}

function Ruler({ top }: { top: number }) {
  const ticks = Math.floor(top / 2);
  return (
    <group position={[1.4, 0, 0.2]}>
      <Toon color="#FFE066" geometry={<boxGeometry args={[0.07, 14 * CM_TO_UNITS + 0.2, 0.05]} />} outline={0.1} position={[0, SOIL_BASE + (14 * CM_TO_UNITS) / 2 + 0.1, 0]} />
      {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[0.1, SOIL_BASE + 0.2 + index * 2 * CM_TO_UNITS, 0]}><boxGeometry args={[index <= ticks ? 0.26 : 0.18, 0.03, 0.05]} /><meshBasicMaterial color={index <= ticks ? "#7B2FF7" : INK} /></mesh>)}
    </group>
  );
}

function Scene({ light, water, heightCm }: { light: Level; water: Level; heightCm: number }) {
  const soilColor = { low: "#C9A27E", medium: "#8A5E3F", high: "#4A3024" }[water];
  const plantTop: [number, number, number] = [0, SOIL_BASE + 0.2 + heightCm * CM_TO_UNITS, 0];
  const ambient = [0.8, 0.9, 1.0][levelIndex[light] - 1];
  const directional = [1.3, 2.2, 3][levelIndex[light] - 1];
  const shadow = useMemo(() => ({}), []);
  return (
    <>
      <ambientLight intensity={ambient} />
      <directionalLight intensity={directional} position={[-3, 5, 5]} />
      <Toon color="#45C4F5" geometry={<cylinderGeometry args={[1.9, 1.9, 0.1, 48]} />} outline={0.012} position={[0, -0.05, 0]} />
      <mesh position={[0, 0.006, 0]} renderOrder={1} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 2.6]} />
        <shaderMaterial depthWrite={false} fragmentShader={shadowFragment} transparent uniforms={shadow} vertexShader={planeVertex} />
      </mesh>
      <Toon color="#FF63BC" geometry={<cylinderGeometry args={[0.75, 0.55, 0.7, 32]} />} outline={0.045} position={[0, 0.38, 0]} />
      <Toon color="#E5309B" geometry={<torusGeometry args={[0.77, 0.07, 10, 36]} />} outline={0.08} position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh position={[0, SOIL_BASE - 0.03, 0]}><cylinderGeometry args={[0.72, 0.72, 0.06, 32]} /><Mat color={soilColor} /></mesh>
      {water === "high" && <mesh position={[0, SOIL_BASE + 0.01, 0]}><cylinderGeometry args={[0.64, 0.64, 0.02, 32]} /><meshBasicMaterial color="#29C5F6" opacity={0.75} transparent /></mesh>}
      <Plant heightCm={heightCm} water={water} />
      <Sun light={light} target={plantTop} />
      <WaterGauge water={water} />
      <Ruler top={heightCm} />
    </>
  );
}

export default function PlantLab3D({ light, water, heightCm, fallback }: { light: Level; water: Level; heightCm: number; fallback: ReactNode }) {
  return (
    <TurntableScene
      cameraPosition={[0, 1.65, 8.6]}
      className="lab-scene-3d"
      fallback={fallback}
      hint="Geser untuk melihat dari sisi lain. Tabung kiri menunjukkan air, penggaris kanan menunjukkan tinggi."
      label="Model 3D tanaman, matahari, tabung air, dan penggaris"
      lookAt={[0, 1.3, 0]}
      ownLights
    >
      <Scene heightCm={heightCm} light={light} water={water} />
    </TurntableScene>
  );
}
