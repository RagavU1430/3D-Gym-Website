import React from 'react';
import { WallTVShaderScreen } from '../shaders/WebGLEffects';

/**
 * Procedural 3D Wall-Mounted Promo TV built from Three.js primitives + GLSL shader screen.
 */
export default function WallTV({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  active = false,
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Rear brushed aluminum wall mount bracket */}
      <mesh position={[0, 0, -0.06]} castShadow>
        <boxGeometry args={[0.7, 0.4, 0.08]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Backlight ambient halo frame */}
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[2.52, 1.44, 0.02]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={active ? 1.6 : 0.85}
          toneMapped={false}
        />
      </mesh>

      {/* Brushed slate TV Bezel */}
      <mesh castShadow>
        <boxGeometry args={[2.45, 1.38, 0.06]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* Thin anodized aluminum outer trim */}
      <mesh position={[0, 0, 0.005]}>
        <boxGeometry args={[2.48, 1.41, 0.04]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.82} roughness={0.26} />
      </mesh>

      {/* Kinetic GLSL shader display screen */}
      <WallTVShaderScreen
        position={[0, 0, 0.032]}
        width={2.32}
        height={1.24}
        color={themeColor}
        active={active}
      />

      {/* Subtle corner live promo header accent */}
      <mesh position={[-0.78, 0.48, 0.036]}>
        <boxGeometry args={[0.56, 0.075, 0.004]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.85}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
