import { useRef, Suspense, useEffect, useState, Component, ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";
import logoSrc from "@assets/Pierogies_Logo_1776221793914.JPG";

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

/* ── 3D Pierogi mesh — golden-amber pan-fried with rotating animation ── */
function PierogiMesh() {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y += 0.010;
    groupRef.current.position.y = Math.sin(t * 0.75) * 0.07;
  });

  const crimpCount = 22;

  return (
    <group ref={groupRef} rotation={[0.45, 0.3, 0]}>

      {/* Main body — golden-amber half-ellipsoid */}
      <mesh castShadow scale={[2.1, 1.05, 1.45]}>
        <sphereGeometry args={[1, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshStandardMaterial
          color="#BF7C10"
          roughness={0.58}
          metalness={0.04}
        />
      </mesh>

      {/* Bright highlight — top specular zone */}
      <mesh scale={[1.1, 0.018, 0.78]} position={[0.28, 1.05, 0.18]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#F0C050" roughness={0.2} transparent opacity={0.55} />
      </mesh>

      {/* Dark caramelisation patch — centre */}
      <mesh scale={[1.25, 0.016, 0.88]} position={[0, 1.0, -0.05]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#5A2E06" roughness={0.85} transparent opacity={0.50} />
      </mesh>

      {/* Dark caramelisation patch — right */}
      <mesh scale={[0.75, 0.014, 0.58]} position={[0.8, 0.88, 0.28]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial color="#6A3808" roughness={0.85} transparent opacity={0.42} />
      </mesh>

      {/* Flat bottom disc to close the shape */}
      <mesh scale={[2.1, 1, 1.45]} rotation={[Math.PI, 0, 0]}>
        <circleGeometry args={[1, 64]} />
        <meshStandardMaterial color="#7A4410" roughness={0.80} side={THREE.FrontSide} />
      </mesh>

      {/* Crimp seam torus — pale dough */}
      <mesh scale={[2.13, 0.20, 1.48]}>
        <torusGeometry args={[1, 0.092, 10, 80]} />
        <meshStandardMaterial color="#D4BC7C" roughness={0.88} metalness={0.0} />
      </mesh>

      {/* Crimp nubs */}
      {Array.from({ length: crimpCount }, (_, i) => {
        const angle = (i / crimpCount) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 2.14, 0, Math.sin(angle) * 1.49]}
            scale={[0.065, 0.17, 0.065]}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#C8B060" : "#E0CCAA"}
              roughness={0.90}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.50} color="#fff4d8" />
      <pointLight position={[3, 8, 4]}  intensity={8.0} color="#ffe8a8" castShadow />
      <pointLight position={[-3, 2, -2]} intensity={2.5} color="#ffcc70" />
      <pointLight position={[0, -3, 4]}  intensity={1.4} color="#ffffff" />
      <Environment preset="sunset" />
      <Float speed={1.0} rotationIntensity={0.06} floatIntensity={0.28}>
        <PierogiMesh />
      </Float>
    </>
  );
}

/* ── CSS fallback: spinning logo coin — works without WebGL ── */
function PierogiFallback({ className = "" }: { className?: string }) {
  return (
    <div className={`${className} flex flex-col items-center justify-center`}>
      <style>{`
        @keyframes pgCoinSpin {
          from { transform: rotateY(0deg); }
          to   { transform: rotateY(-360deg); }
        }
        @keyframes pgCoinFloat {
          0%, 100% { transform: translateY(0px); }
          50%      { transform: translateY(-14px); }
        }
        @keyframes pgCoinShadow {
          0%, 50%, 100% { transform: scaleX(1);    opacity: 0.28; }
          25%, 75%      { transform: scaleX(0.12); opacity: 0.08; }
        }
      `}</style>

      {/* Perspective + float wrapper */}
      <div style={{
        perspective: "600px",
        animation: "pgCoinFloat 3s ease-in-out infinite",
      }}>
        {/* Spinning coin container */}
        <div style={{
          width: 172,
          height: 172,
          position: "relative",
          transformStyle: "preserve-3d",
          animation: "pgCoinSpin 4s linear infinite",
          borderRadius: "50%",
          border: "6px solid #C89B3C",
          boxShadow: "0 6px 28px rgba(0,0,0,0.38), 0 0 0 2px rgba(200,155,60,0.30)",
        }}>

          {/* Front face: logo on cream background */}
          <div style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            overflow: "hidden",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: "#F7F1E8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <img
              src={logoSrc}
              alt=""
              style={{ width: "90%", height: "90%", objectFit: "contain" }}
            />
          </div>

          {/* Back face: brand crimson with gold star */}
          <div style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: "radial-gradient(circle at 38% 32%, #A33636 0%, #8B2C2C 100%)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <svg width="76" height="76" viewBox="0 0 80 80" aria-hidden>
              <text x="40" y="57" textAnchor="middle" fontSize="54" fill="#C89B3C">★</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Shadow ellipse that pulses with the spin */}
      <div style={{
        width: 118,
        height: 13,
        marginTop: 10,
        background: "radial-gradient(ellipse, rgba(0,0,0,0.26) 0%, transparent 70%)",
        animation: "pgCoinShadow 4s linear infinite",
      }} />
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
