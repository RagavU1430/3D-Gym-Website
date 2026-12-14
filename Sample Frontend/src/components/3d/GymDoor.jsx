import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import NeonSign from './props/NeonSign';
import {
  FloorPulseRing,
  PortalEnergyField,
  VolumetricLightBeam,
} from './shaders/WebGLEffects';
import { playClickSound, playHoverSound } from '../../utils/sound';
import { prefersReducedMotion } from '../../utils/device';

export default function GymDoor({
  gym,
  index = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isActive = false,
  dimmed = false,
  isEntering = false,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);
  const doorPivotRef = useRef(null);
  const frameMatRef = useRef(null);
  const lightRef = useRef(null);

  const color = gym?.theme_color || '#FF3B3B';

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const reduced = prefersReducedMotion();
    const step = reduced ? 1 : Math.min(1, delta * 7.5);

    if (doorPivotRef.current) {
      const targetAngle = isEntering ? -1.15 : hovered ? -0.44 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetAngle,
        step
      );
    }

    if (frameMatRef.current) {
      const targetEmissive = dimmed
        ? 0.25
        : isEntering
        ? 3.2
        : hovered
        ? 2.7
        : isActive
        ? 2.2
        : 1.15;
      frameMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        frameMatRef.current.emissiveIntensity,
        targetEmissive,
        step
      );
    }

    if (lightRef.current) {
      const targetIntensity = isEntering ? 5.2 : hovered ? 3.2 : isActive ? 1.8 : 0;
      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        targetIntensity,
        step
      );
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    playClickSound();
    onSelect?.(gym, index);
  };

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        playHoverSound();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={handleClick}
    >
      {/* Active gym spotlight + volumetric shaft + sonar floor ring */}
      {(isActive || hovered || isEntering) && !dimmed && (
        <>
          <VolumetricLightBeam
            position={[0, 2.15, 0.95]}
            color={color}
            opacity={isEntering ? 0.34 : hovered ? 0.25 : 0.16}
            topRadius={0.25}
            bottomRadius={1.45}
            height={4.2}
          />
          <FloorPulseRing
            position={[0, 0.028, 0.95]}
            radius={0.95}
            color={color}
            active={isActive || hovered || isEntering}
            opacity={isEntering ? 0.95 : hovered ? 0.85 : 0.65}
          />
        </>
      )}

      {isActive && (
        <spotLight
          position={[0, 3.9, 1.8]}
          angle={0.5}
          penumbra={0.65}
          intensity={4.5}
          distance={8}
          color={color}
        />
      )}

      {/* Spilling light from inside gym portal when hovered / active / entering */}
      {(hovered || isActive || isEntering) && (
        <pointLight
          ref={lightRef}
          position={[0, 1.35, -0.5]}
          color={color}
          intensity={isActive ? 1.8 : 0}
          distance={6.5}
          decay={2}
        />
      )}

      {/* Animated GLSL Portal Energy Field behind the door */}
      <PortalEnergyField
        position={[0, 1.22, -0.22]}
        width={1.38}
        height={2.38}
        color={color}
        intensity={dimmed ? 0.22 : isEntering ? 1.85 : hovered ? 1.45 : isActive ? 1.15 : 0.6}
      />

      {/* Heavy steel architectural door frame */}
      {/* Left jamb */}
      <mesh position={[-0.78, 1.25, 0]}>
        <boxGeometry args={[0.16, 2.5, 0.24]} />
        <meshStandardMaterial color="#181822" metalness={0.82} roughness={0.32} />
      </mesh>
      {/* Right jamb */}
      <mesh position={[0.78, 1.25, 0]}>
        <boxGeometry args={[0.16, 2.5, 0.24]} />
        <meshStandardMaterial color="#181822" metalness={0.82} roughness={0.32} />
      </mesh>
      {/* Top lintel */}
      <mesh position={[0, 2.48, 0]}>
        <boxGeometry args={[1.72, 0.18, 0.28]} />
        <meshStandardMaterial color="#181822" metalness={0.82} roughness={0.32} />
      </mesh>

      {/* Neon trim tube outlining the portal */}
      {/* Top neon bar */}
      <mesh position={[0, 2.38, 0.13]}>
        <boxGeometry args={[1.46, 0.045, 0.04]} />
        <meshStandardMaterial
          ref={frameMatRef}
          color={color}
          emissive={color}
          emissiveIntensity={dimmed ? 0.25 : isActive ? 2.2 : 1.15}
          toneMapped={false}
        />
      </mesh>
      {/* Left neon bar */}
      <mesh position={[-0.7, 1.2, 0.13]}>
        <boxGeometry args={[0.04, 2.36, 0.04]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={dimmed ? 0.2 : hovered || isActive ? 2.1 : 1.0}
          toneMapped={false}
        />
      </mesh>
      {/* Right neon bar */}
      <mesh position={[0.7, 1.2, 0.13]}>
        <boxGeometry args={[0.04, 2.36, 0.04]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={dimmed ? 0.2 : hovered || isActive ? 2.1 : 1.0}
          toneMapped={false}
        />
      </mesh>

      {/* Floor threshold mat + active floor marker */}
      <mesh position={[0, 0.015, 0.35]}>
        <boxGeometry args={[1.64, 0.025, 0.6]} />
        <meshStandardMaterial color="#12121A" metalness={0.5} roughness={0.65} />
      </mesh>
      {isActive && (
        <mesh position={[0, 0.032, 0.62]}>
          <boxGeometry args={[1.5, 0.012, 0.05]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Hinged door leaf (pivots around left inner edge) */}
      <group ref={doorPivotRef} position={[-0.66, 0, 0.02]}>
        {/* Main steel door slab */}
        <mesh position={[0.66, 1.18, 0]}>
          <boxGeometry args={[1.32, 2.32, 0.08]} />
          <meshStandardMaterial
            color={dimmed ? '#101016' : '#1B1B26'}
            metalness={0.78}
            roughness={0.36}
          />
        </mesh>

        {/* Recessed vertical glass slit */}
        <mesh position={[0.92, 1.32, 0]}>
          <boxGeometry args={[0.24, 1.35, 0.092]} />
          <meshStandardMaterial
            color="#0B0F18"
            emissive={color}
            emissiveIntensity={dimmed ? 0.05 : hovered || isActive ? 0.45 : 0.2}
            metalness={0.9}
            roughness={0.12}
          />
        </mesh>

        {/* Vertical neon stripe on door */}
        <mesh position={[0.26, 1.2, 0.046]}>
          <boxGeometry args={[0.028, 1.85, 0.01]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={dimmed ? 0.2 : hovered || isActive ? 2.0 : 0.9}
            toneMapped={false}
          />
        </mesh>

        {/* Brushed steel push handle */}
        <mesh position={[1.14, 1.08, 0.07]}>
          <cylinderGeometry args={[0.018, 0.018, 0.56, 12]} />
          <meshStandardMaterial color="#D0D6E0" metalness={0.94} roughness={0.2} />
        </mesh>
      </group>

      {/* Neon Sign above the door */}
      <NeonSign
        text={gym?.name || 'GYM'}
        position={[0, 2.9, 0.14]}
        color={dimmed ? '#555566' : color}
        fontSize={0.22}
        maxWidth={2.5}
        backing
      />

      {/* Hover HTML tooltip */}
      {hovered && !isEntering && (
        <Html position={[0, 1.65, 0.45]} center distanceFactor={9} zIndexRange={[20, 0]}>
          <div
            className="pointer-events-none w-48 rounded-xl border px-3 py-2 text-left backdrop-blur-md shadow-2xl"
            style={{
              background: 'rgba(11, 11, 16, 0.9)',
              borderColor: color,
              boxShadow: `0 0 24px ${color}55`,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-display text-sm tracking-wider text-white">
                {gym.name}
              </span>
              <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                ★ {Number(gym.rating || 4.7).toFixed(1)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-[#9A9AA8]">{gym.area}</p>
            <div
              className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              Click to enter
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
