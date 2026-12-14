import Dumbbell from './Dumbbell';

const RACK_SLOTS = [-0.72, -0.36, 0, 0.36, 0.72];

export default function DumbbellRack({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  themeColor = '#FF3B3B',
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Base feet */}
      {[-0.9, 0.9].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {/* Bottom foot */}
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.08, 0.06, 0.72]} />
            <meshStandardMaterial color="#1B1B24" metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Upright post */}
          <mesh position={[0, 0.56, -0.05]} rotation={[0.14, 0, 0]}>
            <boxGeometry args={[0.07, 1.06, 0.08]} />
            <meshStandardMaterial color="#1E1E28" metalness={0.8} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Top & bottom angled shelves */}
      {[
        { y: 0.42, z: 0.14, tilt: 0.24, wfStart: 1.05 },
        { y: 0.86, z: -0.04, tilt: 0.24, wfStart: 0.8 },
      ].map((shelf, tierIdx) => (
        <group key={tierIdx} position={[0, shelf.y, shelf.z]} rotation={[shelf.tilt, 0, 0]}>
          {/* Steel tray */}
          <mesh>
            <boxGeometry args={[1.92, 0.045, 0.32]} />
            <meshStandardMaterial color="#15151D" metalness={0.82} roughness={0.3} />
          </mesh>
          {/* Front lip */}
          <mesh position={[0, 0.035, 0.15]}>
            <boxGeometry args={[1.92, 0.03, 0.025]} />
            <meshStandardMaterial color="#252530" metalness={0.7} roughness={0.4} />
          </mesh>
          {/* Neon accent strip on front lip */}
          <mesh position={[0, 0.036, 0.166]}>
            <boxGeometry args={[1.86, 0.01, 0.008]} />
            <meshStandardMaterial
              color={themeColor}
              emissive={themeColor}
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </mesh>

          {/* Dumbbells sitting on the tier */}
          {RACK_SLOTS.map((x, idx) => (
            <Dumbbell
              key={idx}
              position={[x, 0.125, 0]}
              rotation={[0, Math.PI / 2, 0]}
              themeColor={themeColor}
              weightFactor={shelf.wfStart + idx * 0.08}
            />
          ))}
        </group>
      ))}
    </group>
  );
}
