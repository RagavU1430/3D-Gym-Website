import { Text } from '@react-three/drei';

export default function NeonSign({
  text = 'GYMVERSE',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#FF3B3B',
  fontSize = 0.38,
  maxWidth = 4,
  backing = false,
  anchorX = 'center',
  anchorY = 'middle',
  lightMode = false,
}) {
  const backingWidth = Math.min(maxWidth + 0.4, Math.max(1.4, text.length * fontSize * 0.62));
  const backingHeight = fontSize * 1.65;

  return (
    <group position={position} rotation={rotation}>
      {backing && (
        <group>
          {lightMode && (
            <mesh position={[0, 0, -0.055]}>
              <boxGeometry args={[backingWidth + 0.1, backingHeight + 0.1, 0.03]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.82} roughness={0.28} />
            </mesh>
          )}
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[backingWidth, backingHeight, 0.05]} />
            <meshStandardMaterial
              color={lightMode ? '#1E293B' : '#0E0E14'}
              metalness={lightMode ? 0.55 : 0.7}
              roughness={lightMode ? 0.4 : 0.35}
            />
          </mesh>
        </group>
      )}

      <Text
        fontSize={fontSize}
        maxWidth={maxWidth}
        textAlign="center"
        anchorX={anchorX}
        anchorY={anchorY}
        letterSpacing={0.08}
        lineHeight={1.05}
        outlineWidth={fontSize * 0.035}
        outlineColor={color}
        outlineOpacity={lightMode ? 0.5 : 0.35}
      >
        {text}
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={color}
          emissiveIntensity={lightMode ? 1.55 : 2.3}
          toneMapped={false}
          roughness={0.2}
          metalness={0.1}
        />
      </Text>
    </group>
  );
}
