import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { prefersReducedMotion } from '../../utils/device';

const CameraRig = forwardRef(function CameraRig(
  {
    initialPos = [0, 1.75, 11],
    initialLook = [0, 1.5, 0],
    minDistance = 1.2,
    maxDistance = 32,
    minPolarAngle = Math.PI * 0.25,
    maxPolarAngle = Math.PI * 0.56,
    enabled = true,
    onStart,
    onEnd,
  },
  ref
) {
  const controlsRef = useRef(null);
  const tweenRef = useRef(null);
  const { camera } = useThree();
  const initializedRef = useRef(false);

  // Set initial camera placement on mount
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || initializedRef.current) return;
    initializedRef.current = true;
    controls.setLookAt(
      initialPos[0],
      initialPos[1],
      initialPos[2],
      initialLook[0],
      initialLook[1],
      initialLook[2],
      false
    );
  }, [initialPos, initialLook]);

  // Cleanup any running GSAP tween on unmount
  useEffect(() => {
    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      flyTo(pos, look, immediate = false) {
        const controls = controlsRef.current;
        if (!pos || !look) return Promise.resolve();

        if (tweenRef.current) {
          tweenRef.current.kill();
          tweenRef.current = null;
        }

        const shouldSnap = immediate || prefersReducedMotion();

        if (!controls) {
          camera.position.set(pos[0], pos[1], pos[2]);
          camera.lookAt(look[0], look[1], look[2]);
          return Promise.resolve();
        }

        if (shouldSnap) {
          controls.setLookAt(pos[0], pos[1], pos[2], look[0], look[1], look[2], false);
          return Promise.resolve();
        }

        const currentPos = controls.getPosition({ x: 0, y: 0, z: 0 });
        const currentTarget = controls.getTarget({ x: 0, y: 0, z: 0 });

        const proxy = {
          px: currentPos.x,
          py: currentPos.y,
          pz: currentPos.z,
          lx: currentTarget.x,
          ly: currentTarget.y,
          lz: currentTarget.z,
        };

        return new Promise((resolve) => {
          tweenRef.current = gsap.to(proxy, {
            px: pos[0],
            py: pos[1],
            pz: pos[2],
            lx: look[0],
            ly: look[1],
            lz: look[2],
            duration: 0.9,
            ease: 'power3.inOut',
            onUpdate: () => {
              if (controlsRef.current) {
                controlsRef.current.setLookAt(
                  proxy.px,
                  proxy.py,
                  proxy.pz,
                  proxy.lx,
                  proxy.ly,
                  proxy.lz,
                  false
                );
              }
            },
            onComplete: () => {
              tweenRef.current = null;
              resolve();
            },
          });
        });
      },

      pushThroughDoor(doorPos, lookPos) {
        const controls = controlsRef.current;
        if (!doorPos || !lookPos) return Promise.resolve();

        if (tweenRef.current) {
          tweenRef.current.kill();
          tweenRef.current = null;
        }

        if (prefersReducedMotion() || !controls) {
          if (controls) {
            controls.setLookAt(
              doorPos[0],
              doorPos[1],
              doorPos[2],
              lookPos[0],
              lookPos[1],
              lookPos[2],
              false
            );
          }
          return Promise.resolve();
        }

        const currentPos = controls.getPosition({ x: 0, y: 0, z: 0 });
        const currentTarget = controls.getTarget({ x: 0, y: 0, z: 0 });

        const proxy = {
          px: currentPos.x,
          py: currentPos.y,
          pz: currentPos.z,
          lx: currentTarget.x,
          ly: currentTarget.y,
          lz: currentTarget.z,
        };

        return new Promise((resolve) => {
          tweenRef.current = gsap.to(proxy, {
            px: doorPos[0],
            py: doorPos[1],
            pz: doorPos[2],
            lx: lookPos[0],
            ly: lookPos[1],
            lz: lookPos[2],
            duration: 0.72,
            ease: 'power2.in',
            onUpdate: () => {
              if (controlsRef.current) {
                controlsRef.current.setLookAt(
                  proxy.px,
                  proxy.py,
                  proxy.pz,
                  proxy.lx,
                  proxy.ly,
                  proxy.lz,
                  false
                );
              }
            },
            onComplete: () => {
              tweenRef.current = null;
              resolve();
            },
          });
        });
      },

      rotateBy(azimuthRad, polarRad = 0) {
        const controls = controlsRef.current;
        if (!controls) return Promise.resolve();
        if (tweenRef.current) {
          tweenRef.current.kill();
          tweenRef.current = null;
        }
        return controls.rotate(azimuthRad, polarRad, !prefersReducedMotion());
      },

      resetView(pos = initialPos, look = initialLook) {
        const controls = controlsRef.current;
        if (!pos || !look) return Promise.resolve();
        if (tweenRef.current) {
          tweenRef.current.kill();
          tweenRef.current = null;
        }
        const shouldSnap = prefersReducedMotion();
        if (!controls) {
          camera.position.set(pos[0], pos[1], pos[2]);
          camera.lookAt(look[0], look[1], look[2]);
          return Promise.resolve();
        }
        if (shouldSnap) {
          controls.setLookAt(pos[0], pos[1], pos[2], look[0], look[1], look[2], false);
          return Promise.resolve();
        }
        const currentPos = controls.getPosition({ x: 0, y: 0, z: 0 });
        const currentTarget = controls.getTarget({ x: 0, y: 0, z: 0 });
        const proxy = {
          px: currentPos.x,
          py: currentPos.y,
          pz: currentPos.z,
          lx: currentTarget.x,
          ly: currentTarget.y,
          lz: currentTarget.z,
        };
        return new Promise((resolve) => {
          tweenRef.current = gsap.to(proxy, {
            px: pos[0],
            py: pos[1],
            pz: pos[2],
            lx: look[0],
            ly: look[1],
            lz: look[2],
            duration: 0.75,
            ease: 'power3.out',
            onUpdate: () => {
              if (controlsRef.current) {
                controlsRef.current.setLookAt(
                  proxy.px,
                  proxy.py,
                  proxy.pz,
                  proxy.lx,
                  proxy.ly,
                  proxy.lz,
                  false
                );
              }
            },
            onComplete: () => {
              tweenRef.current = null;
              resolve();
            },
          });
        });
      },

      getControls: () => controlsRef.current,
    }),
    [camera, initialPos, initialLook]
  );

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      enabled={enabled}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={minPolarAngle}
      maxPolarAngle={maxPolarAngle}
      azimuthRotateSpeed={0.9}
      polarRotateSpeed={0.45}
      dollySpeed={0.35}
      truckSpeed={0}
      smoothTime={0.25}
      draggingSmoothTime={0.18}
      onStart={onStart}
      onEnd={onEnd}
    />
  );
});

export default CameraRig;
