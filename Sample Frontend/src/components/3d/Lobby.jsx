import {
  forwardRef,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import CameraRig from './CameraRig';
import Corridor, { getDoorPlacement } from './Corridor';
import { playTransitionSound } from '../../utils/sound';
import { useAppStore } from '../../store/useAppStore';

const Lobby = forwardRef(function Lobby(
  { gyms = [], filteredIds, activeGymIndex = 0, onSelectGymIndex, onEnterGym },
  ref
) {
  const quality = useAppStore((s) => s.quality);
  const cameraRigRef = useRef(null);
  const enteringRef = useRef(false);
  const [enteringSlug, setEnteringSlug] = useState(null);
  const [isHidden, setIsHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  // Pause R3F rendering when tab is hidden
  useEffect(() => {
    const onVisChange = () => {
      setIsHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Fly camera to active gym door whenever activeGymIndex changes
  useEffect(() => {
    if (!gyms.length || enteringRef.current) return;
    const placement = getDoorPlacement(activeGymIndex);
    cameraRigRef.current?.flyTo(placement.cameraPos, placement.cameraLook);
  }, [activeGymIndex, gyms.length]);

  const triggerDoorEntry = useCallback(
    async (gym, index) => {
      if (!gym || enteringRef.current) return;
      enteringRef.current = true;
      onSelectGymIndex?.(index);
      setEnteringSlug(gym.slug);
      playTransitionSound();

      const placement = getDoorPlacement(index);
      await cameraRigRef.current?.flyTo(placement.cameraPos, placement.cameraLook);
      await cameraRigRef.current?.pushThroughDoor(
        placement.insidePos,
        placement.insideLook
      );

      onEnterGym?.(gym);
      enteringRef.current = false;
    },
    [onEnterGym, onSelectGymIndex]
  );

  useImperativeHandle(
    ref,
    () => ({
      enterGymAt(index) {
        const target = gyms[index];
        if (target) {
          triggerDoorEntry(target, index);
        }
      },
      rotateSide(deltaRad) {
        cameraRigRef.current?.rotateBy(deltaRad, 0);
      },
      resetView() {
        const placement = getDoorPlacement(activeGymIndex);
        cameraRigRef.current?.flyTo(placement.cameraPos, placement.cameraLook);
      },
    }),
    [gyms, activeGymIndex, triggerDoorEntry]
  );

  const initialPlacement = getDoorPlacement(activeGymIndex);
  const activeGym = gyms[activeGymIndex] || gyms[0];
  const activeColor = activeGym?.theme_color || '#FF3B3B';

  return (
    <Canvas
      dpr={quality === 'low' ? [1, 1] : [1, 1.5]}
      frameloop={isHidden ? 'never' : 'always'}
      camera={{ position: initialPlacement.cameraPos, fov: 50, near: 0.1, far: 70 }}
      gl={{
        antialias: quality === 'high',
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      className="h-full w-full"
    >
      <color attach="background" args={['#08080D']} />
      <fog attach="fog" args={['#08080D', 6, 34]} />

      {/* Minimal, fast lighting */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[0, 6.5, 9]} intensity={0.95} color="#DCE6FF" />

      {/* Procedural offline-safe Environment reflections */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#E2ECFF"
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 20, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color={activeColor}
          position={[-5, 2, -2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[18, 1.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#19E3FF"
          position={[5, 2, -2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[18, 1.5, 1]}
        />
      </Environment>

      <CameraRig
        ref={cameraRigRef}
        initialPos={initialPlacement.cameraPos}
        initialLook={initialPlacement.cameraLook}
        minDistance={1.4}
        maxDistance={18}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.54}
      />

      <Suspense fallback={null}>
        <Corridor
          gyms={gyms}
          filteredIds={filteredIds}
          activeGymIndex={activeGymIndex}
          enteringSlug={enteringSlug}
          quality={quality}
          onSelectDoor={triggerDoorEntry}
        />
      </Suspense>

      {quality === 'high' && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.05}
            luminanceSmoothing={0.25}
            intensity={0.45}
          />
          <Vignette eskil={false} offset={0.22} darkness={0.62} />
        </EffectComposer>
      )}
    </Canvas>
  );
});

export default Lobby;
