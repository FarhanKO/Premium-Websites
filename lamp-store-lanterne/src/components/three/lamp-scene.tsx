"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PresentationControls } from "@react-three/drei";

import type { ShadeProfile } from "@/lib/products";

export type LampSceneProps = {
  profile: ShadeProfile;
  color: string;
  metal?: boolean;
  on: boolean;
  /** Pause rendering when the canvas is off-screen. */
  active?: boolean;
};

const CEILING = 2.7;
const CORD = 2.35;

// Each shade is a 2D silhouette spun around the Y axis (LatheGeometry), the
// same way real metal shades are spun on a lathe.
function profilePoints(profile: Exclude<ShadeProfile, "globe">) {
  const pts: THREE.Vector2[] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (profile === "dome") {
      const a = (t * Math.PI) / 2;
      pts.push(new THREE.Vector2(0.08 + Math.sin(a) * 1.0, Math.cos(a) * 0.62));
    } else if (profile === "cone") {
      pts.push(new THREE.Vector2(0.09 + t * 0.6, 1.05 * (1 - t)));
    } else {
      pts.push(new THREE.Vector2(0.1 + 0.32 * t + 0.48 * Math.pow(t, 3.4), 0.86 * (1 - t)));
    }
  }
  const last = pts[pts.length - 1];
  pts.push(new THREE.Vector2(last.x + 0.025, -0.02));
  return pts;
}

const shadeSize: Record<ShadeProfile, { height: number; radius: number; bulbY: number }> = {
  dome: { height: 0.62, radius: 1.1, bulbY: 0.2 },
  cone: { height: 1.05, radius: 0.71, bulbY: 0.32 },
  bell: { height: 0.86, radius: 0.93, bulbY: 0.28 },
  globe: { height: 1.24, radius: 0.62, bulbY: 0.62 },
};

// A soft cone of light: fades towards the floor and towards its silhouette
// edges so it reads as haze rather than a solid shape.
const beamShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying float vFacing;
    void main() {
      vUv = uv;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      vFacing = abs(dot(n, normalize(-mv.xyz)));
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    uniform vec3 uColor;
    varying vec2 vUv;
    varying float vFacing;
    void main() {
      float a = pow(vUv.y, 1.6) * pow(vFacing, 2.5) * uOpacity;
      gl_FragColor = vec4(uColor * a, a);
    }
  `,
};

// three.js reads alpha maps from the green channel, so the falloff is drawn
// in greyscale on black rather than with canvas transparency.
function useRadialTexture() {
  return React.useMemo(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, size, size);
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.45, "#5a5a5a");
    g.addColorStop(1, "#000");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    return tex;
  }, []);
}

function Lamp({ profile, color, metal, on }: Omit<LampSceneProps, "active">) {
  const swing = React.useRef<THREE.Group>(null);
  const shadeMat = React.useRef<THREE.MeshStandardMaterial>(null);
  const capMat = React.useRef<THREE.MeshStandardMaterial>(null);
  const liningMat = React.useRef<THREE.MeshStandardMaterial>(null);
  const bulbMat = React.useRef<THREE.MeshStandardMaterial>(null);
  const beamMat = React.useRef<THREE.ShaderMaterial>(null);
  const light = React.useRef<THREE.PointLight>(null);
  const floorLight = React.useRef<THREE.SpotLight>(null);
  const level = React.useRef(on ? 1 : 0);

  const target = React.useMemo(() => new THREE.Color(color), [color]);
  const geometry = React.useMemo(() => (profile === "globe" ? null : new THREE.LatheGeometry(profilePoints(profile), 128)), [profile]);
  const beamUniforms = React.useMemo(() => ({ uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#ffb867") } }), []);
  const { height, radius, bulbY } = shadeSize[profile];
  const spotTarget = React.useMemo(() => new THREE.Object3D(), []);

  React.useEffect(() => () => geometry?.dispose(), [geometry]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (swing.current) {
      swing.current.rotation.z = Math.sin(t * 0.65) * 0.03;
      swing.current.rotation.x = Math.sin(t * 0.45 + 1.3) * 0.02;
    }
    level.current = THREE.MathUtils.damp(level.current, on ? 1 : 0, 3.2, delta);
    const l = level.current;
    const k = 1 - Math.exp(-7 * delta);
    shadeMat.current?.color.lerp(target, k);
    if (metal) capMat.current?.color.lerp(target, k);
    if (shadeMat.current) {
      shadeMat.current.metalness = THREE.MathUtils.lerp(shadeMat.current.metalness, metal ? 0.95 : 0.05, k);
      shadeMat.current.roughness = THREE.MathUtils.lerp(shadeMat.current.roughness, metal ? 0.3 : 0.62, k);
      if (profile === "globe") shadeMat.current.emissiveIntensity = 0.04 + l * 1.4;
    }
    if (liningMat.current) liningMat.current.emissiveIntensity = l * 0.9;
    if (bulbMat.current) bulbMat.current.emissiveIntensity = 0.08 + l * 7;
    if (light.current) light.current.intensity = l * 14;
    if (floorLight.current) floorLight.current.intensity = l * 22;
    if (beamMat.current) beamMat.current.uniforms.uOpacity.value = l * 0.22;
  });

  return (
    <group ref={swing} position={[0, CEILING, 0]}>
      <mesh position={[0, -CORD / 2, 0]}>
        <cylinderGeometry args={[0.011, 0.011, CORD, 8]} />
        <meshStandardMaterial color="#141210" roughness={0.7} />
      </mesh>

      <group position={[0, -CORD - height, 0]}>
        <mesh position={[0, height + 0.05, 0]}>
          <cylinderGeometry args={[0.065, 0.085, 0.14, 32]} />
          <meshStandardMaterial ref={capMat} color={metal ? color : "#1b1917"} metalness={0.8} roughness={0.35} />
        </mesh>

        {geometry ? (
          <>
            <mesh geometry={geometry}>
              <meshStandardMaterial ref={shadeMat} color={color} side={THREE.DoubleSide} metalness={metal ? 0.95 : 0.05} roughness={metal ? 0.3 : 0.62} envMapIntensity={1.1} />
            </mesh>
            <mesh geometry={geometry} scale={[0.975, 0.985, 0.975]} position={[0, -0.004, 0]}>
              <meshStandardMaterial ref={liningMat} color="#f3ece1" emissive="#ffc98a" emissiveIntensity={0} side={THREE.DoubleSide} roughness={0.9} />
            </mesh>
            <mesh position={[0, -1.55, 0]}>
              <cylinderGeometry args={[radius * 0.92, radius * 2.6, 3.1, 96, 1, true]} />
              <shaderMaterial
                ref={beamMat}
                args={[{ ...beamShader, uniforms: beamUniforms }]}
                transparent
                premultipliedAlpha
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.FrontSide}
              />
            </mesh>
          </>
        ) : (
          <mesh position={[0, height / 2, 0]}>
            <sphereGeometry args={[radius, 96, 96]} />
            <meshStandardMaterial ref={shadeMat} color="#f6f1e8" emissive="#ffcf94" emissiveIntensity={0.04} roughness={0.35} transparent opacity={0.97} />
          </mesh>
        )}

        <mesh position={[0, bulbY, 0]}>
          <sphereGeometry args={[profile === "globe" ? 0.18 : 0.13, 32, 32]} />
          <meshStandardMaterial ref={bulbMat} color="#fff6e5" emissive="#ffb35c" emissiveIntensity={0.08} toneMapped={false} />
        </mesh>
        <pointLight ref={light} position={[0, bulbY - 0.15, 0]} color="#ffb867" intensity={0} distance={9} decay={1.6} />
        <primitive object={spotTarget} position={[0, -4, 0]} />
        <spotLight ref={floorLight} position={[0, bulbY, 0]} target={spotTarget} angle={0.75} penumbra={1} color="#ffb867" intensity={0} distance={10} decay={1.4} />
      </group>
    </group>
  );
}

function Floor() {
  const alpha = useRadialTexture();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.75, 0]}>
      <circleGeometry args={[4.2, 64]} />
      <meshStandardMaterial color="#2a221b" roughness={0.95} transparent alphaMap={alpha} depthWrite={false} />
    </mesh>
  );
}

export default function LampScene({ profile, color, metal = false, on, active = true }: LampSceneProps) {
  return (
    <Canvas
      // Cap pixel density on phones: visually identical, far fewer pixels to shade.
      dpr={window.innerWidth < 768 ? [1, 1.5] : [1, 1.75]}
      // "demand" still draws the first frame, so shaders compile while paused.
      frameloop={active ? "always" : "demand"}
      camera={{ position: [0, 0.35, 6.4], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ camera }) => camera.lookAt(0, -0.3, 0)}
      role="img"
      aria-label="Interactive 3D lamp. Drag to rotate."
    >
      <ambientLight intensity={on ? 0.35 : 0.7} />
      <directionalLight position={[3, 4, 4]} intensity={on ? 0.5 : 1.3} color="#fff4e6" />
      <directionalLight position={[-4, 1, -2]} intensity={0.4} color="#c9d4ff" />
      {/* rim light from behind so dark finishes keep a readable silhouette */}
      <directionalLight position={[0, 2.5, -5]} intensity={1.6} color="#ffe2bf" />
      <PresentationControls global={false} cursor snap speed={1.4} polar={[-0.12, 0.2]} azimuth={[-Math.PI / 2.5, Math.PI / 2.5]}>
        <Lamp profile={profile} color={color} metal={metal} on={on} />
      </PresentationControls>
      <Floor />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff1dc" position={[0, 3, -5]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffd29a" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ffffff" position={[3, 2.5, 3]} scale={1.4} />
      </Environment>
    </Canvas>
  );
}
