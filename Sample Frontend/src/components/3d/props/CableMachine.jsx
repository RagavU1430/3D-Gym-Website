import React from 'react';

/**
 * Procedural 3D Dual-Pulley Cable Machine built from Three.js primitives.
 */
export default function CableMachine({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  active = false,
}) {
  const plateCount = 8;
  const emissiveBoost = active ? 1.8 : 1.0;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Base floor frame */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.08, 1.0]} />
        <meshStandardMaterial color="#181a22" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Left & Right weight towers */}
      {[-1.08, 1.08].map((x, towerIdx) => (
        <group key={towerIdx} position={[x, 0, 0]}>
          {/* Outer and inner vertical uprights */}
          {[-0.18, 0.18].map((dx, colIdx) => (
            <mesh key={colIdx} position={[dx, 1.22, 0]} castShadow>
              <boxGeometry args={[0.075, 2.36, 0.09]} />
              <meshStandardMaterial color="#232733" metalness={0.82} roughness={0.28} />
            </mesh>
          ))}

          {/* Chrome guide rods */}
          {[-0.08, 0.08].map((dx, rIdx) => (
            <mesh key={rIdx} position={[dx, 1.2, -0.05]}>
              <cylinderGeometry args={[0.012, 0.012, 2.2, 10]} />
              <meshStandardMaterial color="#b4bccb" metalness={0.92} roughness={0.15} />
            </mesh>
          ))}

          {/* Weight stack plates */}
          {Array.from({ length: plateCount }).map((_, pIdx) => (
            <mesh key={pIdx} position={[0, 0.2 + pIdx * 0.11, -0.05]} castShadow>
              <boxGeometry args={[0.26, 0.075, 0.18]} />
              <meshStandardMaterial
                color={pIdx === 3 ? themeColor : '#15171e'}
                emissive={pIdx === 3 ? themeColor : '#000000'}
                emissiveIntensity={pIdx === 3 ? emissiveBoost : 0}
                metalness={0.65}
                roughness={0.4}
              />
            </mesh>
          ))}

          {/* Adjustable front pulley carriage */}
          <group position={[0, 1.35, 0.12]}>
            <mesh castShadow>
              <boxGeometry args={[0.14, 0.18, 0.12]} />
              <meshStandardMaterial color="#2f3442" metalness={0.8} roughness={0.25} />
            </mesh>
            {/* Pulley wheel */}
            <mesh position={[0, 0, 0.07]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
              <meshStandardMaterial color={themeColor} metalness={0.5} roughness={0.35} />
            </mesh>
            {/* Cable line */}
            <mesh position={[0, -0.24, 0.08]}>
              <cylinderGeometry args={[0.005, 0.005, 0.46, 6]} />
              <meshStandardMaterial color="#9aa3b2" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Handle D-grip */}
            <mesh position={[0, -0.49, 0.08]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.045, 0.01, 8, 16]} />
              <meshStandardMaterial color="#111318" metalness={0.4} roughness={0.6} />
            </mesh>
          </group>

          {/* Top tower cap */}
          <mesh position={[0, 2.38, 0]} castShadow>
            <boxGeometry args={[0.46, 0.08, 0.24]} />
            <meshStandardMaterial color="#1c1f28" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Top overhead crossbeam */}
      <mesh position={[0, 2.36, 0]} castShadow>
        <boxGeometry args={[2.16, 0.09, 0.12]} />
        <meshStandardMaterial color="#20242f" metalness={0.84} roughness={0.28} />
      </mesh>

      {/* Neon strip along top crossbeam */}
      <mesh position={[0, 2.36, 0.065]}>
        <boxGeometry args={[1.6, 0.025, 0.01]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={emissiveBoost}
          toneMapped={false}
        />
      </mesh>

      {/* Pull-up bar handles */}
      <mesh position={[0, 2.24, 0.16]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.1, 12]} />
        <meshStandardMaterial color="#8f97a8" metalness={0.88} roughness={0.22} />
      </mesh>
      {[-0.45, 0.45].map((x, idx) => (
        <mesh key={idx} position={[x, 2.3, 0.08]}>
          <boxGeometry args={[0.04, 0.08, 0.18]} />
          <meshStandardMaterial color="#20242f" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}
