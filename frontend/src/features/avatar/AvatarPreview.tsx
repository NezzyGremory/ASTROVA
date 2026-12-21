"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { AvatarConfig } from "@/types/api";

const starterAvatar: AvatarConfig = {
  presentation: "explorer",
  hair: "hair-comet",
  outfit: "outfit-starter",
  shoes: "shoes-starter",
  accessory: "accessory-none",
};

function ExplorerFigure({ config }: { config: AvatarConfig }) {
  const jacket = config.outfit === "outfit-lab" ? "#FFFFFF" : "#7139C8";
  const hair = config.hair === "hair-orbit" ? "#241443" : "#49316F";
  const shoes = config.shoes === "shoes-orbit" ? "#9569E8" : "#241443";
  return (
    <group position={[0, -0.12, 0]}>
      <mesh position={[0, 0.08, 0]}>
        <capsuleGeometry args={[0.43, 0.72, 5, 10]} />
        <meshBasicMaterial color={jacket} />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <sphereGeometry args={[0.42, 24, 18]} />
        <meshBasicMaterial color="#DCCBFF" />
      </mesh>
      <mesh position={[0, 1.24, -0.04]} scale={config.presentation === "explorerine" ? [1.04, 0.48, 1] : [1, 0.3, 0.94]}>
        <sphereGeometry args={[0.4, 24, 16]} />
        <meshBasicMaterial color={hair} />
      </mesh>
      {config.accessory === "topi-penjelajah" && <mesh position={[0, 1.42, 0]}>
        <cylinderGeometry args={[0.42, 0.48, 0.16, 24]} />
        <meshBasicMaterial color="#9569E8" />
      </mesh>}
      <mesh position={[0, 0.98, 0.36]} scale={[0.56, 0.23, 0.12]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshBasicMaterial color="#241443" />
      </mesh>
      <mesh position={[-0.48, -0.48, 0.02]} rotation={[0, 0, -0.14]}>
        <capsuleGeometry args={[0.13, 0.5, 4, 8]} />
        <meshBasicMaterial color="#9569E8" />
      </mesh>
      <mesh position={[0.48, -0.48, 0.02]} rotation={[0, 0, 0.14]}>
        <capsuleGeometry args={[0.13, 0.5, 4, 8]} />
        <meshBasicMaterial color="#9569E8" />
      </mesh>
      <mesh position={[-0.2, -0.79, 0.03]}>
        <boxGeometry args={[0.29, 0.18, 0.42]} />
        <meshBasicMaterial color={shoes} />
      </mesh>
      <mesh position={[0.2, -0.79, 0.03]}>
        <boxGeometry args={[0.29, 0.18, 0.42]} />
        <meshBasicMaterial color={shoes} />
      </mesh>
    </group>
  );
}

function AvatarFallback() {
  return (
    <div className="avatar-fallback" role="img" aria-label="Ilustrasi penjelajah ASTROVA">
      <span className="avatar-head"><span /></span>
      <span className="avatar-body" />
      <span className="avatar-leg avatar-leg-left" />
      <span className="avatar-leg avatar-leg-right" />
    </div>
  );
}

export default function AvatarPreview({ config = starterAvatar }: { config?: AvatarConfig }) {
  return (
    <div className="avatar-preview" aria-label="Pratinjau avatar penjelajah tiga dimensi. Tarik untuk memutar." role="group">
      <Canvas
        aria-hidden="true"
        camera={{ position: [0, 0.15, 4.2], fov: 38 }}
        dpr={[1, 1.5]}
        fallback={<AvatarFallback />}
        gl={{ antialias: true, alpha: true }}
      >
        <ExplorerFigure config={config} />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate={false} minPolarAngle={1.2} maxPolarAngle={1.9} />
      </Canvas>
      <span className="avatar-caption">Penjelajah demo</span>
    </div>
  );
}
