import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { prefersReducedMotion } from '../../../utils/device';

export default function PunchingBag({
  position = [0, 2.8, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  swing = true,
}) {
  const pivotRef = useRef(null);

  useFrame(({ clock }) => {
    if (!swing || !pivotRef.current) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;

    const t = clock.getElapsedTime();
    pivotRef.current.rotation.z = Math.sin(t * 1.25) * 0.035;
    pivotRef.current.rotation.x = Math.cos(t * 0.9) * 0.018;
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Ceiling mount bracket */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.04, 16]} />
        <meshStandardMaterial color="#252530" metalness={0.88} roughness={0.3} />
      </mesh>

      <group ref={pivotRef}>
        {/* Swivel chain */}
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.65, 10]} />
          <meshStandardMaterial color="#A8B0BC" metalness={0.92} roughness={0.24} />
        </mesh>

        {/* 4 hanging straps */}
        {[
          [0.1, -0.78, 0.1, -0.18, 0.18],
          [-0.1, -0.78, 0.1, -0.18, -0.18],
          [0.1, -0.78, -0.1, 0.18, 0.18],
          [-0.1, -0.78, -0.1, 0.18, -0.18],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, 0, rz]}>
            <boxGeometry args={[0.025, 0.32, 0.012]} />
            <meshStandardMaterial color="#1C1C26" metalness={0.4} roughness={0.7} />
          </mesh>
        ))}

        {/* Bag body (capsule) */}
        <mesh position={[0, -1.5, 0]}>
          <capsuleGeometry args={[0.24, 1.05, 12, 24]} />
          <meshStandardMaterial color="#181822" metalness={0.22} roughness={0.62} />
        </mesh>

        {/* Top & bottom leather reinforcement bands */}
        <mesh position={[0, -1.03, 0]}>
          <cylinderGeometry args={[0.246, 0.246, 0.1, 24]} />
          <meshStandardMaterial color="#22222E" metalness={0.3} roughness={0.55} />
        </mesh>
        <mesh position={[0, -1.96, 0]}>
          <cylinderGeometry args={[0.246, 0.246, 0.1, 24]} />
          <meshStandardMaterial color="#22222E" metalness={0.3} roughness={0.55} />
        </mesh>

        {/* Neon brand stripe */}
        <mesh position={[0, -1.48, 0]}>
          <cylinderGeometry args={[0.245, 0.245, 0.12, 24]} />
          <meshStandardMaterial
            color={themeColor}
            emissive={themeColor}
            emissiveIntensity={1.65}
            toneMapped={false}
            roughness={0.35}
          />
        </mesh>
      </group>
    </group>
  );
}
