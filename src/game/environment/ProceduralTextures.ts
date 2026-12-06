import * as THREE from 'three';

export interface MansionTextureSet {
  woodFloor: THREE.CanvasTexture;
  wallpaper: THREE.CanvasTexture;
  darkWoodTrim: THREE.CanvasTexture;
  stonePillar: THREE.CanvasTexture;
  carpetRunner: THREE.CanvasTexture;
  ceilingPlaster: THREE.CanvasTexture;
  labTile: THREE.CanvasTexture;
  rustedMetal: THREE.CanvasTexture;
}

let cachedTextures: MansionTextureSet | null = null;

function createCanvasTexture(
  width: number,
  height: number,
  repeatX: number,
  repeatY: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function seededNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export function getMansionTextures(): MansionTextureSet {
  if (cachedTextures) return cachedTextures;

  const woodFloor = createCanvasTexture(256, 256, 5, 5, (ctx, w, h) => {
    const rand = seededNoise(101);
    ctx.fillStyle = '#3b281d';
    ctx.fillRect(0, 0, w, h);
    const plankCount = 8;
    const plankH = h / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const shade = Math.floor(rand() * 18 - 9);
      ctx.fillStyle = `rgb(${64 + shade}, ${44 + Math.floor(shade * 0.7)}, ${32 + Math.floor(shade * 0.5)})`;
      ctx.fillRect(0, i * plankH + 1, w, plankH - 2);
      // Grain lines
      ctx.strokeStyle = 'rgba(20, 12, 8, 0.35)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        const y = i * plankH + 4 + rand() * (plankH - 8);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + (rand() - 0.5) * 3);
        ctx.stroke();
      }
      // Plank seam
      ctx.fillStyle = '#1b110c';
      ctx.fillRect(0, i * plankH, w, 2);
      const jointX = Math.floor(((i * 97 + 40) % (w - 20)) + 10);
      ctx.fillRect(jointX, i * plankH, 2, plankH);
    }
  });

  const wallpaper = createCanvasTexture(256, 256, 4, 2, (ctx, w, h) => {
    const rand = seededNoise(202);
    ctx.fillStyle = '#2d342d';
    ctx.fillRect(0, 0, w, h);
    // Vertical damask stripes
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = 'rgba(62, 72, 60, 0.55)';
      ctx.fillRect(x + 4, 0, 12, h);
    }
    // Aging speckles
    for (let i = 0; i < 450; i++) {
      const alpha = rand() * 0.08;
      ctx.fillStyle = rand() > 0.5 ? `rgba(14, 15, 16, ${alpha})` : `rgba(88, 84, 72, ${alpha})`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 5, 2 + rand() * 6);
    }
  });

  const darkWoodTrim = createCanvasTexture(128, 128, 2, 1, (ctx, w, h) => {
    const rand = seededNoise(303);
    ctx.fillStyle = '#2e2017';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = `rgba(76, 52, 36, ${0.18 + rand() * 0.18})`;
      ctx.fillRect(0, rand() * h, w, 2 + rand() * 4);
    }
  });

  const stonePillar = createCanvasTexture(256, 256, 1, 2, (ctx, w, h) => {
    const rand = seededNoise(404);
    ctx.fillStyle = '#3b3e42';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const v = 46 + Math.floor(rand() * 28);
      ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 4}, 0.3)`;
      ctx.fillRect(rand() * w, rand() * h, 3 + rand() * 8, 2 + rand() * 6);
    }
    // Mortar lines
    ctx.fillStyle = 'rgba(18, 19, 22, 0.6)';
    for (let y = 32; y < h; y += 64) {
      ctx.fillRect(0, y, w, 2);
    }
  });

  const carpetRunner = createCanvasTexture(128, 256, 1, 4, (ctx, w, h) => {
    const rand = seededNoise(505);
    ctx.fillStyle = '#5c1d22';
    ctx.fillRect(0, 0, w, h);
    // Gold/muted border
    ctx.fillStyle = '#99753c';
    ctx.fillRect(6, 0, 6, h);
    ctx.fillRect(w - 12, 0, 6, h);
    // Center diamond runner pattern
    ctx.fillStyle = 'rgba(153, 117, 60, 0.25)';
    for (let y = 16; y < h; y += 32) {
      ctx.fillRect(w / 2 - 4, y, 8, 8);
    }
    // Subtle worn fabric noise
    for (let i = 0; i < 300; i++) {
      ctx.fillStyle = `rgba(18, 8, 10, ${rand() * 0.18})`;
      ctx.fillRect(rand() * w, rand() * h, 2, 3);
    }
  });

  const ceilingPlaster = createCanvasTexture(256, 256, 3, 3, (ctx, w, h) => {
    const rand = seededNoise(606);
    ctx.fillStyle = '#212326';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 350; i++) {
      ctx.fillStyle = `rgba(48, 50, 54, ${rand() * 0.22})`;
      ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 10, 4 + rand() * 10);
    }
  });

  const labTile = createCanvasTexture(256, 256, 6, 6, (ctx, w, h) => {
    const rand = seededNoise(707);
    ctx.fillStyle = '#263633';
    ctx.fillRect(0, 0, w, h);
    const step = 64;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const shade = Math.floor(rand() * 12 - 6);
        ctx.fillStyle = `rgb(${40 + shade}, ${56 + shade}, ${52 + shade})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
    ctx.strokeStyle = '#121a18';
    ctx.lineWidth = 2;
    for (let i = 0; i <= w; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
  });

  const rustedMetal = createCanvasTexture(128, 128, 2, 2, (ctx, w, h) => {
    const rand = seededNoise(808);
    ctx.fillStyle = '#363a40';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle =
        rand() > 0.65
          ? `rgba(116, 54, 32, ${rand() * 0.25})`
          : `rgba(28, 30, 34, ${rand() * 0.28})`;
      ctx.fillRect(rand() * w, rand() * h, 3 + rand() * 8, 2 + rand() * 6);
    }
  });

  cachedTextures = {
    woodFloor,
    wallpaper,
    darkWoodTrim,
    stonePillar,
    carpetRunner,
    ceilingPlaster,
    labTile,
    rustedMetal,
  };
  return cachedTextures;
}

export function disposeMansionTextures(): void {
  if (!cachedTextures) return;
  Object.values(cachedTextures).forEach((tex) => tex.dispose());
  cachedTextures = null;
}
