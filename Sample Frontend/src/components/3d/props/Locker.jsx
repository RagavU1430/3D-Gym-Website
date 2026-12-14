import React from 'react';

/**
 * Procedural 3D Steel Locker Bank (Admin / Staff Portal) built from Three.js primitives.
 */
export default function Locker({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  active = false,
}) {
  const emissiveBoost = active ? 2.0 : 1.0;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main locker cabinet shell (bright anodized steel) */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 2.1, 0.56]} />
        <meshStandardMaterial color="#64748B" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Top neon crown strip */}
      <mesh position={[0, 2.12, 0.27]}>
        <boxGeometry args={[1.5, 0.03, 0.02]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={emissiveBoost}
          toneMapped={false}
        />
      </mesh>

      {/* 3 Locker doors */}
      {[-0.48, 0, 0.48].map((x, idx) => (
        <group key={idx} position={[x, 1.05, 0.285]}>
          {/* Door panel */}
          <mesh castShadow>
            <boxGeometry args={[0.44, 1.94, 0.025]} />
            <meshStandardMaterial
              color={idx === 1 && active ? '#CBD5E1' : '#94A3B8'}
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>

          {/* Upper ventilation louvers */}
          {[0.72, 0.65, 0.58].map((y, sIdx) => (
            <mesh key={sIdx} position={[0, y, 0.015]}>
              <boxGeometry args={[0.26, 0.022, 0.01]} />
              <meshStandardMaterial color="#0c0e13" metalness={0.4} roughness={0.7} />
            </mesh>
          ))}

          {/* Chrome handle & lock latch */}
          <mesh position={[0.14, 0.06, 0.025]}>
            <boxGeometry args={[0.03, 0.16, 0.02]} />
            <meshStandardMaterial color="#b0b8c8" metalness={0.92} roughness={0.18} />
          </mesh>

          {/* Status LED dot */}
          <mesh position={[0.14, 0.22, 0.02]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial
              color={idx === 1 ? themeColor : '#19E3FF'}
              emissive={idx === 1 ? themeColor : '#19E3FF'}
              emissiveIntensity={emissiveBoost}
              toneMapped={false}
            />
          </mesh>

          {/* Center door admin badge */}
          {idx === 1 && (
            <mesh position={[0, 0.34, 0.018]}>
              <boxGeometry args={[0.24, 0.07, 0.01]} />
              <meshStandardMaterial
                color={themeColor}
                emissive={themeColor}
                emissiveIntensity={0.85}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}
