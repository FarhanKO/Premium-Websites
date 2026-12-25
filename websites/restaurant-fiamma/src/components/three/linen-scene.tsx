"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { useUI } from "@/lib/store";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uScroll;
  uniform vec2 uSize;
  varying vec2 vUv;
  varying vec3 vPos;

  float folds(vec2 p, float t) {
    float h = sin(p.x * 0.9 + t * 0.55) * 0.12;
    h += sin(p.y * 1.7 + t * 0.45 + p.x * 0.6) * 0.07;
    h += sin((p.x * 0.7 - p.y) * 2.6 - t * 0.9) * 0.025;
    h += sin(p.x * 5.1 + p.y * 3.3 + t * 1.4) * 0.008;
    return h;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float t = uTime;
    float h = folds(pos.xy, t) * (1.0 + uScroll * 1.6);

    // a soft ripple travels out from the cursor
    vec2 m = (uMouse - 0.5) * uSize;
    float d = distance(pos.xy, m);
    h += sin(d * 7.0 - t * 4.2) * exp(-d * 1.6) * 0.07 * uHover;
    h -= exp(-d * d * 2.5) * 0.12 * uHover;

    pos.z += h;
    vPos = (modelMatrix * vec4(pos, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uLinen;
  uniform vec3 uStripe;
  uniform vec2 uSize;
  varying vec2 vUv;
  varying vec3 vPos;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  // anti-aliased band centred on c with half-width w
  float band(float y, float c, float w) {
    float d = abs(y - c) - w;
    float aa = fwidth(y) * 1.2;
    return 1.0 - smoothstep(-aa, aa, d);
  }

  void main() {
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec3 light = normalize(vec3(-0.35, 0.55, 1.0));
    float diff = clamp(dot(n, light), 0.0, 1.0);

    // linen: uneven slub threads plus a fine weave
    vec2 p = vUv * uSize;
    float slubX = noise(vec2(p.x * 3.0, p.y * 140.0));
    float slubY = noise(vec2(p.x * 140.0, p.y * 3.0));
    float weave = (sin(p.x * 260.0) * sin(p.y * 260.0)) * 0.5 + 0.5;
    vec3 col = uLinen - (slubX * 0.035 + slubY * 0.03 + weave * 0.018);

    // tea-towel stripes along the bottom and top edges
    float y = vUv.y;
    float s = band(y, 0.118, 0.012) + band(y, 0.148, 0.0035) + band(y, 0.163, 0.0035);
    s += band(y, 0.905, 0.003) + band(y, 0.917, 0.003);
    s = clamp(s, 0.0, 1.0);
    vec3 stripe = uStripe * (0.92 + slubX * 0.12);
    col = mix(col, stripe, s);

    // soft daylight from the top left
    col *= 0.86 + 0.2 * diff;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Cloth({ pointer, scroll }: { pointer: React.RefObject<{ x: number; y: number; active: number }>; scroll: React.RefObject<number> }) {
  const mesh = React.useRef<THREE.Mesh>(null);
  const material = React.useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  const w = viewport.width * 1.25;
  const h = viewport.height * 1.3;

  const [uniforms] = React.useState(() => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uScroll: { value: 0 },
      uSize: { value: new THREE.Vector2(1, 1) },
      uLinen: { value: new THREE.Color("#f7f2e8") },
      uStripe: { value: new THREE.Color("#cf3a24") },
  }));

  useFrame((state, delta) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value += Math.min(delta, 0.05);
    u.uSize.value.set(w, h);
    const p = pointer.current;
    u.uMouse.value.lerp(new THREE.Vector2(p.x, p.y), 0.08);
    u.uHover.value += (p.active - u.uHover.value) * 0.05;
    u.uScroll.value += ((scroll.current ?? 0) - u.uScroll.value) * 0.08;
    if (mesh.current) mesh.current.rotation.x = -0.18 - u.uScroll.value * 0.12;
    state.invalidate();
  });

  return (
    <mesh ref={mesh} rotation={[-0.18, 0, 0]} position={[0, 0.1, 0]}>
      <planeGeometry args={[w, h, 160, 100]} />
      <shaderMaterial ref={material} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
    </mesh>
  );
}

export default function LinenScene() {
  const wrap = React.useRef<HTMLDivElement>(null);
  const pointer = React.useRef({ x: 0.5, y: 0.5, active: 0 });
  const scroll = React.useRef(0);
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.current.x = (e.clientX - r.left) / r.width;
      pointer.current.y = 1 - (e.clientY - r.top) / r.height;
      pointer.current.active = e.clientY >= r.top && e.clientY <= r.bottom ? 1 : 0;
    };
    const onLeave = () => (pointer.current.active = 0);
    const onScroll = () => {
      scroll.current = Math.min(1, window.scrollY / Math.max(1, el.offsetHeight));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        camera={{ fov: 32, position: [0, 0, 6] }}
        onCreated={({ gl }) => {
          gl.setClearColor("#f6f1e7");
          // lets the intro know the tablecloth is up
          requestAnimationFrame(() => useUI.getState().setClothReady());
        }}
      >
        <Cloth pointer={pointer} scroll={scroll} />
      </Canvas>
    </div>
  );
}
