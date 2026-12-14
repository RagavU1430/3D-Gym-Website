import * as THREE from 'three';

// Module-level caches so textures are generated once and reused across scenes
const canvasCache = new Map();
const textureCache = new Map();

function createCanvas(width, height) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function makeTextureFromCanvas(cacheKey, canvas, { repeatX = 1, repeatY = 1, srgb = false } = {}) {
  const fullKey = `${cacheKey}_${repeatX}_${repeatY}_${srgb ? 'srgb' : 'lin'}`;
  if (textureCache.has(fullKey)) {
    return textureCache.get(fullKey);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  textureCache.set(fullKey, tex);
  return tex;
}

// Deterministic pseudo-random helper for crisp procedural grain
function hash2d(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function getBrickCanvases() {
  if (canvasCache.has('brick')) return canvasCache.get('brick');

  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const bumpCanvas = createCanvas(size, size);
  if (!colorCanvas || !bumpCanvas) return null;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  // Mortar base
  cCtx.fillStyle = '#09090E';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#1C1C1C';
  bCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const brickH = size / rows;
  const brickW = size / cols;
  const mortar = 5;

  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * (brickW * 0.5);
    for (let c = -1; c <= cols; c += 1) {
      const bx = c * brickW + offset + mortar * 0.5;
      const by = r * brickH + mortar * 0.5;
      const bw = brickW - mortar;
      const bh = brickH - mortar;

      const v = hash2d(c + 11, r + 23);
      const shade = Math.round(22 + v * 16);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 1}, ${shade + 8})`;
      cCtx.fillRect(bx, by, bw, bh);

      // Subtle top highlight & bottom shadow for depth
      cCtx.fillStyle = 'rgba(255,255,255,0.035)';
      cCtx.fillRect(bx, by, bw, 3);
      cCtx.fillStyle = 'rgba(0,0,0,0.28)';
      cCtx.fillRect(bx, by + bh - 4, bw, 4);

      const bumpVal = Math.round(160 + v * 65);
      bCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
      bCtx.fillRect(bx, by, bw, bh);
    }
  }

  // Fine mineral grain
  for (let i = 0; i < 1800; i += 1) {
    const gx = Math.floor(hash2d(i, 1.3) * size);
    const gy = Math.floor(hash2d(i, 7.7) * size);
    const alpha = hash2d(i, 3.1) * 0.08;
    cCtx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    cCtx.fillRect(gx, gy, 2, 2);
    bCtx.fillStyle = `rgba(120,120,120,${(alpha * 1.8).toFixed(3)})`;
    bCtx.fillRect(gx, gy, 2, 2);
  }

  const pair = { colorCanvas, bumpCanvas };
  canvasCache.set('brick', pair);
  return pair;
}

export function getBrickTextures(repeatX = 6, repeatY = 2) {
  const canvases = getBrickCanvases();
  if (!canvases) return { map: null, bumpMap: null };
  return {
    map: makeTextureFromCanvas('brick_map', canvases.colorCanvas, {
      repeatX,
      repeatY,
      srgb: true,
    }),
    bumpMap: makeTextureFromCanvas('brick_bump', canvases.bumpCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}

function getFloorGridCanvases() {
  if (canvasCache.has('floorGrid')) return canvasCache.get('floorGrid');

  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  if (!colorCanvas || !roughCanvas) return null;

  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  // Deep charcoal rubber base
  cCtx.fillStyle = '#0D0D14';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#707070';
  rCtx.fillRect(0, 0, size, size);

  // Micro-perforated rubber hex/grid pattern
  const step = 32;
  cCtx.strokeStyle = 'rgba(255,255,255,0.045)';
  cCtx.lineWidth = 1.2;
  rCtx.strokeStyle = '#383838';
  rCtx.lineWidth = 2;

  for (let y = 0; y <= size; y += step) {
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(size, y);
    rCtx.stroke();
  }

  for (let x = 0; x <= size; x += step) {
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, size);
    cCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(x, 0);
    rCtx.lineTo(x, size);
    rCtx.stroke();
  }

  // Micro-studs inside tiles
  for (let y = 8; y < size; y += 16) {
    for (let x = 8; x < size; x += 16) {
      const speck = hash2d(x, y);
      const bright = Math.round(18 + speck * 16);
      cCtx.fillStyle = `rgb(${bright}, ${bright}, ${bright + 7})`;
      cCtx.beginPath();
      cCtx.arc(x, y, 2.1, 0, Math.PI * 2);
      cCtx.fill();

      const rVal = Math.round(115 + speck * 70);
      rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      rCtx.beginPath();
      rCtx.arc(x, y, 2.4, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const pair = { colorCanvas, roughCanvas };
  canvasCache.set('floorGrid', pair);
  return pair;
}

export function getFloorGridTextures(repeatX = 6, repeatY = 18) {
  const canvases = getFloorGridCanvases();
  if (!canvases) return { map: null, roughnessMap: null };
  return {
    map: makeTextureFromCanvas('floor_map', canvases.colorCanvas, {
      repeatX,
      repeatY,
      srgb: true,
    }),
    roughnessMap: makeTextureFromCanvas('floor_rough', canvases.roughCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}

function getBrushedMetalCanvases() {
  if (canvasCache.has('brushedMetal')) return canvasCache.get('brushedMetal');

  const size = 256;
  const bumpCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  if (!bumpCanvas || !roughCanvas) return null;

  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#606060';
  rCtx.fillRect(0, 0, size, size);

  // Fine horizontal brushed streaks
  for (let y = 0; y < size; y += 1) {
    const n = hash2d(y * 1.7, 9.2);
    const bVal = Math.round(108 + n * 42);
    const rVal = Math.round(74 + n * 48);
    bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
    bCtx.fillRect(0, y, size, 1);

    rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
    rCtx.fillRect(0, y, size, 1);
  }

  // Subtle vertical seam lines
  bCtx.fillStyle = '#404040';
  bCtx.fillRect(0, 0, 2, size);
  bCtx.fillRect(size / 2, 0, 2, size);

  const pair = { bumpCanvas, roughCanvas };
  canvasCache.set('brushedMetal', pair);
  return pair;
}

export function getBrushedMetalTextures(repeatX = 2, repeatY = 2) {
  const canvases = getBrushedMetalCanvases();
  if (!canvases) return { bumpMap: null, roughnessMap: null };
  return {
    bumpMap: makeTextureFromCanvas('metal_bump', canvases.bumpCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
    roughnessMap: makeTextureFromCanvas('metal_rough', canvases.roughCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}

function getTurfLaneCanvases() {
  if (canvasCache.has('turfLane')) return canvasCache.get('turfLane');

  const width = 512;
  const height = 512;
  const colorCanvas = createCanvas(width, height);
  const bumpCanvas = createCanvas(width, height);
  if (!colorCanvas || !bumpCanvas) return null;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  // Dark stealth sprint turf base
  cCtx.fillStyle = '#0E1514';
  cCtx.fillRect(0, 0, width, height);
  bCtx.fillStyle = '#7A7A7A';
  bCtx.fillRect(0, 0, width, height);

  // Synthetic turf fiber speckles
  for (let i = 0; i < 7000; i += 1) {
    const x = Math.floor(hash2d(i, 2.1) * width);
    const y = Math.floor(hash2d(i, 5.9) * height);
    const tone = hash2d(i, 8.4);
    const g = Math.round(24 + tone * 22);
    cCtx.fillStyle = `rgb(14, ${g}, ${g - 2})`;
    cCtx.fillRect(x, y, 2, 3);

    const b = Math.round(95 + tone * 110);
    bCtx.fillStyle = `rgb(${b}, ${b}, ${b})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Crisp side boundary lines
  cCtx.fillStyle = 'rgba(245, 245, 247, 0.45)';
  cCtx.fillRect(20, 0, 8, height);
  cCtx.fillRect(width - 28, 0, 8, height);

  // Yardage hash marks across center
  cCtx.fillStyle = 'rgba(245, 245, 247, 0.35)';
  for (let y = 32; y < height; y += 128) {
    cCtx.fillRect(40, y, width - 80, 4);
  }
  for (let y = 96; y < height; y += 128) {
    cCtx.fillRect(40, y, 42, 3);
    cCtx.fillRect(width - 82, y, 42, 3);
  }

  const pair = { colorCanvas, bumpCanvas };
  canvasCache.set('turfLane', pair);
  return pair;
}

export function getTurfLaneTextures(repeatX = 1, repeatY = 8) {
  const canvases = getTurfLaneCanvases();
  if (!canvases) return { map: null, bumpMap: null };
  return {
    map: makeTextureFromCanvas('turf_map', canvases.colorCanvas, {
      repeatX,
      repeatY,
      srgb: true,
    }),
    bumpMap: makeTextureFromCanvas('turf_bump', canvases.bumpCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}

/* ------------------------------------------------------------------ */
/* Daylight Architectural PBR Texture Sets (GymRoom light theme)      */
/* ------------------------------------------------------------------ */

function getLightBrickCanvases() {
  if (canvasCache.has('lightBrick')) return canvasCache.get('lightBrick');

  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const bumpCanvas = createCanvas(size, size);
  if (!colorCanvas || !bumpCanvas) return null;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  // Warm architectural mortar base
  cCtx.fillStyle = '#CBD5E1';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#363636';
  bCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const brickH = size / rows;
  const brickW = size / cols;
  const mortar = 5;

  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * (brickW * 0.5);
    for (let c = -1; c <= cols; c += 1) {
      const bx = c * brickW + offset + mortar * 0.5;
      const by = r * brickH + mortar * 0.5;
      const bw = brickW - mortar;
      const bh = brickH - mortar;

      const v = hash2d(c + 17, r + 31);
      // Warm limestone / alabaster painted brick tones
      const rCh = Math.round(230 + v * 16);
      const gCh = Math.round(233 + v * 14);
      const bCh = Math.round(238 + v * 12);
      cCtx.fillStyle = `rgb(${rCh}, ${gCh}, ${bCh})`;
      cCtx.fillRect(bx, by, bw, bh);

      cCtx.fillStyle = 'rgba(255,255,255,0.45)';
      cCtx.fillRect(bx, by, bw, 3);
      cCtx.fillStyle = 'rgba(100,116,139,0.16)';
      cCtx.fillRect(bx, by + bh - 4, bw, 4);

      const bumpVal = Math.round(165 + v * 60);
      bCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
      bCtx.fillRect(bx, by, bw, bh);
    }
  }

  for (let i = 0; i < 1600; i += 1) {
    const gx = Math.floor(hash2d(i, 2.9) * size);
    const gy = Math.floor(hash2d(i, 6.4) * size);
    const alpha = hash2d(i, 4.1) * 0.08;
    cCtx.fillStyle = `rgba(148,163,184,${alpha.toFixed(3)})`;
    cCtx.fillRect(gx, gy, 2, 2);
    bCtx.fillStyle = `rgba(140,140,140,${(alpha * 1.5).toFixed(3)})`;
    bCtx.fillRect(gx, gy, 2, 2);
  }

  const pair = { colorCanvas, bumpCanvas };
  canvasCache.set('lightBrick', pair);
  return pair;
}

export function getLightBrickTextures(repeatX = 6, repeatY = 2) {
  const canvases = getLightBrickCanvases();
  if (!canvases) return { map: null, bumpMap: null };
  return {
    map: makeTextureFromCanvas('light_brick_map', canvases.colorCanvas, {
      repeatX,
      repeatY,
      srgb: true,
    }),
    bumpMap: makeTextureFromCanvas('light_brick_bump', canvases.bumpCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}

function getTerrazzoFloorCanvases() {
  if (canvasCache.has('terrazzoFloor')) return canvasCache.get('terrazzoFloor');

  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  if (!colorCanvas || !roughCanvas) return null;

  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  // Bright polished architectural terrazzo base
  cCtx.fillStyle = '#E6ECF3';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#4A4A4A';
  rCtx.fillRect(0, 0, size, size);

  // Subtle large architectural slab grid seams
  cCtx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  cCtx.lineWidth = 2;
  rCtx.strokeStyle = '#909090';
  rCtx.lineWidth = 3;
  const tile = 256;
  for (let p = 0; p <= size; p += tile) {
    cCtx.beginPath();
    cCtx.moveTo(0, p);
    cCtx.lineTo(size, p);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(p, 0);
    cCtx.lineTo(p, size);
    cCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(0, p);
    rCtx.lineTo(size, p);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(p, 0);
    rCtx.lineTo(p, size);
    rCtx.stroke();
  }

  // Terrazzo mineral aggregate chips
  const chipColors = ['#CBD5E1', '#94A3B8', '#64748B', '#F8FAFC', '#D6DCE5'];
  for (let i = 0; i < 1100; i += 1) {
    const cx = hash2d(i, 1.1) * size;
    const cy = hash2d(i, 3.7) * size;
    const rad = 1.6 + hash2d(i, 5.3) * 4.2;
    const chipCol = chipColors[Math.floor(hash2d(i, 7.9) * chipColors.length)];

    cCtx.fillStyle = chipCol;
    cCtx.beginPath();
    cCtx.ellipse(
      cx,
      cy,
      rad,
      rad * (0.55 + hash2d(i, 9.1) * 0.45),
      hash2d(i, 2.4) * Math.PI,
      0,
      Math.PI * 2
    );
    cCtx.fill();

    const rShade = Math.round(52 + hash2d(i, 4.7) * 58);
    rCtx.fillStyle = `rgb(${rShade}, ${rShade}, ${rShade})`;
    rCtx.beginPath();
    rCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  const pair = { colorCanvas, roughCanvas };
  canvasCache.set('terrazzoFloor', pair);
  return pair;
}

export function getTerrazzoFloorTextures(repeatX = 6, repeatY = 6) {
  const canvases = getTerrazzoFloorCanvases();
  if (!canvases) return { map: null, roughnessMap: null };
  return {
    map: makeTextureFromCanvas('terrazzo_map', canvases.colorCanvas, {
      repeatX,
      repeatY,
      srgb: true,
    }),
    roughnessMap: makeTextureFromCanvas('terrazzo_rough', canvases.roughCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}

function getLightTurfLaneCanvases() {
  if (canvasCache.has('lightTurfLane')) return canvasCache.get('lightTurfLane');

  const width = 512;
  const height = 512;
  const colorCanvas = createCanvas(width, height);
  const bumpCanvas = createCanvas(width, height);
  if (!colorCanvas || !bumpCanvas) return null;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  // Crisp architectural slate-grey sprint turf
  cCtx.fillStyle = '#475569';
  cCtx.fillRect(0, 0, width, height);
  bCtx.fillStyle = '#7A7A7A';
  bCtx.fillRect(0, 0, width, height);

  for (let i = 0; i < 6500; i += 1) {
    const x = Math.floor(hash2d(i, 3.2) * width);
    const y = Math.floor(hash2d(i, 6.8) * height);
    const tone = hash2d(i, 9.1);
    const base = Math.round(64 + tone * 26);
    cCtx.fillStyle = `rgb(${base}, ${base + 11}, ${base + 24})`;
    cCtx.fillRect(x, y, 2, 3);

    const b = Math.round(95 + tone * 110);
    bCtx.fillStyle = `rgb(${b}, ${b}, ${b})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Crisp white architectural boundary lines & yardage hash marks
  cCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  cCtx.fillRect(20, 0, 10, height);
  cCtx.fillRect(width - 30, 0, 10, height);

  cCtx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  for (let y = 32; y < height; y += 128) {
    cCtx.fillRect(42, y, width - 84, 5);
  }
  for (let y = 96; y < height; y += 128) {
    cCtx.fillRect(42, y, 44, 4);
    cCtx.fillRect(width - 86, y, 44, 4);
  }

  const pair = { colorCanvas, bumpCanvas };
  canvasCache.set('lightTurfLane', pair);
  return pair;
}

export function getLightTurfLaneTextures(repeatX = 1, repeatY = 6) {
  const canvases = getLightTurfLaneCanvases();
  if (!canvases) return { map: null, bumpMap: null };
  return {
    map: makeTextureFromCanvas('light_turf_map', canvases.colorCanvas, {
      repeatX,
      repeatY,
      srgb: true,
    }),
    bumpMap: makeTextureFromCanvas('light_turf_bump', canvases.bumpCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}

function getBrushedAluminumCanvases() {
  if (canvasCache.has('brushedAluminum')) return canvasCache.get('brushedAluminum');

  const size = 256;
  const bumpCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  if (!bumpCanvas || !roughCanvas) return null;

  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#4C4C4C';
  rCtx.fillRect(0, 0, size, size);

  // Fine bright anodized brushed streaks
  for (let y = 0; y < size; y += 1) {
    const n = hash2d(y * 1.9, 4.7);
    const bVal = Math.round(122 + n * 38);
    const rVal = Math.round(52 + n * 42);
    bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
    bCtx.fillRect(0, y, size, 1);

    rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
    rCtx.fillRect(0, y, size, 1);
  }

  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, 2, size);
  bCtx.fillRect(size / 2, 0, 2, size);

  const pair = { bumpCanvas, roughCanvas };
  canvasCache.set('brushedAluminum', pair);
  return pair;
}

export function getBrushedAluminumTextures(repeatX = 2, repeatY = 2) {
  const canvases = getBrushedAluminumCanvases();
  if (!canvases) return { bumpMap: null, roughnessMap: null };
  return {
    bumpMap: makeTextureFromCanvas('aluminum_bump', canvases.bumpCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
    roughnessMap: makeTextureFromCanvas('aluminum_rough', canvases.roughCanvas, {
      repeatX,
      repeatY,
      srgb: false,
    }),
  };
}
