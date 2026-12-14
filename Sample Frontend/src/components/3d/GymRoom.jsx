import React, {
  forwardRef,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
} from '@react-three/drei';
import * as THREE from 'three';
import CameraRig from './CameraRig';
import Hotspot from './Hotspot';
import NeonSign from './props/NeonSign';
import DumbbellRack from './props/DumbbellRack';
import Barbell from './props/Barbell';
import Kettlebell from './props/Kettlebell';
import PunchingBag from './props/PunchingBag';
import Treadmill from './props/Treadmill';
import CableMachine from './props/CableMachine';
import Bench from './props/Bench';
import Mirror from './props/Mirror';
import WallTV from './props/WallTV';
import ReceptionDesk from './props/ReceptionDesk';
import Locker from './props/Locker';
import {
  DaylightSunbeam,
  FloorPulseRing,
  GpuBokehParticles,
  SkylightGlassPanel,
} from './shaders/WebGLEffects';
import {
  getBrushedAluminumTextures,
  getLightBrickTextures,
  getLightTurfLaneTextures,
  getTerrazzoFloorTextures,
} from '../../utils/webglTextures';
import { useAppStore } from '../../store/useAppStore';
import { prefersReducedMotion } from '../../utils/device';

export const OVERVIEW_CAMERA = {
  pos: [0, 1.85, 4.4],
  look: [0, 1.4, -0.6],
};

export const INTRO_CAMERA = {
  pos: [0, 2.05, 5.75],
  look: [0, 1.45, -1.2],
};

export const ROOM_HOTSPOTS = [
  {
    id: 'plans',
    panelKey: 'plans',
    label: 'Plans & Pricing',
    shortLabel: 'Plans',
    position: [-4.05, 1.55, -2.85],
    camera: { pos: [-1.75, 1.65, -0.95], look: [-4.35, 0.9, -3.1] },
  },
  {
    id: 'facilities',
    panelKey: 'facilities',
    label: 'Facilities & Classes',
    shortLabel: 'Classes',
    position: [3.85, 1.9, -2.55],
    camera: { pos: [1.35, 1.85, -0.35], look: [4.05, 1.15, -2.4] },
  },
  {
    id: 'trainers',
    panelKey: 'trainers',
    label: 'Trainers',
    shortLabel: 'Trainers',
    position: [-4.05, 1.95, 1.4],
    camera: { pos: [-1.45, 1.7, 2.0], look: [-4.25, 1.45, 1.4] },
  },
  {
    id: 'gallery',
    panelKey: 'gallery',
    label: 'Gallery & 360°',
    shortLabel: '360°',
    position: [-2.2, 1.85, -5.05],
    camera: { pos: [-2.0, 1.8, -2.2], look: [-2.2, 1.85, -5.8] },
  },
  {
    id: 'offers',
    panelKey: 'offers',
    label: 'Offers & Deals',
    shortLabel: 'Offers',
    position: [2.4, 1.85, -5.05],
    camera: { pos: [2.2, 1.85, -2.2], look: [2.4, 2.05, -5.8] },
  },
  {
    id: 'enquiry',
    panelKey: 'enquiry',
    label: 'Enquiry & Contact',
    shortLabel: 'Contact',
    position: [3.55, 1.65, 2.15],
    camera: { pos: [1.15, 1.65, 3.5], look: [3.85, 1.0, 2.2] },
  },
];

function RoomArchitecture({ gym, quality }) {
  const themeColor = gym?.theme_color || '#FF3B3B';

  const pilasterPositions = useMemo(() => [-4.2, -1.4, 1.4, 4.2], []);
  const trussPositions = useMemo(() => [-4.0, -1.2, 1.6, 4.4], []);
  const skylightZones = useMemo(() => [-2.6, 0.2, 3.0], []);

  const brickTex = useMemo(() => getLightBrickTextures(4, 2), []);
  const floorTex = useMemo(() => getTerrazzoFloorTextures(6, 6), []);
  const turfTex = useMemo(() => getLightTurfLaneTextures(1, 5), []);
  const metalTex = useMemo(() => getBrushedAluminumTextures(2, 2), []);

  return (
    <group>
      {/* Bright polished terrazzo studio floor (PBR clearcoat avoids dual-reflector NaN/feedback glitches) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12.4, 13.4]} />
        <meshPhysicalMaterial
          color="#DCE3EC"
          map={floorTex.map}
          roughnessMap={floorTex.roughnessMap}
          metalness={0.12}
          roughness={0.34}
          clearcoat={0.55}
          clearcoatRoughness={0.22}
          envMapIntensity={0.8}
        />
      </mesh>

      {/* Center slate/white architectural sprint turf lane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -0.4]} receiveShadow>
        <planeGeometry args={[2.1, 9.6]} />
        <meshStandardMaterial
          color="#CBD5E1"
          map={turfTex.map}
          bumpMap={turfTex.bumpMap}
          bumpScale={0.02}
          metalness={0.04}
          roughness={0.88}
        />
      </mesh>

      {/* Subtle architectural floor accent lines */}
      {[-5.95, 5.95].map((x, idx) => (
        <mesh key={idx} position={[x, 0.012, 0]}>
          <boxGeometry args={[0.045, 0.018, 12.6]} />
          <meshStandardMaterial
            color={themeColor}
            emissive={themeColor}
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.012, -5.95]}>
        <boxGeometry args={[11.9, 0.018, 0.045]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={themeColor}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Back wall (warm limestone/alabaster painted brick) */}
      <mesh position={[0, 2.5, -6.05]} receiveShadow>
        <boxGeometry args={[12.4, 5.0, 0.24]} />
        <meshStandardMaterial
          color="#E2E8F0"
          map={brickTex.map}
          bumpMap={brickTex.bumpMap}
          bumpScale={0.03}
          metalness={0.05}
          roughness={0.82}
        />
      </mesh>

      {/* Left & Right limestone brick walls */}
      {[-6.08, 6.08].map((x, idx) => (
        <mesh key={idx} position={[x, 2.5, 0]} receiveShadow>
          <boxGeometry args={[0.24, 5.0, 13.2]} />
          <meshStandardMaterial
            color="#E2E8F0"
            map={brickTex.map}
            bumpMap={brickTex.bumpMap}
            bumpScale={0.03}
            metalness={0.05}
            roughness={0.82}
          />
        </mesh>
      ))}

      {/* Wall anodized aluminum pilasters */}
      {pilasterPositions.map((z, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[-5.92, 2.5, z]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 5.0, 0.24]} />
            <meshStandardMaterial
              color="#CBD5E1"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.012}
              roughnessMap={metalTex.roughnessMap}
              metalness={0.68}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[5.92, 2.5, z]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 5.0, 0.24]} />
            <meshStandardMaterial
              color="#CBD5E1"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.012}
              roughnessMap={metalTex.roughnessMap}
              metalness={0.68}
              roughness={0.34}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Bright architectural ceiling frame perimeter */}
      <mesh position={[-4.5, 4.95, 0]}>
        <boxGeometry args={[3.4, 0.16, 13.4]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.2} roughness={0.65} />
      </mesh>
      <mesh position={[4.5, 4.95, 0]}>
        <boxGeometry args={[3.4, 0.16, 13.4]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.2} roughness={0.65} />
      </mesh>
      <mesh position={[0, 4.95, -5.0]}>
        <boxGeometry args={[5.8, 0.16, 2.8]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.2} roughness={0.65} />
      </mesh>
      <mesh position={[0, 4.95, 5.4]}>
        <boxGeometry args={[5.8, 0.16, 2.4]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.2} roughness={0.65} />
      </mesh>

      {/* Ceiling Skylight Apertures (SkylightGlassPanel) */}
      {skylightZones.map((z, idx) => (
        <SkylightGlassPanel
          key={idx}
          position={[0, 4.92, z]}
          rotation={[Math.PI / 2, 0, 0]}
          width={5.6}
          height={2.35}
          tintColor="#DCEBFF"
          mullions
        />
      ))}

      {/* Anodized silver-slate ceiling trusses & subtle accent strips */}
      {trussPositions.map((z, idx) => (
        <group key={idx} position={[0, 4.55, z]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[11.8, 0.09, 0.12]} />
            <meshStandardMaterial
              color="#CBD5E1"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.012}
              roughnessMap={metalTex.roughnessMap}
              metalness={0.72}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[11.8, 0.08, 0.1]} />
            <meshStandardMaterial
              color="#94A3B8"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.012}
              roughnessMap={metalTex.roughnessMap}
              metalness={0.72}
              roughness={0.34}
            />
          </mesh>
          {[-4.5, -2.25, 0, 2.25, 4.5].map((x, sIdx) => (
            <mesh key={sIdx} position={[x, 0.04, 0]}>
              <boxGeometry args={[0.06, 0.34, 0.08]} />
              <meshStandardMaterial
                color="#94A3B8"
                bumpMap={metalTex.bumpMap}
                bumpScale={0.01}
                metalness={0.75}
                roughness={0.32}
              />
            </mesh>
          ))}
          <mesh position={[0, -0.19, 0]}>
            <boxGeometry args={[5.8, 0.022, 0.05]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? themeColor : '#FFFFFF'}
              emissive={idx % 2 === 0 ? themeColor : '#F8FAFC'}
              emissiveIntensity={idx % 2 === 0 ? 1.15 : 0.75}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Floor-to-ceiling Glass Storefront Entrance Wall at z = +6.4 */}
      <group position={[0, 0, 6.4]}>
        {/* Left storefront glass bay */}
        <SkylightGlassPanel
          position={[-3.85, 2.48, 0]}
          rotation={[0, Math.PI, 0]}
          width={4.3}
          height={4.85}
          tintColor="#E0F2FE"
          mullions
        />
        {/* Right storefront glass bay */}
        <SkylightGlassPanel
          position={[3.85, 2.48, 0]}
          rotation={[0, Math.PI, 0]}
          width={4.3}
          height={4.85}
          tintColor="#E0F2FE"
          mullions
        />
        {/* Upper glass transom above entrance portal */}
        <SkylightGlassPanel
          position={[0, 3.92, 0]}
          rotation={[0, Math.PI, 0]}
          width={3.3}
          height={1.95}
          tintColor="#E0F2FE"
          mullions
        />
        {/* Glass double-doors inside entrance portal */}
        <SkylightGlassPanel
          position={[0, 1.45, 0.04]}
          rotation={[0, Math.PI, 0]}
          width={3.1}
          height={2.85}
          tintColor="#F0F9FF"
          mullions={false}
        />

        {/* Brushed aluminum storefront mullions & doorway frame */}
        {[-6.0, -1.65, 1.65, 6.0].map((x, idx) => (
          <mesh key={idx} position={[x, 2.5, 0]}>
            <boxGeometry args={[0.14, 5.0, 0.18]} />
            <meshStandardMaterial
              color="#94A3B8"
              bumpMap={metalTex.bumpMap}
              metalness={0.78}
              roughness={0.28}
            />
          </mesh>
        ))}
        {/* Doorway header beam + neon entrance bar */}
        <mesh position={[0, 2.92, 0]}>
          <boxGeometry args={[3.44, 0.14, 0.2]} />
          <meshStandardMaterial color="#64748B" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.86, -0.11]}>
          <boxGeometry args={[3.1, 0.035, 0.02]} />
          <meshStandardMaterial
            color={themeColor}
            emissive={themeColor}
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
        {/* Center double-door vertical seam & chrome pull handles */}
        <mesh position={[0, 1.45, 0.05]}>
          <boxGeometry args={[0.04, 2.85, 0.06]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.25} />
        </mesh>
        {[-0.18, 0.18].map((x, idx) => (
          <mesh key={idx} position={[x, 1.35, -0.05]}>
            <cylinderGeometry args={[0.018, 0.018, 0.65, 12]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Big Back-Wall Neon Sign with Gym Name (lightMode plaque) */}
      <NeonSign
        text={gym?.name || 'GYMVERSE'}
        position={[0, 3.72, -5.85]}
        color={themeColor}
        fontSize={0.54}
        maxWidth={9.5}
        backing
        lightMode
      />

      {/* Trainer zone motivational board behind PunchingBag */}
      <group position={[-5.9, 1.85, 1.4]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.2, 1.35, 0.06]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <boxGeometry args={[2.04, 1.18, 0.01]} />
          <meshStandardMaterial color="#1E293B" metalness={0.3} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.56, 0.04]}>
          <boxGeometry args={[2.0, 0.04, 0.01]} />
          <meshStandardMaterial
            color={themeColor}
            emissive={themeColor}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
        <NeonSign
          text="COACHES"
          position={[0, 0.16, 0.055]}
          color={themeColor}
          fontSize={0.22}
          maxWidth={1.8}
          lightMode
        />
      </group>
    </group>
  );
}

const GymRoom = forwardRef(function GymRoom(
  {
    gym,
    hotspots = ROOM_HOTSPOTS,
    activePanel = null,
    initialPanel = null,
    onSelectStation,
    onIntroComplete,
  },
  ref
) {
  const quality = useAppStore((s) => s.quality);
  const cameraRigRef = useRef(null);
  const introDoneRef = useRef(false);
  const onIntroCompleteRef = useRef(onIntroComplete);
  onIntroCompleteRef.current = onIntroComplete;
  const [isHidden, setIsHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const themeColor = gym?.theme_color || '#FF3B3B';

  // Pause rendering when browser tab is hidden
  useEffect(() => {
    const onVisChange = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const targetInitialStation = useMemo(
    () => hotspots.find((h) => h.panelKey === initialPanel) || null,
    [hotspots, initialPanel]
  );

  // Entrance intro (~2s push-in) unless reduced-motion or deep-linked to a panel
  useEffect(() => {
    if (introDoneRef.current) return undefined;

    if (targetInitialStation) {
      introDoneRef.current = true;
      const t = window.setTimeout(() => {
        cameraRigRef.current?.flyTo(
          targetInitialStation.camera.pos,
          targetInitialStation.camera.look,
          true
        );
        onIntroCompleteRef.current?.();
      }, 60);
      return () => window.clearTimeout(t);
    }

    if (prefersReducedMotion()) {
      introDoneRef.current = true;
      const t = window.setTimeout(() => {
        cameraRigRef.current?.flyTo(OVERVIEW_CAMERA.pos, OVERVIEW_CAMERA.look, true);
        onIntroCompleteRef.current?.();
      }, 40);
      return () => window.clearTimeout(t);
    }

    const startTimer = window.setTimeout(() => {
      if (!introDoneRef.current) {
        cameraRigRef.current?.flyTo(OVERVIEW_CAMERA.pos, OVERVIEW_CAMERA.look, false);
      }
    }, 350);

    const endTimer = window.setTimeout(() => {
      if (!introDoneRef.current) {
        introDoneRef.current = true;
        onIntroCompleteRef.current?.();
      }
    }, 1850);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [targetInitialStation]);

  const handleHotspotSelect = useCallback(
    async (panelKey, camera) => {
      introDoneRef.current = true;
      onIntroCompleteRef.current?.();
      if (camera) {
        cameraRigRef.current?.flyTo(camera.pos, camera.look, false);
      }
      onSelectStation?.(panelKey);
    },
    [onSelectStation]
  );

  useImperativeHandle(
    ref,
    () => ({
      flyToOverview(immediate = false) {
        cameraRigRef.current?.flyTo(
          OVERVIEW_CAMERA.pos,
          OVERVIEW_CAMERA.look,
          immediate
        );
      },
      resetView() {
        cameraRigRef.current?.resetView(OVERVIEW_CAMERA.pos, OVERVIEW_CAMERA.look);
      },
      rotateSide(deltaRad) {
        cameraRigRef.current?.rotateBy(deltaRad, 0);
      },
      flyToStation(panelKey, immediate = false) {
        const station = hotspots.find((h) => h.panelKey === panelKey);
        if (station) {
          cameraRigRef.current?.flyTo(
            station.camera.pos,
            station.camera.look,
            immediate
          );
        }
      },
      skipIntro() {
        if (introDoneRef.current) return;
        introDoneRef.current = true;
        cameraRigRef.current?.flyTo(
          OVERVIEW_CAMERA.pos,
          OVERVIEW_CAMERA.look,
          true
        );
        onIntroCompleteRef.current?.();
      },
    }),
    [hotspots]
  );

  const startCamera = targetInitialStation
    ? targetInitialStation.camera
    : prefersReducedMotion()
      ? OVERVIEW_CAMERA
      : INTRO_CAMERA;

  return (
    <Canvas
      shadows={quality === 'high'}
      dpr={quality === 'low' ? [1, 1] : [1, 1.5]}
      frameloop={isHidden ? 'never' : 'always'}
      camera={{ position: startCamera.pos, fov: 52, near: 0.1, far: 65 }}
      gl={{
        antialias: quality === 'high',
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.94,
      }}
      className="h-full w-full"
    >
      <color attach="background" args={['#E6ECF3']} />
      <fog attach="fog" args={['#E6ECF3', 16, 42]} />

      {/* Balanced Daylight Architectural Lighting & IBL (no overexposure) */}
      <hemisphereLight args={['#F8FAFC', '#94A3B8', 0.6]} />
      <directionalLight
        position={[5.5, 8.5, 6]}
        intensity={1.15}
        color="#FFF9EE"
        castShadow={quality === 'high'}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <pointLight position={[0, 3.6, -3.5]} intensity={0.45} distance={14} color={themeColor} />

      {/* Daylight Skylight & Bounce Environment */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#FFFFFF"
          position={[0, 5.2, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#FFF8E7"
          position={[0, 2.6, 6.5]}
          rotation={[0, Math.PI, 0]}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#CBD5E1"
          position={[-6, 2.4, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[12, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.5}
          color={themeColor}
          position={[6, 2.4, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[10, 1.5, 1]}
        />
      </Environment>

      {/* Free 360-degree side look CameraRig (no azimuth lock) */}
      <CameraRig
        ref={cameraRigRef}
        initialPos={startCamera.pos}
        initialLook={startCamera.look}
        minDistance={1.2}
        maxDistance={8.5}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.56}
      />

      <Suspense fallback={null}>
        <RoomArchitecture gym={gym} quality={quality} />

        {/* Subtle sunlit dust particles & Skylight Sunbeam shafts */}
        <GpuBokehParticles
          count={quality === 'high' ? 55 : 22}
          area={[10.8, 4.0, 10.8]}
          position={[0, 2.2, -0.2]}
          color="#FFF8E7"
          size={18}
          lightMode
        />

        {quality === 'high' && (
          <>
            <DaylightSunbeam
              position={[0, 2.55, -2.5]}
              color="#FFF8E7"
              opacity={0.08}
              topRadius={0.65}
              bottomRadius={2.6}
              height={4.8}
            />
            <DaylightSunbeam
              position={[0, 2.55, 0.3]}
              color="#FFF8E7"
              opacity={0.06}
              topRadius={0.65}
              bottomRadius={2.6}
              height={4.8}
            />
            <DaylightSunbeam
              position={[0, 2.55, 3.0]}
              color="#FFF8E7"
              opacity={0.06}
              topRadius={0.65}
              bottomRadius={2.6}
              height={4.8}
            />
          </>
        )}

        {/* Station 1: Plans — DumbbellRack */}
        <DumbbellRack
          position={[-4.35, 0, -3.1]}
          rotation={[0, 0.68, 0]}
          themeColor={themeColor}
        />

        {/* Station 2: Facilities & Classes — CableMachine + Treadmills */}
        <CableMachine
          position={[3.9, 0, -3.5]}
          rotation={[0, -0.45, 0]}
          themeColor={themeColor}
          active={activePanel === 'facilities'}
        />
        <Treadmill
          position={[4.45, 0, -0.45]}
          rotation={[0, -Math.PI / 2, 0]}
          themeColor={themeColor}
          active={activePanel === 'facilities'}
        />
        <Treadmill
          position={[4.45, 0, -1.75]}
          rotation={[0, -Math.PI / 2, 0]}
          themeColor={themeColor}
          active={activePanel === 'facilities'}
        />

        {/* Station 3: Trainers — PunchingBag */}
        <PunchingBag
          position={[-4.2, 3.6, 1.4]}
          themeColor={themeColor}
          swing={quality === 'high'}
        />

        {/* Station 4: Gallery & 360 — Daylight Mirror & Frame Cluster */}
        <Mirror
          position={[-2.2, 1.9, -5.84]}
          themeColor={themeColor}
          active={activePanel === 'gallery'}
          quality={quality}
        />

        {/* Station 5: Offers — WallTV */}
        <WallTV
          position={[2.4, 2.1, -5.84]}
          themeColor={themeColor}
          active={activePanel === 'offers'}
        />

        {/* Station 6: Enquiry & Contact — ReceptionDesk */}
        <ReceptionDesk
          position={[3.9, 0, 2.25]}
          rotation={[0, -Math.PI * 0.42, 0]}
          themeColor={themeColor}
          active={activePanel === 'enquiry'}
        />

        {/* Background Gym Locker Decor */}
        <Locker
          position={[-4.75, 0, 3.5]}
          rotation={[0, Math.PI * 0.52, 0]}
          themeColor={themeColor}
        />

        {/* Center Floor Props: Bench, Barbell, Kettlebells */}
        <Bench
          position={[-1.35, 0, -1.55]}
          rotation={[0, 0.35, 0]}
          themeColor={themeColor}
        />
        <Barbell
          position={[0.6, 0, -2.2]}
          rotation={[0, -0.15, 0]}
          themeColor={themeColor}
        />
        <Kettlebell
          position={[-2.15, 0, -0.35]}
          rotation={[0, 0.4, 0]}
          themeColor={themeColor}
        />
        <Kettlebell
          position={[-1.78, 0, -0.22]}
          rotation={[0, -0.3, 0]}
          scale={0.88}
          themeColor={themeColor}
        />

        {/* Center floor arena sonar pulse ring */}
        <FloorPulseRing
          position={[0, 0.016, -1.2]}
          radius={1.45}
          color={themeColor}
          active={Boolean(activePanel)}
          opacity={activePanel ? 0.55 : 0.3}
          lightMode
        />

        {/* 6 Interactive Public Hotspots (lightMode) */}
        {hotspots.map((spot) => (
          <Hotspot
            key={spot.id}
            position={spot.position}
            label={spot.label}
            panelKey={spot.panelKey}
            camera={spot.camera}
            active={activePanel === spot.panelKey}
            themeColor={themeColor}
            onSelect={handleHotspotSelect}
            lightMode
          />
        ))}
      </Suspense>
    </Canvas>
  );
});

export default GymRoom;
