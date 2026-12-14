import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { prefersReducedMotion } from '../../../utils/device';

/**
 * Procedural 3D Wall Mirror & Framed Gallery Accent built from Three.js primitives.
 */
export default function Mirror({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  active = false,
  quality = 'high',
}) {
  const leftLedRef = useRef();
  const rightLedRef = useRef();
  const emissiveBoost = active ? 2.0 : 1.15;

  useFrame(({ clock }) => {
    if (document.hidden || prefersReducedMotion()) return;
    const t = clock.getElapsedTime();
    const intensity = emissiveBoost + Math.sin(t * 2.1) * 0.22;
    if (leftLedRef.current) leftLedRef.current.material.emissiveIntensity = intensity;
    if (rightLedRef.current) rightLedRef.current.material.emissiveIntensity = intensity;
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Outer brushed aluminum/slate steel frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.8, 2.2, 0.08]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.78} roughness={0.26} />
      </mesh>

      {/* Inner dark slate bevel */}
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[2.68, 2.08, 0.055]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Reflective architectural mirror glass surface (env-mapped physical glass avoids nested reflector framebuffer corruption) */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[2.62, 2.02]} />
        <meshPhysicalMaterial
          color="#C9D7E8"
          metalness={0.92}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={quality === 'high' ? 1.35 : 1.0}
        />
      </mesh>

      {/* Vertical neon LED light strips on mirror edges */}
      <mesh ref={leftLedRef} position={[-1.33, 0, 0.05]}>
        <boxGeometry args={[0.03, 1.98, 0.015]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={emissiveBoost}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={rightLedRef} position={[1.33, 0, 0.05]}>
        <boxGeometry args={[0.03, 1.98, 0.015]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={emissiveBoost}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle diagonal glass sheen highlight strip */}
      <mesh position={[-0.4, 0.2, 0.048]} rotation={[0, 0, -0.45]}>
        <planeGeometry args={[0.14, 1.6]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.14}
          roughness={0.1}
          metalness={0.2}
        />
      </mesh>

      {/* Flanking gallery photo frames */}
      {[-1.85, 1.85].map((x, idx) => (
        <group key={idx} position={[x, 0.15, 0.01]}>
          <mesh castShadow>
            <boxGeometry args={[0.68, 0.88, 0.05]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[0.58, 0.78]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[0.46, 0.64]} />
            <meshStandardMaterial
              color="#1E293B"
              emissive={themeColor}
              emissiveIntensity={active ? 0.55 : 0.25}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
