import * as THREE from 'three';

export interface ProceduralTextureSet {
  asphalt: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  intersection: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
  buildingFacades: THREE.CanvasTexture[];
  contactShadow: THREE.CanvasTexture;
  policeDoor: THREE.CanvasTexture;
  licensePlate: THREE.CanvasTexture;
  helipad: THREE.CanvasTexture;
  lsCustomsSign: THREE.CanvasTexture;
  ammuNationSign: THREE.CanvasTexture;
  highwayGantry: THREE.CanvasTexture;
  liquorSign: THREE.CanvasTexture;
  carbonFiber: THREE.CanvasTexture;
  tireTread: THREE.CanvasTexture;
  paintFlakeBump: THREE.CanvasTexture;
  headlightBeam: THREE.CanvasTexture;
  fabricCotton: THREE.CanvasTexture;
  fabricDenim: THREE.CanvasTexture;
  brakeRotor: THREE.CanvasTexture;
  faceBump: THREE.CanvasTexture;
  palmBark: THREE.CanvasTexture;
  buildingFacadeRoughness: THREE.CanvasTexture[];
  suburbanSign: THREE.CanvasTexture;
  barberSign: THREE.CanvasTexture;
  policePrecinctSign: THREE.CanvasTexture;
  mazeBankSign: THREE.CanvasTexture;
  runwaySurface: THREE.CanvasTexture;
  villageStoreSign: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function finalizeLinearTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createAsphaltTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1e23';
  ctx.fillRect(0, 0, size, size);

  // Subtle asphalt paving seams & longitudinal roller bands
  for (let x = 0; x < size; x += 128) {
    ctx.fillStyle = 'rgba(255,255,255,0.018)';
    ctx.fillRect(x, 0, 64, size);
  }

  // Fine mineral asphalt aggregate grain + quartz micro-flecks
  for (let i = 0; i < 22000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 16 + Math.floor(Math.random() * 34);
    const warm = i % 9 === 0 ? 5 : 0;
    ctx.fillStyle = `rgb(${v + warm},${v + 1 + warm},${v + 4})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 1.5 : 2, i % 7 === 0 ? 1.5 : 2);
  }

  // Weathered asphalt utility patch repairs
  ctx.fillStyle = 'rgba(13, 15, 19, 0.42)';
  ctx.fillRect(280, 62, 54, 86);
  ctx.strokeStyle = 'rgba(6, 7, 9, 0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(280, 62, 54, 86);

  // Branching asphalt tar repair cracks
  ctx.strokeStyle = 'rgba(7, 9, 12, 0.82)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < 6; c++) {
    ctx.beginPath();
    let cx = 44 + c * 86;
    ctx.moveTo(cx, 0);
    for (let y = 20; y <= size; y += 20) {
      cx += (Math.random() - 0.5) * 11;
      ctx.lineTo(cx, y);
    }
    ctx.stroke();
  }

  // Polished rubber/oil tire wear tracks centered in the right-hand travel lanes (±3.6m -> x≈141 & x≈371)
  const trackXs = [110, 340];
  for (const tx of trackXs) {
    const tGrad = ctx.createLinearGradient(tx, 0, tx + 64, 0);
    tGrad.addColorStop(0, 'rgba(6, 8, 12, 0)');
    tGrad.addColorStop(0.25, 'rgba(6, 8, 12, 0.34)');
    tGrad.addColorStop(0.5, 'rgba(10, 12, 16, 0.48)');
    tGrad.addColorStop(0.75, 'rgba(6, 8, 12, 0.34)');
    tGrad.addColorStop(1, 'rgba(6, 8, 12, 0)');
    ctx.fillStyle = tGrad;
    ctx.fillRect(tx, 0, 64, size);
  }

  // Concrete gutter shadow & cast-iron storm drain grates along curbs
  ctx.fillStyle = 'rgba(5, 6, 8, 0.58)';
  ctx.fillRect(0, 0, 14, size);
  ctx.fillRect(size - 14, 0, 14, size);

  [120, 340].forEach((gy, gi) => {
    const gx = gi === 0 ? 22 : size - 42;
    ctx.fillStyle = '#0c0e12';
    ctx.fillRect(gx, gy, 20, 48);
    ctx.fillStyle = '#2d333d';
    for (let bar = gy + 4; bar < gy + 46; bar += 6) {
      ctx.fillRect(gx + 2, bar, 16, 2.5);
    }
  });

  // Outer white thermoplastic edge lines + shoulder bike/parking lane dashes
  ctx.fillStyle = '#c5cdd6';
  ctx.fillRect(14, 0, 7, size);
  ctx.fillRect(size - 21, 0, 7, size);

  ctx.fillStyle = 'rgba(204, 212, 222, 0.58)';
  for (let y = 16; y < size; y += 64) {
    ctx.fillRect(72, y, 4, 30);
    ctx.fillRect(size - 76, y, 4, 30);
  }

  // Painted directional lane arrows aligned strictly with right-hand traffic:
  // West / South side lane (x=141 -> -3.6m): arrow points DOWN (+Y canvas -> +Z South / +X East)
  ctx.fillStyle = 'rgba(220, 228, 236, 0.72)';
  ctx.fillRect(137, 212, 8, 34);
  ctx.beginPath();
  ctx.moveTo(141, 272);
  ctx.lineTo(155, 244);
  ctx.lineTo(127, 244);
  ctx.closePath();
  ctx.fill();

  // East / North side lane (x=371 -> +3.6m): arrow points UP (-Y canvas -> -Z North / -X West)
  ctx.fillRect(367, 246, 8, 34);
  ctx.beginPath();
  ctx.moveTo(371, 220);
  ctx.lineTo(385, 248);
  ctx.lineTo(357, 248);
  ctx.closePath();
  ctx.fill();

  // Double yellow center line
  ctx.fillStyle = '#d99e26';
  ctx.fillRect(size / 2 - 11, 0, 7, size);
  ctx.fillRect(size / 2 + 4, 0, 7, size);

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createAsphaltBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#7e7e7e';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 28000; i++) {
    const v = 58 + Math.floor(Math.random() * 140);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  // Subtle crack groove relief
  ctx.strokeStyle = 'rgba(32, 32, 32, 0.55)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < 4; c++) {
    ctx.beginPath();
    let cx = 64 + c * 116;
    ctx.moveTo(cx, 0);
    for (let y = 32; y <= size; y += 32) {
      cx += (Math.random() - 0.5) * 16;
      ctx.lineTo(cx, y);
    }
    ctx.stroke();
  }

  return finalizeLinearTexture(canvas, anisotropy, 4, 4);
}

function createCarbonFiberTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#121419';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      ctx.fillStyle = alt ? '#232730' : '#0d0f13';
      ctx.fillRect(x, y, 7, 4);
      ctx.fillStyle = alt ? '#171a21' : '#2a2f3a';
      ctx.fillRect(x, y + 4, 4, 4);
    }
  }

  return finalizeColorTexture(canvas, anisotropy, 6, 6);
}

function createTireTreadTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#14161a';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#090a0d';
  for (let y = 0; y < size; y += 16) {
    // Circumferential rain grooves
    ctx.fillRect(28, 0, 7, size);
    ctx.fillRect(60, 0, 8, size);
    ctx.fillRect(93, 0, 7, size);

    // Angled directional sipes
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(28, y + 6);
    ctx.lineTo(28, y + 10);
    ctx.lineTo(0, y + 4);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.lineTo(100, y + 6);
    ctx.lineTo(100, y + 10);
    ctx.lineTo(128, y + 4);
    ctx.fill();
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 6);
}

function createPaintFlakeBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4500; i++) {
    const v = 112 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1, 1);
  }

  return finalizeLinearTexture(canvas, anisotropy, 8, 8);
}

function createHeadlightBeamTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size * 0.5, size * 0.1, 4, size * 0.5, size * 0.55, size * 0.55);
  grad.addColorStop(0, 'rgba(255, 248, 224, 0.62)');
  grad.addColorStop(0.45, 'rgba(255, 240, 195, 0.24)');
  grad.addColorStop(1, 'rgba(255, 235, 180, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createIntersectionTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1e23';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 16 + Math.floor(Math.random() * 30);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle curved turning tire scuffs across intersection
  ctx.strokeStyle = 'rgba(7, 9, 12, 0.32)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(0, 0, 320, 0.1, Math.PI * 0.44);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size, size, 320, Math.PI + 0.1, Math.PI * 1.44);
  ctx.stroke();

  // Cast-iron utility manhole covers
  [
    [size / 2, size / 2, 19],
    [size * 0.34, size * 0.65, 13],
  ].forEach(([mx, my, mr]) => {
    ctx.fillStyle = '#13161b';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#363d48';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(70,78,90,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 0.6, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Stop bars & weathered Zebra crosswalk stripes on all 4 edges
  ctx.fillStyle = '#c5cdd6';
  ctx.fillRect(16, 4, size - 32, 7);
  ctx.fillRect(16, size - 11, size - 32, 7);
  ctx.fillRect(4, 16, 7, size - 32);
  ctx.fillRect(size - 11, 16, 7, size - 32);

  const stripeCount = 9;
  const spacing = size / (stripeCount + 1);
  for (let i = 1; i <= stripeCount; i++) {
    const pos = i * spacing - 11;
    ctx.fillRect(pos, 22, 22, 52);
    ctx.fillRect(pos, size - 74, 22, 52);
    ctx.fillRect(22, pos, 52, 22);
    ctx.fillRect(size - 74, pos, 52, 22);
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createSidewalkTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#7b7f84';
  ctx.fillRect(0, 0, size, size);

  // Subtle slab-to-slab poured concrete tonal variation
  const tile = size / 4;
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const shade = 114 + (((gx * 7 + gy * 13) % 5) - 2) * 4;
      ctx.fillStyle = `rgb(${shade},${shade},${shade - 2})`;
      ctx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);
    }
  }

  // Fine concrete sand & aggregate speckle
  for (let i = 0; i < 12000; i++) {
    const v = 90 + Math.floor(Math.random() * 44);
    ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  // Realistic recessed expansion joints with faint grime edges
  for (let i = 0; i <= 4; i++) {
    const p = i * tile;
    ctx.strokeStyle = 'rgba(20, 22, 26, 0.25)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(24, 26, 30, 0.68)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, anisotropy, 4, 4);
}

function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3b582d';
  ctx.fillRect(0, 0, size, size);

  // Soft natural soil & moisture mottled patches
  for (let i = 0; i < 42; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const r = 18 + Math.random() * 44;
    const grad = ctx.createRadialGradient(px, py, 2, px, py, r);
    grad.addColorStop(0, i % 3 === 0 ? 'rgba(84, 72, 42, 0.26)' : 'rgba(34, 62, 26, 0.28)');
    grad.addColorStop(1, 'rgba(34, 62, 26, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }

  // Dense multi-hue grass blades & sun-cured dry flecks
  for (let i = 0; i < 20000; i++) {
    const dry = i % 11 === 0;
    const g = dry ? 96 + Math.floor(Math.random() * 28) : 64 + Math.floor(Math.random() * 48);
    const r = dry ? 102 + Math.floor(Math.random() * 30) : 36 + Math.floor(Math.random() * 32);
    const b = 22 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, i % 4 === 0 ? 4 : 2);
  }

  return finalizeColorTexture(canvas, anisotropy, 14, 14);
}

function createSandTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b49b72';
  ctx.fillRect(0, 0, size, size);

  // Wind-swept sand ripple bands
  for (let y = 0; y < size; y += 6) {
    const wave = Math.sin((y / size) * Math.PI * 12) * 8;
    ctx.fillStyle = y % 12 === 0 ? 'rgba(255, 240, 205, 0.08)' : 'rgba(92, 74, 48, 0.08)';
    ctx.fillRect(0, y + wave * 0.2, size, 3);
  }

  for (let i = 0; i < 16000; i++) {
    const base = 158 + Math.floor(Math.random() * 38);
    ctx.fillStyle = `rgb(${base},${base - 20},${base - 52})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  // Tiny sea shell & pebble specks
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 238, 224, 0.55)' : 'rgba(110, 92, 68, 0.45)';
    ctx.fillRect(Math.random() * size, Math.random() * size, 3, 2);
  }

  return finalizeColorTexture(canvas, anisotropy, 18, 18);
}

function createFabricTexture(
  anisotropy: number,
  isDenim: boolean,
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d4d4d8';
  ctx.fillRect(0, 0, size, size);

  if (isDenim) {
    // Diagonal denim twill weave
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const diag = ((x + y) / 2) % 4;
        const v = diag === 0 ? 190 : diag === 1 ? 228 : 208;
        ctx.fillStyle = `rgb(${v},${v},${v + 6})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  } else {
    // Fine cotton / ribbed knit weave
    for (let x = 0; x < size; x += 2) {
      const v = x % 4 === 0 ? 226 : 204;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, 0, 1, size);
    }
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.04)';
      ctx.fillRect(0, y, size, 1);
    }
  }

  return finalizeColorTexture(canvas, anisotropy, 4, 4);
}

function createBrakeRotorTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9aa3af';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  // Brushed concentric metal rings
  for (let r = 36; r < 120; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(30,36,44,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cross-drilled ventilation holes
  ctx.fillStyle = '#1f242c';
  for (let a = 0; a < 18; a++) {
    const baseAngle = (a / 18) * Math.PI * 2;
    for (let ring = 0; ring < 3; ring++) {
      const rad = 54 + ring * 21;
      const ang = baseAngle + ring * 0.09;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createFaceBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Micro skin pores and organic surface grain
  for (let i = 0; i < 9500; i++) {
    const v = 104 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
  }

  // Subtle forehead & cheek expression micro-lines
  ctx.strokeStyle = 'rgba(105,105,105,0.22)';
  ctx.lineWidth = 1;
  for (let y = 78; y <= 94; y += 6) {
    ctx.beginPath();
    ctx.moveTo(86, y);
    ctx.quadraticCurveTo(128, y - 3, 170, y);
    ctx.stroke();
  }

  return finalizeLinearTexture(canvas, anisotropy, 1, 1);
}

function createPalmBarkTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6c513a';
  ctx.fillRect(0, 0, w, h);

  // Horizontal fibrous palm leaf-scar rings
  for (let y = 0; y < h; y += 10) {
    ctx.fillStyle = 'rgba(28, 18, 10, 0.45)';
    ctx.fillRect(0, y, w, 3);
    ctx.fillStyle = 'rgba(148, 118, 86, 0.3)';
    ctx.fillRect(0, y + 3, w, 2);
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(25,16,9,0.18)' : 'rgba(165,134,98,0.14)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 5);
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 5);
}

function createBuildingFacadePair(
  style: 'glass' | 'stucco' | 'brick' | 'modern',
  baseHex: string,
  anisotropy: number,
): { color: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const w = 512;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = w;
  rCanvas.height = h;
  const rCtx = rCanvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  rCtx.fillStyle = style === 'glass' ? '#626262' : '#e4e4e4';
  rCtx.fillRect(0, 0, w, h);

  // Subtle architectural stone/concrete micro-grain & weathering
  for (let i = 0; i < 9500; i++) {
    const px = Math.random() * w;
    const py = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.065)';
    ctx.fillRect(px, py, 3, 3);
  }

  if (style === 'brick') {
    for (let y = 0; y < h; y += 14) {
      const rowOff = ((y / 14) % 2) * 16;
      for (let x = -16; x < w; x += 32) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,205,175,0.06)' : 'rgba(20,8,6,0.12)';
        ctx.fillRect(x + rowOff + 1, y + 1, 30, 12);
      }
      ctx.fillStyle = 'rgba(28, 16, 12, 0.34)';
      ctx.fillRect(0, y, w, 2);
    }
  } else if (style === 'modern' || style === 'stucco') {
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(0, y + 3, w, 2);
    }
  }

  const cols = style === 'glass' ? 8 : 6;
  const rows = style === 'glass' ? 18 : 14;
  const padX = style === 'glass' ? 8 : 20;
  const padY = style === 'glass' ? 12 : 22;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    // Ground-floor luxury lobby / storefront arcade
    if (r === rows - 1) {
      ctx.fillStyle = '#11151c';
      ctx.fillRect(0, r * cellH, w, cellH);
      rCtx.fillStyle = '#4e4e4e';
      rCtx.fillRect(0, r * cellH, w, cellH);
      for (let sc = 0; sc < 4; sc++) {
        const sx = sc * (w / 4) + 12;
        const sw = w / 4 - 24;
        const grad = ctx.createLinearGradient(sx, r * cellH + 10, sx, (r + 1) * cellH - 8);
        grad.addColorStop(0, '#d8eefc');
        grad.addColorStop(0.42, '#6992ae');
        grad.addColorStop(1, '#1d2b3a');
        ctx.fillStyle = grad;
        ctx.fillRect(sx, r * cellH + 12, sw, cellH - 20);
        rCtx.fillStyle = '#121212';
        rCtx.fillRect(sx, r * cellH + 12, sw, cellH - 20);
        // Warm recessed interior ceiling downlights + lobby columns
        ctx.fillStyle = 'rgba(255, 224, 158, 0.62)';
        ctx.fillRect(sx + 6, r * cellH + 16, sw - 12, 7);
        ctx.fillStyle = 'rgba(15, 20, 28, 0.65)';
        ctx.fillRect(sx + sw * 0.5 - 2, r * cellH + 12, 4, cellH - 20);
      }
      continue;
    }

    // Horizontal architectural spandrel beam & shadow ledge
    ctx.fillStyle = style === 'glass' ? '#17212d' : 'rgba(0,0,0,0.34)';
    ctx.fillRect(0, r * cellH, w, style === 'glass' ? 10 : 7);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(0, r * cellH + (style === 'glass' ? 10 : 7), w, 2);

    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + padX * 0.5;
      const wy = r * cellH + padY * 0.5;
      const ww = cellW - padX;
      const wh = cellH - padY;

      // Recessed dark window frame + exterior stone/aluminum sill
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
      if (style !== 'glass') {
        ctx.fillStyle = 'rgba(224,230,238,0.34)';
        ctx.fillRect(wx - 4, wy + wh + 2, ww + 8, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(wx - 3, wy + wh + 6, 4, 10);
        ctx.fillRect(wx + ww - 1, wy + wh + 6, 4, 10);
      }

      const litRoll = Math.random();
      const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (litRoll > 0.72) {
        grad.addColorStop(0, '#fff4cf');
        grad.addColorStop(0.58, '#e3ad54');
        grad.addColorStop(1, '#7c5320');
      } else if (litRoll > 0.52) {
        grad.addColorStop(0, '#d5ecfb');
        grad.addColorStop(0.55, '#6c97b5');
        grad.addColorStop(1, '#26394c');
      } else {
        grad.addColorStop(0, style === 'glass' ? '#5e88ad' : '#2e4154');
        grad.addColorStop(1, '#14202c');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // Sharp specular mirror roughness on glazing
      rCtx.fillStyle = style === 'glass' ? '#101010' : '#1e1e1e';
      rCtx.fillRect(wx, wy, ww, wh);

      // Office ceiling fluorescent strip & desk/partition silhouettes inside glass towers
      if (style === 'glass' && litRoll > 0.44) {
        ctx.fillStyle = 'rgba(255, 248, 224, 0.42)';
        ctx.fillRect(wx + 5, wy + 4, ww - 10, 3);
        ctx.fillStyle = 'rgba(12, 18, 28, 0.35)';
        ctx.fillRect(wx + 4, wy + wh * 0.68, ww * 0.44, wh * 0.28);
      }

      // Interior drapery / venetian blind depth
      if (litRoll > 0.45 && Math.random() > 0.35) {
        ctx.fillStyle = 'rgba(15, 22, 30, 0.24)';
        const blindH = wh * (0.24 + Math.random() * 0.42);
        for (let by = wy + 3; by < wy + blindH; by += 5) {
          ctx.fillRect(wx + 2, by, ww - 4, 2);
        }
      } else if (litRoll > 0.68 && Math.random() > 0.5) {
        ctx.fillStyle = 'rgba(28, 22, 18, 0.36)';
        ctx.fillRect(wx + 2, wy + 2, ww * 0.26, wh - 4);
      }

      // Diagonal glass sky reflection sheen + central aluminum mullion
      ctx.fillStyle = 'rgba(255,255,255,0.17)';
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + ww * 0.55, wy);
      ctx.lineTo(wx + ww * 0.18, wy + wh);
      ctx.lineTo(wx, wy + wh);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(14, 18, 26, 0.64)';
      ctx.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
      rCtx.fillStyle = '#888888';
      rCtx.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
      if (style === 'glass') {
        ctx.fillRect(wx, wy + wh * 0.5 - 1, ww, 2);
        rCtx.fillRect(wx, wy + wh * 0.5 - 1, ww, 2);
      }
    }
  }

  return {
    color: finalizeColorTexture(canvas, anisotropy, 1, 1),
    roughness: finalizeLinearTexture(rCanvas, anisotropy, 1, 1),
  };
}

function createWaterRippleTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#146285';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 16 + Math.random() * 36;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(140, 220, 245, 0.16)' : 'rgba(10, 45, 70, 0.18)';
    ctx.fillRect(x, y, w, 3);
  }

  return finalizeColorTexture(canvas, anisotropy, 24, 24);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPoliceDoorTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 256);

  // Gloss navy rocker stripe + gold pinstripe
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 198, 512, 42);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 190, 512, 8);

  // LSPD Shield Crest
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.moveTo(86, 40);
  ctx.lineTo(162, 40);
  ctx.lineTo(162, 114);
  ctx.lineTo(124, 152);
  ctx.lineTo(86, 114);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#eab308';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 124, 92);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 72px Oswald, Impact, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LSPD', 188, 86);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('OBEY & SURVIVE', 188, 144);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('UNIT 408 · EMERGENCY 911', 26, 220);

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createLicensePlateTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 14;
  ctx.strokeRect(8, 8, 496, 240);

  // Corner mounting bolts + top-right registration sticker
  ctx.fillStyle = '#64748b';
  [
    [34, 34],
    [478, 34],
    [34, 222],
    [478, 222],
  ].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(408, 26, 56, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEP', 436, 48);

  ctx.fillStyle = '#1d4ed8';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('SAN ANDREAS', 256, 62);

  // Subtle stamped shadow under plate number
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.font = 'bold 96px monospace';
  ctx.fillText('5LOS420', 259, 178);
  ctx.fillStyle = '#0f172a';
  ctx.fillText('5LOS420', 256, 174);

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createHelipadTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(74, 62, 26, 132);
  ctx.fillRect(156, 62, 26, 132);
  ctx.fillRect(74, 115, 108, 26);

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createShopSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px Oswald, Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 52);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(subtitle, 256, 94);

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createHighwayGantryTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f5132';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(24, 24, 60, 56);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(24, 24, 60, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('5', 54, 64);

  ctx.textAlign = 'left';
  ctx.font = 'bold 34px Oswald, Impact, sans-serif';
  ctx.fillText('DEL PERRO FWY  ·  VINEWOOD', 104, 48);
  ctx.fillStyle = '#d1fae5';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('DOWNTOWN LOS SANTOS  |  VESPUCCI BEACH', 104, 90);

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

function createRunwayTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#252930';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle poured concrete runway slab expansion seams
  ctx.strokeStyle = 'rgba(10,12,15,0.34)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 64; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  for (let i = 0; i < 8500; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.055)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Edge lines
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(16, 0, 10, 512);
  ctx.fillRect(486, 0, 10, 512);

  // Dashed center line
  ctx.fillStyle = '#f8fafc';
  for (let y = 24; y < 512; y += 96) {
    ctx.fillRect(249, y, 14, 58);
  }

  // Layered tire touchdown skid marks
  for (let s = 0; s < 14; s++) {
    const lx = 152 + ((s * 17) % 62);
    const rx = 286 + ((s * 19) % 62);
    const sy = 40 + ((s * 43) % 180);
    const sh = 140 + ((s * 31) % 180);
    ctx.fillStyle = 'rgba(10,12,16,0.22)';
    ctx.fillRect(lx, sy, 6, sh);
    ctx.fillRect(rx, sy + 18, 6, sh);
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 14);
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const asphalt = createAsphaltTexture(anisotropy);
  const asphaltBump = createAsphaltBumpTexture(anisotropy);
  const intersection = createIntersectionTexture(anisotropy);
  const sidewalk = createSidewalkTexture(anisotropy);
  const grass = createGrassTexture(anisotropy);
  const sand = createSandTexture(anisotropy);
  const waterNormal = createWaterRippleTexture(anisotropy);
  const contactShadow = createContactShadowTexture();
  const policeDoor = createPoliceDoorTexture(anisotropy);
  const licensePlate = createLicensePlateTexture(anisotropy);
  const helipad = createHelipadTexture(anisotropy);
  const lsCustomsSign = createShopSignTexture(
    'LOS SANTOS CUSTOMS',
    'REPAIR · RESPRAY · PERFORMANCE',
    '#0e1726',
    '#22d3ee',
    anisotropy,
  );
  const ammuNationSign = createShopSignTexture(
    'AMMU-NATION',
    'PROTECTING YOUR RIGHTS',
    '#261010',
    '#ef4444',
    anisotropy,
  );
  const suburbanSign = createShopSignTexture(
    'SUBURBAN',
    'DESIGNER CLOTHING · STREETWEAR',
    '#151324',
    '#c084fc',
    anisotropy,
  );
  const barberSign = createShopSignTexture(
    'HERR KUTZ',
    'BARBER SHOP · CUTS & SHAVES',
    '#141e26',
    '#fb7185',
    anisotropy,
  );
  const policePrecinctSign = createShopSignTexture(
    'LOS SANTOS POLICE',
    'MISSION ROW PRECINCT · LSPD',
    '#0b1628',
    '#38bdf8',
    anisotropy,
  );
  const mazeBankSign = createShopSignTexture(
    'MAZE BANK',
    'FINANCIAL CENTER · HELIPAD ELEVATOR',
    '#1f0909',
    '#ef4444',
    anisotropy,
  );
  const villageStoreSign = createShopSignTexture(
    'HARMONY GENERAL',
    'COUNTRY MARKET · VILLAGE HARDWARE',
    '#1f1911',
    '#f59e0b',
    anisotropy,
  );
  const runwaySurface = createRunwayTexture(anisotropy);
  const highwayGantry = createHighwayGantryTexture(anisotropy);
  const liquorSign = createShopSignTexture(
    'ACE LIQUOR',
    'HARMONY VILLAGE · TREVOR PHILIPS ENT.',
    '#1f140d',
    '#f59e0b',
    anisotropy,
  );
  const carbonFiber = createCarbonFiberTexture(anisotropy);
  const tireTread = createTireTreadTexture(anisotropy);
  const paintFlakeBump = createPaintFlakeBumpTexture(anisotropy);
  const headlightBeam = createHeadlightBeamTexture();
  const fabricCotton = createFabricTexture(anisotropy, false);
  const fabricDenim = createFabricTexture(anisotropy, true);
  const brakeRotor = createBrakeRotorTexture(anisotropy);
  const faceBump = createFaceBumpTexture(anisotropy);
  const palmBark = createPalmBarkTexture(anisotropy);

  const facadePairs = [
    createBuildingFacadePair('glass', '#394b59', anisotropy),
    createBuildingFacadePair('glass', '#4f5d6b', anisotropy),
    createBuildingFacadePair('stucco', '#c9b396', anisotropy),
    createBuildingFacadePair('brick', '#8f5246', anisotropy),
    createBuildingFacadePair('modern', '#c5c7c9', anisotropy),
    createBuildingFacadePair('stucco', '#b59d82', anisotropy),
  ];
  const buildingFacades = facadePairs.map((p) => p.color);
  const buildingFacadeRoughness = facadePairs.map((p) => p.roughness);

  return {
    asphalt,
    asphaltBump,
    intersection,
    sidewalk,
    grass,
    sand,
    waterNormal,
    buildingFacades,
    buildingFacadeRoughness,
    contactShadow,
    policeDoor,
    licensePlate,
    helipad,
    lsCustomsSign,
    ammuNationSign,
    suburbanSign,
    barberSign,
    policePrecinctSign,
    mazeBankSign,
    runwaySurface,
    villageStoreSign,
    highwayGantry,
    liquorSign,
    carbonFiber,
    tireTread,
    paintFlakeBump,
    headlightBeam,
    fabricCotton,
    fabricDenim,
    brakeRotor,
    faceBump,
    palmBark,
    dispose: () => {
      asphalt.dispose();
      asphaltBump.dispose();
      intersection.dispose();
      sidewalk.dispose();
      grass.dispose();
      sand.dispose();
      waterNormal.dispose();
      contactShadow.dispose();
      policeDoor.dispose();
      licensePlate.dispose();
      helipad.dispose();
      lsCustomsSign.dispose();
      ammuNationSign.dispose();
      suburbanSign.dispose();
      barberSign.dispose();
      policePrecinctSign.dispose();
      mazeBankSign.dispose();
      runwaySurface.dispose();
      villageStoreSign.dispose();
      highwayGantry.dispose();
      liquorSign.dispose();
      carbonFiber.dispose();
      tireTread.dispose();
      paintFlakeBump.dispose();
      headlightBeam.dispose();
      fabricCotton.dispose();
      fabricDenim.dispose();
      brakeRotor.dispose();
      faceBump.dispose();
      palmBark.dispose();
      buildingFacades.forEach((t) => t.dispose());
      buildingFacadeRoughness.forEach((t) => t.dispose());
    },
  };
}
