import React from 'react';

/**
 * Procedural 3D Reception & Front Desk built from Three.js primitives.
 */
export default function ReceptionDesk({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  active = false,
}) {
  const emissiveBoost = active ? 1.8 : 1.05;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main desk body (light architectural concrete/slate) */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 1.0, 0.78]} />
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.55} />
      </mesh>

      {/* Recessed toe-kick base */}
      <mesh position={[0, 0.05, 0.02]}>
        <boxGeometry args={[2.32, 0.1, 0.72]} />
        <meshStandardMaterial color="#1E293B" metalness={0.55} roughness={0.5} />
      </mesh>

      {/* Brushed aluminum/quartz counter top */}
      <mesh position={[0, 1.03, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[2.52, 0.06, 0.88]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.28} />
      </mesh>

      {/* Raised front privacy ledge */}
      <mesh position={[0, 1.14, 0.34]} castShadow>
        <boxGeometry args={[2.48, 0.18, 0.16]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Under-counter neon LED strip */}
      <mesh position={[0, 0.98, 0.41]}>
        <boxGeometry args={[2.32, 0.028, 0.015]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={emissiveBoost}
          toneMapped={false}
        />
      </mesh>

      {/* Front vertical brushed aluminum ribs */}
      {[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((x, idx) => (
        <mesh key={idx} position={[x, 0.5, 0.4]}>
          <boxGeometry args={[0.04, 0.76, 0.025]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.75} roughness={0.3} />
        </mesh>
      ))}

      {/* Reception desktop monitor */}
      <group position={[-0.45, 1.24, -0.08]} rotation={[0, 0.18, 0]}>
        {/* Stand */}
        <mesh position={[0, -0.11, 0]}>
          <boxGeometry args={[0.08, 0.16, 0.08]} />
          <meshStandardMaterial color="#2d313d" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Screen casing */}
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.34, 0.03]} />
          <meshStandardMaterial color="#12141c" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* Screen glow */}
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.5, 0.28]} />
          <meshStandardMaterial
            color="#0b111c"
            emissive={themeColor}
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* Check-in tablet stand */}
      <group position={[0.55, 1.12, 0.12]} rotation={[-0.45, -0.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.18, 0.02]} />
          <meshStandardMaterial color="#1b1e28" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.22, 0.14]} />
          <meshStandardMaterial
            color="#0d1624"
            emissive="#19E3FF"
            emissiveIntensity={0.9}
          />
        </mesh>
      </group>
    </group>
  );
}
