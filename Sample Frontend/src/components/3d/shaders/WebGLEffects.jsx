import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../../utils/device';

/* ------------------------------------------------------------------ */
/* 1. VolumetricLightBeam: Additive cone GLSL shader with Fresnel      */
/* ------------------------------------------------------------------ */
export function VolumetricLightBeam({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#FF3B3B',
  opacity = 0.24,
  topRadius = 0.22,
  bottomRadius = 1.65,
  height = 4.3,
}) {
  const geometry = useMemo(
    () => new THREE.CylinderGeometry(topRadius, bottomRadius, height, 24, 1, true),
    [topRadius, bottomRadius, height]
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;

          void main() {
            vUv = uv;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vNormalView = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uOpacity;

          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;

          void main() {
            float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.75);
            float verticalFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
            float shimmer = 0.86 + 0.14 * sin(vUv.y * 12.0 - uTime * 1.4 + vUv.x * 6.2831);
            float alpha = fresnel * verticalFade * shimmer * uOpacity;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
    material.uniforms.uOpacity.value = opacity;
  }, [color, opacity, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <mesh position={position} rotation={rotation} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ */
/* 2. PortalEnergyField: Animated doorway energy curtain GLSL shader   */
/* ------------------------------------------------------------------ */
export function PortalEnergyField({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 1.38,
  height = 2.38,
  color = '#FF3B3B',
  intensity = 1.0,
}) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(width, height, 1, 1), [width, height]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uIntensity;
          varying vec2 vUv;

          void main() {
            vec2 centered = vUv - 0.5;
            float edgeDist = max(abs(centered.x), abs(centered.y));
            float frameGlow = smoothstep(0.32, 0.5, edgeDist);

            float wave1 = sin(vUv.y * 14.0 - uTime * 2.2 + sin(vUv.x * 7.0 + uTime));
            float wave2 = cos(vUv.x * 11.0 + uTime * 1.5 - vUv.y * 6.0);
            float plasma = 0.5 + 0.25 * wave1 + 0.25 * wave2;

            float scan = 0.88 + 0.12 * sin(vUv.y * 90.0 + uTime * 4.0);
            float core = smoothstep(0.65, 0.0, length(centered));

            vec3 col = mix(uColor * 0.45, uColor * 1.55 + vec3(0.18), plasma * 0.65 + frameGlow * 0.55 + core * 0.25);
            col *= scan * uIntensity;
            float alpha = clamp((0.35 + frameGlow * 0.55 + plasma * 0.25) * min(1.3, uIntensity), 0.08, 0.96);

            gl_FragColor = vec4(col, alpha);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
    material.uniforms.uIntensity.value = intensity;
  }, [color, intensity, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <mesh position={position} rotation={rotation} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ */
/* 3. FloorPulseRing: Sonar pulse ring ground GLSL shader (dark/light) */
/* ------------------------------------------------------------------ */
export function FloorPulseRing({
  position = [0, 0.015, 0],
  rotation = [-Math.PI / 2, 0, 0],
  radius = 0.9,
  color = '#FF3B3B',
  active = true,
  opacity = 0.85,
  lightMode = false,
}) {
  const geometry = useMemo(
    () => new THREE.PlaneGeometry(radius * 2, radius * 2, 1, 1),
    [radius]
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: lightMode ? THREE.NormalBlending : THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uActive: { value: active ? 1.0 : 0.35 },
          uOpacity: { value: opacity },
          uLightMode: { value: lightMode ? 1.0 : 0.0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uActive;
          uniform float uOpacity;
          uniform float uLightMode;
          varying vec2 vUv;

          void main() {
            float d = length(vUv - 0.5) * 2.0;
            if (d > 1.0) discard;

            float pulse1 = fract(uTime * 0.55);
            float pulse2 = fract(uTime * 0.55 + 0.5);

            float ring1 = smoothstep(0.065, 0.0, abs(d - pulse1)) * (1.0 - pulse1);
            float ring2 = smoothstep(0.065, 0.0, abs(d - pulse2)) * (1.0 - pulse2);
            float staticBorder = smoothstep(0.05, 0.0, abs(d - 0.78)) * 0.6;
            float centerGlow = exp(-d * 3.8) * (uLightMode > 0.5 ? 0.22 : 0.35);

            float intensity = (ring1 + ring2 + staticBorder + centerGlow) * uActive;
            vec3 finalCol = uLightMode > 0.5 ? uColor * 0.92 : uColor * (1.0 + uActive * 0.4);
            float alpha = clamp(intensity * uOpacity * (uLightMode > 0.5 ? 1.15 : 1.0), 0.0, 0.95);
            gl_FragColor = vec4(finalCol, alpha);
          }
        `,
      }),
    [lightMode]
  );

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
    material.uniforms.uActive.value = active ? 1.0 : 0.35;
    material.uniforms.uOpacity.value = opacity;
    material.uniforms.uLightMode.value = lightMode ? 1.0 : 0.0;
  }, [color, active, opacity, lightMode, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <mesh position={position} rotation={rotation} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ */
/* 4. GpuBokehParticles: Custom shader drifting embers / sunlit motes  */
/* ------------------------------------------------------------------ */
export function GpuBokehParticles({
  count = 85,
  area = [7.4, 4.2, 28],
  position = [0, 2.2, -4],
  color = '#FF3B3B',
  size = 26,
  lightMode = false,
}) {
  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const h1 = Math.sin(i * 12.9898 + 1.2) * 43758.5453;
      const h2 = Math.sin(i * 78.233 + 3.7) * 28461.2314;
      const h3 = Math.sin(i * 45.164 + 7.1) * 19384.6123;
      const r1 = h1 - Math.floor(h1);
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3);

      positions[i * 3] = (r1 - 0.5) * area[0];
      positions[i * 3 + 1] = (r2 - 0.5) * area[1];
      positions[i * 3 + 2] = (r3 - 0.5) * area[2];

      seeds[i * 3] = r1 * 6.2831;
      seeds[i * 3 + 1] = 0.4 + r2 * 0.9;
      seeds[i * 3 + 2] = 0.5 + r3 * 0.9;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: lightMode ? THREE.NormalBlending : THREE.AdditiveBlending,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uSize: { value: size },
        uHeight: { value: area[1] },
        uLightMode: { value: lightMode ? 1.0 : 0.0 },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aSeed;
        uniform float uTime;
        uniform float uSize;
        uniform float uHeight;
        varying float vAlpha;

        void main() {
          vec3 pos = position;
          float phase = aSeed.x;
          float speed = aSeed.y;
          float scale = aSeed.z;

          pos.y = mod(pos.y + uTime * 0.16 * speed + uHeight * 0.5, uHeight) - uHeight * 0.5;
          pos.x += sin(uTime * 0.45 * speed + phase) * 0.18;
          pos.z += cos(uTime * 0.35 * speed + phase) * 0.15;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = clamp((uSize * scale) / max(1.0, -mvPosition.z), 2.0, 28.0);
          vAlpha = 0.35 + 0.35 * sin(uTime * 1.4 * speed + phase);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uLightMode;
        varying float vAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float soft = smoothstep(0.5, 0.06, dist);
          float core = smoothstep(0.22, 0.0, dist);
          vec3 sunTint = mix(uColor, vec3(1.0, 0.96, 0.85), 0.45);
          vec3 col = uLightMode > 0.5
            ? mix(sunTint, vec3(1.0, 0.99, 0.94), core * 0.6)
            : mix(uColor, vec3(1.0), core * 0.55);
          float alpha = soft * vAlpha * (uLightMode > 0.5 ? 0.65 : 1.0);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count, area[0], area[1], area[2], lightMode]);

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
    material.uniforms.uSize.value = size;
    material.uniforms.uLightMode.value = lightMode ? 1.0 : 0.0;
  }, [color, size, lightMode, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <points position={position} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ */
/* 5. WallTVShaderScreen: Kinetic equalizer + scanlines + neon grid    */
/* ------------------------------------------------------------------ */
export function WallTVShaderScreen({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 2.4,
  height = 1.35,
  color = '#FF3B3B',
  active = true,
}) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(width, height, 1, 1), [width, height]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: false,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uActive: { value: active ? 1.0 : 0.4 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uActive;
          varying vec2 vUv;

          void main() {
            vec3 bg = vec3(0.03, 0.035, 0.06);

            float gx = step(0.95, fract(vUv.x * 16.0));
            float gy = step(0.94, fract(vUv.y * 9.0 - uTime * 0.25));
            float grid = max(gx, gy) * 0.16;

            float barCount = 18.0;
            float barIdx = floor(vUv.x * barCount);
            float barLocal = fract(vUv.x * barCount);
            float barMask = step(0.18, barLocal) * step(barLocal, 0.82);
            float amp = 0.25 + 0.55 * abs(sin(barIdx * 1.37 + uTime * 3.1) * cos(barIdx * 0.61 - uTime * 1.9));
            float barFill = step(vUv.y, amp) * step(0.08, vUv.y) * barMask;

            float scanline = 0.84 + 0.16 * sin(vUv.y * 160.0);
            float sweep = exp(-abs(vUv.y - fract(uTime * 0.32)) * 18.0) * 0.25;

            vec3 barColor = mix(uColor, vec3(0.1, 0.9, 1.0), vUv.y * 0.45);
            vec3 col = bg + uColor * (grid + sweep) + barColor * barFill * (0.85 + 0.65 * uActive);
            col *= scanline;

            vec2 edge = abs(vUv - 0.5) * 2.0;
            float vig = 1.0 - smoothstep(0.75, 1.05, max(edge.x, edge.y)) * 0.55;
            gl_FragColor = vec4(col * vig, 1.0);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
    material.uniforms.uActive.value = active ? 1.0 : 0.4;
  }, [color, active, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <mesh position={position} rotation={rotation} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ */
/* 6. DaylightSunbeam: Warm skylight god-ray GLSL cone shader         */
/* ------------------------------------------------------------------ */
export function DaylightSunbeam({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#FFF8E7',
  opacity = 0.18,
  topRadius = 0.5,
  bottomRadius = 2.4,
  height = 5.2,
}) {
  const geometry = useMemo(
    () => new THREE.CylinderGeometry(topRadius, bottomRadius, height, 24, 1, true),
    [topRadius, bottomRadius, height]
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;

          void main() {
            vUv = uv;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vNormalView = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uOpacity;

          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;

          void main() {
            float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.9);
            float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
            float shaftRays = 0.78 + 0.22 * sin(vUv.x * 18.8495 + uTime * 0.45);
            float dustDrift = 0.9 + 0.1 * cos(vUv.y * 10.0 - uTime * 0.8);
            float alpha = fresnel * verticalFade * shaftRays * dustDrift * uOpacity;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
    material.uniforms.uOpacity.value = opacity;
  }, [color, opacity, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <mesh position={position} rotation={rotation} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ */
/* 7. SkylightGlassPanel: Sunlit sky gradient + drifting clouds + grid*/
/* ------------------------------------------------------------------ */
export function SkylightGlassPanel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 4.0,
  height = 2.5,
  tintColor = '#DCEBFF',
  mullions = true,
}) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(width, height, 1, 1), [width, height]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        toneMapped: true,
        uniforms: {
          uTime: { value: 0 },
          uTint: { value: new THREE.Color(tintColor) },
          uMullions: { value: mullions ? 1.0 : 0.0 },
          uAspect: { value: width / Math.max(0.1, height) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uTint;
          uniform float uMullions;
          uniform float uAspect;
          varying vec2 vUv;

          void main() {
            vec3 horizon = mix(vec3(0.95, 0.97, 1.0), uTint, 0.45);
            vec3 zenith = mix(vec3(0.58, 0.78, 0.98), uTint, 0.35);
            vec3 sky = mix(horizon, zenith, clamp(vUv.y * 0.9 + 0.1, 0.0, 1.0));

            vec2 cUv = vec2(vUv.x * uAspect * 1.4 + uTime * 0.02, vUv.y * 1.8);
            float w1 = sin(cUv.x * 2.7 + cos(cUv.y * 3.1 + uTime * 0.04));
            float w2 = cos(cUv.x * 4.5 - cUv.y * 2.2 + uTime * 0.03);
            float cloud = smoothstep(0.15, 0.9, 0.5 + 0.3 * w1 + 0.2 * w2);
            vec3 col = mix(sky, vec3(1.0, 0.995, 0.985), cloud * 0.55);

            float sunGlow = exp(-length(vUv - vec2(0.72, 0.78)) * 3.2) * 0.25;
            col += vec3(1.0, 0.96, 0.88) * sunGlow;

            if (uMullions > 0.5) {
              float gx = min(fract(vUv.x * 3.0), 1.0 - fract(vUv.x * 3.0));
              float gy = min(fract(vUv.y * 2.0), 1.0 - fract(vUv.y * 2.0));
              float border = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
              float mullionMask = 1.0 - smoothstep(0.014, 0.024, min(gx, gy));
              float frameMask = 1.0 - smoothstep(0.018, 0.03, border);
              float metalLine = max(mullionMask, frameMask);
              col = mix(col, vec3(0.55, 0.61, 0.69), metalLine * 0.92);
            }

            gl_FragColor = vec4(col, 0.92);
          }
        `,
      }),
    [width, height]
  );

  useEffect(() => {
    material.uniforms.uTint.value.set(tintColor);
    material.uniforms.uMullions.value = mullions ? 1.0 : 0.0;
    material.uniforms.uAspect.value = width / Math.max(0.1, height);
  }, [tintColor, mullions, width, height, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (prefersReducedMotion()) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <mesh position={position} rotation={rotation} geometry={geometry} material={material} />;
}
