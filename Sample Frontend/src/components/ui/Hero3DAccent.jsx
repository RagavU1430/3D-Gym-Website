import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Environment,
  Float,
  MeshDistortMaterial,
  OrbitControls,
  Sparkles,
} from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/**
 * Biometric Kinetic Core: luxury non-dumbbell 3D centerpiece inspired by
 * Equinox / Apple Fitness+ / Whoop hardware aesthetics.
 * Strictly bounded within the camera frustum so edges never clip at any viewport width.
 */
function KineticPulseCore({ accent = '#2DD4BF', pointerRef }) {
  const rigRef = useRef(null);
  const outerRingRef = useRef(null);
  const midRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const coreRef = useRef(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Smooth pointer parallax on the whole sculpture
    if (rigRef.current) {
      const targetX = (pointerRef.current.y || 0) * 0.28;
      const targetY = (pointerRef.current.x || 0) * 0.36;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetX, 0.06);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetY, 0.06);
    }

    // Counter-rotating gyroscopic chrome & accent rings
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.22;
      outerRingRef.current.rotation.x = 0.55 + Math.sin(t * 0.4) * 0.08;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.y -= delta * 0.34;
      midRingRef.current.rotation.z = 0.9 + Math.cos(t * 0.5) * 0.1;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x += delta * 0.48;
      innerRingRef.current.rotation.y += delta * 0.25;
    }

    // Subtle heartbeat scale pulse on the liquid-metal core
    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 2.1) * 0.032 + Math.sin(t * 4.2) * 0.012;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.1} floatIntensity={0.2}>
      <group ref={rigRef} scale={0.9}>
        {/* Liquid-metal dark obsidian pulsing core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.72, 24]} />
          <MeshDistortMaterial
            color="#15151a"
            metalness={0.92}
            roughness={0.18}
            distort={0.28}
            speed={1.8}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Inner glowing energy shell */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.02, 0.018, 16, 80]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={1.55}
            toneMapped={false}
          />
        </mesh>

        {/* Middle brushed-titanium architectural ring */}
        <group ref={midRingRef}>
          <mesh>
            <torusGeometry args={[1.22, 0.048, 20, 96]} />
            <meshStandardMaterial color="#27272e" metalness={0.94} roughness={0.22} />
          </mesh>
          {/* Thin accent inlay */}
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[1.22, 0.011, 12, 96, Math.PI * 0.8]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Outer dark-chrome gyro ring with precision node markers */}
        <group ref={outerRingRef}>
          <mesh>
            <torusGeometry args={[1.44, 0.022, 16, 112]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.95} roughness={0.18} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
            <mesh
              key={i}
              position={[Math.cos(angle) * 1.44, Math.sin(angle) * 1.44, 0]}
            >
              <sphereGeometry args={[0.048, 16, 16]} />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={1.8}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
}

/**
 * Interactive 3D Biometric Kinetic Core centerpiece for the Home hero (tablet & desktop).
 * Supports gentle auto-motion, pointer tilt parallax, and drag-to-orbit without scroll hijacking.
 */
export default function Hero3DAccent({ accent = '#2DD4BF' }) {
  const pointerRef = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  return (
    <WebGLErrorBoundary>
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative h-[320px] w-full max-w-[440px] cursor-grab select-none active:cursor-grabbing md:h-[380px] lg:h-[460px] lg:max-w-[500px]"
        aria-label="Interactive 3D kinetic pulse sculpture — drag to rotate"
        role="img"
      >
        {/* Soft radial accent glow backing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-10 rounded-full opacity-25 blur-3xl"
          style={{
            background: `radial-gradient(circle, ${accent} 0%, transparent 68%)`,
          }}
        />

        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5.4], fov: 38 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[4.5, 5.5, 5]} intensity={2.0} color="#f4f4f5" />
          <directionalLight position={[-4.5, -2.5, -2.5]} intensity={1.3} color={accent} />
          <pointLight position={[0, 1.5, 3.2]} intensity={0.95} color="#ffffff" />

          <Suspense fallback={null}>
            <Environment preset="city" environmentIntensity={0.75} />
            <KineticPulseCore accent={accent} pointerRef={pointerRef} />
            <Sparkles
              count={24}
              scale={[3.2, 3.2, 2.2]}
              size={1.6}
              speed={0.32}
              opacity={0.42}
              color={accent}
            />
          </Suspense>

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.07}
          />
        </Canvas>

        <p className="pointer-events-none absolute bottom-1 right-2 rounded-full border border-white/10 bg-[#0A0A0B]/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9B9BA4] backdrop-blur-md">
          Drag to rotate 3D
        </p>
      </div>
    </WebGLErrorBoundary>
  );
}
