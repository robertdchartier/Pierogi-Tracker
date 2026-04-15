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

/* ── SVG Pierogi — pan-fried golden-amber, pale crimp, static ── */
function PierogiFallback({ className = "" }: { className?: string }) {
  const body = "M 26 158 A 134 104 0 0 1 294 158 Z";
  const arc  = "M 26 158 A 134 104 0 0 1 294 158";
  return (
    <div className={`${className} flex items-center justify-center`}>
      <svg
        viewBox="0 0 320 240"
        style={{ width: "100%", maxWidth: 290, overflow: "visible" }}
        aria-hidden
      >
        <defs>
          {/* Pan-fried golden-amber surface — warm caramel at center, dark at edges */}
          <radialGradient id="pg-body" cx="42%" cy="28%" r="72%">
            <stop offset="0%"   stopColor="#DEAA38" />
            <stop offset="22%"  stopColor="#C28820" />
            <stop offset="52%"  stopColor="#9A6010" />
            <stop offset="78%"  stopColor="#6E3E08" />
            <stop offset="100%" stopColor="#4A2806" />
          </radialGradient>

          {/* Clip caramelization patches to body */}
          <clipPath id="pg-clip">
            <path d={body} />
          </clipPath>
        </defs>

        {/* Drop shadow */}
        <ellipse cx="160" cy="212" rx="116" ry="11" fill="rgba(0,0,0,0.28)" />

        {/* Thickness edge — dark side wall */}
        <path d="M 20 164 A 140 112 0 0 1 300 164 Z" fill="#3E2006" />

        {/* Golden-amber body face */}
        <path d={body} fill="url(#pg-body)" />

        {/* Caramelization patches — dark brown, clipped to body */}
        <g clipPath="url(#pg-clip)">
          <ellipse cx="148" cy="118" rx="88" ry="54"
            fill="#5A2E06" fillOpacity="0.50" transform="rotate(-6, 148, 118)" />
          <ellipse cx="200" cy="138" rx="55" ry="36"
            fill="#6A3808" fillOpacity="0.42" transform="rotate(12, 200, 138)" />
          <ellipse cx="96" cy="110" rx="42" ry="28"
            fill="#482808" fillOpacity="0.38" transform="rotate(-18, 96, 110)" />
        </g>

        {/* Crimp seam — pale dough, clearly lighter than the golden body */}
        <path d={arc}
          fill="none" stroke="#6A5830" strokeWidth="28"
          strokeLinecap="butt" strokeDasharray="22 8" />
        <path d={arc}
          fill="none" stroke="#D4BC7C" strokeWidth="20"
          strokeLinecap="round" strokeDasharray="20 10" strokeDashoffset="1" />
        <path d={arc}
          fill="none" stroke="#EEE4B8" strokeWidth="10"
          strokeLinecap="round" strokeDasharray="16 14" strokeDashoffset="3" />
        <path d={arc}
          fill="none" stroke="rgba(255,253,240,0.60)" strokeWidth="4"
          strokeLinecap="round" strokeDasharray="12 18" strokeDashoffset="5" />

        {/* Base seam line */}
        <line x1="26" y1="158" x2="294" y2="158"
          stroke="#3E2006" strokeWidth="3" strokeLinecap="round" />

        {/* Oil/butter sheen highlights */}
        <ellipse cx="118" cy="96" rx="64" ry="30"
          fill="white" opacity="0.09" transform="rotate(-12, 118, 96)" />
        <ellipse cx="98" cy="82" rx="27" ry="13"
          fill="white" opacity="0.16" transform="rotate(-12, 98, 82)" />
        <ellipse cx="84" cy="74" rx="9" ry="5"
          fill="white" opacity="0.32" transform="rotate(-12, 84, 74)" />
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
