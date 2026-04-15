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

/* ── 3D Pierogi Mesh (half-moon shape) ── */
function PierogiMesh() {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y += 0.006;
    groupRef.current.rotation.z = Math.sin(t * 0.4) * 0.05;
    groupRef.current.position.y = Math.sin(t * 0.7) * 0.04;
  });

  const crimpCount = 20;

  return (
    <group ref={groupRef} rotation={[0.22, 0.3, 0]}>
      {/* Main body - elongated half-sphere shape */}
      <mesh castShadow scale={[1.85, 0.58, 1.2]}>
        <sphereGeometry args={[1, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
        <meshStandardMaterial color="#D09030" roughness={0.55} metalness={0.08} />
      </mesh>
      {/* Golden top highlight */}
      <mesh scale={[1.82, 0.6, 1.18]} position={[0, 0.05, 0]}>
        <sphereGeometry args={[1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
        <meshStandardMaterial color="#E8B040" roughness={0.45} metalness={0.1} />
      </mesh>
      {/* Pan-fried darker underside */}
      <mesh scale={[1.86, 0.42, 1.22]} position={[0, -0.06, 0]}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45]} />
        <meshStandardMaterial color="#A06818" roughness={0.78} metalness={0.04} />
      </mesh>
      {/* Seam torus */}
      <mesh scale={[1.87, 0.18, 1.24]} rotation={[0, 0, 0]}>
        <torusGeometry args={[1, 0.072, 10, 128]} />
        <meshStandardMaterial color="#7A4E0C" roughness={0.9} metalness={0.02} />
      </mesh>
      {/* Crimp bumps around seam */}
      {Array.from({ length: crimpCount }, (_, i) => {
        const angle = (i / crimpCount) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 1.87, 0, Math.sin(angle) * 1.24]}
            scale={[0.062, 0.14, 0.062]}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#6A4008" : "#8A5818"} roughness={0.92} />
          </mesh>
        );
      })}
      {/* Crispy golden highlight spots */}
      {[
        [0.5, 0.54, 0.3],
        [-0.35, 0.56, 0.5],
        [0.15, 0.57, -0.45],
      ].map(([x, y, z], i) => (
        <mesh key={`h-${i}`} position={[x, y, z]} scale={[0.3, 0.065, 0.24]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#F0C040" roughness={0.32} metalness={0.16} transparent opacity={0.5} />
        </mesh>
      ))}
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

/* ── Realistic SVG Pierogi (shown when WebGL is unavailable) ── */
function PierogiFallback({ className = "" }: { className?: string }) {
  const cx = 150, cy = 148, ra = 128, rb = 76;
  const N = 15;

  const bumps = Array.from({ length: N - 1 }, (_, i) => {
    const t = (i + 1) / N;
    const angle = Math.PI * (1 - t);
    const bx = cx + ra * Math.cos(angle);
    const by = cy - rb * Math.sin(angle);
    const rotDeg = ((Math.PI / 2 - angle) * 180) / Math.PI;
    return {
      bx: bx.toFixed(2),
      by: by.toFixed(2),
      rotDeg: rotDeg.toFixed(1),
      isEven: i % 2 === 0,
    };
  });

  return (
    <div className={`${className} flex items-center justify-center`}>
      <svg
        viewBox="0 0 300 200"
        style={{
          width: "100%",
          maxWidth: 280,
          filter: "drop-shadow(0 16px 28px rgba(0,0,0,0.38))",
        }}
      >
        <defs>
          <radialGradient id="pg-body-grad" cx="42%" cy="26%" r="68%">
            <stop offset="0%" stopColor="#F2C042" />
            <stop offset="45%" stopColor="#D09030" />
            <stop offset="80%" stopColor="#AA7020" />
            <stop offset="100%" stopColor="#8A5210" />
          </radialGradient>
          <radialGradient id="pg-fry-grad" cx="50%" cy="70%" r="50%">
            <stop offset="0%" stopColor="#C07820" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C07820" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pg-crimp-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7A4A0C" />
            <stop offset="50%" stopColor="#6A3A08" />
            <stop offset="100%" stopColor="#7A4A0C" />
          </linearGradient>
        </defs>

        <style>{`
          .pg-main {
            animation: pgFloat 3.6s ease-in-out infinite;
            transform-origin: 150px 130px;
          }
          @keyframes pgFloat {
            0%, 100% { transform: translateY(0px) rotate(-2.5deg) scale(1.0); }
            35%  { transform: translateY(-18px) rotate(2deg) scale(1.025); }
            70%  { transform: translateY(-10px) rotate(-1deg) scale(1.01); }
          }
          .pg-shine {
            animation: pgShine 3.6s ease-in-out infinite;
          }
          @keyframes pgShine {
            0%, 100% { opacity: 0.20; }
            35% { opacity: 0.35; }
          }
        `}</style>

        <g className="pg-main">
          {/* Pan shadow (stays beneath) */}
          <ellipse cx="152" cy="174" rx="110" ry="11" fill="rgba(0,0,0,0.22)" />

          {/* Main golden body */}
          <path d={`M 22 148 A 128 76 0 0 1 278 148 Z`} fill="url(#pg-body-grad)" />

          {/* Pan-fried glow on lower body */}
          <path
            d="M 22 148 Q 90 164 150 166 Q 210 164 278 148 Q 225 160 150 162 Q 75 160 22 148 Z"
            fill="url(#pg-fry-grad)"
          />

          {/* Flat bottom seam line */}
          <line x1="22" y1="148" x2="278" y2="148" stroke="#6A3A08" strokeWidth="3" strokeLinecap="round" />

          {/* Crimp edge strip along arc */}
          <path
            d="M 22 148 A 128 76 0 0 1 278 148"
            fill="none"
            stroke="url(#pg-crimp-grad)"
            strokeWidth="17"
            strokeLinecap="round"
          />

          {/* Crimp bump details */}
          {bumps.map((b, i) => (
            <ellipse
              key={i}
              cx={b.bx}
              cy={b.by}
              rx="8.5"
              ry="6.5"
              fill={b.isEven ? "#7A4808" : "#9E6820"}
              transform={`rotate(${b.rotDeg}, ${b.bx}, ${b.by})`}
            />
          ))}

          {/* Diagonal brush stroke shadow (like the logo) */}
          <path
            d="M 80 136 Q 142 88 222 115"
            stroke="#4A2804"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
            opacity="0.32"
          />

          {/* Surface specular highlight */}
          <ellipse
            className="pg-shine"
            cx="116"
            cy="96"
            rx="56"
            ry="26"
            fill="white"
            transform="rotate(-14, 116, 96)"
            opacity="0.20"
          />
          <ellipse
            cx="98"
            cy="86"
            rx="22"
            ry="11"
            fill="white"
            transform="rotate(-14, 98, 86)"
            opacity="0.32"
          />
          {/* Small specular pop */}
          <ellipse cx="86" cy="80" rx="7" ry="4" fill="white" transform="rotate(-14, 86, 80)" opacity="0.50" />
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
