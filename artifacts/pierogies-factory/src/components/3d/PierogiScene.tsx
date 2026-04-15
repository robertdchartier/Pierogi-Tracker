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

/* ── 3D Mesh ── */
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
        <meshStandardMaterial color="#D09030" roughness={0.55} metalness={0.08} />
      </mesh>
      <mesh scale={[1.82, 0.6, 1.18]} position={[0, 0.05, 0]}>
        <sphereGeometry args={[1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
        <meshStandardMaterial color="#E8B040" roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh scale={[1.87, 0.18, 1.24]} rotation={[0, 0, 0]}>
        <torusGeometry args={[1, 0.072, 10, 128]} />
        <meshStandardMaterial color="#7A4E0C" roughness={0.9} metalness={0.02} />
      </mesh>
      {Array.from({ length: crimpCount }, (_, i) => {
        const angle = (i / crimpCount) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 1.87, 0, Math.sin(angle) * 1.24]} scale={[0.062, 0.14, 0.062]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#6A4008" : "#8A5818"} roughness={0.92} />
          </mesh>
        );
      })}
    </group>
  );
}

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.6} color="#fff8e8" />
      <pointLight position={[3, 6, 3]} intensity={4.0} color="#ffcc66" castShadow />
      <pointLight position={[-3, 2, -2]} intensity={1.6} color="#ff9944" />
      <pointLight position={[0, -4, 3]} intensity={0.8} color="#ffffff" />
      <Environment preset="sunset" />
      <Float speed={1.2} rotationIntensity={0.06} floatIntensity={0.35}>
        <PierogiMesh />
      </Float>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Realistic SVG Pierogi — clean float, static shadow, dash crimp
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
          {/* Main golden body gradient — light at top-center, dark at edges */}
          <radialGradient id="pg-body" cx="40%" cy="24%" r="72%">
            <stop offset="0%"   stopColor="#F4C842" />
            <stop offset="38%"  stopColor="#D49030" />
            <stop offset="72%"  stopColor="#AA6E1A" />
            <stop offset="100%" stopColor="#7C4C0E" />
          </radialGradient>

          {/* Pan-fried bottom darkening */}
          <radialGradient id="pg-fry" cx="50%" cy="95%" r="50%">
            <stop offset="0%"   stopColor="#8A4E0A" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#8A4E0A" stopOpacity="0" />
          </radialGradient>

          {/* Soft outer glow for the pierogi edges */}
          <filter id="pg-glow" x="-8%" y="-8%" width="116%" height="130%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* ── INLINE CSS: pure translateY bob — NO rotation, NO scale ── */}
        <style>{`
          @keyframes pgBob {
            0%,100% { transform: translateY(0px);  }
            50%      { transform: translateY(-20px); }
          }
          .pg-bob {
            animation: pgBob 2.8s ease-in-out infinite;
          }
        `}</style>

        {/* ── STATIC SHADOW (does NOT float) ── */}
        <ellipse cx="160" cy="200" rx="114" ry="12"
          fill="rgba(0,0,0,0.22)" />

        {/* ── FLOATING PIEROGI ── */}
        <g className="pg-bob">

          {/* Depth edge — gives thickness illusion */}
          <path d="M 20 152 A 140 86 0 0 1 300 152 Z"
            fill="#6A3A0A" />

          {/* Main golden body face */}
          <path d="M 26 146 A 134 80 0 0 1 294 146 Z"
            fill="url(#pg-body)" />

          {/* Pan-fried base glow */}
          <path d="M 26 146 A 134 80 0 0 1 294 146 Z"
            fill="url(#pg-fry)" />

          {/* ── CRIMP: 3 stacked dash-array strokes create rope look ── */}

          {/* Layer 1 — dark base */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="#6A3A0A"
            strokeWidth="26"
            strokeLinecap="butt"
            strokeDasharray="24 8"
          />

          {/* Layer 2 — amber body of each crimp */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="#B87820"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray="22 10"
            strokeDashoffset="1"
          />

          {/* Layer 3 — golden highlight ridge */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="#E8A830"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray="18 14"
            strokeDashoffset="3"
          />

          {/* Layer 4 — specular top-edge sparkle */}
          <path d="M 26 146 A 134 80 0 0 1 294 146"
            fill="none"
            stroke="rgba(255,240,180,0.55)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="14 18"
            strokeDashoffset="5"
          />

          {/* Flat bottom seam */}
          <line x1="26" y1="146" x2="294" y2="146"
            stroke="#5A3008"
            strokeWidth="3.5"
            strokeLinecap="round" />

          {/* Surface specular highlights */}
          <ellipse cx="116" cy="90" rx="60" ry="30"
            fill="white" opacity="0.15"
            transform="rotate(-14,116,90)" />
          <ellipse cx="96" cy="79" rx="25" ry="13"
            fill="white" opacity="0.26"
            transform="rotate(-14,96,79)" />
          <ellipse cx="82" cy="72" rx="8" ry="5"
            fill="white" opacity="0.50"
            transform="rotate(-14,82,72)" />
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
