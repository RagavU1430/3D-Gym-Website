import React from 'react';

/**
 * Procedural 3D Adjustable Weight Bench built from Three.js primitives.
 */
export default function Bench({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Front & rear stabilizer feet */}
      <mesh position={[0, 0.035, 0.56]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.06, 0.1]} />
        <meshStandardMaterial color="#1d2029" metalness={0.82} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.035, -0.56]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.06, 0.1]} />
        <meshStandardMaterial color="#1d2029" metalness={0.82} roughness={0.3} />
      </mesh>

      {/* Main spine beam */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[0.1, 0.08, 1.18]} />
        <meshStandardMaterial color="#252934" metalness={0.84} roughness={0.28} />
      </mesh>

      {/* Support pillars */}
      <mesh position={[0, 0.28, 0.36]} castShadow>
        <boxGeometry args={[0.08, 0.24, 0.08]} />
        <meshStandardMaterial color="#252934" metalness={0.84} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.3, -0.25]} rotation={[-0.3, 0, 0]} castShadow>
        <boxGeometry args={[0.07, 0.28, 0.07]} />
        <meshStandardMaterial color="#8d95a6" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Neon accent stripe along spine */}
      <mesh position={[0.055, 0.16, 0]}>
        <boxGeometry args={[0.008, 0.022, 0.96]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Seat cushion */}
      <mesh position={[0, 0.42, 0.38]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.075, 0.36]} />
        <meshStandardMaterial color="#15171e" metalness={0.12} roughness={0.68} />
      </mesh>

      {/* Inclined backrest cushion */}
      <group position={[0, 0.56, -0.24]} rotation={[0.42, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.075, 0.86]} />
          <meshStandardMaterial color="#15171e" metalness={0.12} roughness={0.68} />
        </mesh>
        {/* Subtle neon piping on backrest sides */}
        {[-0.175, 0.175].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0]}>
            <boxGeometry args={[0.01, 0.02, 0.78]} />
            <meshStandardMaterial
              color={themeColor}
              emissive={themeColor}
              emissiveIntensity={0.8}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
