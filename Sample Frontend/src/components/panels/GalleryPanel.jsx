import React, { useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  Eye,
  Compass,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCw,
} from 'lucide-react';
import { prefersReducedMotion } from '../../utils/device';
import { playClickSound } from '../../utils/sound';

function FovController({ fov }) {
  const { camera } = useThree();
  useEffect(() => {
    if (camera && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, fov]);
  return null;
}

function PanoramaSphere({
  themeColor = '#FF3B3B',
  gymName = 'GYMVERSE',
  label = 'Main Floor 360°',
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Sunlit daylight architectural gym ceiling-to-floor gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, '#DCE6F2');
    bg.addColorStop(0.24, '#EDF2F8');
    bg.addColorStop(0.5, '#F8FAFC');
    bg.addColorStop(0.64, '#E2E8F0');
    bg.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 2048, 1024);

    // Bright limestone brick wall texture across interior walls (y: 220..640)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.035)';
    for (let row = 220; row < 640; row += 22) {
      const offset = ((row / 22) % 2) * 32;
      for (let col = offset; col < 2048; col += 64) {
        ctx.fillRect(col, row, 58, 16);
      }
    }

    // Horizon warm sunlight + subtle gym accent wash
    const glow = ctx.createLinearGradient(0, 420, 0, 620);
    glow.addColorStop(0, 'rgba(255,255,255,0)');
    glow.addColorStop(0.5, `${themeColor}22`);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 420, 2048, 200);

    // Daylight skylights & anodized silver ceiling trusses
    for (let x = 0; x < 2048; x += 256) {
      // Bright sky aperture between trusses
      const sky = ctx.createLinearGradient(x + 32, 36, x + 224, 170);
      sky.addColorStop(0, '#BAE6FD');
      sky.addColorStop(1, '#F8FAFC');
      ctx.fillStyle = sky;
      ctx.fillRect(x + 32, 42, 192, 118);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 32, 42, 192, 118);

      // Steel truss column
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(x, 40, 24, 210);

      // Neon LED architectural accent bar
      ctx.shadowColor = themeColor;
      ctx.shadowBlur = 14;
      ctx.fillStyle = themeColor;
      ctx.fillRect(x + 56, 174, 144, 8);
      ctx.shadowBlur = 0;
    }

    // Polished terrazzo & light oak/slate floor sprint turf lanes (y: 640..1024)
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 646, 2048, 378);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, 710, 2048, 130);

    // Terrazzo speckles
    ctx.fillStyle = 'rgba(51, 65, 85, 0.14)';
    for (let i = 0; i < 650; i += 1) {
      const sx = (i * 197) % 2048;
      const sy = 656 + ((i * 89) % 350);
      ctx.fillRect(sx, sy, 4, 3);
    }

    // Yardage hash marks on slate turf lane
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let x = 32; x < 2048; x += 64) {
      ctx.fillRect(x, 730, 6, 84);
    }

    // Neon floor perimeter lines
    ctx.fillStyle = themeColor;
    ctx.fillRect(0, 644, 2048, 5);
    ctx.fillRect(0, 842, 2048, 4);

    // 1. Squat racks around x = 160..440
    [160, 320].forEach((rx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(rx, 360, 14, 284);
      ctx.fillRect(rx + 96, 360, 14, 284);
      ctx.fillRect(rx, 360, 110, 12);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(rx - 22, 465, 154, 7);
      ctx.fillStyle = themeColor;
      ctx.fillRect(rx - 20, 445, 14, 48);
      ctx.fillRect(rx + 116, 445, 14, 48);
    });

    // 2. Daylight Studio Mirrors around x = 660..980
    [660, 840].forEach((mx) => {
      const mGrad = ctx.createLinearGradient(mx, 310, mx + 140, 620);
      mGrad.addColorStop(0, '#E0F2FE');
      mGrad.addColorStop(0.5, '#FFFFFF');
      mGrad.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = mGrad;
      ctx.fillRect(mx, 310, 140, 310);
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(mx, 310, 140, 310);
    });

    // 3. Cardio deck treadmills around x = 1150..1490
    [1150, 1280, 1410].forEach((cx) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx, 515, 88, 126);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(cx + 8, 425, 72, 62);
      ctx.fillStyle = themeColor;
      ctx.fillRect(cx + 16, 435, 56, 36);
    });

    // 4. Functional Rig & Punching Bags around x = 1680..1900
    [1680, 1820].forEach((bx) => {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(bx + 26, 260, 8, 110);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(bx, 370, 60, 185);
      ctx.fillStyle = themeColor;
      ctx.fillRect(bx, 450, 60, 18);
    });

    // 4 directional gym zone signage
    const zones = ['SQUAT RACKS', 'DAYLIGHT MIRRORS', 'CARDIO DECK', 'TURF & RIG'];
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    zones.forEach((zone, idx) => {
      const cx = 256 + idx * 512;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(cx - 155, 232, 310, 68);
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 155, 232, 310, 68);
      ctx.fillStyle = '#0F172A';
      ctx.fillText(zone, cx, 278);
    });

    // Subtle gym watermark
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillText(`${gymName.toUpperCase()} · ${label.toUpperCase()}`, 1024, 930);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [themeColor, gymName, label]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh>
      <sphereGeometry args={[10, 48, 32]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

export default function GalleryPanel({ gym }) {
  const gallery = gym?.gallery || [];
  const photos = gallery.filter((g) => g.type !== '360');
  const panoItems = gallery.filter((g) => g.type === '360');

  const [show360, setShow360] = useState(panoItems.length > 0);
  const [activePanoIndex, setActivePanoIndex] = useState(0);
  const [fov, setFov] = useState(75);
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion());
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [brokenPhotoIds, setBrokenPhotoIds] = useState(() => new Set());

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight' && photos.length > 0) {
        setLightboxIdx((i) => (i + 1) % photos.length);
      } else if (e.key === 'ArrowLeft' && photos.length > 0) {
        setLightboxIdx((i) => (i - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxIdx, photos.length]);

  const activePano = panoItems[activePanoIndex] || panoItems[0];

  return (
    <div className="space-y-5">
      {/* 360 Virtual Tour Sphere Viewer */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass
              className="w-4 h-4"
              style={{ color: 'var(--gym-ink)' }}
            />
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900">
              360° Interactive Tour
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setShow360((v) => !v);
            }}
            className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2"
          >
            {show360 ? 'Collapse 360°' : 'Launch 360°'}
          </button>
        </div>

        {show360 && (
          <div className="relative h-60 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
            <Canvas
              camera={{ position: [0, 0, 0.1], fov: 75 }}
              dpr={[1, 1.5]}
              gl={{ antialias: true, powerPreference: 'default' }}
            >
              <FovController fov={fov} />
              <PanoramaSphere
                themeColor={gym?.theme_color || '#FF3B3B'}
                gymName={gym?.name || 'GYMVERSE'}
                label={activePano?.title || activePano?.caption || 'Main Floor 360°'}
              />
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                rotateSpeed={-0.45}
                enableDamping
                dampingFactor={0.08}
                autoRotate={autoRotate && !prefersReducedMotion()}
                autoRotateSpeed={0.6}
              />
            </Canvas>

            <div className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[10px] font-semibold text-slate-900 border border-slate-300 shadow-sm">
              Drag to look around 360°
            </div>

            {/* FOV Zoom & Auto-Rotate Controls */}
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
              <button
                type="button"
                aria-label="Zoom in 360 view"
                title="Zoom In"
                onClick={() => {
                  playClickSound();
                  setFov((f) => Math.max(45, f - 10));
                }}
                className="p-1.5 rounded-lg bg-white/95 hover:bg-white text-slate-900 border border-slate-300 shadow-sm transition"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Zoom out 360 view"
                title="Zoom Out"
                onClick={() => {
                  playClickSound();
                  setFov((f) => Math.min(95, f + 10));
                }}
                className="p-1.5 rounded-lg bg-white/95 hover:bg-white text-slate-900 border border-slate-300 shadow-sm transition"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={autoRotate ? 'Pause auto-rotate' : 'Enable auto-rotate'}
                title={autoRotate ? 'Auto-Rotate On' : 'Auto-Rotate Off'}
                onClick={() => {
                  playClickSound();
                  setAutoRotate((v) => !v);
                }}
                className={`p-1.5 rounded-lg border shadow-sm transition ${
                  autoRotate
                    ? 'text-[#0B0B10] border-transparent'
                    : 'bg-white/95 hover:bg-white text-slate-900 border-slate-300'
                }`}
                style={autoRotate ? { backgroundColor: 'var(--gym)' } : undefined}
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {panoItems.length > 1 && (
              <div className="absolute bottom-2.5 right-2.5 flex gap-1.5">
                {panoItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setActivePanoIndex(idx);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition ${
                      idx === activePanoIndex
                        ? 'text-[#0B0B10]'
                        : 'bg-white/95 text-slate-900 border border-slate-300'
                    }`}
                    style={
                      idx === activePanoIndex
                        ? { backgroundColor: 'var(--gym)' }
                        : undefined
                    }
                  >
                    View {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Photo Grid */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">
            Club Photos ({photos.length})
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {photos.map((item, idx) => {
            const isBroken = !item.url || brokenPhotoIds.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setLightboxIdx(idx);
                }}
                className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 text-left focus:outline-none focus:ring-2 focus:ring-[var(--gym)] shadow-sm"
              >
                {!isBroken ? (
                  <img
                    src={item.url}
                    alt={item.title || item.caption || `${gym?.name} photo ${idx + 1}`}
                    loading="lazy"
                    onError={() =>
                      setBrokenPhotoIds((prev) => {
                        const next = new Set(prev);
                        next.add(item.id);
                        return next;
                      })
                    }
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-xs font-display tracking-wider text-white"
                    style={{
                      background:
                        'linear-gradient(135deg, color-mix(in srgb, var(--gym) 65%, #0F172A), #1E293B)',
                    }}
                  >
                    {gym?.name || 'GYMVERSE'}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-85 group-hover:opacity-100 transition" />
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-white truncate">
                    {item.title || item.caption || `Zone ${idx + 1}`}
                  </span>
                  <Maximize2 className="w-3.5 h-3.5 text-white/90 shrink-0" />
                </div>
              </button>
            );
          })}
        </div>

        {panoItems.length > 0 && (
          <div className="mt-3 grid grid-cols-1 gap-2">
            {panoItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setActivePanoIndex(idx);
                  setShow360(true);
                }}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs text-slate-900 shadow-sm transition"
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <Eye
                    className="w-4 h-4"
                    style={{ color: 'var(--gym-ink)' }}
                  />
                  {item.title || item.caption || `360° Panorama #${idx + 1}`}
                </span>
                <span
                  className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--gym) 16%, #FFFFFF)',
                    color: 'var(--gym-ink)',
                  }}
                >
                  360° Tour
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-2xl w-full rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={photos[lightboxIdx].url}
              alt={photos[lightboxIdx].title || photos[lightboxIdx].caption || 'Gym photo'}
              className="w-full max-h-[70vh] object-contain bg-slate-950"
            />
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-white">
              <span className="text-xs font-semibold text-slate-900">
                {photos[lightboxIdx].title ||
                  photos[lightboxIdx].caption ||
                  `Photo ${lightboxIdx + 1} of ${photos.length}`}
              </span>
              <div className="flex items-center gap-2">
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setLightboxIdx((i) => (i - 1 + photos.length) % photos.length)
                      }
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => setLightboxIdx((i) => (i + 1) % photos.length)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-label="Close lightbox"
                  onClick={() => setLightboxIdx(null)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
