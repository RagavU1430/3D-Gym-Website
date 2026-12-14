export default function Kettlebell({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Flat base disc so it sits flush on floor */}
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.105, 0.115, 0.05, 24]} />
        <meshStandardMaterial color="#16161E" metalness={0.65} roughness={0.48} />
      </mesh>

      {/* Main cast-iron sphere body */}
      <mesh position={[0, 0.145, 0]}>
        <sphereGeometry args={[0.14, 24, 20]} />
        <meshStandardMaterial color="#191923" metalness={0.68} roughness={0.45} />
      </mesh>

      {/* Neon weight collar ring */}
      <mesh position={[0, 0.255, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.072, 0.009, 10, 24]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={1.8}
          toneMapped={false}
        />
      </mesh>

      {/* Thick top handle */}
      <mesh position={[0, 0.305, 0]}>
        <torusGeometry args={[0.095, 0.022, 12, 24, Math.PI * 1.15]} />
        <meshStandardMaterial color="#252532" metalness={0.78} roughness={0.34} />
      </mesh>
      {/* Left/right handle base struts */}
      {[-0.088, 0.088].map((x) => (
        <mesh key={x} position={[x, 0.275, 0]} rotation={[0, 0, x < 0 ? 0.25 : -0.25]}>
          <cylinderGeometry args={[0.021, 0.024, 0.075, 12]} />
          <meshStandardMaterial color="#252532" metalness={0.78} roughness={0.34} />
        </mesh>
      ))}
    </group>
  );
}
