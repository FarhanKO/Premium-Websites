"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text, useTexture } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import * as THREE from "three";


/* ----------------------------------------------------------------------------
   A tilted ring of photographs orbiting the heading — after ThreeUI's
   Gallery Heading. The heading is set in the scene itself, so the tiles on the
   near side of the ring pass in front of it and the far side passes behind.
---------------------------------------------------------------------------- */

export type RingTile = { src: string; label: string; slug: string };

const RADIUS = 3.8;
const TILE = 1.55;
const TILT_X = -1.02;
const TILT_Z = 0.36;

function roundedTile(size: number, radius: number) {
  const s = new THREE.Shape();
  const h = size / 2;
  const r = radius * size;
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  const g = new THREE.ShapeGeometry(s, 8);
  // ShapeGeometry lays UVs in shape units; remap them to 0..1 for the photograph
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + h) / size, (pos.getY(i) + h) / size);
  return g;
}

function Tiles({
  tiles,
  progress,
  hovered,
  onHover,
  onPick,
}: {
  tiles: RingTile[];
  progress: MotionValue<number>;
  hovered: number | null;
  onHover: (i: number | null) => void;
  onPick: (i: number) => void;
}) {
  const spin = React.useRef<THREE.Group>(null);
  const textures = useTexture(tiles.map((t) => t.src));
  const geo = React.useMemo(() => roundedTile(TILE, 0.08), []);
  const materials = React.useMemo(
    () =>
      textures.map((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide, transparent: true });
      }),
    [textures],
  );
  const scales = React.useRef(tiles.map(() => 1));
  const velocity = React.useRef(0);
  const last = React.useRef(progress.get());

  useFrame((_, dt) => {
    const g = spin.current;
    if (!g) return;
    // scrolling adds momentum to the slow orbit, then it settles back
    const p = progress.get();
    velocity.current += (p - last.current) * 9;
    last.current = p;
    velocity.current *= Math.exp(-dt * 2.4);
    const idle = hovered === null ? 0.09 : 0.025;
    g.rotation.z -= (idle + velocity.current) * dt * 1.6;

    g.children.forEach((child, i) => {
      const target = hovered === i ? 1.18 : 1;
      scales.current[i] += (target - scales.current[i]) * (1 - Math.exp(-dt * 8));
      child.scale.setScalar(scales.current[i]);
      const m = materials[i];
      const fade = hovered === null || hovered === i ? 1 : 0.55;
      m.opacity += (fade - m.opacity) * (1 - Math.exp(-dt * 6));
    });
  });

  return (
    <group rotation={[TILT_X, 0, TILT_Z]}>
      <group ref={spin}>
        {tiles.map((t, i) => {
          const a = (i / tiles.length) * Math.PI * 2;
          return (
            <mesh
              key={`${t.src}-${i}`}
              geometry={geo}
              material={materials[i]}
              position={[Math.cos(a) * RADIUS, Math.sin(a) * RADIUS, 0]}
              rotation={[0, 0, a - Math.PI / 2]}
              onPointerOver={(e) => {
                e.stopPropagation();
                onHover(i);
              }}
              onPointerOut={() => onHover(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPick(i);
              }}
            />
          );
        })}
      </group>
    </group>
  );
}

function Heading() {
  const { viewport } = useThree();
  const size = Math.min(1.25, viewport.width / 7.2);
  return (
    <group>
      <Text font="/fonts/bodoni-moda-96.ttf" fontSize={size} color="#1a1915" anchorX="center" anchorY="bottom-baseline" position={[0, size * 0.08, 0]} letterSpacing={-0.02}>
        Rooms
      </Text>
      <Text font="/fonts/bodoni-moda-96-italic.ttf" fontSize={size} color="#1a1915" anchorX="center" anchorY="bottom-baseline" position={[0, -size * 0.82, 0]} letterSpacing={-0.02}>
        & Suites
      </Text>
    </group>
  );
}

function Drift() {
  const pointer = React.useRef({ x: 0, y: 0 });
  React.useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useFrame(({ camera, size }, dt) => {
    const k = 1 - Math.exp(-dt * 2);
    // on a phone the ring needs more distance to fit the width
    const z = size.width < size.height ? 13 * Math.min(1.9, size.height / size.width) : 13;
    camera.position.z += (z - camera.position.z) * k;
    camera.position.x += (pointer.current.x * 0.6 - camera.position.x) * k;
    camera.position.y += (-pointer.current.y * 0.4 - camera.position.y) * k;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function SuiteRingScene({
  tiles,
  progress,
  active,
  hovered,
  onHover,
  onPick,
}: {
  tiles: RingTile[];
  progress: MotionValue<number>;
  active: boolean;
  hovered: number | null;
  onHover: (i: number | null) => void;
  onPick: (i: number) => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 13], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      style={{ cursor: hovered === null ? "default" : "pointer" }}
    >
      <fog attach="fog" args={["#f1ece3", 11, 19]} />
      <React.Suspense fallback={null}>
        <Tiles tiles={tiles} progress={progress} hovered={hovered} onHover={onHover} onPick={onPick} />
        <Heading />
      </React.Suspense>
      <Drift />
    </Canvas>
  );
}
