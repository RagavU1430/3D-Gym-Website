export default function Dumbbell({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  weightFactor = 1,
}) {
  const plateRadius = 0.095 * weightFactor;
  const plateWidth = 0.052 * (0.85 + 0.15 * weightFactor);
  const handleHalf = 0.11;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Chrome knurled handle */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, handleHalf * 2 + plateWidth * 2, 14]} />
        <meshStandardMaterial color="#B8BFC9" metalness={0.92} roughness={0.25} />
      </mesh>

      {/* Left outer & inner hex plates (6-sided cylinder) */}
      <mesh position={[-handleHalf, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[plateRadius, plateRadius, plateWidth, 6]} />
        <meshStandardMaterial color="#181820" metalness={0.3} roughness={0.72} />
      </mesh>
      <mesh position={[-handleHalf - plateWidth * 0.52, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[plateRadius * 0.78, plateRadius, 0.012, 6]} />
        <meshStandardMaterial color="#23232E" metalness={0.45} roughness={0.55} />
      </mesh>

      {/* Right outer & inner hex plates */}
      <mesh position={[handleHalf, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[plateRadius, plateRadius, plateWidth, 6]} />
        <meshStandardMaterial color="#181820" metalness={0.3} roughness={0.72} />
      </mesh>
      <mesh position={[handleHalf + plateWidth * 0.52, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[plateRadius, plateRadius * 0.78, 0.012, 6]} />
        <meshStandardMaterial color="#23232E" metalness={0.45} roughness={0.55} />
      </mesh>

      {/* Neon trim rings */}
      <mesh position={[-handleHalf + plateWidth * 0.52, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[plateRadius * 0.72, 0.006, 8, 20]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[handleHalf - plateWidth * 0.52, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[plateRadius * 0.72, 0.006, 8, 20]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
