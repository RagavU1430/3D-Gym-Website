import { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import GymDoor from './GymDoor';
import NeonSign from './props/NeonSign';
import DumbbellRack from './props/DumbbellRack';
import Barbell from './props/Barbell';
import Kettlebell from './props/Kettlebell';
import PunchingBag from './props/PunchingBag';
import {
  getBrickTextures,
  getBrushedMetalTextures,
  getFloorGridTextures,
  getTurfLaneTextures,
} from '../../utils/webglTextures';
import { GpuBokehParticles, VolumetricLightBeam } from './shaders/WebGLEffects';

const DOOR_Z_POSITIONS = [6.5, 3.8, 1.0, -1.8, -4.6, -7.4, -10.2, -13.0];
const WALL_X = 4.18;

export function getDoorPlacement(index) {
  const safeIdx = Math.max(0, Math.min(DOOR_Z_POSITIONS.length - 1, index));
  const isLeft = safeIdx % 2 === 0;
  const side = isLeft ? -1 : 1;
  const doorZ = DOOR_Z_POSITIONS[safeIdx];

  return {
    position: [side * WALL_X, 0, doorZ],
    rotation: [0, isLeft ? Math.PI / 2 : -Math.PI / 2, 0],
    cameraPos: [-side * 0.72, 1.72, doorZ + 4.35],
    cameraLook: [side * 2.9, 1.5, doorZ - 0.35],
    insidePos: [side * 4.45, 1.5, doorZ],
    insideLook: [side * 8.2, 1.48, doorZ],
  };
}

const WALL_BAY_Z = [10, 6, 2, -2, -6, -10, -14, -18];

export default function Corridor({
  gyms = [],
  filteredIds,
  activeGymIndex = 0,
  enteringSlug = null,
  quality = 'high',
  onSelectDoor,
}) {
  const activeGym = gyms[activeGymIndex] || gyms[0];
  const activeColor = activeGym?.theme_color || '#FF3B3B';

  const brickTex = useMemo(() => getBrickTextures(8, 2), []);
  const floorTex = useMemo(() => getFloorGridTextures(6, 20), []);
  const metalTex = useMemo(() => getBrushedMetalTextures(2, 3), []);
  const turfTex = useMemo(() => getTurfLaneTextures(1, 14), []);

  return (
    <group>
      {/* Corridor floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4.5]} receiveShadow>
        <planeGeometry args={[8.6, 36]} />
        {quality === 'high' ? (
          <MeshReflectorMaterial
            resolution={512}
            blur={[280, 70]}
            mixBlur={0.92}
            mixStrength={26}
            roughness={0.42}
            roughnessMap={floorTex.roughnessMap}
            depthScale={1.05}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#0B0B11"
            metalness={0.78}
            mirror={0.62}
          />
        ) : (
          <meshStandardMaterial
            color="#101018"
            map={floorTex.map}
            roughnessMap={floorTex.roughnessMap}
            metalness={0.72}
            roughness={0.34}
          />
        )}
      </mesh>

      {/* Center sprint turf runner strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -4.5]}>
        <planeGeometry args={[2.3, 35]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={turfTex.map}
          bumpMap={turfTex.bumpMap}
          bumpScale={0.015}
          metalness={0.12}
          roughness={0.88}
        />
      </mesh>

      {/* Floor neon runner borders */}
      {[-1.18, 1.18].map((x) => (
        <mesh key={x} position={[x, 0.008, -4.5]}>
          <boxGeometry args={[0.035, 0.01, 35]} />
          <meshStandardMaterial
            color={activeColor}
            emissive={activeColor}
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Left and Right side walls */}
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* Main wall backing (procedural dark industrial brick) */}
          <mesh position={[side * (WALL_X + 0.14), 2.4, -4.5]}>
            <boxGeometry args={[0.25, 4.9, 36]} />
            <meshStandardMaterial
              color="#FFFFFF"
              map={brickTex.map}
              bumpMap={brickTex.bumpMap}
              bumpScale={0.035}
              metalness={0.22}
              roughness={0.82}
            />
          </mesh>

          {/* Lower brushed steel wainscot trim */}
          <mesh position={[side * WALL_X, 0.45, -4.5]}>
            <boxGeometry args={[0.06, 0.9, 36]} />
            <meshStandardMaterial
              color="#1A1A26"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.01}
              roughnessMap={metalTex.roughnessMap}
              metalness={0.72}
              roughness={0.45}
            />
          </mesh>

          {/* Side wall neon baseboard */}
          <mesh position={[side * (WALL_X - 0.03), 0.04, -4.5]}>
            <boxGeometry args={[0.03, 0.04, 35]} />
            <meshStandardMaterial
              color={activeColor}
              emissive={activeColor}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>

          {/* Vertical structural brushed steel pilasters */}
          {WALL_BAY_Z.map((z) => (
            <mesh key={z} position={[side * (WALL_X - 0.06), 2.4, z]}>
              <boxGeometry args={[0.16, 4.8, 0.22]} />
              <meshStandardMaterial
                color="#1E1E2A"
                bumpMap={metalTex.bumpMap}
                bumpScale={0.012}
                roughnessMap={metalTex.roughnessMap}
                metalness={0.84}
                roughness={0.34}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Ceiling & overhead steel trusses + emissive light strips */}
      <mesh position={[0, 4.85, -4.5]}>
        <boxGeometry args={[8.8, 0.15, 36]} />
        <meshStandardMaterial color="#0A0A10" metalness={0.5} roughness={0.7} />
      </mesh>

      {WALL_BAY_Z.map((z, idx) => (
        <group key={z} position={[0, 4.72, z]}>
          {/* Steel truss beam */}
          <mesh>
            <boxGeometry args={[8.4, 0.18, 0.22]} />
            <meshStandardMaterial
              color="#1A1A26"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.012}
              roughnessMap={metalTex.roughnessMap}
              metalness={0.82}
              roughness={0.34}
            />
          </mesh>
          {/* Emissive ceiling strip */}
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[3.4, 0.03, 0.1]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive={idx % 2 === 0 ? '#DCE8FF' : activeColor}
              emissiveIntensity={idx % 2 === 0 ? 1.5 : 1.75}
              toneMapped={false}
            />
          </mesh>
          {/* Volumetric shaft beneath selected bays */}
          {idx % 2 === 1 && (
            <VolumetricLightBeam
              position={[0, -2.3, 0]}
              color={activeColor}
              opacity={quality === 'high' ? 0.15 : 0.08}
              topRadius={0.45}
              bottomRadius={2.2}
              height={4.4}
            />
          )}
        </group>
      ))}

      {/* Far-end corridor backdrop wall */}
      <mesh position={[0, 2.4, -22.2]}>
        <boxGeometry args={[8.8, 4.9, 0.3]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={brickTex.map}
          bumpMap={brickTex.bumpMap}
          bumpScale={0.035}
          metalness={0.25}
          roughness={0.78}
        />
      </mesh>
      {/* Far-end neon frame & brand sign */}
      <mesh position={[0, 2.2, -21.95]}>
        <boxGeometry args={[5.4, 3.2, 0.08]} />
        <meshStandardMaterial color="#0B0B10" metalness={0.7} roughness={0.4} />
      </mesh>
      <NeonSign
        text="GYMVERSE"
        position={[0, 2.65, -21.85]}
        color={activeColor}
        fontSize={0.55}
        maxWidth={5}
      />
      <NeonSign
        text="PICK YOUR ARENA"
        position={[0, 1.95, -21.85]}
        color="#19E3FF"
        fontSize={0.2}
        maxWidth={4.5}
      />

      {/* Procedural gym props placed cleanly along the corridor */}
      <DumbbellRack
        position={[-3.05, 0, 9.6]}
        rotation={[0, Math.PI * 0.35, 0]}
        scale={0.95}
        themeColor={activeColor}
      />
      <Barbell
        position={[2.55, 0, 7.6]}
        rotation={[0, -Math.PI * 0.28, 0]}
        scale={0.95}
        themeColor={activeColor}
        plates={2}
      />
      <Kettlebell
        position={[-2.9, 0, -2.8]}
        rotation={[0, 0.4, 0]}
        scale={1.15}
        themeColor={activeColor}
      />
      <Kettlebell
        position={[-2.45, 0, -3.15]}
        rotation={[0, -0.3, 0]}
        scale={0.9}
        themeColor="#19E3FF"
      />
      <DumbbellRack
        position={[3.05, 0, -10.4]}
        rotation={[0, -Math.PI * 0.42, 0]}
        scale={0.92}
        themeColor={activeColor}
      />
      <PunchingBag
        position={[0, 4.65, -17.8]}
        themeColor={activeColor}
        swing
      />

      {/* Volumetric hero beam over far-end punching bag */}
      <VolumetricLightBeam
        position={[0, 2.5, -17.8]}
        color={activeColor}
        opacity={quality === 'high' ? 0.22 : 0.12}
        topRadius={0.35}
        bottomRadius={2.0}
        height={4.6}
      />

      {/* Custom GLSL GPU bokeh embers/dust */}
      <GpuBokehParticles
        count={quality === 'high' ? 95 : 32}
        area={[7.4, 4.1, 29]}
        position={[0, 2.2, -4]}
        color={activeColor}
        size={quality === 'high' ? 28 : 20}
      />

      {/* 8 Gym Portal Doors alternating Left / Right */}
      {gyms.slice(0, 8).map((gym, index) => {
        const placement = getDoorPlacement(index);
        const matchesFilter = !filteredIds || filteredIds.has(gym.id);
        return (
          <GymDoor
            key={gym.id}
            gym={gym}
            index={index}
            position={placement.position}
            rotation={placement.rotation}
            isActive={index === activeGymIndex}
            dimmed={!matchesFilter}
            isEntering={enteringSlug === gym.slug}
            onSelect={onSelectDoor}
          />
        );
      })}
    </group>
  );
}
