export function isWebGLAvailable() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function detectLowEndDevice() {
  if (typeof navigator === 'undefined') return false;

  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;

  const lowMemory =
    typeof navigator.deviceMemory === 'number' &&
    navigator.deviceMemory <= 4;

  const noWebGL = !isWebGLAvailable();

  return lowCores || lowMemory || noWebGL;
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createFpsMonitor(
  onLowFps,
  { threshold = 24, sampleWindowMs = 1500, consecutiveLimit = 2, warmupMs = 2500 } = {}
) {
  if (
    typeof window === 'undefined' ||
    typeof performance === 'undefined' ||
    typeof window.requestAnimationFrame !== 'function'
  ) {
    return () => {};
  }

  let rafId = null;
  let stopped = false;
  let frameCount = 0;
  let windowStart = performance.now();
  const startTime = windowStart;
  let lowStreak = 0;

  const tick = (now) => {
    if (stopped) return;

    if (typeof document !== 'undefined' && document.hidden) {
      frameCount = 0;
      windowStart = now;
      rafId = window.requestAnimationFrame(tick);
      return;
    }

    frameCount += 1;
    const elapsed = now - windowStart;

    if (elapsed >= sampleWindowMs) {
      const fps = Math.round((frameCount * 1000) / elapsed);
      frameCount = 0;
      windowStart = now;

      if (now - startTime >= warmupMs) {
        if (fps < threshold) {
          lowStreak += 1;
          if (lowStreak >= consecutiveLimit) {
            stopped = true;
            if (typeof onLowFps === 'function') {
              onLowFps(fps);
            }
            return;
          }
        } else {
          lowStreak = 0;
        }
      }
    }

    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  return () => {
    stopped = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}
