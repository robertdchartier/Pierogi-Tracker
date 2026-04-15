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
    groupRef.current.rotation.y += 0.007;
    groupRef.current.rotation.z = Math.sin(t * 0.38) * 0.06;
  });

  const crimps = Array.from({ length: 18 }, (_, i) => i);

  return (
    <group ref={groupRef} rotation={[0.28, 0.4, 0]}>
      {/* Main body */}
      <mesh castShadow scale={[1.7, 0.52, 1.25]}>
        <sphereGeometry args={[1, 64, 48]} />
        <meshStandardMaterial color="#C48A1A" roughness={0.62} metalness={0.06} />
      </mesh>
      {/* Under-belly slightly darker */}
      <mesh scale={[1.72, 0.5, 1.27]} position={[0, -0.03, 0]}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48]} />
        <meshStandardMaterial color="#A87015" roughness={0.75} metalness={0.04} />
      </mesh>
      {/* Seam ring */}
      <mesh scale={[1.73, 0.15, 1.28]}>
        <torusGeometry args={[1, 0.065, 8, 120]} />
        <meshStandardMaterial color="#9A6510" roughness={0.88} metalness={0.02} />
      </mesh>
      {/* Crimp bumps */}
      {crimps.map((i) => {
        const angle = (i / 18) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 1.73, 0, Math.sin(angle) * 1.28]}
            scale={[0.065, 0.12, 0.065]}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color="#8A5A10" roughness={0.9} />
          </mesh>
        );
      })}
      {/* Crispy golden highlights */}
      {[
        [0.55, 0.51, 0.35],
        [-0.38, 0.52, 0.55],
        [0.18, 0.53, -0.48],
      ].map(([x, y, z], i) => (
        <mesh key={`s-${i}`} position={[x, y, z]} scale={[0.27, 0.07, 0.22]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#E0A820" roughness={0.38} metalness={0.14} transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.55} color="#fff4e0" />
      <pointLight position={[4, 5, 3]} intensity={3.4} color="#ffcc66" castShadow />
      <pointLight position={[-3, 2, -2]} intensity={1.4} color="#ff9944" />
      <pointLight position={[0, -3, 2]} intensity={0.7} color="#ffffff" />
      <Environment preset="sunset" />
      <Float speed={1.3} rotationIntensity={0.07} floatIntensity={0.38}>
        <PierogiMesh />
      </Float>
    </>
  );
}

/* SVG pierogi shown when WebGL is unavailable */
function PierogiFallback({ className = "" }: { className?: string }) {
  return (
    <div className={`${className} flex items-center justify-center`}>
      <svg
        viewBox="0 0 200 130"
        className="w-48 h-32 drop-shadow-xl"
        style={{ filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.35))" }}
      >
        {/* Body */}
        <ellipse cx="100" cy="68" rx="88" ry="46" fill="#C48A1A" />
        {/* Top highlight */}
        <ellipse cx="84" cy="50" rx="42" ry="20" fill="#E0A820" opacity="0.55" />
        {/* Seam */}
        <ellipse cx="100" cy="68" rx="88" ry="46" fill="none" stroke="#8A5A10" strokeWidth="4.5" />
        {/* Crimp marks */}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const x = 100 + Math.cos(a) * 88;
          const y = 68 + Math.sin(a) * 46;
          return <circle key={i} cx={x} cy={y} r="4.5" fill="#7A4E0A" />;
        })}
        {/* Shine spot */}
        <ellipse cx="72" cy="46" rx="18" ry="9" fill="white" opacity="0.2" />
      </svg>
    </div>
  );
}

export function PierogiScene({ className = "" }: { className?: string }) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglOk(canUseWebGL());
  }, []);

  if (webglOk === null) {
    return <div className={className} />;
  }

  if (!webglOk) {
    return <PierogiFallback className={className} />;
  }

  return (
    <div className={className} aria-hidden>
      <CanvasErrorBoundary fallback={<PierogiFallback className="w-full h-full" />}>
        <Suspense fallback={<PierogiFallback className="w-full h-full" />}>
          <Canvas
            camera={{ position: [0, 1.2, 4.5], fov: 42 }}
            shadows
            gl={{ antialias: true, alpha: true, failIfMajorPerformanceCaveat: false }}
            style={{ background: "transparent" }}
            onCreated={() => {}}
          >
            <SceneContent />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
}
