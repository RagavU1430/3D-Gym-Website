export default function Barbell({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
  plates = 2,
}) {
  const barY = 0.22;
  const plateOffsets = Array.from({ length: plates }, (_, i) => i);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Olympic steel shaft */}
      <mesh position={[0, barY, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 2.2, 16]} />
        <meshStandardMaterial color="#C8CFD8" metalness={0.94} roughness={0.22} />
      </mesh>

      {/* Left & Right sleeves */}
      {[-0.86, 0.86].map((x) => (
        <mesh key={x} position={[x, barY, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.026, 0.026, 0.42, 16]} />
          <meshStandardMaterial color="#9BA3AE" metalness={0.9} roughness={0.28} />
        </mesh>
      ))}

      {/* Inner sleeve collars */}
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, barY, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.036, 0.036, 0.035, 16]} />
          <meshStandardMaterial color="#252530" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}

      {/* Bumper plates on both ends */}
      {[-1, 1].map((side) =>
        plateOffsets.map((idx) => {
          const x = side * (0.71 + idx * 0.068);
          const radius = 0.22 - idx * 0.02;
          return (
            <group key={`${side}-${idx}`} position={[x, barY, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[radius, radius, 0.048, 28]} />
                <meshStandardMaterial color="#14141B" metalness={0.25} roughness={0.78} />
              </mesh>
              <mesh position={[side * 0.025, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[radius * 0.62, 0.007, 8, 28]} />
                <meshStandardMaterial
                  color={themeColor}
                  emissive={themeColor}
                  emissiveIntensity={1.7}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })
      )}
    </group>
  );
}
