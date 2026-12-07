import * as THREE from 'three';

export type MachineColorKey = 'white' | 'beige' | 'black';

export interface MachinePalette {
  label: string;
  body: string;
  bodyInner: string;
  base: string;
  tankCollar: string;
  dripPlate: string;
  dripBasin: string;
  accentTrim: string;
  goldMetal: string;
  stageBg: string;
}

export const MACHINE_3D_PALETTES: Record<MachineColorKey, MachinePalette> = {
  white: {
    label: '크림 화이트',
    body: '#F2EDE2',
    bodyInner: '#E7E1D3',
    base: '#DFD9CB',
    tankCollar: '#EAE5D9',
    dripPlate: '#D8D4CC',
    dripBasin: '#2F3134',
    accentTrim: '#C8CCD0',
    goldMetal: '#CFAF6E',
    stageBg: 'transparent',
  },
  beige: {
    label: '웜 베이지',
    body: '#B58F67',
    bodyInner: '#A58059',
    base: '#9B7752',
    tankCollar: '#AC8760',
    dripPlate: '#9A7855',
    dripBasin: '#2E251E',
    accentTrim: '#A49687',
    goldMetal: '#DDBB70',
    stageBg: 'transparent',
  },
  black: {
    label: '매트 블랙',
    body: '#23201E',
    bodyInner: '#1B1917',
    base: '#171514',
    tankCollar: '#201D1B',
    dripPlate: '#2B2826',
    dripBasin: '#11100F',
    accentTrim: '#8A847D',
    goldMetal: '#D8B462',
    stageBg: 'transparent',
  },
};

export interface ProceduralTextures {
  dripGridMap: THREE.CanvasTexture;
  dripGridBump: THREE.CanvasTexture;
  cremaMap: THREE.CanvasTexture;
  cremaBump: THREE.CanvasTexture;
  nameplateMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  brushedMetalRoughness: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  polymerGrainRoughness: THREE.CanvasTexture;
  polymerGrainBump: THREE.CanvasTexture;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Stamped & Brushed Perforated Drip Tray Plate (Color + Bump)
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 512;
  gridCanvas.height = 512;
  const gCtx = gridCanvas.getContext('2d')!;
  gCtx.fillStyle = '#FFFFFF';
  gCtx.fillRect(0, 0, 512, 512);

  // Fine brushed stainless micro-lines
  for (let y = 0; y < 512; y += 2) {
    const shade = (y * 17) % 10;
    gCtx.fillStyle = `rgba(0, 0, 0, ${0.015 + shade * 0.003})`;
    gCtx.fillRect(0, y, 512, 1);
  }

  const gridBumpCanvas = document.createElement('canvas');
  gridBumpCanvas.width = 512;
  gridBumpCanvas.height = 512;
  const gbCtx = gridBumpCanvas.getContext('2d')!;
  gbCtx.fillStyle = '#D8D8D8';
  gbCtx.fillRect(0, 0, 512, 512);

  // Drainage slots with realistic stamped chamfer rim
  const rows = 4;
  const cols = 7;
  const startX = 96;
  const startY = 128;
  const stepX = 50;
  const stepY = 78;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = startX + c * stepX;
      const cy = startY + r * stepY;

      // Subtle light chamfer halo around slot
      gCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      gCtx.beginPath();
      gCtx.roundRect(cx - 11.5, cy - 21.5, 23, 43, 11.5);
      gCtx.fill();

      // Deep dark stamped slot
      gCtx.fillStyle = '#18191B';
      gCtx.beginPath();
      gCtx.roundRect(cx - 9.5, cy - 19.5, 19, 39, 9.5);
      gCtx.fill();

      // Bump recess
      gbCtx.fillStyle = '#FFFFFF';
      gbCtx.beginPath();
      gbCtx.roundRect(cx - 12, cy - 22, 24, 44, 12);
      gbCtx.fill();

      gbCtx.fillStyle = '#101010';
      gbCtx.beginPath();
      gbCtx.roundRect(cx - 9.5, cy - 19.5, 19, 39, 9.5);
      gbCtx.fill();
    }
  }
  const dripGridMap = new THREE.CanvasTexture(gridCanvas);
  dripGridMap.colorSpace = THREE.SRGBColorSpace;
  dripGridMap.anisotropy = maxAnisotropy;

  const dripGridBump = new THREE.CanvasTexture(gridBumpCanvas);
  dripGridBump.anisotropy = maxAnisotropy;

  // 2. Photographic Espresso Crema Foam Texture + Micro-bubble Bump
  const cremaCanvas = document.createElement('canvas');
  cremaCanvas.width = 512;
  cremaCanvas.height = 512;
  const cCtx = cremaCanvas.getContext('2d')!;
  const grad = cCtx.createRadialGradient(256, 256, 28, 256, 256, 256);
  grad.addColorStop(0, '#E2B478');
  grad.addColorStop(0.45, '#C88D4E');
  grad.addColorStop(0.82, '#9A5E2C');
  grad.addColorStop(1, '#683A18');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, 512, 512);

  const cremaBumpCanvas = document.createElement('canvas');
  cremaBumpCanvas.width = 512;
  cremaBumpCanvas.height = 512;
  const cbCtx = cremaBumpCanvas.getContext('2d')!;
  cbCtx.fillStyle = '#808080';
  cbCtx.fillRect(0, 0, 512, 512);

  // Organic tiger-striping & dense micro-foam bubbles
  for (let i = 0; i < 1400; i++) {
    const angle = (i * 137.508 * Math.PI) / 180;
    const radius = Math.sqrt(i / 1400) * 242;
    const px = 256 + Math.cos(angle) * radius;
    const py = 256 + Math.sin(angle) * radius;
    const r = 0.9 + ((i * 7) % 5) * 0.65;
    cCtx.fillStyle =
      i % 4 === 0
        ? 'rgba(255, 236, 204, 0.28)'
        : i % 5 === 0
          ? 'rgba(72, 34, 14, 0.22)'
          : 'rgba(182, 118, 62, 0.18)';
    cCtx.beginPath();
    cCtx.arc(px, py, r, 0, Math.PI * 2);
    cCtx.fill();

    cbCtx.fillStyle = i % 2 === 0 ? 'rgba(210, 210, 210, 0.35)' : 'rgba(60, 60, 60, 0.35)';
    cbCtx.beginPath();
    cbCtx.arc(px, py, r * 1.1, 0, Math.PI * 2);
    cbCtx.fill();
  }
  const cremaMap = new THREE.CanvasTexture(cremaCanvas);
  cremaMap.colorSpace = THREE.SRGBColorSpace;
  cremaMap.anisotropy = maxAnisotropy;

  const cremaBump = new THREE.CanvasTexture(cremaBumpCanvas);
  cremaBump.anisotropy = maxAnisotropy;

  // 3. Crisp Metallic Silk-Screen Front Nameplate Texture ("LUMO POP")
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 1024;
  nameCanvas.height = 256;
  const nCtx = nameCanvas.getContext('2d')!;
  nCtx.clearRect(0, 0, 1024, 256);
  nCtx.fillStyle = 'rgba(125, 110, 92, 0.72)';
  nCtx.font = '700 78px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif';
  nCtx.textAlign = 'center';
  nCtx.textBaseline = 'middle';
  nCtx.fillText('L U M O   P O P', 512, 128);
  const nameplateMap = new THREE.CanvasTexture(nameCanvas);
  nameplateMap.colorSpace = THREE.SRGBColorSpace;
  nameplateMap.anisotropy = maxAnisotropy;

  // 4. Tighter, Layered Studio Contact AO Shadow Texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 512;
  shadowCanvas.height = 512;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(256, 256, 24, 256, 256, 246);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  sGrad.addColorStop(0.28, 'rgba(0, 0, 0, 0.45)');
  sGrad.addColorStop(0.62, 'rgba(0, 0, 0, 0.14)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 512, 512);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;

  // 5. Anisotropic Brushed Metal Roughness & Micro-Groove Bump Maps (Linear Space)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  const metalBumpCanvas = document.createElement('canvas');
  metalBumpCanvas.width = 512;
  metalBumpCanvas.height = 512;
  const mbCtx = metalBumpCanvas.getContext('2d')!;

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < 512; y++) {
    const wave = Math.sin(y * 0.45) * 14 + Math.sin(y * 1.9) * 8;
    const jitter = (rand() - 0.5) * 26;
    const rv = Math.max(42, Math.min(135, Math.floor(78 + wave + jitter)));
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, 512, 1);

    const bv = Math.max(85, Math.min(175, Math.floor(128 + wave * 1.1 + jitter * 0.8)));
    mbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    mbCtx.fillRect(0, y, 512, 1);
  }
  const brushedMetalRoughness = new THREE.CanvasTexture(roughCanvas);
  brushedMetalRoughness.wrapS = THREE.RepeatWrapping;
  brushedMetalRoughness.wrapT = THREE.RepeatWrapping;
  brushedMetalRoughness.anisotropy = maxAnisotropy;

  const brushedMetalBump = new THREE.CanvasTexture(metalBumpCanvas);
  brushedMetalBump.wrapS = THREE.RepeatWrapping;
  brushedMetalBump.wrapT = THREE.RepeatWrapping;
  brushedMetalBump.anisotropy = maxAnisotropy;

  // 6. Micro-Bead-Blasted Matte Satin ABS/Polymer Grain Maps (Linear Space)
  // Gives real molded appliance plastic micro-texture instead of flat CGI shading
  const grainRoughCanvas = document.createElement('canvas');
  grainRoughCanvas.width = 256;
  grainRoughCanvas.height = 256;
  const grCtx = grainRoughCanvas.getContext('2d')!;
  const grData = grCtx.createImageData(256, 256);

  const grainBumpCanvas = document.createElement('canvas');
  grainBumpCanvas.width = 256;
  grainBumpCanvas.height = 256;
  const gbDataCtx = grainBumpCanvas.getContext('2d')!;
  const gbData = gbDataCtx.createImageData(256, 256);

  for (let i = 0; i < 256 * 256; i++) {
    const n = rand();
    const rVal = Math.floor(96 + n * 42); // Subtle roughness modulation around ~0.38-0.54
    const bVal = Math.floor(110 + n * 36); // Gentle micro-pebble grain
    const idx = i * 4;
    grData.data[idx] = rVal;
    grData.data[idx + 1] = rVal;
    grData.data[idx + 2] = rVal;
    grData.data[idx + 3] = 255;

    gbData.data[idx] = bVal;
    gbData.data[idx + 1] = bVal;
    gbData.data[idx + 2] = bVal;
    gbData.data[idx + 3] = 255;
  }
  grCtx.putImageData(grData, 0, 0);
  gbDataCtx.putImageData(gbData, 0, 0);

  const polymerGrainRoughness = new THREE.CanvasTexture(grainRoughCanvas);
  polymerGrainRoughness.wrapS = THREE.RepeatWrapping;
  polymerGrainRoughness.wrapT = THREE.RepeatWrapping;
  polymerGrainRoughness.repeat.set(6, 6);
  polymerGrainRoughness.anisotropy = maxAnisotropy;

  const polymerGrainBump = new THREE.CanvasTexture(grainBumpCanvas);
  polymerGrainBump.wrapS = THREE.RepeatWrapping;
  polymerGrainBump.wrapT = THREE.RepeatWrapping;
  polymerGrainBump.repeat.set(6, 6);
  polymerGrainBump.anisotropy = maxAnisotropy;

  return {
    dripGridMap,
    dripGridBump,
    cremaMap,
    cremaBump,
    nameplateMap,
    contactShadowMap,
    brushedMetalRoughness,
    brushedMetalBump,
    polymerGrainRoughness,
    polymerGrainBump,
  };
}
