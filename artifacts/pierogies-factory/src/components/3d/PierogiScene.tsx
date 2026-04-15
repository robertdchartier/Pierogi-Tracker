import { useRef, Suspense, useEffect, useState, Component, ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function PierogiMesh() {
  const groupRef = useRef<THREE.Group>(null!);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y += 0.006;
    groupRef.current.position.y = Math.sin(t * 0.7) * 0.05;
  });
  const crimpCount = 20;
  return (
    <group ref={groupRef} rotation={[0.22, 0.3, 0]}>
      <mesh castShadow scale={[1.85, 0.58, 1.2]}>
        <sphereGeometry args={[1, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
        <meshStandardMaterial color="#D8C9A0" roughness={0.75} metalness={0.02} />
      </mesh>
      <mesh scale={[1.82, 0.6, 1.18]} position={[0, 0.05, 0]}>
        <sphereGeometry args={[1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
        <meshStandardMaterial color="#EAD9B0" roughness={0.65} metalness={0.0} />
      </mesh>
      <mesh scale={[1.87, 0.18, 1.24]} rotation={[0, 0, 0]}>
        <torusGeometry args={[1, 0.072, 10, 128]} />
        <meshStandardMaterial color="#B8A880" roughness={0.9} metalness={0.0} />
      </mesh>
      {Array.from({ length: crimpCount }, (_, i) => {
        const angle = (i / crimpCount) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 1.87, 0, Math.sin(angle) * 1.24]} scale={[0.062, 0.14, 0.062]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#A89870" : "#C4B488"} roughness={0.92} />
          </mesh>
        );
      })}
    </group>
  );
}

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.7} color="#fff8e8" />
      <pointLight position={[3, 6, 3]} intensity={3.5} color="#ffe8c0" castShadow />
      <pointLight position={[-3, 2, -2]} intensity={1.4} color="#ffcc88" />
      <pointLight position={[0, -4, 3]} intensity={0.8} color="#ffffff" />
      <Environment preset="sunset" />
      <Float speed={1.2} rotationIntensity={0.06} floatIntensity={0.35}>
        <PierogiMesh />
      </Float>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Accurate SVG Pierogi — pale cream dough + pan-fry patches
   Based on real pierogi reference photo
   ───────────────────────────────────────────────────────────── */
function PierogiFallback({ className = "" }: { className?: string }) {
  return (
    <div className={`${className} flex items-center justify-center`}>
      <svg
        viewBox="0 0 320 230"
        style={{ width: "100%", maxWidth: 290, overflow: "visible" }}
        aria-hidden
      >
        <defs>
          {/* ── DOUGH BODY GRADIENT
              Real pierogies = pale cream/beige cooked pasta dough,
              NOT golden yellow. Light ivory at the highlight,
              warm beige in the mid-tones, shadowed dough at edges. ── */}
          <radialGradient id="pg-body" cx="38%" cy="22%" r="76%">
            <stop offset="0%"   stopColor="#F5EDD5" />
            <stop offset="28%"  stopColor="#E4D2AA" />
            <stop offset="60%"  stopColor="#CAB98C" />
            <stop offset="100%" stopColor="#A89870" />
          </radialGradient>

          {/* Clip mask — pan-fry patches must stay inside the body shape */}
          <clipPath id="pg-clip">
            <path d="M 26 146 A 134 80 0 0 1 294 146 Z" />
          </clipPath>
        </defs>

        {/* ── ANIMATION: pure vertical bob, no rotation, no scale ── */}
        <style>{`
          @keyframes pgBob {
            0%, 100% { transform: translateY(0px);  }
            50%       { transform: translateY(-20px); }
          }
          .pg-bob { animation: pgBob 2.8s ease-in-out infinite; }
        `}</style>

        {/* ── STATIC SHADOW — does NOT move with the body ── */}
        <ellipse cx="160" cy="200" rx="114" ry="12"
          fill="rgba(0,0,0,0.20)" />

        {/* ── FLOATING PIEROGI ── */}
        <g className="pg-bob">

          {/* Depth/thickness edge — warm dough-brown, not near-black */}
          <path d="M 20 152 A 140 86 0 0 1 300 152 Z"
            fill="#9E8B6A" />

          {/* Main dough body face */}
          <path d="M 26 146 A 134 80 0 0 1 294 146 Z"
            fill="url(#pg-body)" />

          {/* ── PAN-FRY PATCHES
              Clipped to body shape. Real pierogies get irregular
              golden-brown spots where they touch the hot griddle. ── */}
          <g clipPath="url(#pg-clip)">
            {/* Large center-left patch — main contact area */}
            <ellipse cx="122" cy="116" rx="66" ry="32"
              fill="#C09040" fillOpacity="0.50"
              transform="rotate(-14, 122, 116)" />
            {/* Medium right patch */}
            <ellipse cx="218" cy="124" rx="40" ry="20"
              fill="#B07A28" fillOpacity="0.40"
              transform="rotate(9, 218, 124)" />
            {/* Small upper-left accent */}
            <ellipse cx="86" cy="92" rx="26" ry="13"
              fill="#C8A040" fillOpacity="0.30"
              transform="rotate(-20, 86, 92)" />
            {/* Tiny highlight on large patch — slightly lighter center */}
            <ellipse cx="112" cy="108" rx="28" ry="14"
              fill="#D4AE58" fillOpacity="0.25"
              transform="rotate(-14, 112, 108)" />
          </g>

          {/* ── CRIMP SEAM — dough-toned rope folds along curved edge ──
              Real crimp = same pale dough as body, with subtle shadow
              between each pressed fold. NOT dark amber. ── */}

          {/* Layer 1 — shadow between folds (dough shadow tone) */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="#7A6A4C"
            strokeWidth="26"
            strokeLinecap="butt"
            strokeDasharray="24 8"
          />

          {/* Layer 2 — body of each crimp fold (mid dough beige) */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="#C4B080"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray="22 10"
            strokeDashoffset="1"
          />

          {/* Layer 3 — highlight ridge on top of each fold (pale ivory) */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="#E8E0C4"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray="18 14"
            strokeDashoffset="3"
          />

          {/* Layer 4 — specular sheen along crimp top (near-white) */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="rgba(255,252,242,0.55)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="14 18"
            strokeDashoffset="5"
          />

          {/* Flat bottom seam shadow */}
          <line x1="26" y1="146" x2="294" y2="146"
            stroke="#786850"
            strokeWidth="3"
            strokeLinecap="round" />

          {/* ── SURFACE HIGHLIGHTS
              Dough surface has slight sheen from cooking oil/butter.
              Softer and less bright than a pastry highlight. ── */}
          <ellipse cx="116" cy="90" rx="58" ry="29"
            fill="white" opacity="0.10"
            transform="rotate(-14, 116, 90)" />
          <ellipse cx="96" cy="79" rx="23" ry="12"
            fill="white" opacity="0.18"
            transform="rotate(-14, 96, 79)" />
          <ellipse cx="82" cy="72" rx="7" ry="4"
            fill="white" opacity="0.38"
            transform="rotate(-14, 82, 72)" />
        </g>
      </svg>
    </div>
  );
}

export function PierogiScene({ className = "" }: { className?: string }) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglOk(canUseWebGL());
  }, []);

  if (webglOk === null) return <div className={className} />;

  if (!webglOk) return <PierogiFallback className={className} />;

  return (
    <div className={className} aria-hidden>
      <CanvasErrorBoundary fallback={<PierogiFallback className="w-full h-full" />}>
        <Suspense fallback={<PierogiFallback className="w-full h-full" />}>
          <Canvas
            camera={{ position: [0, 1.4, 4.8], fov: 40 }}
            shadows
            gl={{ antialias: true, alpha: true, failIfMajorPerformanceCaveat: false }}
            style={{ background: "transparent" }}
          >
            <SceneContent />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
}
