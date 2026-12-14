import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { prefersReducedMotion } from '../../../utils/device';

/**
 * Procedural 3D Treadmill built from Three.js primitives.
 */
export default function Treadmill({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  active = false,
}) {
  const pulseRef = useRef();

  useFrame(({ clock }) => {
    if (document.hidden || prefersReducedMotion() || !pulseRef.current) return;
    const t = clock.getElapsedTime();
    pulseRef.current.material.emissiveIntensity =
      (active ? 1.8 : 0.9) + Math.sin(t * 2.5) * 0.25;
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main deck chassis */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.14, 2.05]} />
        <meshStandardMaterial color="#1a1c24" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Running belt */}
      <mesh position={[0, 0.175, 0.05]} receiveShadow>
        <boxGeometry args={[0.74, 0.02, 1.82]} />
        <meshStandardMaterial color="#0f1015" metalness={0.1} roughness={0.9} />
      </mesh>

      {/* Side foot rails */}
      {[-0.42, 0.42].map((x, idx) => (
        <group key={idx} position={[x, 0.18, 0.04]}>
          <mesh>
            <boxGeometry args={[0.09, 0.025, 1.84]} />
            <meshStandardMaterial color="#2a2d38" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Neon side accent strip */}
          <mesh position={[idx === 0 ? -0.055 : 0.055, -0.06, 0]}>
            <boxGeometry args={[0.015, 0.025, 1.75]} />
            <meshStandardMaterial
              color={themeColor}
              emissive={themeColor}
              emissiveIntensity={active ? 1.8 : 1.0}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Front motor hood */}
      <mesh position={[0, 0.22, -0.82]} castShadow>
        <boxGeometry args={[0.92, 0.16, 0.42]} />
        <meshStandardMaterial color="#222530" metalness={0.7} roughness={0.32} />
      </mesh>

      {/* Angled upright columns */}
      {[-0.41, 0.41].map((x, idx) => (
        <mesh key={idx} position={[x, 0.72, -0.68]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 1.15, 0.1]} />
          <meshStandardMaterial color="#252834" metalness={0.82} roughness={0.28} />
        </mesh>
      ))}

      {/* Side handlebars */}
      {[-0.41, 0.41].map((x, idx) => (
        <mesh key={idx} position={[x, 1.02, -0.45]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.055, 0.055, 0.56]} />
          <meshStandardMaterial color="#171920" metalness={0.3} roughness={0.7} />
        </mesh>
      ))}

      {/* Console bridge & angled display head */}
      <group position={[0, 1.28, -0.78]} rotation={[-0.48, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.94, 0.34, 0.12]} />
          <meshStandardMaterial color="#1d202a" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Glowing LED display screen */}
        <mesh ref={pulseRef} position={[0, 0.02, 0.065]}>
          <planeGeometry args={[0.62, 0.22]} />
          <meshStandardMaterial
            color="#0b1018"
            emissive={themeColor}
            emissiveIntensity={1.0}
            roughness={0.2}
            metalness={0.3}
          />
        </mesh>

        {/* Console telemetry bar accents */}
        {[-0.16, 0, 0.16].map((x, idx) => (
          <mesh key={idx} position={[x, -0.02 + idx * 0.02, 0.072]}>
            <boxGeometry args={[0.11, 0.025 + idx * 0.02, 0.005]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={0.8}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Front cross grab handle */}
        <mesh position={[0, -0.2, 0.05]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.72, 12]} />
          <meshStandardMaterial color="#8c93a4" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}
