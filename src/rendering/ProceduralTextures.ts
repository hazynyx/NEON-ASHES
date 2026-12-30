import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic PRNG so textures look crisp & consistent across reloads. */
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface ProceduralTextureSet {
  asphalt: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  brick: THREE.CanvasTexture;
  corrugatedMetal: THREE.CanvasTexture;
  dispose: () => void;
}

let cachedSet: ProceduralTextureSet | null = null;

export function getProceduralTextures(): ProceduralTextureSet {
  if (cachedSet) return cachedSet;

  // 1. Asphalt Road Texture (aggregate grain + faint tire wear)
  const [asphCanvas, asphCtx] = createCanvas(256, 256);
  const randA = seededRandom(101);
  asphCtx.fillStyle = '#1c2028';
  asphCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const x = randA() * 256;
    const y = randA() * 256;
    const v = 22 + Math.floor(randA() * 26);
    asphCtx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    asphCtx.fillRect(x, y, randA() > 0.85 ? 2 : 1, 1);
  }
  // Subtle oil/tire wear bands
  asphCtx.fillStyle = 'rgba(8,10,14,0.22)';
  asphCtx.fillRect(58, 0, 28, 256);
  asphCtx.fillRect(170, 0, 28, 256);
  // Hairline tar crack
  asphCtx.strokeStyle = 'rgba(8,9,12,0.55)';
  asphCtx.lineWidth = 1;
  asphCtx.beginPath();
  asphCtx.moveTo(118, 0);
  asphCtx.lineTo(124, 90);
  asphCtx.lineTo(114, 175);
  asphCtx.lineTo(122, 256);
  asphCtx.stroke();

  // Asphalt roughness variation map (darker = glossier wet patches)
  const [roughCanvas, roughCtx] = createCanvas(256, 256);
  const randR = seededRandom(202);
  roughCtx.fillStyle = '#c8c8c8';
  roughCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) {
    const px = randR() * 256;
    const py = randR() * 256;
    const rad = 18 + randR() * 44;
    const grad = roughCtx.createRadialGradient(px, py, 2, px, py, rad);
    grad.addColorStop(0, 'rgba(65,65,65,0.7)');
    grad.addColorStop(1, 'rgba(200,200,200,0)');
    roughCtx.fillStyle = grad;
    roughCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  // 2. Concrete Sidewalk Tiles (expansion joints + edge grime)
  const [swCanvas, swCtx] = createCanvas(256, 256);
  const randS = seededRandom(303);
  swCtx.fillStyle = '#363d48';
  swCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3800; i++) {
    const x = randS() * 256;
    const y = randS() * 256;
    const v = 46 + Math.floor(randS() * 24);
    swCtx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    swCtx.fillRect(x, y, 2, 2);
  }
  swCtx.strokeStyle = '#1c2128';
  swCtx.lineWidth = 3;
  for (let g = 0; g <= 256; g += 64) {
    swCtx.beginPath();
    swCtx.moveTo(g, 0);
    swCtx.lineTo(g, 256);
    swCtx.stroke();
    swCtx.beginPath();
    swCtx.moveTo(0, g);
    swCtx.lineTo(256, g);
    swCtx.stroke();
  }
  swCtx.strokeStyle = 'rgba(180,196,214,0.12)';
  swCtx.lineWidth = 1;
  for (let g = 2; g < 256; g += 64) {
    swCtx.beginPath();
    swCtx.moveTo(g, 0);
    swCtx.lineTo(g, 256);
    swCtx.stroke();
  }

  // 3. Industrial Concrete Panels
  const [concCanvas, concCtx] = createCanvas(256, 256);
  const randC = seededRandom(404);
  concCtx.fillStyle = '#2a303a';
  concCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const v = 36 + Math.floor(randC() * 24);
    concCtx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    concCtx.fillRect(randC() * 256, randC() * 256, 2, 1);
  }
  concCtx.strokeStyle = '#161a20';
  concCtx.lineWidth = 2;
  concCtx.strokeRect(1, 1, 254, 126);
  concCtx.strokeRect(1, 129, 254, 126);

  // 4. Weathered Brick Masonry
  const [brkCanvas, brkCtx] = createCanvas(256, 256);
  const randB = seededRandom(505);
  brkCtx.fillStyle = '#1b1d22'; // dark mortar
  brkCtx.fillRect(0, 0, 256, 256);
  const bh = 16;
  const bw = 32;
  for (let row = 0; row < 256 / bh; row++) {
    const offset = (row % 2) * (bw / 2);
    for (let col = -1; col < 256 / bw + 1; col++) {
      const shade = 52 + Math.floor(randB() * 28);
      const r = shade + 24;
      const g = Math.floor(shade * 0.72);
      const b = Math.floor(shade * 0.65);
      brkCtx.fillStyle = `rgb(${r},${g},${b})`;
      brkCtx.fillRect(col * bw + offset + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }

  // 5. Harbor Corrugated Metal
  const [metCanvas, metCtx] = createCanvas(128, 128);
  for (let x = 0; x < 128; x += 8) {
    metCtx.fillStyle = '#475569';
    metCtx.fillRect(x, 0, 4, 128);
    metCtx.fillStyle = '#2b3442';
    metCtx.fillRect(x + 4, 0, 4, 128);
  }
  metCtx.fillStyle = 'rgba(0,0,0,0.18)';
  metCtx.fillRect(0, 0, 128, 10);
  metCtx.fillRect(0, 118, 128, 10);

  const asphalt = finalizeTexture(asphCanvas, 4, 24, true);
  const asphaltRoughness = finalizeTexture(roughCanvas, 4, 24, false);
  const sidewalk = finalizeTexture(swCanvas, 8, 8, true);
  const concrete = finalizeTexture(concCanvas, 6, 6, true);
  const brick = finalizeTexture(brkCanvas, 3, 2, true);
  const corrugatedMetal = finalizeTexture(metCanvas, 3, 1, true);

  cachedSet = {
    asphalt,
    asphaltRoughness,
    sidewalk,
    concrete,
    brick,
    corrugatedMetal,
    dispose: () => {
      asphalt.dispose();
      asphaltRoughness.dispose();
      sidewalk.dispose();
      concrete.dispose();
      brick.dispose();
      corrugatedMetal.dispose();
      cachedSet = null;
    }
  };
  return cachedSet;
}

const signCache = new Map<string, THREE.CanvasTexture>();

export function createSignTexture(
  text: string,
  bgColor: string = '#11161d',
  fgColor: string = '#fef3c7',
  accentColor: string = '#e58e26'
): THREE.CanvasTexture {
  const key = `${text}|${bgColor}|${fgColor}|${accentColor}`;
  const hit = signCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 128);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 96);

  ctx.fillStyle = fgColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = text.length > 22 ? 28 : text.length > 16 ? 34 : 42;
  ctx.font = `bold ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.fillText(text.toUpperCase(), 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  signCache.set(key, tex);
  return tex;
}

let cachedFacade: { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } | null = null;

export function getBuildingFacadeTextures(): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  if (cachedFacade) return cachedFacade;
  const [albedo, aCtx] = createCanvas(256, 256);
  const [emiss, eCtx] = createCanvas(256, 256);
  const rand = seededRandom(808);

  aCtx.fillStyle = '#242b36';
  aCtx.fillRect(0, 0, 256, 256);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 256, 256);

  // Subtle concrete floor spandrel bands
  for (let y = 0; y < 256; y += 32) {
    aCtx.fillStyle = '#1a202a';
    aCtx.fillRect(0, y, 256, 7);
    aCtx.fillStyle = 'rgba(148,163,184,0.08)';
    aCtx.fillRect(0, y + 7, 256, 2);
  }

  // Grid of crisp windows (8 cols × 8 floors)
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const wx = col * 32 + 6;
      const wy = row * 32 + 10;
      const ww = 20;
      const wh = 16;
      const roll = rand();
      if (roll > 0.62) {
        // Warm amber interior glow
        aCtx.fillStyle = '#e6c280';
        eCtx.fillStyle = '#d9a453';
      } else if (roll > 0.48) {
        // Cool office/fluorescent cyan glow
        aCtx.fillStyle = '#8ecae6';
        eCtx.fillStyle = '#4ea8de';
      } else {
        // Unlit reflective dark glass
        aCtx.fillStyle = '#101722';
        eCtx.fillStyle = '#000000';
      }
      aCtx.fillRect(wx, wy, ww, wh);
      eCtx.fillRect(wx, wy, ww, wh);

      // Mullion divider
      aCtx.fillStyle = '#1e2530';
      aCtx.fillRect(wx + 9, wy, 2, wh);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(wx + 9, wy, 2, wh);
    }
  }

  const map = finalizeTexture(albedo, 1, 2, true);
  const emissiveMap = finalizeTexture(emiss, 1, 2, true);
  cachedFacade = { map, emissiveMap };
  return cachedFacade;
}

let cachedGlow: THREE.CanvasTexture | null = null;

export function getGroundGlowTexture(): THREE.CanvasTexture {
  if (cachedGlow) return cachedGlow;
  const [canvas, ctx] = createCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 224, 155, 0.85)');
  grad.addColorStop(0.45, 'rgba(255, 198, 110, 0.30)');
  grad.addColorStop(1, 'rgba(255, 180, 90, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedGlow = tex;
  return tex;
}

let cachedWater: THREE.CanvasTexture | null = null;

export function getWaterRippleTexture(): THREE.CanvasTexture {
  if (cachedWater) return cachedWater;
  const [canvas, ctx] = createCanvas(256, 256);
  const rand = seededRandom(909);
  ctx.fillStyle = '#0c223d';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 14 + rand() * 34;
    const bright = 24 + Math.floor(rand() * 44);
    ctx.strokeStyle = `rgba(${bright + 10}, ${bright + 45}, ${bright + 85}, 0.45)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y - 3 + rand() * 6, x + len, y);
    ctx.stroke();
  }
  cachedWater = finalizeTexture(canvas, 18, 9, true);
  return cachedWater;
}
