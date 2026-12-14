import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FloorPulseRing } from './shaders/WebGLEffects';
import { playClickSound, playHoverSound } from '../../utils/sound';
import { prefersReducedMotion } from '../../utils/device';

export default function Hotspot({
  position = [0, 1.5, 0],
  label,
  panelKey,
  camera,
  active = false,
  themeColor = '#FF3B3B',
  onSelect,
  visible = true,
  lightMode = false,
}) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const coreRef = useRef(null);
  const targetVecRef = useRef(new THREE.Vector3(1, 1, 1));
  const baseY = position[1];

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const t = clock.getElapsedTime();
    const reduced = prefersReducedMotion();

    if (groupRef.current && !reduced) {
      groupRef.current.position.y = baseY + Math.sin(t * 2.4 + position[0]) * 0.05;
    }

    if (ringRef.current) {
      const targetScale = active ? 1.28 : hovered ? 1.18 : 1 + (reduced ? 0 : Math.sin(t * 3) * 0.06);
      targetVecRef.current.set(targetScale, targetScale, targetScale);
      ringRef.current.scale.lerp(targetVecRef.current, 0.14);
      if (!reduced) {
        ringRef.current.rotation.z = t * 0.8;
      }
    }

    if (coreRef.current) {
      const coreScale = active || hovered ? 1.25 : 1;
      targetVecRef.current.set(coreScale, coreScale, coreScale);
      coreRef.current.scale.lerp(targetVecRef.current, 0.16);
    }
  });

  if (!visible) return null;

  const handleActivate = (e) => {
    e?.stopPropagation?.();
    playClickSound();
    onSelect?.(panelKey, camera);
  };

  return (
    <group>
      {/* Grounded sonar pulse ring directly under the hotspot */}
      <FloorPulseRing
        position={[position[0], 0.025, position[2]]}
        radius={0.55}
        color={themeColor}
        active={active || hovered}
        opacity={active || hovered ? 0.85 : lightMode ? 0.55 : 0.38}
        lightMode={lightMode}
      />

      <group
        ref={groupRef}
        position={[position[0], position[1], position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        playHoverSound();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={handleActivate}
    >
      {/* Invisible generous hit target for easy click/tap */}
      <mesh visible={false}>
        <sphereGeometry args={[0.38, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Outer glowing torus ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.022, 12, 32]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={active || hovered ? (lightMode ? 1.85 : 2.6) : lightMode ? 1.15 : 1.5}
          toneMapped={false}
          roughness={0.22}
          metalness={lightMode ? 0.4 : 0.6}
        />
      </mesh>

      {/* Inner glowing sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshStandardMaterial
          color={lightMode ? themeColor : '#FFFFFF'}
          emissive={themeColor}
          emissiveIntensity={active || hovered ? (lightMode ? 1.9 : 3.0) : lightMode ? 1.25 : 1.8}
          toneMapped={false}
        />
      </mesh>

      {/* Floating glass HTML badge */}
      {label && (
        <Html
          position={[0, 0.36, 0]}
          center
          distanceFactor={9}
          zIndexRange={[15, 0]}
        >
          <button
            type="button"
            onClick={handleActivate}
            onMouseEnter={() => {
              setHovered(true);
              playHoverSound();
            }}
            onMouseLeave={() => setHovered(false)}
            className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-lg transition-all duration-200 backdrop-blur-md cursor-pointer focus:outline-none focus:ring-2 ${
              lightMode
                ? 'bg-white/95 text-slate-900 border-slate-300 shadow-lg focus:ring-slate-400'
                : 'text-white focus:ring-white/60'
            }`}
            style={{
              background: lightMode
                ? active
                  ? 'rgba(255, 255, 255, 0.98)'
                  : 'rgba(255, 255, 255, 0.95)'
                : active
                ? 'rgba(11, 11, 16, 0.92)'
                : 'rgba(21, 21, 28, 0.82)',
              borderColor:
                active || hovered
                  ? themeColor
                  : lightMode
                  ? 'rgba(148, 163, 184, 0.85)'
                  : 'rgba(255,255,255,0.18)',
              boxShadow:
                active || hovered
                  ? lightMode
                    ? `0 8px 22px rgba(15,23,42,0.18), 0 0 0 1px ${themeColor}`
                    : `0 6px 20px ${themeColor}44`
                  : lightMode
                  ? '0 8px 20px rgba(15,23,42,0.14)'
                  : '0 8px 20px rgba(0,0,0,0.45)',
            }}
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                lightMode ? 'ring-1 ring-slate-900/15' : ''
              }`}
              style={{
                backgroundColor: themeColor,
                boxShadow: lightMode ? 'none' : `0 0 8px ${themeColor}`,
              }}
            />
            <span>{label}</span>
          </button>
        </Html>
      )}
      </group>
    </group>
  );
}
