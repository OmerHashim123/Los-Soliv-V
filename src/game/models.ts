import * as THREE from 'three';
import { createRealCarModel } from './realCars';
import { ProceduralTextureSet } from './textures';
import { ProtagonistId, REAL_CAR_KINDS, RealCarKind, VehicleKind, WeaponKind } from './types';

export interface CharacterRig {
  group: THREE.Group;
  shadow: THREE.Mesh;
  pelvisGroup: THREE.Group;
  torsoGroup: THREE.Group;
  torso: THREE.Mesh;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightAnkle: THREE.Group;
  weaponGroup: THREE.Group;
  weaponBarrel: THREE.Object3D;
  muzzleFlash: THREE.Object3D;
  setWeaponVisual: (w: WeaponKind) => void;
  setOutfit: (jacketHex: number, pantsHex: number, shoeHex?: number) => void;
  setHairStyle: (styleIdx: number, hairHex: number) => void;
}

export interface VehicleRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  paintMaterials: THREE.MeshPhysicalMaterial[];
  wheels: THREE.Group[];
  frontSteerPivots: THREE.Group[];
  brakeLights: THREE.MeshStandardMaterial;
  headLights: THREE.MeshStandardMaterial;
  policeRedBeacon?: THREE.MeshStandardMaterial;
  policeBlueBeacon?: THREE.MeshStandardMaterial;
  policeLight?: THREE.PointLight;
  mainRotor?: THREE.Group;
  tailRotor?: THREE.Group;
  turretPivot?: THREE.Group;
  cannonBarrel?: THREE.Group;
  headlightBeams?: THREE.Mesh[];
  exhaustFlames?: THREE.Mesh[];
}

export type WheelStyle =
  | 'sport'
  | 'gold'
  | 'dark'
  | 'white'
  | 'wire'
  | 'vintage'
  | 'offroad'
  | 'chromeCap';

const _sharedTireMat = new THREE.MeshStandardMaterial({
  color: 0x16181c,
  roughness: 0.86,
  metalness: 0.06,
});

const _sharedRimMat = new THREE.MeshPhysicalMaterial({
  color: 0xdce2ea,
  roughness: 0.14,
  metalness: 0.95,
  clearcoat: 0.85,
  clearcoatRoughness: 0.08,
  envMapIntensity: 1.45,
});

const _sharedGoldRimMat = new THREE.MeshPhysicalMaterial({
  color: 0xd9aa4c,
  roughness: 0.2,
  metalness: 0.92,
  clearcoat: 0.85,
  clearcoatRoughness: 0.1,
  envMapIntensity: 1.45,
});

const _sharedDarkRimMat = new THREE.MeshPhysicalMaterial({
  color: 0x242830,
  roughness: 0.24,
  metalness: 0.88,
  clearcoat: 0.8,
  clearcoatRoughness: 0.1,
  envMapIntensity: 1.35,
});

const _sharedWhiteRimMat = new THREE.MeshPhysicalMaterial({
  color: 0xf1f5f9,
  roughness: 0.24,
  metalness: 0.35,
  clearcoat: 0.9,
  clearcoatRoughness: 0.08,
});

const _sharedChromeMat = new THREE.MeshPhysicalMaterial({
  color: 0xeef3f8,
  roughness: 0.08,
  metalness: 0.98,
  clearcoat: 0.9,
  clearcoatRoughness: 0.04,
  envMapIntensity: 1.6,
});

const _sharedBrassMat = new THREE.MeshStandardMaterial({
  color: 0xd4a23a,
  roughness: 0.2,
  metalness: 0.92,
});

const _sharedDarkTrimMat = new THREE.MeshStandardMaterial({
  color: 0x171a20,
  roughness: 0.65,
  metalness: 0.25,
});

const _sharedCarbonMat = new THREE.MeshPhysicalMaterial({
  color: 0x1a1d24,
  roughness: 0.34,
  metalness: 0.35,
  clearcoat: 0.85,
  clearcoatRoughness: 0.15,
});

const _sharedWoodMat = new THREE.MeshStandardMaterial({
  color: 0x5c381c,
  roughness: 0.78,
  metalness: 0.04,
});

const _sharedBrakeDiscMat = new THREE.MeshStandardMaterial({
  color: 0xa6aeb8,
  roughness: 0.3,
  metalness: 0.88,
});

const _sharedCaliperMat = new THREE.MeshStandardMaterial({
  color: 0xdc2626,
  roughness: 0.28,
  metalness: 0.55,
});

const _sharedSeatDarkMat = new THREE.MeshStandardMaterial({
  color: 0x1b1d22,
  roughness: 0.78,
  metalness: 0.06,
});

const _sharedSeatTanMat = new THREE.MeshStandardMaterial({
  color: 0x7c4a26,
  roughness: 0.74,
  metalness: 0.06,
});

const _sharedDrlMat = new THREE.MeshStandardMaterial({
  color: 0xe0f2fe,
  emissive: 0xdbeafe,
  emissiveIntensity: 2.0,
  roughness: 0.1,
});

const _sharedLensGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0xe2e8f0,
  roughness: 0.05,
  metalness: 0.1,
  clearcoat: 1.0,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
});

const _tireMatCache = new WeakMap<ProceduralTextureSet, THREE.MeshStandardMaterial>();
const _carbonMatCache = new WeakMap<ProceduralTextureSet, THREE.MeshPhysicalMaterial>();
const _rotorMatCache = new WeakMap<ProceduralTextureSet, THREE.MeshStandardMaterial>();

export function getTireMaterial(textures?: ProceduralTextureSet): THREE.MeshStandardMaterial {
  if (!textures) return _sharedTireMat;
  let mat = _tireMatCache.get(textures);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: 0x1c1f24,
      map: textures.tireTread,
      bumpMap: textures.tireTread,
      bumpScale: 0.028,
      roughness: 0.84,
      metalness: 0.06,
    });
    _tireMatCache.set(textures, mat);
  }
  return mat;
}

export function getCarbonMaterial(textures?: ProceduralTextureSet): THREE.MeshPhysicalMaterial {
  if (!textures) return _sharedCarbonMat;
  let mat = _carbonMatCache.get(textures);
  if (!mat) {
    mat = new THREE.MeshPhysicalMaterial({
      color: 0x20242c,
      map: textures.carbonFiber,
      roughness: 0.32,
      metalness: 0.32,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    _carbonMatCache.set(textures, mat);
  }
  return mat;
}

function getBrakeRotorMaterial(textures?: ProceduralTextureSet): THREE.MeshStandardMaterial {
  if (!textures) return _sharedBrakeDiscMat;
  let mat = _rotorMatCache.get(textures);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: 0xbac2cc,
      map: textures.brakeRotor,
      bumpMap: textures.brakeRotor,
      bumpScale: 0.015,
      roughness: 0.26,
      metalness: 0.9,
    });
    _rotorMatCache.set(textures, mat);
  }
  return mat;
}

// ---------------------------------------------------------------------------
// SHARED STUDIO-GRADE AUTOMOTIVE SUB-ASSEMBLIES
// ---------------------------------------------------------------------------

export function createAutomotiveWheel(
  radius: number,
  width: number,
  style: WheelStyle = 'sport',
  textures?: ProceduralTextureSet,
): THREE.Group {
  const wg = new THREE.Group();
  const tireMat = getTireMaterial(textures);

  // Main tread cylinder (32-segment HD radial profile)
  const tread = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width * 0.84, style === 'vintage' ? 32 : 32),
    tireMat,
  );
  tread.rotation.z = Math.PI / 2;
  tread.castShadow = true;
  wg.add(tread);

  // Sculpted outer + inner tire sidewall shoulders for realistic curved rubber profile
  if (style !== 'vintage') {
    const sidewallR = radius * 0.82;
    const tubeR = radius * 0.165;
    [-width * 0.26, width * 0.26].forEach((ox) => {
      const shoulder = new THREE.Mesh(
        new THREE.TorusGeometry(sidewallR, tubeR, 10, 28),
        _sharedTireMat,
      );
      shoulder.rotation.y = Math.PI / 2;
      shoulder.scale.set(1, 1, 0.78);
      shoulder.position.x = ox;
      wg.add(shoulder);
    });
  }

  if (style === 'vintage') {
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.82, width * 0.22, 8, 24),
      _sharedWoodMat,
    );
    rimRing.rotation.y = Math.PI / 2;
    wg.add(rimRing);

    for (let s = 0; s < 8; s++) {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.013, radius * 1.66, 6),
        _sharedBrassMat,
      );
      spoke.rotation.x = (s / 8) * Math.PI;
      wg.add(spoke);
    }

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, width + 0.05, 12),
      _sharedBrassMat,
    );
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    return wg;
  }

  if (style === 'wire') {
    const outerBarrel = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.66, 0.028, 8, 20),
      _sharedChromeMat,
    );
    outerBarrel.rotation.y = Math.PI / 2;
    outerBarrel.position.x = width * 0.36;
    wg.add(outerBarrel);

    const innerDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, width * 0.72, 18),
      _sharedDarkTrimMat,
    );
    innerDisk.rotation.z = Math.PI / 2;
    wg.add(innerDisk);

    for (let s = 0; s < 10; s++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.025, radius * 1.26, 0.016),
        _sharedChromeMat,
      );
      spoke.rotation.x = (s / 10) * Math.PI;
      wg.add(spoke);
    }

    const spinner = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.09, radius * 0.36, radius * 0.075),
      _sharedChromeMat,
    );
    wg.add(spinner);
    return wg;
  }

  if (style === 'chromeCap') {
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.67, radius * 0.67, width * 0.94, 18),
      _sharedWhiteRimMat,
    );
    dish.rotation.z = Math.PI / 2;
    wg.add(dish);

    const beautyRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.63, 0.024, 8, 18),
      _sharedChromeMat,
    );
    beautyRing.rotation.y = Math.PI / 2;
    beautyRing.position.x = width * 0.42;
    wg.add(beautyRing);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.36, 14, 10),
      _sharedChromeMat,
    );
    cap.scale.set(0.42, 1, 1);
    cap.position.x = width * 0.36;
    wg.add(cap);
    return wg;
  }

  const rimMaterial =
    style === 'gold'
      ? _sharedGoldRimMat
      : style === 'dark'
        ? _sharedDarkRimMat
        : style === 'white'
          ? _sharedWhiteRimMat
          : _sharedRimMat;

  const rimScale = style === 'offroad' ? 0.56 : 0.67;

  // Deep recessed inner wheel barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * rimScale, radius * rimScale, width * 0.86, 18),
    _sharedDarkTrimMat,
  );
  barrel.rotation.z = Math.PI / 2;
  wg.add(barrel);

  // Polished metallic outer lip ring
  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(radius * rimScale, 0.026, 8, 22),
    rimMaterial,
  );
  lip.rotation.y = Math.PI / 2;
  lip.position.x = width * 0.4;
  wg.add(lip);

  const innerLip = lip.clone();
  innerLip.position.x = -width * 0.4;
  wg.add(innerLip);

  // Sculpted Y-spoke / Twin-5 alloy face
  const spokePairs = style === 'offroad' ? 5 : 5;
  for (let s = 0; s < spokePairs; s++) {
    const baseAngle = (s / spokePairs) * Math.PI * 2;
    [-0.14, 0.14].forEach((offsetAngle) => {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(
          0.036,
          radius * rimScale * 0.94,
          radius * (style === 'offroad' ? 0.13 : 0.068),
        ),
        rimMaterial,
      );
      const a = baseAngle + offsetAngle;
      spoke.position.set(
        width * 0.36,
        Math.cos(a) * radius * rimScale * 0.48,
        Math.sin(a) * radius * rimScale * 0.48,
      );
      spoke.rotation.x = -a;
      wg.add(spoke);
    });
  }

  // Cross-drilled ventilated brake rotor + Brembo-style caliper visible behind the spokes
  if (style !== 'offroad') {
    const rotorMat = getBrakeRotorMaterial(textures);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, width * 0.32, 20),
      rotorMat,
    );
    disc.rotation.z = Math.PI / 2;
    disc.position.x = width * 0.08;
    wg.add(disc);

    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.44, radius * 0.3, radius * 0.21),
      _sharedCaliperMat,
    );
    caliper.position.set(width * 0.12, radius * 0.24, radius * 0.25);
    wg.add(caliper);
  }

  // Center lock / 5-lug hub cap + precision lug bolts
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.17, radius * 0.19, 0.075, 16),
    rimMaterial,
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.x = width * 0.39;
  wg.add(hub);

  for (let l = 0; l < 5; l++) {
    const la = (l / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.022, radius * 0.022, 0.026, 6),
      _sharedChromeMat,
    );
    lug.rotation.z = Math.PI / 2;
    lug.position.set(
      width * 0.425,
      Math.cos(la) * radius * 0.125,
      Math.sin(la) * radius * 0.125,
    );
    wg.add(lug);
  }

  const centerEmblem = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.085, radius * 0.085, 0.084, 14),
    _sharedDarkTrimMat,
  );
  centerEmblem.rotation.z = Math.PI / 2;
  centerEmblem.position.x = width * 0.4;
  wg.add(centerEmblem);

  return wg;
}

/**
 * Tapered aerodynamic greenhouse cabin with raked windshield, rear fastback glass,
 * dark A/B/C pillars, and visible cockpit bucket seats + steering wheel!
 */
export interface SculptedCarShellOptions {
  noseTaper?: number;
  tailTaper?: number;
  cabinTumblehome?: number;
  beltBulge?: number;
  hoodCrown?: number;
  frontAxleZ?: number;
  rearAxleZ?: number;
  wheelRadius?: number;
  boxy?: boolean;
}

function samplePolygonYRange(
  pts: Array<[number, number]>,
  z: number,
): { yMin: number; yMax: number } {
  const ys: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [z1, y1] = pts[i];
    const [z2, y2] = pts[(i + 1) % n];
    const dz = z2 - z1;
    if (Math.abs(dz) < 1e-5) {
      if (Math.abs(z - z1) < 1e-4) {
        ys.push(y1, y2);
      }
      continue;
    }
    if ((z >= z1 && z <= z2) || (z >= z2 && z <= z1)) {
      const t = (z - z1) / dz;
      ys.push(y1 + t * (y2 - y1));
    }
  }
  if (ys.length === 0) return { yMin: 0.25, yMax: 0.75 };
  let yMin = ys[0];
  let yMax = ys[0];
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] < yMin) yMin = ys[i];
    if (ys[i] > yMax) yMax = ys[i];
  }
  if (yMax - yMin < 0.05) yMax = yMin + 0.05;
  return { yMin, yMax };
}

/**
 * Procedural 3D lofted automotive coachwork shell with curved nose/tail planform,
 * lower rocker tuck-in, carved wheel-arch wells, fender hip flares, beltline shoulder crease,
 * hood/roof crown camber, and inward cabin tumblehome.
 */
export function createSculptedCarShellGeometry(
  pts: Array<[number, number]>,
  width: number,
  options: SculptedCarShellOptions = {},
): THREE.BufferGeometry {
  const halfW = width * 0.5;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let minBodyY = Infinity;
  for (const [pz, py] of pts) {
    if (pz < minZ) minZ = pz;
    if (pz > maxZ) maxZ = pz;
    if (py < minBodyY) minBodyY = py;
  }
  const totalLen = Math.max(0.5, maxZ - minZ);
  const noseTaper = options.noseTaper ?? (options.boxy ? 0.94 : 0.82);
  const tailTaper = options.tailTaper ?? (options.boxy ? 0.96 : 0.89);
  const tumblehome = options.cabinTumblehome ?? (options.boxy ? 0.91 : 0.79);
  const beltBulge = options.beltBulge ?? (options.boxy ? 1.01 : 1.045);
  const hoodCrown = options.hoodCrown ?? (options.boxy ? 0.025 : 0.048);
  const frontAxleZ = options.frontAxleZ ?? minZ + totalLen * 0.8;
  const rearAxleZ = options.rearAxleZ ?? minZ + totalLen * 0.2;
  const wheelR = options.wheelRadius ?? 0.36;

  // Collect smooth longitudinal Z stations + polygon keypoints + wheel arch stations (HD 48 stations)
  const rawZs: number[] = [];
  const uniformCount = 48;
  for (let i = 0; i <= uniformCount; i++) {
    rawZs.push(minZ + (i / uniformCount) * totalLen);
  }
  for (const [pz] of pts) {
    rawZs.push(THREE.MathUtils.clamp(pz, minZ, maxZ));
  }
  const archHalf = wheelR + 0.085;
  [frontAxleZ, rearAxleZ].forEach((az) => {
    for (let s = -5; s <= 5; s++) {
      rawZs.push(THREE.MathUtils.clamp(az + (s / 5) * archHalf, minZ + 0.04, maxZ - 0.04));
    }
  });
  rawZs.sort((a, b) => a - b);

  const zStations: number[] = [];
  for (const z of rawZs) {
    if (zStations.length === 0 || z - zStations[zStations.length - 1] > 0.012) {
      zStations.push(z);
    }
  }
  if (zStations[zStations.length - 1] < maxZ - 0.005) {
    zStations.push(maxZ);
  }

  // Build loft station descriptors (including rounded nose & tail endcaps)
  interface LoftStation {
    z: number;
    yMin: number;
    yMax: number;
    capScale: number;
    yCenterShift: number;
  }
  const stations: LoftStation[] = [];
  const firstRange = samplePolygonYRange(pts, zStations[0]);
  const firstMidY = (firstRange.yMin + firstRange.yMax) * 0.5;
  stations.push({
    z: zStations[0] - (options.boxy ? 0.035 : 0.075),
    yMin: firstMidY - 0.01,
    yMax: firstMidY + 0.01,
    capScale: 0.01,
    yCenterShift: 0,
  });
  stations.push({
    z: zStations[0] - (options.boxy ? 0.018 : 0.04),
    yMin: firstMidY - (firstMidY - firstRange.yMin) * 0.72,
    yMax: firstMidY + (firstRange.yMax - firstMidY) * 0.72,
    capScale: 0.78,
    yCenterShift: 0,
  });

  for (const z of zStations) {
    const r = samplePolygonYRange(pts, z);
    stations.push({ z, yMin: r.yMin, yMax: r.yMax, capScale: 1.0, yCenterShift: 0 });
  }

  const lastRange = samplePolygonYRange(pts, zStations[zStations.length - 1]);
  const lastMidY = (lastRange.yMin + lastRange.yMax) * 0.5;
  stations.push({
    z: zStations[zStations.length - 1] + (options.boxy ? 0.02 : 0.048),
    yMin: lastMidY - (lastMidY - lastRange.yMin) * 0.7,
    yMax: lastMidY + (lastRange.yMax - lastMidY) * 0.7,
    capScale: 0.74,
    yCenterShift: 0,
  });
  stations.push({
    z: zStations[zStations.length - 1] + (options.boxy ? 0.04 : 0.09),
    yMin: lastMidY - 0.01,
    yMax: lastMidY + 0.01,
    capScale: 0.01,
    yCenterShift: 0,
  });

  // 21-point HD perimeter ring: sculpted rocker sills, fender hip bevels, beltline & roof crown
  const ringProfile: Array<[number, number]> = [
    [0.0, 0.0],
    [0.72, 0.0],
    [0.86, 0.05],
    [0.95, 0.14],
    [0.99, 0.28],
    [1.0, 0.44],
    [0.98, 0.59],
    [0.92, 0.73],
    [0.82, 0.86],
    [0.64, 0.96],
    [0.0, 1.0],
    [-0.64, 0.96],
    [-0.82, 0.86],
    [-0.92, 0.73],
    [-0.98, 0.59],
    [-1.0, 0.44],
    [-0.99, 0.28],
    [-0.95, 0.14],
    [-0.86, 0.05],
    [-0.72, 0.0],
    [0.0, 0.0],
  ];
  const ringCount = ringProfile.length;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let si = 0; si < stations.length; si++) {
    const st = stations[si];
    const tZ = THREE.MathUtils.clamp((st.z - minZ) / totalLen, 0, 1);

    // Longitudinal curved planform width (tapered nose/tail + subtle haunch flare over axles)
    let planScale = 1.0;
    if (tZ > 0.72) {
      const u = (tZ - 0.72) / 0.28;
      const smoothU = u * u * (3 - 2 * u);
      planScale = THREE.MathUtils.lerp(1.0, noseTaper, smoothU);
    } else if (tZ < 0.2) {
      const u = (0.2 - tZ) / 0.2;
      const smoothU = u * u * (3 - 2 * u);
      planScale = THREE.MathUtils.lerp(1.0, tailTaper, smoothU);
    }

    const frontFlare = Math.exp(-Math.pow((st.z - frontAxleZ) / (wheelR * 1.4), 2));
    const rearFlare = Math.exp(-Math.pow((st.z - rearAxleZ) / (wheelR * 1.4), 2));
    const fenderFlare = 1.0 + (options.boxy ? 0.02 : 0.055) * Math.max(frontFlare, rearFlare);

    // Wheel-well circular arch height carve on outer bottom skirt
    let archCutY = 0;
    const dFront = Math.abs(st.z - frontAxleZ);
    const dRear = Math.abs(st.z - rearAxleZ);
    const archCutR = wheelR + 0.045;
    if (dFront < archCutR) {
      archCutY = Math.max(archCutY, minBodyY + 0.05 + Math.sqrt(Math.max(0, archCutR * archCutR - dFront * dFront)));
    }
    if (dRear < archCutR) {
      archCutY = Math.max(archCutY, minBodyY + 0.05 + Math.sqrt(Math.max(0, archCutR * archCutR - dRear * dRear)));
    }

    const bodyHeight = Math.max(0.04, st.yMax - st.yMin);
    const isTallCabin = st.yMax > 1.02;

    for (let ri = 0; ri < ringCount; ri++) {
      const [uX, vY] = ringProfile[ri];
      const absX = Math.abs(uX);

      // Beltline shoulder crease + upper cabin tumblehome taper
      let widthFactor = planScale * fenderFlare * st.capScale;
      if (vY >= 0.38 && vY <= 0.65) {
        widthFactor *= beltBulge;
      }
      if (vY > 0.65) {
        const upperT = (vY - 0.65) / 0.35;
        const targetTopScale = isTallCabin ? tumblehome : options.boxy ? 0.94 : 0.9;
        widthFactor *= THREE.MathUtils.lerp(1.0, targetTopScale, upperT);
      }

      const x = uX * halfW * widthFactor;
      const crownBoost = hoodCrown * st.capScale * Math.max(0, 1 - absX * absX) * (vY > 0.8 ? (vY - 0.8) / 0.2 : 0);
      let y = st.yMin + vY * bodyHeight + crownBoost;

      // Carve circular wheel-well cutout on outer bottom corners around front/rear axles
      if (archCutY > y && absX > 0.64 && vY < 0.35 && st.capScale > 0.95) {
        const wellBlend = THREE.MathUtils.clamp((absX - 0.64) / 0.25, 0, 1);
        y = THREE.MathUtils.lerp(y, Math.min(st.yMax - 0.1, archCutY), wellBlend);
      }

      positions.push(x, y, st.z);
      uvs.push(tZ, ri / (ringCount - 1));
    }
  }

  for (let si = 0; si < stations.length - 1; si++) {
    const rowA = si * ringCount;
    const rowB = (si + 1) * ringCount;
    for (let ri = 0; ri < ringCount - 1; ri++) {
      const a = rowA + ri;
      const b = rowB + ri;
      const c = rowB + ri + 1;
      const d = rowA + ri + 1;
      indices.push(a, d, c);
      indices.push(a, c, b);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Tapered aerodynamic greenhouse cabin with raked windshield, rear fastback glass,
 * dark A/B/C pillars, and visible cockpit bucket seats + steering wheel!
 */
export function createSculptedGreenhouse(
  width: number,
  height: number,
  length: number,
  yCenter: number,
  zCenter: number,
  isSupercar: boolean,
  glassMat: THREE.MeshPhysicalMaterial,
  carbonMat: THREE.Material,
  tanSeats = false,
): THREE.Group {
  const cabin = new THREE.Group();
  cabin.position.set(0, yCenter, zCenter);

  const halfL = length * 0.5;
  const roofHalfL = length * (isSupercar ? 0.28 : 0.34);

  const gPts: Array<[number, number]> = [
    [-halfL, -height * 0.45],
    [halfL, -height * 0.45],
    [roofHalfL + 0.04, height * 0.5],
    [-roofHalfL - 0.08, height * 0.5],
  ];

  const glassGeom = createSculptedCarShellGeometry(gPts, width + 0.06, {
    noseTaper: isSupercar ? 0.86 : 0.91,
    tailTaper: isSupercar ? 0.84 : 0.91,
    cabinTumblehome: isSupercar ? 0.74 : 0.81,
    beltBulge: 1.0,
    hoodCrown: 0.028,
    frontAxleZ: 99,
    rearAxleZ: -99,
  });

  const glassMesh = new THREE.Mesh(glassGeom, glassMat);
  cabin.add(glassMesh);

  // Glossy roof cap / panoramic glass panel
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.74, 0.038, roofHalfL * 1.9),
    carbonMat,
  );
  roofCap.position.set(0, height * 0.51, -0.02);
  cabin.add(roofCap);

  // Dark B-pillars tucked to match tapered glass sides
  [-width * 0.44, width * 0.44].forEach((px) => {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, height * 0.84, 0.11),
      _sharedDarkTrimMat,
    );
    pillar.position.set(px, 0.02, -0.06);
    pillar.rotation.z = px > 0 ? 0.18 : -0.18;
    cabin.add(pillar);
  });

  // Visible interior cockpit seats + headrests + steering wheel + dashboard cowl
  const seatMat = tanSeats ? _sharedSeatTanMat : _sharedSeatDarkMat;
  [-width * 0.24, width * 0.24].forEach((sx) => {
    const seatBack = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.24, height * 0.72, 0.09),
      seatMat,
    );
    seatBack.position.set(sx, -0.06, -0.18);
    seatBack.rotation.x = -0.22;
    cabin.add(seatBack);

    const headrest = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.14, 0.12, 0.07),
      seatMat,
    );
    headrest.position.set(sx, height * 0.34, -0.25);
    cabin.add(headrest);
  });

  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.86, 0.14, 0.28),
    _sharedDarkTrimMat,
  );
  dash.position.set(0, -height * 0.28, halfL * 0.42);
  cabin.add(dash);

  // Center infotainment screen + gauge cluster + center console tunnel
  const consoleStack = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.18, 0.18, 0.52),
    _sharedDarkTrimMat,
  );
  consoleStack.position.set(0, -height * 0.34, halfL * 0.08);
  cabin.add(consoleStack);

  const infoScreen = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.15, 0.08, 0.03),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.15,
    }),
  );
  infoScreen.position.set(0, -height * 0.18, halfL * 0.28);
  cabin.add(infoScreen);

  const gearKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.016, 0.09, 8),
    _sharedChromeMat,
  );
  gearKnob.position.set(0, -height * 0.22, halfL * 0.14);
  cabin.add(gearKnob);

  const steeringWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.018, 8, 16),
    _sharedDarkTrimMat,
  );
  steeringWheel.position.set(width * 0.24, -height * 0.14, halfL * 0.26);
  steeringWheel.rotation.x = -0.35;
  cabin.add(steeringWheel);

  // Sculpted steering hub + twin illuminated instrument cluster dials + interior mirror
  const swHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.032, 10),
    _sharedChromeMat,
  );
  swHub.rotation.x = Math.PI / 2 - 0.35;
  swHub.position.set(width * 0.24, -height * 0.14, halfL * 0.26);
  cabin.add(swHub);

  [-0.045, 0.045].forEach((gx) => {
    const gauge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.016, 12),
      _sharedDrlMat,
    );
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(width * 0.24 + gx, -height * 0.16, halfL * 0.37);
    cabin.add(gauge);
  });

  const rearViewMirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.045, 0.03),
    _sharedDarkTrimMat,
  );
  rearViewMirror.position.set(0, height * 0.34, halfL * 0.22);
  cabin.add(rearViewMirror);

  return cabin;
}

/**
 * High-realism automotive exterior trim: door panel creases, flush/chrome door handles,
 * windshield wiper arms, multi-slat radiator mesh, front plate, and dark inner wheel-well housings.
 */
export function createAerodynamicMirror(
  xPos: number,
  yPos: number,
  zPos: number,
  mat: THREE.Material,
): THREE.Group {
  const mg = new THREE.Group();
  const sign = xPos >= 0 ? 1 : -1;
  mg.position.set(xPos, yPos, zPos);

  const stalk = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.028, 0.045),
    _sharedDarkTrimMat,
  );
  stalk.position.set(-sign * 0.03, -0.015, 0.01);
  stalk.rotation.z = sign * 0.28;
  mg.add(stalk);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mat);
  cap.scale.set(1.35, 0.72, 1.05);
  cap.position.set(sign * 0.015, 0.01, 0);
  mg.add(cap);

  const mirrorFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.13, 0.068),
    _sharedChromeMat,
  );
  mirrorFace.rotation.y = Math.PI;
  mirrorFace.position.set(sign * 0.015, 0.01, -0.062);
  mg.add(mirrorFace);

  return mg;
}

export function createHollowExhaustTip(
  xPos: number,
  yPos: number,
  zPos: number,
  radius = 0.055,
  mat: THREE.Material = _sharedChromeMat,
): THREE.Group {
  const eg = new THREE.Group();
  eg.position.set(xPos, yPos, zPos);

  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.22, 14),
    mat,
  );
  outer.rotation.x = Math.PI / 2;
  eg.add(outer);

  const bore = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.74, radius * 0.74, 0.04, 12),
    _sharedDarkTrimMat,
  );
  bore.rotation.x = Math.PI / 2;
  bore.position.z = -0.1;
  eg.add(bore);

  return eg;
}

export function createCarExteriorDetails(
  parent: THREE.Group,
  bodyWidth: number,
  frontZ: number,
  rearZ: number,
  hoodY: number,
  wheelRadius: number,
  frontAxleZ: number,
  rearAxleZ: number,
  textures: ProceduralTextureSet,
  isClassic = false,
): void {
  const halfW = bodyWidth * 0.5 + 0.055;
  const handleMat = isClassic ? _sharedChromeMat : _sharedDarkTrimMat;

  // Flush / sculpted door handles + crisp panel seams on both flanks
  [-halfW, halfW].forEach((sx) => {
    const handle = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.016, 0.12, 4, 8),
      handleMat,
    );
    handle.rotation.x = Math.PI / 2;
    handle.position.set(sx, hoodY - 0.12, -0.26);
    parent.add(handle);

    const doorFrontSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.44, 0.014),
      _sharedDarkTrimMat,
    );
    doorFrontSeam.position.set(sx - (sx > 0 ? 0.008 : -0.008), hoodY - 0.24, 0.52);
    parent.add(doorFrontSeam);

    const doorRearSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.44, 0.014),
      _sharedDarkTrimMat,
    );
    doorRearSeam.position.set(sx - (sx > 0 ? 0.008 : -0.008), hoodY - 0.24, -0.58);
    parent.add(doorRearSeam);
  });

  // Twin windshield wiper blades near cowl
  [-0.24, 0.24].forEach((wx) => {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.022), _sharedDarkTrimMat);
    wiper.position.set(wx, hoodY + 0.03, 0.56);
    wiper.rotation.y = 0.12;
    parent.add(wiper);
  });

  // Dark inner wheel-well liners behind all 4 wheel arches so fenders never look hollow
  [frontAxleZ, rearAxleZ].forEach((az) => {
    [-halfW + 0.18, halfW - 0.18].forEach((wx) => {
      const liner = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius + 0.04, wheelRadius + 0.04, 0.24, 14),
        _sharedDarkTrimMat,
      );
      liner.rotation.z = Math.PI / 2;
      liner.position.set(wx, wheelRadius + 0.02, az);
      parent.add(liner);
    });
  });

  // Front lower intake mesh + horizontal radiator slats + front San Andreas plate
  const lowerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bodyWidth * 0.62, 0.12, 0.05),
    _sharedDarkTrimMat,
  );
  lowerMesh.position.set(0, 0.34, frontZ + 0.04);
  parent.add(lowerMesh);

  [-0.03, 0.03].forEach((sy) => {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(bodyWidth * 0.58, 0.015, 0.06),
      isClassic ? _sharedChromeMat : _sharedDarkTrimMat,
    );
    slat.position.set(0, 0.34 + sy, frontZ + 0.045);
    parent.add(slat);
  });

  // Flush fuel-filler cap on driver-side rear quarter + subtle shark-fin antenna + rear bumper reflectors
  const fuelCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.014, 14),
    isClassic ? _sharedChromeMat : _sharedDarkTrimMat,
  );
  fuelCap.rotation.z = Math.PI / 2;
  fuelCap.position.set(-halfW + 0.005, hoodY - 0.06, rearAxleZ - 0.12);
  parent.add(fuelCap);

  if (!isClassic) {
    const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.14, 4), _sharedDarkTrimMat);
    sharkFin.rotation.x = -0.35;
    sharkFin.scale.set(0.55, 1.0, 1.45);
    sharkFin.position.set(0, hoodY + 0.52, rearAxleZ + 0.26);
    parent.add(sharkFin);
  }

  [-bodyWidth * 0.34, bodyWidth * 0.34].forEach((rx) => {
    const reflector = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.038, 0.025),
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.45,
        roughness: 0.22,
      }),
    );
    reflector.position.set(rx, 0.31, rearZ - 0.06);
    parent.add(reflector);
  });

  const plateMat = new THREE.MeshBasicMaterial({ map: textures.licensePlate });
  const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.15), plateMat);
  frontPlate.position.set(0, 0.36, frontZ + 0.09);
  parent.add(frontPlate);
}

export function createCurvedWheelArches(
  parent: THREE.Group,
  axleX: number,
  frontZ: number,
  rearZ: number,
  wheelRadius: number,
  mat: THREE.Material,
  flared = false,
): void {
  const archR = wheelRadius + 0.07;
  const tube = flared ? 0.09 : 0.062;
  [frontZ, rearZ].forEach((fz) => {
    [-axleX, axleX].forEach((fx) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(archR, tube, 10, 22, Math.PI),
        mat,
      );
      arch.rotation.y = Math.PI / 2;
      arch.position.set(fx + (fx > 0 ? 0.03 : -0.03), wheelRadius + 0.03, fz);
      arch.scale.set(1, 0.92, flared ? 1.45 : 1.0);
      parent.add(arch);
    });
  });
}

export function createProjectorHeadlightPair(
  parent: THREE.Group,
  xOff: number,
  yPos: number,
  zPos: number,
  w: number,
  h: number,
  headLights: THREE.MeshStandardMaterial,
  round = false,
): void {
  [-xOff, xOff].forEach((hx) => {
    if (round) {
      const bucket = new THREE.Mesh(
        new THREE.CylinderGeometry(w * 0.56, w * 0.56, 0.06, 20),
        _sharedDarkTrimMat,
      );
      bucket.rotation.x = Math.PI / 2;
      bucket.position.set(hx, yPos, zPos - 0.01);
      parent.add(bucket);

      const chromeRing = new THREE.Mesh(
        new THREE.TorusGeometry(w * 0.48, 0.018, 8, 22),
        _sharedChromeMat,
      );
      chromeRing.position.set(hx, yPos, zPos + 0.025);
      parent.add(chromeRing);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(w * 0.36, 0.011, 6, 18),
        _sharedDrlMat,
      );
      halo.position.set(hx, yPos, zPos + 0.028);
      parent.add(halo);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(w * 0.34, 14, 12), headLights);
      bulb.scale.set(1, 1, 0.52);
      bulb.position.set(hx, yPos, zPos + 0.016);
      parent.add(bulb);
    } else {
      const bucket = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), _sharedDarkTrimMat);
      bucket.position.set(hx, yPos, zPos - 0.01);
      parent.add(bucket);

      // Dual bi-xenon projector lenses + outer halo ring
      [-w * 0.2, w * 0.14].forEach((px, idx) => {
        const proj = new THREE.Mesh(
          new THREE.SphereGeometry(h * (idx === 0 ? 0.36 : 0.28), 12, 10),
          headLights,
        );
        proj.scale.set(1, 1, 0.55);
        proj.position.set(hx + (hx > 0 ? px : -px), yPos + h * 0.04, zPos + 0.016);
        parent.add(proj);
      });

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(h * 0.35, 0.009, 6, 16),
        _sharedDrlMat,
      );
      halo.position.set(hx + (hx > 0 ? -w * 0.2 : w * 0.2), yPos + h * 0.04, zPos + 0.024);
      parent.add(halo);

      const drl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 0.17, 0.03), _sharedDrlMat);
      drl.position.set(hx, yPos - h * 0.36, zPos + 0.026);
      parent.add(drl);

      const lens = new THREE.Mesh(new THREE.BoxGeometry(w * 1.03, h * 1.03, 0.02), _sharedLensGlassMat);
      lens.position.set(hx, yPos, zPos + 0.034);
      parent.add(lens);
    }
  });
}

export function createLedTaillightPair(
  parent: THREE.Group,
  xOff: number,
  yPos: number,
  zPos: number,
  w: number,
  h: number,
  brakeLights: THREE.MeshStandardMaterial,
  round = false,
  dual = false,
): void {
  if (round) {
    const xs = dual ? [-xOff, -xOff + 0.22, xOff - 0.22, xOff] : [-xOff, xOff];
    xs.forEach((tx) => {
      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(w * 0.55, w * 0.55, 0.06, 18),
        _sharedDarkTrimMat,
      );
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(tx, yPos, zPos);
      parent.add(bezel);

      const glow = new THREE.Mesh(
        new THREE.CylinderGeometry(w * 0.44, w * 0.44, 0.075, 18),
        brakeLights,
      );
      glow.rotation.x = Math.PI / 2;
      glow.position.set(tx, yPos, zPos - 0.01);
      parent.add(glow);
    });
  } else {
    [-xOff, xOff].forEach((tx) => {
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.035, h + 0.035, 0.06), _sharedDarkTrimMat);
      bezel.position.set(tx, yPos, zPos + 0.01);
      parent.add(bezel);

      const ledTop = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, h * 0.36, 0.072), brakeLights);
      ledTop.position.set(tx, yPos + h * 0.16, zPos - 0.01);
      parent.add(ledTop);

      const ledBot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.22, 0.072), brakeLights);
      ledBot.position.set(tx, yPos - h * 0.18, zPos - 0.01);
      parent.add(ledBot);

      const revStrip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, h * 0.16, 0.075), _sharedDrlMat);
      revStrip.position.set(tx + (tx > 0 ? -w * 0.26 : w * 0.26), yPos - h * 0.02, zPos - 0.012);
      parent.add(revStrip);
    });
  }
}

export function createAeroTrim(
  parent: THREE.Group,
  bodyWidth: number,
  frontZ: number,
  rearZ: number,
  sideX: number,
  textures: ProceduralTextureSet,
  withSplitter = true,
  withDiffuser = true,
): void {
  const carbon = getCarbonMaterial(textures);

  // Side rocker aero skirts
  [-sideX - 0.01, sideX + 0.01].forEach((sx) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, (frontZ - rearZ) * 0.58), carbon);
    skirt.position.set(sx, 0.23, 0);
    parent.add(skirt);
  });

  if (withSplitter) {
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth * 1.04, 0.055, 0.24), carbon);
    splitter.position.set(0, 0.22, frontZ + 0.04);
    parent.add(splitter);
  }

  if (withDiffuser) {
    const diffBase = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth * 0.88, 0.12, 0.16), carbon);
    diffBase.position.set(0, 0.24, rearZ - 0.04);
    parent.add(diffBase);

    [-0.42, -0.14, 0.14, 0.42].forEach((fx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.15, 0.2), carbon);
      fin.position.set(fx, 0.22, rearZ - 0.06);
      parent.add(fin);
    });
  }
}

export function createHeadlightGroundCones(
  parent: THREE.Group,
  frontZ: number,
  spreadX: number,
  textures: ProceduralTextureSet,
): THREE.Mesh[] {
  const mat = new THREE.MeshBasicMaterial({
    map: textures.headlightBeam,
    color: 0xfff6dc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const beams: THREE.Mesh[] = [];
  [-spreadX, spreadX].forEach((bx) => {
    const cone = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 11.5), mat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(bx, 0.045, frontZ + 5.8);
    cone.visible = false;
    parent.add(cone);
    beams.push(cone);
  });
  return beams;
}

export function createExhaustFlames(
  parent: THREE.Group,
  rearZ: number,
  offsets: number[],
  yPos = 0.26,
): THREE.Mesh[] {
  const mat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flames: THREE.Mesh[] = [];
  offsets.forEach((ex) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.46, 8), mat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(ex, yPos, rearZ - 0.32);
    cone.visible = false;
    parent.add(cone);
    flames.push(cone);
  });
  return flames;
}

// ---------------------------------------------------------------------------
// GTA V VEHICLES (ADDER, ZENTORNO, TURISMO R, BUFFALO, TAILGATER, BODHI, SUV, POLICE, BATI, BUZZARD, RHINO)
// ---------------------------------------------------------------------------

function createCarBodyGeometry(kind: VehicleKind): THREE.BufferGeometry {
  let pts: Array<[number, number]>;
  if (kind === 'adder') {
    pts = [
      [-2.28, 0.22],
      [2.24, 0.22],
      [2.3, 0.54],
      [1.52, 0.84],
      [0.75, 0.94],
      [0.22, 1.24],
      [-0.88, 1.24],
      [-1.6, 0.92],
      [-2.26, 0.84],
    ];
  } else if (kind === 'zentorno' || kind === 'turismo') {
    pts = [
      [-2.26, 0.2],
      [2.26, 0.2],
      [2.32, 0.42],
      [1.56, 0.72],
      [0.66, 0.82],
      [0.18, 1.15],
      [-0.98, 1.15],
      [-1.68, 0.86],
      [-2.24, 0.8],
    ];
  } else if (kind === 'buffalo') {
    pts = [
      [-2.32, 0.26],
      [2.26, 0.26],
      [2.32, 0.82],
      [0.95, 0.94],
      [0.42, 1.4],
      [-0.94, 1.4],
      [-1.48, 0.96],
      [-2.28, 0.92],
    ];
  } else if (kind === 'bodhi') {
    pts = [
      [-2.38, 0.36],
      [2.3, 0.36],
      [2.34, 1.02],
      [1.02, 1.08],
      [0.68, 1.66],
      [-0.35, 1.66],
      [-0.55, 1.08],
      [-2.36, 1.04],
    ];
  } else if (kind === 'suv') {
    pts = [
      [-2.34, 0.34],
      [2.28, 0.34],
      [2.34, 0.96],
      [1.12, 1.06],
      [0.75, 1.7],
      [-1.86, 1.7],
      [-2.26, 1.04],
    ];
  } else {
    pts = [
      [-2.26, 0.26],
      [2.2, 0.26],
      [2.26, 0.78],
      [1.08, 0.9],
      [0.54, 1.4],
      [-0.98, 1.4],
      [-1.5, 0.93],
      [-2.22, 0.86],
    ];
  }

  const isSupercar = kind === 'adder' || kind === 'zentorno' || kind === 'turismo';
  const isTruck = kind === 'suv' || kind === 'bodhi';
  const width = isTruck ? 2.02 : 1.94;
  return createSculptedCarShellGeometry(pts, width, {
    noseTaper: isTruck ? 0.92 : isSupercar ? 0.78 : 0.84,
    tailTaper: isTruck ? 0.95 : 0.88,
    cabinTumblehome: isTruck ? 0.88 : isSupercar ? 0.74 : 0.8,
    beltBulge: isTruck ? 1.02 : 1.055,
    hoodCrown: isTruck ? 0.032 : 0.055,
    frontAxleZ: 1.42,
    rearAxleZ: -1.36,
    wheelRadius: isTruck ? 0.42 : 0.36,
    boxy: kind === 'bodhi',
  });
}

export function createVehicleModel(
  kind: VehicleKind,
  paintColor: number,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): VehicleRig {
  if ((REAL_CAR_KINDS as string[]).includes(kind)) {
    return createRealCarModel(kind as RealCarKind, paintColor, textures, isSoftwareGl);
  }

  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const paintMaterials: THREE.MeshPhysicalMaterial[] = [];
  const headLights = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xfff1c4,
    emissiveIntensity: 1.7,
    roughness: 0.12,
  });
  const brakeLights = new THREE.MeshStandardMaterial({
    color: 0xcc1414,
    emissive: 0xff1f1f,
    emissiveIntensity: 0.82,
    roughness: 0.18,
  });

  // Special Case 0A: Shitzu Jetmax Speedboat
  if (kind === 'speedboat') {
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: paintColor || 0xef4444,
      roughness: 0.14,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      bumpMap: textures.paintFlakeBump,
      bumpScale: 0.0025,
    });
    paintMaterials.push(hullMat);

    const whiteDeckMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      clearcoat: 0.9,
    });
    const teakMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.72 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.06,
      metalness: 0.55,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.8,
    });

    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.85, 6.2), hullMat);
    mainHull.position.set(0, 0.48, -0.5);
    mainHull.castShadow = true;
    bodyPivot.add(mainHull);

    const keel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 6.0), whiteDeckMat);
    keel.position.set(0, 0.08, -0.45);
    bodyPivot.add(keel);

    const bowCone = new THREE.Mesh(new THREE.ConeGeometry(1.55, 3.1, 4), hullMat);
    bowCone.rotation.x = Math.PI / 2;
    bowCone.rotation.y = Math.PI / 4;
    bowCone.scale.set(1.25, 1.0, 0.52);
    bowCone.position.set(0, 0.48, 3.55);
    bowCone.castShadow = true;
    bodyPivot.add(bowCone);

    const foreDeck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 2.7), whiteDeckMat);
    foreDeck.position.set(0, 0.92, 1.3);
    bodyPivot.add(foreDeck);

    const cockpitFloor = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 3.6), teakMat);
    cockpitFloor.position.set(0, 0.62, -1.35);
    bodyPivot.add(cockpitFloor);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.56, 0.95), glassMat);
    windshield.position.set(0, 1.15, 0.25);
    windshield.rotation.x = -0.48;
    bodyPivot.add(windshield);

    [-0.55, 0.55].forEach((sx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 0.68), whiteDeckMat);
      seat.position.set(sx, 0.92, -0.75);
      bodyPivot.add(seat);
    });
    const rearBench = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.52, 0.72), whiteDeckMat);
    rearBench.position.set(0, 0.88, -2.55);
    bodyPivot.add(rearBench);

    // Twin Outboards at stern
    [-0.55, 0.55].forEach((ox) => {
      const engine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.88, 0.56), _sharedDarkTrimMat);
      engine.position.set(ox, 0.72, -3.72);
      bodyPivot.add(engine);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.24), _sharedChromeMat);
      leg.position.set(ox, 0.08, -3.75);
      bodyPivot.add(leg);
    });

    createProjectorHeadlightPair(bodyPivot, 0.68, 0.82, 2.65, 0.24, 0.12, headLights, false);
    createLedTaillightPair(bodyPivot, 0.95, 0.78, -3.55, 0.28, 0.12, brakeLights, false);

    return {
      group,
      bodyPivot,
      paintMaterials,
      wheels: [],
      frontSteerPivots: [],
      brakeLights,
      headLights,
    };
  }

  // Special Case 0B: Speedophile Seashark Water Bike (Jet Ski)
  if (kind === 'jetski') {
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: paintColor || 0x06b6d4,
      roughness: 0.14,
      metalness: 0.22,
      clearcoat: 1.0,
    });
    paintMaterials.push(hullMat);

    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 2.1, 8, 14), hullMat);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.22, 1.0, 0.65);
    hull.position.set(0, 0.36, 0);
    hull.castShadow = true;
    bodyPivot.add(hull);

    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.95, 10), hullMat);
    noseCone.rotation.x = Math.PI / 2;
    noseCone.scale.set(1.15, 1.0, 0.6);
    noseCone.position.set(0, 0.42, 1.38);
    bodyPivot.add(noseCone);

    const saddle = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.05, 6, 10), _sharedSeatDarkMat);
    saddle.rotation.x = Math.PI / 2;
    saddle.position.set(0, 0.72, -0.35);
    bodyPivot.add(saddle);

    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.62), _sharedDarkTrimMat);
    cowl.position.set(0, 0.74, 0.56);
    cowl.rotation.x = -0.35;
    bodyPivot.add(cowl);

    const handleBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.86, 8),
      _sharedChromeMat,
    );
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 1.02, 0.34);
    bodyPivot.add(handleBar);

    const jetNozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.28, 10),
      _sharedDarkTrimMat,
    );
    jetNozzle.rotation.x = Math.PI / 2;
    jetNozzle.position.set(0, 0.28, -1.52);
    bodyPivot.add(jetNozzle);

    createProjectorHeadlightPair(bodyPivot, 0.0, 0.65, 1.45, 0.26, 0.12, headLights, false);
    return {
      group,
      bodyPivot,
      paintMaterials,
      wheels: [],
      frontSteerPivots: [],
      brakeLights,
      headLights,
    };
  }

  // Special Case 0C: Airplanes (Fighter Jet, 747 Jetliner, Private Business Jet)
  if (kind === 'fighter_jet' || kind === 'airliner' || kind === 'private_jet') {
    const planeMat = new THREE.MeshPhysicalMaterial({
      color: paintColor,
      metalness: kind === 'fighter_jet' ? 0.58 : 0.38,
      roughness: kind === 'fighter_jet' ? 0.36 : 0.18,
      clearcoat: kind === 'fighter_jet' ? 0.25 : 0.92,
      bumpMap: textures.paintFlakeBump,
      bumpScale: 0.0025,
    });
    paintMaterials.push(planeMat);
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: kind === 'fighter_jet' ? 0x475569 : 0xdbe2ea,
      metalness: 0.45,
      roughness: 0.32,
      clearcoat: 0.6,
    });
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: kind === 'fighter_jet' ? 0xf59e0b : 0x0f172a,
      roughness: 0.06,
      metalness: 0.72,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });
    const afterburnerMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const navRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const navGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    const wheels: THREE.Group[] = [];
    const exhaustFlames: THREE.Mesh[] = [];

    if (kind === 'fighter_jet') {
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(8.5, 12.2),
        new THREE.MeshBasicMaterial({
          map: textures.contactShadow,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.04;
      group.add(shadow);

      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 9.6, 14), planeMat);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.set(0, 1.45, 0);
      fuselage.castShadow = !isSoftwareGl;
      bodyPivot.add(fuselage);

      const radome = new THREE.Mesh(new THREE.ConeGeometry(0.68, 3.2, 14), _sharedDarkTrimMat);
      radome.rotation.x = Math.PI / 2;
      radome.position.set(0, 1.45, 6.4);
      bodyPivot.add(radome);

      const canopy = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 1.9, 6, 12), canopyMat);
      canopy.rotation.x = Math.PI / 2;
      canopy.scale.set(0.95, 1.0, 0.75);
      canopy.position.set(0, 2.04, 2.35);
      bodyPivot.add(canopy);

      // Delta wings
      const wing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 3.4), wingMat);
      wing.position.set(0, 1.38, -0.6);
      wing.castShadow = !isSoftwareGl;
      bodyPivot.add(wing);

      [-3.9, 3.9].forEach((wx, idx) => {
        const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 8), _sharedWhiteRimMat);
        missile.rotation.x = Math.PI / 2;
        missile.position.set(wx, 1.38, -0.2);
        bodyPivot.add(missile);

        const nav = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), idx === 0 ? navRedMat : navGreenMat);
        nav.position.set(wx * 1.04, 1.42, -0.8);
        bodyPivot.add(nav);
      });

      // Twin canted vertical stabilizers
      [-0.78, 0.78].forEach((tx) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.75, 1.9), planeMat);
        fin.position.set(tx, 2.32, -3.7);
        fin.rotation.z = tx > 0 ? -0.28 : 0.28;
        fin.rotation.x = -0.22;
        bodyPivot.add(fin);
      });

      // Afterburner nozzle & flame
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.8, 12), _sharedDarkTrimMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, 1.45, -5.0);
      bodyPivot.add(nozzle);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.9, 10), afterburnerMat);
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(0, 1.45, -6.1);
      flame.visible = false;
      bodyPivot.add(flame);
      exhaustFlames.push(flame);

      // Tricycle landing gear
      [
        [0, 3.2],
        [-1.35, -1.6],
        [1.35, -1.6],
      ].forEach(([gx, gz]) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), _sharedChromeMat);
        strut.position.set(gx, 0.78, gz);
        bodyPivot.add(strut);
        const w = createAutomotiveWheel(0.32, 0.22, 'dark', textures);
        w.position.set(gx, 0.32, gz);
        group.add(w);
        wheels.push(w);
      });
    } else if (kind === 'airliner') {
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(15.5, 21.5),
        new THREE.MeshBasicMaterial({
          map: textures.contactShadow,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.04;
      group.add(shadow);

      const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(1.55, 16.5, 10, 18), planeMat);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.set(0, 2.55, 0);
      fuselage.castShadow = !isSoftwareGl;
      bodyPivot.add(fuselage);

      const blueStripe = new THREE.Mesh(
        new THREE.BoxGeometry(3.16, 0.36, 15.2),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25 }),
      );
      blueStripe.position.set(0, 2.65, 0);
      bodyPivot.add(blueStripe);

      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.56, 1.35), canopyMat);
      cockpit.position.set(0, 3.35, 7.6);
      cockpit.rotation.x = 0.25;
      bodyPivot.add(cockpit);

      // Swept Main Wings + 4 Turbofan Engines
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.24, 3.2), wingMat);
        wing.position.set(side * 4.4, 2.05, -0.6);
        wing.rotation.y = side * -0.26;
        wing.castShadow = !isSoftwareGl;
        bodyPivot.add(wing);

        [2.9, 5.4].forEach((exOffset) => {
          const eng = new THREE.Mesh(
            new THREE.CylinderGeometry(0.46, 0.42, 1.9, 12),
            _sharedChromeMat,
          );
          eng.rotation.x = Math.PI / 2;
          eng.position.set(side * exOffset, 1.55, 0.1 - exOffset * 0.22);
          bodyPivot.add(eng);
        });

        const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.16, 1.4), wingMat);
        hStab.position.set(side * 1.7, 2.85, -8.5);
        hStab.rotation.y = side * -0.24;
        bodyPivot.add(hStab);

        const nav = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), side < 0 ? navRedMat : navGreenMat);
        nav.position.set(side * 8.1, 2.1, -1.6);
        bodyPivot.add(nav);
      });

      const tailFin = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 3.8, 2.7),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 }),
      );
      tailFin.position.set(0, 4.75, -8.1);
      tailFin.rotation.x = -0.35;
      bodyPivot.add(tailFin);

      [
        [0, 6.4],
        [-2.2, -1.2],
        [2.2, -1.2],
      ].forEach(([gx, gz]) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.45, 8), _sharedChromeMat);
        strut.position.set(gx, 1.05, gz);
        bodyPivot.add(strut);
        const w = createAutomotiveWheel(0.46, 0.32, 'dark', textures);
        w.position.set(gx, 0.46, gz);
        group.add(w);
        wheels.push(w);
      });
    } else {
      // Private Business Jet (Buckingham Luxor)
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(10.5, 14.5),
        new THREE.MeshBasicMaterial({
          map: textures.contactShadow,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.04;
      group.add(shadow);

      const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.88, 11.4, 8, 16), planeMat);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.set(0, 1.72, 0);
      fuselage.castShadow = !isSoftwareGl;
      bodyPivot.add(fuselage);

      const goldAccent = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 10.6), _sharedGoldRimMat);
      goldAccent.position.set(0, 1.72, 0);
      bodyPivot.add(goldAccent);

      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 0.95), canopyMat);
      cockpit.position.set(0, 2.25, 5.2);
      cockpit.rotation.x = 0.28;
      bodyPivot.add(cockpit);

      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.18, 2.1), wingMat);
        wing.position.set(side * 2.9, 1.42, -0.4);
        wing.rotation.y = side * -0.25;
        wing.castShadow = !isSoftwareGl;
        bodyPivot.add(wing);

        const rearEng = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.3, 1.65, 12),
          _sharedChromeMat,
        );
        rearEng.rotation.x = Math.PI / 2;
        rearEng.position.set(side * 1.18, 2.02, -4.4);
        bodyPivot.add(rearEng);

        const nav = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), side < 0 ? navRedMat : navGreenMat);
        nav.position.set(side * 5.3, 1.48, -1.1);
        bodyPivot.add(nav);
      });

      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.65, 1.85), planeMat);
      tailFin.position.set(0, 3.15, -5.6);
      tailFin.rotation.x = -0.32;
      bodyPivot.add(tailFin);

      const tTail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.0), wingMat);
      tTail.position.set(0, 4.35, -6.15);
      bodyPivot.add(tTail);

      [
        [0, 4.4],
        [-1.35, -0.9],
        [1.35, -0.9],
      ].forEach(([gx, gz]) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.05, 8), _sharedChromeMat);
        strut.position.set(gx, 0.78, gz);
        bodyPivot.add(strut);
        const w = createAutomotiveWheel(0.34, 0.24, 'dark', textures);
        w.position.set(gx, 0.34, gz);
        group.add(w);
        wheels.push(w);
      });
    }

    createProjectorHeadlightPair(bodyPivot, 0, 1.2, 4.2, 0.32, 0.24, headLights, true);
    return {
      group,
      bodyPivot,
      paintMaterials,
      wheels,
      frontSteerPivots: [],
      brakeLights,
      headLights,
      exhaustFlames,
    };
  }

  // Special Case 1: Rhino Main Battle Tank
  if (kind === 'rhino') {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 6.8),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.64,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    group.add(shadow);

    const armorMat = new THREE.MeshPhysicalMaterial({
      color: paintColor || 0x4b5338,
      metalness: 0.35,
      roughness: 0.64,
      clearcoat: 0.14,
      bumpMap: textures.paintFlakeBump,
      bumpScale: 0.005,
    });
    paintMaterials.push(armorMat);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.95, 5.2), armorMat);
    hull.position.set(0, 0.92, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;
    bodyPivot.add(hull);

    const glacis = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.55, 1.1), armorMat);
    glacis.position.set(0, 0.85, 2.7);
    glacis.rotation.x = 0.45;
    bodyPivot.add(glacis);

    const wheels: THREE.Group[] = [];
    [-1.36, 1.36].forEach((tx) => {
      const trackHousing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 5.4), _sharedDarkTrimMat);
      trackHousing.position.set(tx, 0.52, 0);
      trackHousing.castShadow = true;
      bodyPivot.add(trackHousing);

      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 5.2), armorMat);
      skirt.position.set(tx + (tx > 0 ? 0.3 : -0.3), 0.78, 0);
      bodyPivot.add(skirt);

      for (let r = -2; r <= 2; r++) {
        const roadWheel = createAutomotiveWheel(0.36, 0.54, 'offroad', textures);
        roadWheel.position.set(tx, 0.38, r * 1.05);
        group.add(roadWheel);
        wheels.push(roadWheel);
      }
    });

    createProjectorHeadlightPair(bodyPivot, 0.85, 1.08, 2.65, 0.28, 0.16, headLights, false);
    createLedTaillightPair(bodyPivot, 0.85, 1.08, -2.62, 0.3, 0.14, brakeLights, false);

    const turretPivot = new THREE.Group();
    turretPivot.position.set(0, 1.42, -0.1);

    const turretMain = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.78, 2.75), armorMat);
    turretMain.position.set(0, 0.42, -0.15);
    turretMain.castShadow = true;
    turretPivot.add(turretMain);

    const turretCheek = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 0.9), armorMat);
    turretCheek.position.set(0, 0.38, 1.25);
    turretCheek.rotation.x = 0.25;
    turretPivot.add(turretCheek);

    const cupola = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.46, 0.28, 14),
      _sharedDarkTrimMat,
    );
    cupola.position.set(-0.48, 0.92, -0.35);
    turretPivot.add(cupola);

    const cannonBarrel = new THREE.Group();
    cannonBarrel.position.set(0, 0.44, 1.45);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.6, 14), armorMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.z = 1.65;
    tube.castShadow = true;
    cannonBarrel.add(tube);

    const fumeExtractor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.17, 0.72, 14),
      _sharedDarkTrimMat,
    );
    fumeExtractor.rotation.x = Math.PI / 2;
    fumeExtractor.position.z = 1.4;
    cannonBarrel.add(fumeExtractor);

    const muzzleBrake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.15, 0.34, 14),
      _sharedDarkTrimMat,
    );
    muzzleBrake.rotation.x = Math.PI / 2;
    muzzleBrake.position.z = 3.4;
    cannonBarrel.add(muzzleBrake);

    turretPivot.add(cannonBarrel);
    bodyPivot.add(turretPivot);

    return {
      group,
      bodyPivot,
      paintMaterials,
      wheels,
      frontSteerPivots: [],
      brakeLights,
      headLights,
      turretPivot,
      cannonBarrel,
      headlightBeams: createHeadlightGroundCones(bodyPivot, 2.7, 0.75, textures),
    };
  }

  // Special Case 2: Nagasaki Buzzard Helicopter
  if (kind === 'buzzard') {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 7.6),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    group.add(shadow);

    const heliMat = new THREE.MeshPhysicalMaterial({
      color: paintColor || 0x1e242b,
      metalness: 0.58,
      roughness: 0.28,
      clearcoat: 0.85,
      envMapIntensity: 1.4,
    });
    paintMaterials.push(heliMat);

    const pod = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), heliMat);
    pod.scale.set(0.84, 0.72, 1.55);
    pod.position.set(0, 1.32, 0.35);
    pod.castShadow = true;
    bodyPivot.add(pod);

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 18, 12),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f1c29,
        roughness: 0.06,
        metalness: 0.2,
        clearcoat: 1.0,
        envMapIntensity: 1.6,
        transparent: true,
        opacity: 0.82,
      }),
    );
    canopy.scale.set(0.82, 0.66, 1.05);
    canopy.position.set(0, 1.38, 1.42);
    bodyPivot.add(canopy);

    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 4.0, 12), heliMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 1.55, -2.9);
    boom.castShadow = true;
    bodyPivot.add(boom);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, 0.68), heliMat);
    fin.position.set(0, 2.05, -4.55);
    bodyPivot.add(fin);

    const searchlight = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), headLights);
    searchlight.position.set(0, 0.72, 2.05);
    bodyPivot.add(searchlight);

    [-0.95, 0.95].forEach((sx) => {
      const skid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 3.6, 10),
        _sharedDarkTrimMat,
      );
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.08, 0.3);
      bodyPivot.add(skid);

      [-0.7, 1.1].forEach((sz) => {
        const strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, 0.72, 8),
          _sharedDarkTrimMat,
        );
        strut.position.set(sx * 0.82, 0.42, sz);
        strut.rotation.z = sx > 0 ? 0.25 : -0.25;
        bodyPivot.add(strut);
      });
    });

    [-1.12, 1.12].forEach((px) => {
      const podTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 1.25, 12),
        _sharedDarkTrimMat,
      );
      podTube.rotation.x = Math.PI / 2;
      podTube.position.set(px, 0.95, 0.5);
      bodyPivot.add(podTube);

      const minigun = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.5, 10),
        _sharedChromeMat,
      );
      minigun.rotation.x = Math.PI / 2;
      minigun.position.set(px * 0.9, 0.72, 0.8);
      bodyPivot.add(minigun);
    });

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.38, 0.25);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 10), _sharedChromeMat);
    mainRotor.add(mast);
    for (let i = 0; i < 2; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.04, 0.26), _sharedDarkTrimMat);
      blade.position.y = 0.22;
      blade.rotation.y = (i * Math.PI) / 2;
      mainRotor.add(blade);
    }
    bodyPivot.add(mainRotor);

    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.18, 2.1, -4.65);
    for (let i = 0; i < 2; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.25, 0.12), _sharedDarkTrimMat);
      blade.rotation.x = (i * Math.PI) / 2;
      tailRotor.add(blade);
    }
    bodyPivot.add(tailRotor);

    return {
      group,
      bodyPivot,
      paintMaterials,
      wheels: [],
      frontSteerPivots: [],
      brakeLights,
      headLights,
      mainRotor,
      tailRotor,
    };
  }

  // Special Case 3: Pegassi Bati 801 Sport Motorcycle (Sculpted Ducati/Panigale profile!)
  if (kind === 'bati') {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 3.1),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    group.add(shadow);

    const bikePaint = new THREE.MeshPhysicalMaterial({
      color: paintColor,
      metalness: 0.65,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    });
    paintMaterials.push(bikePaint);

    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.64), _sharedDarkTrimMat);
    engineBlock.position.set(0, 0.5, 0.05);
    bodyPivot.add(engineBlock);

    // Trellis frame & sculpted fuel tank
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), bikePaint);
    tank.scale.set(0.84, 0.62, 1.45);
    tank.position.set(0, 0.9, 0.18);
    tank.castShadow = true;
    bodyPivot.add(tank);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.68), _sharedSeatDarkMat);
    seat.position.set(0, 0.88, -0.34);
    bodyPivot.add(seat);

    const tailCowl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.58), bikePaint);
    tailCowl.position.set(0, 0.96, -0.62);
    tailCowl.rotation.x = 0.16;
    bodyPivot.add(tailCowl);

    const fairing = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), bikePaint);
    fairing.scale.set(0.75, 0.72, 1.25);
    fairing.position.set(0, 0.92, 0.64);
    fairing.rotation.x = -0.35;
    bodyPivot.add(fairing);

    // Inverted gold front forks
    [-0.12, 0.12].forEach((fx) => {
      const fork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8),
        _sharedGoldRimMat,
      );
      fork.position.set(fx, 0.72, 0.76);
      fork.rotation.x = -0.34;
      bodyPivot.add(fork);
    });

    const windscreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.24, 0.28),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.76,
        roughness: 0.06,
        clearcoat: 1.0,
      }),
    );
    windscreen.position.set(0, 1.15, 0.58);
    windscreen.rotation.x = -0.65;
    bodyPivot.add(windscreen);

    createProjectorHeadlightPair(bodyPivot, 0.1, 0.92, 0.98, 0.11, 0.09, headLights, false);

    const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), brakeLights);
    taillight.position.set(0, 0.95, -0.88);
    bodyPivot.add(taillight);

    [-0.12, 0.12].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 10), _sharedChromeMat);
      pipe.rotation.x = Math.PI / 2 - 0.18;
      pipe.position.set(ex, 0.68, -0.68);
      bodyPivot.add(pipe);
    });

    const handlebar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.78, 8),
      _sharedChromeMat,
    );
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.1, 0.54);
    bodyPivot.add(handlebar);

    const wheels: THREE.Group[] = [];
    const frontSteerPivots: THREE.Group[] = [];

    const frontWheel = createAutomotiveWheel(0.34, 0.16, 'sport', textures);
    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, 0.34, 0.88);
    frontPivot.add(frontWheel);
    group.add(frontPivot);
    frontSteerPivots.push(frontPivot);
    wheels.push(frontWheel);

    const rearWheel = createAutomotiveWheel(0.34, 0.2, 'sport', textures);
    rearWheel.position.set(0, 0.34, -0.82);
    group.add(rearWheel);
    wheels.push(rearWheel);

    return {
      group,
      bodyPivot,
      paintMaterials,
      wheels,
      frontSteerPivots,
      brakeLights,
      headLights,
      headlightBeams: createHeadlightGroundCones(bodyPivot, 1.0, 0.14, textures),
      exhaustFlames: createExhaustFlames(bodyPivot, -0.92, [-0.12, 0.12], 0.68),
    };
  }

  // Ground Cars (Adder, Zentorno, Turismo R, Buffalo S, Tailgater, Bodhi, Baller SUV, LSPD Interceptor)
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 5.8),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  const isSupercar = kind === 'adder' || kind === 'zentorno' || kind === 'turismo';
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: kind === 'police' ? 0x12161c : paintColor,
    metalness: isSupercar ? 0.72 : 0.48,
    roughness: kind === 'bodhi' ? 0.42 : 0.15,
    clearcoat: kind === 'bodhi' ? 0.45 : 1.0,
    clearcoatRoughness: 0.045,
    envMapIntensity: 1.55,
    bumpMap: textures.paintFlakeBump,
    bumpScale: 0.0022,
  });
  paintMaterials.push(paintMat);

  const bodyMesh = new THREE.Mesh(createCarBodyGeometry(kind), paintMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyPivot.add(bodyMesh);

  const wheelRadius = kind === 'suv' || kind === 'bodhi' ? 0.42 : 0.36;
  const wheelWidth = 0.27;
  const axleX = kind === 'suv' || kind === 'bodhi' ? 0.98 : 0.92;
  const frontZWheel = 1.42;
  const rearZWheel = -1.36;
  const sideX = kind === 'suv' || kind === 'bodhi' ? 0.99 : 0.95;

  // Curved Fender Wheel Arches
  createCurvedWheelArches(
    bodyPivot,
    axleX,
    frontZWheel,
    rearZWheel,
    wheelRadius,
    kind === 'bodhi' ? _sharedDarkTrimMat : paintMat,
    isSupercar || kind === 'buffalo',
  );

  // Carbon-Fiber Aero Skirts, Front Splitter & Rear Diffuser on sport/supercars
  const frontZ = kind === 'suv' || kind === 'bodhi' ? 2.34 : 2.26;
  const rearZ = kind === 'suv' || kind === 'bodhi' ? -2.35 : -2.26;
  createAeroTrim(
    bodyPivot,
    1.88,
    frontZ,
    rearZ,
    sideX,
    textures,
    isSupercar || kind === 'buffalo',
    isSupercar || kind === 'buffalo' || kind === 'tailgater',
  );

  // Sculpted Aerodynamic Side Mirrors with mirror lens
  [-sideX - 0.05, sideX + 0.05].forEach((mx) => {
    bodyPivot.add(
      createAerodynamicMirror(
        mx,
        isSupercar ? 0.9 : 1.04,
        0.52,
        kind === 'police' ? _sharedDarkTrimMat : paintMat,
      ),
    );
  });

  // Adder: Signature center racing stripe + C-pillar horseshoe side intakes
  if (kind === 'adder') {
    const stripeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.35,
      roughness: 0.16,
      clearcoat: 1.0,
      envMapIntensity: 1.5,
    });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 4.18), stripeMat);
    stripe.position.set(0, 0.87, 0);
    bodyPivot.add(stripe);

    [-0.95, 0.95].forEach((sx) => {
      const intake = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.42, 0.72),
        getCarbonMaterial(textures),
      );
      intake.position.set(sx, 0.64, -0.35);
      bodyPivot.add(intake);
    });
  }

  // Zentorno: Stealth carbon louvers, orange splitter & split GT rear wing
  if (kind === 'zentorno') {
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.22,
      metalness: 0.5,
    });
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.34), accentMat);
    splitter.position.set(0, 0.24, 2.28);
    bodyPivot.add(splitter);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 1.35), accentMat);
    spine.position.set(0, 0.94, -1.25);
    bodyPivot.add(spine);

    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.07, 0.38),
      getCarbonMaterial(textures),
    );
    wing.position.set(0, 1.15, -2.06);
    bodyPivot.add(wing);

    [-0.58, 0.58].forEach((wx) => {
      const pylon = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.3, 0.22),
        getCarbonMaterial(textures),
      );
      pylon.position.set(wx, 0.98, -2.02);
      bodyPivot.add(pylon);
    });
  }

  // Turismo R: Glass V12 engine bay, sculpted side ducts
  if (kind === 'turismo') {
    const engineBay = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.08, 1.15),
      new THREE.MeshPhysicalMaterial({
        color: 0x16202a,
        roughness: 0.08,
        metalness: 0.25,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.85,
      }),
    );
    engineBay.position.set(0, 0.92, -1.22);
    bodyPivot.add(engineBay);

    [-0.94, 0.94].forEach((sx) => {
      const duct = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.36, 0.82),
        getCarbonMaterial(textures),
      );
      duct.position.set(sx, 0.56, -0.45);
      bodyPivot.add(duct);
    });
  }

  // Police white livery with LSPD door shield + push bar
  if (kind === 'police') {
    const whiteDoorMat = new THREE.MeshPhysicalMaterial({
      map: textures.policeDoor,
      metalness: 0.15,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.4,
    });
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f8,
      metalness: 0.15,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const doorBand = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.54, 1.68), whiteDoorMat);
    doorBand.position.set(0, 0.64, -0.05);
    bodyPivot.add(doorBand);

    const roofWhite = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.25), whiteMat);
    roofWhite.position.set(0, 1.44, -0.2);
    bodyPivot.add(roofWhite);

    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.38, 0.22), _sharedDarkTrimMat);
    pushBar.position.set(0, 0.55, 2.38);
    bodyPivot.add(pushBar);
  }

  // Bodhi Pickup Bed Liner, Bullbar & Off-Road Rollbar with KC Lights
  if (kind === 'bodhi') {
    const bedLiner = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.16, 1.68), _sharedDarkTrimMat);
    bedLiner.position.set(0, 1.04, -1.45);
    bodyPivot.add(bedLiner);

    const bullbar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.38, 0.18), _sharedChromeMat);
    bullbar.position.set(0, 0.7, 2.44);
    bodyPivot.add(bullbar);

    const rollBar = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.58, 0.12), _sharedDarkTrimMat);
    rollBar.position.set(0, 1.4, -0.58);
    bodyPivot.add(rollBar);

    [-0.45, 0, 0.45].forEach((lx) => {
      const kc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), headLights);
      kc.rotation.x = Math.PI / 2;
      kc.position.set(lx, 1.74, -0.58);
      bodyPivot.add(kc);
    });
  }

  // Sculpted Sloped Automotive Greenhouse + Visible Cockpit Interior
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b121c,
    metalness: 0.08,
    roughness: 0.03,
    ior: 1.52,
    reflectivity: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.75,
    opacity: isSoftwareGl ? 0.72 : 0.76,
    transparent: true,
  });

  const cabinWidth = kind === 'suv' || kind === 'bodhi' ? 1.64 : 1.54;
  const cabinHeight = isSupercar ? 0.34 : kind === 'suv' ? 0.56 : 0.46;
  const cabinLength = kind === 'suv' ? 2.4 : kind === 'bodhi' ? 1.04 : 1.78;
  const cabinY = isSupercar ? 1.03 : kind === 'suv' || kind === 'bodhi' ? 1.38 : 1.18;
  const cabinZ = kind === 'suv' ? -0.45 : kind === 'bodhi' ? 0.2 : -0.22;

  bodyPivot.add(
    createSculptedGreenhouse(
      cabinWidth,
      cabinHeight,
      cabinLength,
      cabinY,
      cabinZ,
      isSupercar,
      glassMat,
      kind === 'police' ? _sharedDarkTrimMat : isSupercar ? getCarbonMaterial(textures) : paintMat,
      isSupercar,
    ),
  );

  createCarExteriorDetails(
    bodyPivot,
    kind === 'suv' || kind === 'bodhi' ? 1.88 : 1.78,
    frontZ,
    rearZ,
    isSupercar ? 0.88 : kind === 'suv' || kind === 'bodhi' ? 1.06 : 0.9,
    wheelRadius,
    frontZWheel,
    rearZWheel,
    textures,
    false,
  );

  // Sculpted hood power bulge on GT / sports cars
  if (isSupercar || kind === 'tailgater') {
    const hoodCrease = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.045, 0.95),
      paintMat,
    );
    hoodCrease.position.set(0, isSupercar ? 0.87 : 0.91, 1.15);
    bodyPivot.add(hoodCrease);
  }

  // Bumpers, Front Grille & San Andreas License Plates
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.2, 0.2),
    kind === 'buffalo' || kind === 'tailgater' ? _sharedChromeMat : _sharedDarkTrimMat,
  );
  frontBumper.position.set(0, 0.35, frontZ);
  bodyPivot.add(frontBumper);

  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.2, 0.2),
    kind === 'buffalo' || kind === 'tailgater' ? _sharedChromeMat : _sharedDarkTrimMat,
  );
  rearBumper.position.set(0, 0.35, rearZ);
  bodyPivot.add(rearBumper);

  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.24, 0.08),
    kind === 'tailgater' ? _sharedChromeMat : _sharedDarkTrimMat,
  );
  grille.position.set(0, 0.54, frontZ + 0.05);
  bodyPivot.add(grille);

  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), _sharedChromeMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0, 0.58, frontZ + 0.09);
  bodyPivot.add(badge);

  const plateMat = new THREE.MeshBasicMaterial({ map: textures.licensePlate });
  const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.18), plateMat);
  rearPlate.position.set(0, 0.52, rearZ - 0.11);
  rearPlate.rotation.y = Math.PI;
  bodyPivot.add(rearPlate);

  // Crystal Projector Headlights & LED Taillights
  createProjectorHeadlightPair(bodyPivot, 0.66, 0.58, frontZ + 0.04, 0.38, 0.14, headLights, false);
  createLedTaillightPair(bodyPivot, 0.66, 0.66, rearZ - 0.04, 0.42, 0.14, brakeLights, false);

  const exhaustOffsets = isSupercar ? [-0.6, -0.44, 0.44, 0.6] : [-0.52, 0.52];
  exhaustOffsets.forEach((x) => {
    bodyPivot.add(createHollowExhaustTip(x, 0.27, rearZ - 0.08, 0.055, _sharedChromeMat));
  });

  if (kind === 'buffalo') {
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.74), _sharedDarkTrimMat);
    scoop.position.set(0, 0.96, 1.18);
    bodyPivot.add(scoop);

    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.22), paintMat);
    spoiler.position.set(0, 0.98, -2.14);
    bodyPivot.add(spoiler);
  }

  let policeRedBeacon: THREE.MeshStandardMaterial | undefined;
  let policeBlueBeacon: THREE.MeshStandardMaterial | undefined;
  let policeLight: THREE.PointLight | undefined;

  if (kind === 'police') {
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.26), _sharedDarkTrimMat);
    barBase.position.set(0, 1.5, -0.1);
    bodyPivot.add(barBase);

    policeRedBeacon = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xff1111,
      emissiveIntensity: 0.4,
      roughness: 0.18,
    });
    policeBlueBeacon = new THREE.MeshStandardMaterial({
      color: 0x2266ff,
      emissive: 0x1155ff,
      emissiveIntensity: 0.4,
      roughness: 0.18,
    });

    const redLamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.22), policeRedBeacon);
    redLamp.position.set(-0.35, 1.55, -0.1);
    bodyPivot.add(redLamp);

    const blueLamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.22), policeBlueBeacon);
    blueLamp.position.set(0.35, 1.55, -0.1);
    bodyPivot.add(blueLamp);

    policeLight = new THREE.PointLight(0x3366ff, 0, 18, 2);
    policeLight.position.set(0, 1.95, -0.1);
    bodyPivot.add(policeLight);
  }

  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];
  const wStyle: WheelStyle = kind === 'bodhi' || kind === 'suv' ? 'offroad' : isSupercar ? 'dark' : 'sport';

  const positions: Array<[number, number, boolean]> = [
    [-axleX, frontZWheel, true],
    [axleX, frontZWheel, true],
    [-axleX, rearZWheel, false],
    [axleX, rearZWheel, false],
  ];

  positions.forEach(([wx, wz, isFront]) => {
    const wheel = createAutomotiveWheel(wheelRadius, wheelWidth, wStyle, textures);
    if (isFront) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wheelRadius, wz);
      pivot.add(wheel);
      group.add(pivot);
      frontSteerPivots.push(pivot);
    } else {
      wheel.position.set(wx, wheelRadius, wz);
      group.add(wheel);
    }
    wheels.push(wheel);
  });

  return {
    group,
    bodyPivot,
    paintMaterials,
    wheels,
    frontSteerPivots,
    brakeLights,
    headLights,
    policeRedBeacon,
    policeBlueBeacon,
    policeLight,
    headlightBeams: createHeadlightGroundCones(bodyPivot, frontZ, 0.68, textures),
    exhaustFlames: createExhaustFlames(bodyPivot, rearZ, exhaustOffsets, 0.27),
  };
}

// ---------------------------------------------------------------------------
// REALISTIC ANATOMICAL HUMAN MODEL & BIOMECHANICAL WALKING GAIT
// ---------------------------------------------------------------------------

const _faceTexCache = new Map<string, THREE.CanvasTexture>();
let _hairBumpTex: THREE.CanvasTexture | null = null;

function getHairBumpTexture(): THREE.CanvasTexture {
  if (_hairBumpTex) return _hairBumpTex;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#7a7a7a';
  ctx.fillRect(0, 0, size, size);

  // Fine directional fibrous hair strands for matte natural sheen
  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 10 + Math.random() * 26;
    const v = 70 + Math.floor(Math.random() * 145);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 0.8 + Math.random() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y + len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  _hairBumpTex = tex;
  return tex;
}

function getFaceTexture(
  skinHex: number,
  hairHex: number,
  style?: ProtagonistId | 'cop',
): THREE.CanvasTexture {
  const key = `human-real-v2-${skinHex}-${hairHex}-${style || 'ped'}`;
  const cached = _faceTexCache.get(key);
  if (cached) return cached;

  const size = 1024;
  const s = size / 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const skinR = (skinHex >> 16) & 0xff;
  const skinG = (skinHex >> 8) & 0xff;
  const skinB = skinHex & 0xff;
  const skinColor = `rgb(${skinR}, ${skinG}, ${skinB})`;
  const hairColor = `#${hairHex.toString(16).padStart(6, '0')}`;

  // Base skin tone
  ctx.fillStyle = skinColor;
  ctx.fillRect(0, 0, size, size);

  // Anatomical facial luminance + temple/jaw/sub-chin ambient occlusion
  const faceGlow = ctx.createRadialGradient(256 * s, 252 * s, 30 * s, 256 * s, 270 * s, 205 * s);
  faceGlow.addColorStop(0, 'rgba(255,245,234,0.16)');
  faceGlow.addColorStop(0.55, 'rgba(0,0,0,0.0)');
  faceGlow.addColorStop(1, 'rgba(18,10,6,0.38)');
  ctx.fillStyle = faceGlow;
  ctx.fillRect(0, 0, size, size);

  // Natural subsurface hemoglobin warmth across cheekbones, nose tip, and forehead
  [
    { x: 204, y: 274, r: 44, a: 0.16 },
    { x: 308, y: 274, r: 44, a: 0.16 },
    { x: 256, y: 294, r: 22, a: 0.13 },
    { x: 256, y: 200, r: 58, a: 0.08 },
  ].forEach((zone) => {
    const zg = ctx.createRadialGradient(
      zone.x * s,
      zone.y * s,
      3 * s,
      zone.x * s,
      zone.y * s,
      zone.r * s,
    );
    zg.addColorStop(0, `rgba(218, 92, 74, ${zone.a})`);
    zg.addColorStop(1, 'rgba(218, 92, 74, 0)');
    ctx.fillStyle = zg;
    ctx.fillRect(
      (zone.x - zone.r) * s,
      (zone.y - zone.r) * s,
      zone.r * 2 * s,
      zone.r * 2 * s,
    );
  });

  // Subtle cheekbone highlights
  [208 * s, 304 * s].forEach((cx) => {
    const cg = ctx.createRadialGradient(cx, 272 * s, 4 * s, cx, 274 * s, 34 * s);
    cg.addColorStop(0, 'rgba(255,238,224,0.15)');
    cg.addColorStop(1, 'rgba(255,238,224,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(cx - 38 * s, 236 * s, 76 * s, 76 * s);
  });

  // Natural jawline & sub-chin contour shadow
  const jawShade = ctx.createLinearGradient(0, 355 * s, 0, 440 * s);
  jawShade.addColorStop(0, 'rgba(18, 10, 6, 0)');
  jawShade.addColorStop(0.55, 'rgba(18, 10, 6, 0.22)');
  jawShade.addColorStop(1, 'rgba(12, 7, 4, 0.42)');
  ctx.fillStyle = jawShade;
  ctx.fillRect(110 * s, 355 * s, 292 * s, 95 * s);

  // Fine micro skin pore & natural tonal variation
  for (let i = 0; i < 6500; i++) {
    const px = 132 * s + Math.random() * 248 * s;
    const py = 128 * s + Math.random() * 270 * s;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.022)';
    ctx.fillRect(px, py, 1.8, 1.8);
  }

  // Feathered natural hairline, sideburns & taper fade
  ctx.fillStyle = hairColor;
  if (style === 'trevor') {
    ctx.fillRect(0, 0, 154 * s, 232 * s);
    ctx.fillRect(358 * s, 0, 154 * s, 232 * s);
    ctx.fillRect(154 * s, 0, 204 * s, 122 * s);
  } else if (style === 'franklin') {
    ctx.fillRect(0, 0, size, 148 * s);
    ctx.fillRect(0, 148 * s, 146 * s, 114 * s);
    ctx.fillRect(366 * s, 148 * s, 146 * s, 114 * s);
  } else {
    ctx.fillRect(0, 0, size, 152 * s);
    ctx.fillRect(0, 152 * s, 138 * s, 116 * s);
    ctx.fillRect(374 * s, 152 * s, 138 * s, 116 * s);
  }

  // Feathered transition hair strokes along forehead hairline & sideburns
  ctx.strokeStyle = hairColor;
  ctx.globalAlpha = style === 'trevor' ? 0.35 : 0.48;
  ctx.lineWidth = 1.6 * s;
  const hairlineY = style === 'trevor' ? 124 : style === 'franklin' ? 149 : 153;
  for (let h = 0; h < 90; h++) {
    const hx = (144 + (h / 89) * 224) * s;
    const hLen = (3 + Math.random() * 7) * s;
    ctx.beginPath();
    ctx.moveTo(hx, (hairlineY - 4) * s);
    ctx.lineTo(hx + (Math.random() - 0.5) * 3 * s, hairlineY * s + hLen);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Natural curved eyebrows with layered hair strokes
  ctx.strokeStyle = style === 'michael' ? '#2c2623' : '#161210';
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  for (let b = 0; b < 22; b++) {
    const t = b / 21;
    const arch = Math.sin(t * Math.PI) * 5.5;
    const lx = (188 + t * 49) * s;
    const ly = (224 - arch + t * 4) * s;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 3.5 * s);
    ctx.lineTo(lx + 4 * s, ly - 4.5 * s);
    ctx.stroke();

    const rx = (324 - t * 49) * s;
    const ry = (224 - arch + t * 4) * s;
    ctx.beginPath();
    ctx.moveTo(rx, ry + 3.5 * s);
    ctx.lineTo(rx - 4 * s, ry - 4.5 * s);
    ctx.stroke();
  }

  // Expressive anatomical almond eyes (orbital shadow, eyelid crease, tear duct, radial iris, catchlights)
  const irisHex = style === 'michael' ? '#3d6884' : style === 'trevor' ? '#566948' : '#3d2415';
  const irisLightHex = style === 'michael' ? '#6ca0bf' : style === 'trevor' ? '#7a8f68' : '#6b4228';

  const drawEye = (cx: number, cy: number, isLeft: boolean) => {
    const ex = cx * s;
    const ey = cy * s;

    // Orbital socket depth shadow
    const orbit = ctx.createRadialGradient(ex, ey - 2 * s, 4 * s, ex, ey, 26 * s);
    orbit.addColorStop(0, 'rgba(24, 12, 8, 0.34)');
    orbit.addColorStop(1, 'rgba(24, 12, 8, 0)');
    ctx.fillStyle = orbit;
    ctx.beginPath();
    ctx.ellipse(ex, ey - 2 * s, 26 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft under-eye bag / orbicularis shadow
    ctx.strokeStyle = 'rgba(28, 14, 10, 0.16)';
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.ellipse(ex, ey + 5 * s, 18 * s, 9 * s, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Clip inside realistic almond eye aperture
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex - 16.5 * s, ey + 0.8 * s);
    ctx.quadraticCurveTo(ex, ey - 10.5 * s, ex + 16.5 * s, ey + 0.5 * s);
    ctx.quadraticCurveTo(ex, ey + 8.5 * s, ex - 16.5 * s, ey + 0.8 * s);
    ctx.closePath();
    ctx.clip();

    // Natural shaded sclera (slightly shadowed under upper lid)
    const scleraGrad = ctx.createLinearGradient(ex, ey - 8 * s, ex, ey + 8 * s);
    scleraGrad.addColorStop(0, '#cfc6be');
    scleraGrad.addColorStop(0.35, '#f6f2ed');
    scleraGrad.addColorStop(1, '#e8e0d8');
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(ex - 20 * s, ey - 12 * s, 40 * s, 24 * s);

    // Pink caruncle / tear duct at inner eye corner
    const innerX = isLeft ? ex + 14.5 * s : ex - 14.5 * s;
    ctx.fillStyle = 'rgba(186, 106, 98, 0.72)';
    ctx.beginPath();
    ctx.arc(innerX, ey + 0.8 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();

    // Dark limbal ring + radial textured iris
    ctx.fillStyle = '#140f0c';
    ctx.beginPath();
    ctx.arc(ex, ey, 6.8 * s, 0, Math.PI * 2);
    ctx.fill();

    const irisGrad = ctx.createRadialGradient(ex, ey, 1.4 * s, ex, ey, 6.1 * s);
    irisGrad.addColorStop(0, irisLightHex);
    irisGrad.addColorStop(0.55, irisHex);
    irisGrad.addColorStop(1, '#18110c');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ex, ey, 5.9 * s, 0, Math.PI * 2);
    ctx.fill();

    // Subtle iris radial fibers
    ctx.strokeStyle = 'rgba(255, 245, 228, 0.18)';
    ctx.lineWidth = 0.8 * s;
    for (let f = 0; f < 12; f++) {
      const a = (f / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(a) * 2.8 * s, ey + Math.sin(a) * 2.8 * s);
      ctx.lineTo(ex + Math.cos(a) * 5.5 * s, ey + Math.sin(a) * 5.5 * s);
      ctx.stroke();
    }

    // Deep pupil + twin crisp corneal catchlights
    ctx.fillStyle = '#060608';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.85 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.0 * s, ey - 2.0 * s, 1.45 * s, 0, Math.PI * 2);
    ctx.arc(ex + 1.7 * s, ey + 1.5 * s, 0.72 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp upper lash line & natural supratarsal eyelid crease
    ctx.strokeStyle = 'rgba(14, 9, 6, 0.88)';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(ex - 17 * s, ey + 0.8 * s);
    ctx.quadraticCurveTo(ex, ey - 10.8 * s, ex + 17 * s, ey + 0.5 * s);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(28, 15, 9, 0.36)';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(ex - 15 * s, ey - 4.8 * s);
    ctx.quadraticCurveTo(ex, ey - 14.2 * s, ex + 15 * s, ey - 4.8 * s);
    ctx.stroke();
  };

  drawEye(217, 244, true);
  drawEye(295, 244, false);

  // Nose bridge highlight, nostrils, philtrum & nasolabial folds
  const noseGlow = ctx.createLinearGradient(256 * s, 236 * s, 256 * s, 294 * s);
  noseGlow.addColorStop(0, 'rgba(255, 248, 240, 0.14)');
  noseGlow.addColorStop(1, 'rgba(255, 242, 230, 0.08)');
  ctx.fillStyle = noseGlow;
  ctx.fillRect(251 * s, 236 * s, 10 * s, 58 * s);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(244.5 * s, 297 * s, 5.8 * s, 3.2 * s, -0.15, 0, Math.PI * 2);
  ctx.ellipse(267.5 * s, 297 * s, 5.8 * s, 3.2 * s, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(22, 12, 8, 0.18)';
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(234 * s, 292 * s);
  ctx.quadraticCurveTo(221 * s, 314 * s, 224 * s, 336 * s);
  ctx.moveTo(278 * s, 292 * s);
  ctx.quadraticCurveTo(291 * s, 314 * s, 288 * s, 336 * s);
  ctx.stroke();

  // Philtrum groove
  ctx.fillStyle = 'rgba(0, 0, 0, 0.11)';
  ctx.fillRect(252.5 * s, 304 * s, 7 * s, 17 * s);

  // Sculpted upper & lower lips with Cupid's bow & corner shading
  const upperLip = style === 'franklin' ? '#512d21' : '#85493f';
  const lowerLip = style === 'franklin' ? '#683a2b' : '#9c5b4f';

  ctx.fillStyle = upperLip;
  ctx.beginPath();
  ctx.moveTo(232 * s, 330 * s);
  ctx.quadraticCurveTo(246 * s, 321 * s, 256 * s, 324.5 * s);
  ctx.quadraticCurveTo(266 * s, 321 * s, 280 * s, 330 * s);
  ctx.quadraticCurveTo(256 * s, 332 * s, 232 * s, 330 * s);
  ctx.fill();

  ctx.fillStyle = lowerLip;
  ctx.beginPath();
  ctx.moveTo(234 * s, 331 * s);
  ctx.quadraticCurveTo(256 * s, 344 * s, 278 * s, 331 * s);
  ctx.quadraticCurveTo(256 * s, 333 * s, 234 * s, 331 * s);
  ctx.fill();

  // Subtle lower lip gloss highlight + mouth parting seam
  ctx.fillStyle = 'rgba(255, 235, 228, 0.16)';
  ctx.beginPath();
  ctx.ellipse(256 * s, 336 * s, 10 * s, 2.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(18, 8, 6, 0.58)';
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(231 * s, 330.5 * s);
  ctx.quadraticCurveTo(256 * s, 332.5 * s, 281 * s, 330.5 * s);
  ctx.stroke();

  // Realistic facial hair, jawline stubble & character scars
  if (style === 'franklin') {
    ctx.fillStyle = 'rgba(14, 12, 10, 0.86)';
    ctx.beginPath();
    ctx.ellipse(256 * s, 318.5 * s, 28 * s, 4.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(236 * s, 344 * s, 40 * s, 36 * s);
    ctx.fillStyle = 'rgba(14, 12, 10, 0.3)';
    for (let g = 0; g < 900; g++) {
      const gx = (176 + Math.random() * 160) * s;
      const gy = (324 + Math.random() * 78) * s;
      ctx.fillRect(gx, gy, 1.8, 1.8);
    }
  } else if (style === 'trevor') {
    ctx.fillStyle = 'rgba(34, 26, 20, 0.38)';
    for (let g = 0; g < 1200; g++) {
      const gx = (168 + Math.random() * 176) * s;
      const gy = (306 + Math.random() * 100) * s;
      ctx.fillRect(gx, gy, 2.0, 2.0);
    }
    ctx.strokeStyle = 'rgba(145, 72, 62, 0.45)';
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.moveTo(298 * s, 204 * s);
    ctx.lineTo(312 * s, 224 * s);
    ctx.stroke();
  } else if (style === 'michael') {
    ctx.fillStyle = 'rgba(28, 22, 18, 0.22)';
    for (let g = 0; g < 650; g++) {
      const gx = (180 + Math.random() * 152) * s;
      const gy = (326 + Math.random() * 74) * s;
      ctx.fillRect(gx, gy, 1.8, 1.8);
    }
  } else {
    // Subtle natural 5-o'clock jaw shading for adult male NPCs
    ctx.fillStyle = 'rgba(20, 15, 12, 0.14)';
    for (let g = 0; g < 400; g++) {
      const gx = (182 + Math.random() * 148) * s;
      const gy = (328 + Math.random() * 72) * s;
      ctx.fillRect(gx, gy, 1.6, 1.6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _faceTexCache.set(key, tex);
  return tex;
}

let _sculptedHeadGeo: THREE.BufferGeometry | null = null;
function getSculptedHeadGeometry(): THREE.BufferGeometry {
  if (_sculptedHeadGeo) return _sculptedHeadGeo;
  const radius = 0.118;
  const geom = new THREE.SphereGeometry(radius, 36, 26);
  const pos = geom.attributes.position as THREE.BufferAttribute;

  // U=0.5 faces +X; cranium.rotation.y = -PI/2 rotates +X to +Z (front).
  // Sculpt full anatomical cranium, brow arch, eye sockets, cheekbones, tapered jawline & chin in one seamless mesh.
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const nx = x / radius;
    const ny = y / radius;
    const nz = z / radius;

    // Narrow ear-to-ear skull width & slightly flatter temples
    z *= 0.89;

    // Subtle occiput depth at back of skull
    if (nx < -0.2 && ny > -0.25 && ny < 0.45) {
      x -= Math.exp(-Math.pow((ny - 0.1) / 0.35, 2)) * 0.008;
    }

    if (nx > 0.08) {
      // Defined supraorbital brow ridge
      const browW =
        Math.exp(-Math.pow((ny - 0.21) / 0.11, 2)) * Math.exp(-Math.pow(nz / 0.46, 2));
      x += browW * 0.0075;

      // Deepened natural eye sockets beneath brow
      const eyeL = Math.exp(
        -Math.pow((ny - 0.06) / 0.085, 2) - Math.pow((nz - 0.25) / 0.13, 2),
      );
      const eyeR = Math.exp(
        -Math.pow((ny - 0.06) / 0.085, 2) - Math.pow((nz + 0.25) / 0.13, 2),
      );
      x -= (eyeL + eyeR) * 0.0072;

      // Nasal bridge root projection
      const bridge =
        Math.exp(-Math.pow((ny - 0.02) / 0.16, 2)) * Math.exp(-Math.pow(nz / 0.11, 2));
      x += bridge * 0.0055;

      // Zygomatic cheekbone contour
      const cheekL = Math.exp(
        -Math.pow((ny + 0.11) / 0.12, 2) - Math.pow((nz - 0.37) / 0.17, 2),
      );
      const cheekR = Math.exp(
        -Math.pow((ny + 0.11) / 0.12, 2) - Math.pow((nz + 0.37) / 0.17, 2),
      );
      x += (cheekL + cheekR) * 0.0062;
      z += Math.sign(nz) * (cheekL + cheekR) * 0.0045;

      // Subtle mouth muzzle fullness
      const muzzle =
        Math.exp(-Math.pow((ny + 0.42) / 0.16, 2)) * Math.exp(-Math.pow(nz / 0.28, 2));
      x += muzzle * 0.0065;
    }

    // Taper lower jaw cleanly into mandible angles and slightly elongated chin
    if (ny < -0.15) {
      const jawT = Math.min(1, (-0.15 - ny) / 0.8);
      z *= 1 - jawT * 0.3;
      // Subtle gonial jaw corner widening near back of jaw
      const angleL = Math.exp(-Math.pow((ny + 0.45) / 0.18, 2)) * Math.exp(-Math.pow((nx - 0.05) / 0.28, 2));
      z += Math.sign(nz) * angleL * 0.006 * Math.min(1, Math.abs(nz) * 2.2);

      if (nx > 0.1) {
        // Defined chin projection & downward taper
        const chinCenter = Math.exp(-Math.pow(nz / 0.32, 2));
        x += jawT * chinCenter * 0.013;
        y -= jawT * chinCenter * 0.011;
      }
    }

    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  _sculptedHeadGeo = geom;
  return geom;
}

let _sculptedTorsoGeo: THREE.BufferGeometry | null = null;
function getSculptedTorsoGeometry(): THREE.BufferGeometry {
  if (_sculptedTorsoGeo) return _sculptedTorsoGeo;
  const geom = new THREE.CylinderGeometry(0.224, 0.166, 0.52, 28, 12);
  const pos = geom.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = (y + 0.26) / 0.52; // 0 waist -> 1 shoulders

    // Athletic V-taper + lat sweep + pectoral chest fullness + sternum & spine contour
    const latSweep = Math.sin(Math.pow(yn, 0.8) * Math.PI * 0.72);
    x *= 0.94 + latSweep * 0.12;

    const chestCurve = Math.sin(Math.max(0, Math.min(1, (yn - 0.28) / 0.62)) * Math.PI);
    const absX = Math.abs(x);
    if (z > 0) {
      // Natural pectoral fullness with subtle center sternum groove
      const pec = chestCurve * Math.max(0, 0.025 - absX * 0.042);
      const sternumDip = Math.exp(-Math.pow(absX / 0.032, 2)) * Math.exp(-Math.pow((yn - 0.65) / 0.18, 2));
      z += pec - sternumDip * 0.006;
    } else {
      // Lumbar curve + subtle paraspinal back furrow
      const lumbar = Math.exp(-Math.pow((yn - 0.34) / 0.22, 2));
      const spineFurrow = Math.exp(-Math.pow(absX / 0.036, 2)) * (yn > 0.2 && yn < 0.9 ? 1 : 0);
      z += lumbar * 0.018 + spineFurrow * 0.008;
    }

    // Natural trapezius / shoulder slope near outer top edge
    if (yn > 0.74) {
      const topT = (yn - 0.74) / 0.26;
      x *= 1 + topT * 0.24;
      y -= Math.max(0, (absX - 0.08) * 0.16) * topT;
    }

    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  _sculptedTorsoGeo = geom;
  return geom;
}

let _sculptedPelvisGeo: THREE.BufferGeometry | null = null;
function getSculptedPelvisGeometry(): THREE.BufferGeometry {
  if (_sculptedPelvisGeo) return _sculptedPelvisGeo;
  const geom = new THREE.CylinderGeometry(0.17, 0.162, 0.165, 22, 5);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = (y + 0.0825) / 0.165;
    // Glute curve at back & hip fullness at sides
    if (z < 0) {
      z -= Math.sin(yn * Math.PI) * 0.016 * (1 - Math.min(1, Math.abs(x) / 0.16));
    }
    x *= 1 + Math.sin(yn * Math.PI) * 0.05;
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  _sculptedPelvisGeo = geom;
  return geom;
}

let _sculptedThighGeo: THREE.BufferGeometry | null = null;
function getSculptedThighGeometry(): THREE.BufferGeometry {
  if (_sculptedThighGeo) return _sculptedThighGeo;
  const geom = new THREE.CylinderGeometry(0.092, 0.066, 0.39, 18, 8);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = (y + 0.195) / 0.39; // 0 knee -> 1 hip
    // Quadriceps sweep in front (+z), hamstring fullness in upper back (-z)
    const quadCurve = Math.sin(yn * Math.PI * 0.92);
    if (z > 0) z += quadCurve * 0.011;
    else z -= Math.exp(-Math.pow((yn - 0.62) / 0.28, 2)) * 0.008;
    x *= 1 + Math.sin(yn * Math.PI) * 0.05;
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  _sculptedThighGeo = geom;
  return geom;
}

let _sculptedCalfGeo: THREE.BufferGeometry | null = null;
function getSculptedCalfGeometry(): THREE.BufferGeometry {
  if (_sculptedCalfGeo) return _sculptedCalfGeo;
  const geom = new THREE.CylinderGeometry(0.068, 0.042, 0.38, 18, 8);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = (y + 0.19) / 0.38; // 0 ankle -> 1 knee
    // Gastrocnemius calf muscle bulge in upper-posterior calf, tapering to slim Achilles ankle
    const gastroc = Math.exp(-Math.pow((yn - 0.64) / 0.22, 2));
    if (z < 0) z -= gastroc * 0.018;
    x *= 1 + gastroc * 0.1;
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  _sculptedCalfGeo = geom;
  return geom;
}

let _sculptedUpperArmGeo: THREE.BufferGeometry | null = null;
function getSculptedUpperArmGeometry(): THREE.BufferGeometry {
  if (_sculptedUpperArmGeo) return _sculptedUpperArmGeo;
  const geom = new THREE.CylinderGeometry(0.06, 0.047, 0.255, 16, 6);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = (y + 0.1275) / 0.255; // 0 elbow -> 1 shoulder
    const bicepPeak = Math.sin(yn * Math.PI);
    if (z > 0) z += bicepPeak * 0.0085;
    else z -= bicepPeak * 0.0065;
    x *= 1 + bicepPeak * 0.06;
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  _sculptedUpperArmGeo = geom;
  return geom;
}

let _sculptedForearmGeo: THREE.BufferGeometry | null = null;
function getSculptedForearmGeometry(): THREE.BufferGeometry {
  if (_sculptedForearmGeo) return _sculptedForearmGeo;
  const geom = new THREE.CylinderGeometry(0.049, 0.032, 0.245, 16, 6);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = (y + 0.1225) / 0.245; // 0 wrist -> 1 elbow
    // Brachioradialis muscle swell below elbow tapering neatly to slim wrist
    const swell = Math.exp(-Math.pow((yn - 0.72) / 0.22, 2));
    z *= 1 + swell * 0.14;
    x *= 1 + swell * 0.1;
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  _sculptedForearmGeo = geom;
  return geom;
}

export function createCharacterModel(
  jacketColor: number,
  pantsColor: number,
  skinColor: number,
  hairColor: number,
  contactShadowTex: THREE.Texture,
  hasWeapon = false,
  protagonistStyle?: ProtagonistId | 'cop',
  textures?: ProceduralTextureSet,
): CharacterRig {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacketColor,
    bumpMap: textures?.fabricCotton,
    bumpScale: textures ? 0.016 : 0,
    roughness: 0.76,
    metalness: 0.04,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: pantsColor,
    bumpMap: textures?.fabricDenim,
    bumpScale: textures ? 0.02 : 0,
    roughness: 0.85,
    metalness: 0.03,
  });
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinColor,
    bumpMap: textures?.faceBump,
    bumpScale: textures ? 0.0024 : 0,
    roughness: 0.5,
    metalness: 0.01,
    sheen: 0.26,
    sheenRoughness: 0.64,
    sheenColor: new THREE.Color(0xffc7ab),
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: protagonistStyle === 'franklin' ? 0xf8fafc : 0x1c1e22,
    roughness: 0.62,
    metalness: 0.08,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    roughness: 0.84,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    bumpMap: getHairBumpTexture(),
    bumpScale: 0.016,
    roughness: 0.88,
    metalness: 0.03,
  });

  const pedSeed = ((jacketColor * 31) ^ (hairColor * 17)) >>> 0;
  const isShortSleevePed = !protagonistStyle && pedSeed % 2 === 0;
  const isLongSleeve = protagonistStyle === 'michael' || protagonistStyle === 'cop' || (!protagonistStyle && !isShortSleevePed);
  const isShortSleeve = protagonistStyle === 'franklin' || isShortSleevePed;

  // Pelvis root sits at hip height (0.89m) for realistic stride bob & hip tilt
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, 0.89, 0);
  group.add(pelvisGroup);

  const pelvisMesh = new THREE.Mesh(getSculptedPelvisGeometry(), pantsMat);
  pelvisMesh.scale.set(1.15, 1, 0.78);
  pelvisMesh.castShadow = true;
  pelvisGroup.add(pelvisMesh);

  // Tailored leather belt + brushed metallic buckle bridging torso & trousers cleanly
  if (protagonistStyle !== 'cop') {
    const leatherBelt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.184, 0.184, 0.044, 20),
      _sharedDarkTrimMat,
    );
    leatherBelt.scale.set(1.13, 1, 0.75);
    leatherBelt.position.set(0, 0.072, 0);
    pelvisGroup.add(leatherBelt);

    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.046, 0.048, 0.018),
      protagonistStyle === 'franklin' ? _sharedGoldRimMat : _sharedChromeMat,
    );
    buckle.position.set(0, 0.072, 0.138);
    pelvisGroup.add(buckle);
  }

  // Articulated 2-Segment Anatomical Human Legs: Hip -> Sculpted Thigh -> Knee -> Sculpted Calf -> Ankle -> Sneaker/Boot
  const thighGeo = getSculptedThighGeometry();
  const calfGeo = getSculptedCalfGeometry();

  const makeLeg = (x: number) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(x, -0.02, 0);

    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.089, 12, 10), pantsMat);
    hipCap.position.y = -0.02;
    hipPivot.add(hipCap);

    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.scale.set(1.02, 1.0, 1.08);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hipPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.43, 0);
    hipPivot.add(kneePivot);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), pantsMat);
    kneePivot.add(kneeCap);

    const calf = new THREE.Mesh(calfGeo, pantsMat);
    calf.scale.set(0.98, 1.0, 1.06);
    calf.position.y = -0.19;
    calf.castShadow = true;
    kneePivot.add(calf);

    // Subtle trouser hem cuff right above the shoe collar
    const pantCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.056, 0.042, 14),
      pantsMat,
    );
    pantCuff.position.y = -0.355;
    kneePivot.add(pantCuff);

    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -0.39, 0);
    kneePivot.add(anklePivot);

    // Multi-part anatomical sneaker / boot (curved vamp + tongue/eye-stay + heel counter + rounded sole)
    const shoeUpper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.054, 0.136, 6, 12),
      shoeMat,
    );
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(1.04, 1.0, 0.78);
    shoeUpper.position.set(0, -0.024, 0.058);
    shoeUpper.castShadow = true;
    anklePivot.add(shoeUpper);

    const shoeCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.06, 0.052, 12),
      shoeMat,
    );
    shoeCollar.position.set(0, 0.005, 0.005);
    anklePivot.add(shoeCollar);

    const shoeTongue = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.02, 0.088),
      protagonistStyle === 'franklin' ? soleMat : _sharedDarkTrimMat,
    );
    shoeTongue.position.set(0, 0.015, 0.052);
    shoeTongue.rotation.x = 0.28;
    anklePivot.add(shoeTongue);

    const midsole = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.053, 0.144, 4, 10),
      protagonistStyle === 'franklin' ? soleMat : _sharedDarkTrimMat,
    );
    midsole.rotation.x = Math.PI / 2;
    midsole.scale.set(1.06, 1.0, 0.26);
    midsole.position.set(0, -0.051, 0.056);
    anklePivot.add(midsole);

    const outsole = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.148, 4, 12),
      _sharedDarkTrimMat,
    );
    outsole.rotation.x = Math.PI / 2;
    outsole.scale.set(1.08, 1.0, 0.14);
    outsole.position.set(0, -0.065, 0.056);
    anklePivot.add(outsole);

    // Subtle laced vamp bars on sneakers/boots
    for (let l = 0; l < 3; l++) {
      const lace = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 0.008, 0.01),
        protagonistStyle === 'franklin' ? soleMat : _sharedRimMat,
      );
      lace.position.set(0, 0.012 - l * 0.01, 0.046 + l * 0.022);
      anklePivot.add(lace);
    }

    pelvisGroup.add(hipPivot);
    return { hipPivot, kneePivot, anklePivot };
  };

  const leftLegRig = makeLeg(-0.115);
  const rightLegRig = makeLeg(0.115);

  // Upper Body Torso Group (rotates counter to pelvis for natural human spinal twist!)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.07, 0);
  pelvisGroup.add(torsoGroup);

  const torso = new THREE.Mesh(getSculptedTorsoGeometry(), jacketMat);
  torso.scale.set(1.05, 1.0, 0.68);
  torso.position.set(0, 0.27, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  torsoGroup.add(torso);

  const traps = new THREE.Mesh(
    new THREE.CylinderGeometry(0.104, 0.205, 0.095, 16),
    protagonistStyle === 'trevor' ? skinMat : jacketMat,
  );
  traps.scale.set(1.18, 1.0, 0.68);
  traps.position.set(0, 0.51, 0.0);
  torsoGroup.add(traps);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.078, 0.155, 16),
    skinMat,
  );
  neck.position.set(0, 0.56, 0.008);
  torsoGroup.add(neck);

  // Crew-neck shirt collar trim for casual T-shirt characters (Franklin & short-sleeve peds)
  if (isShortSleeve) {
    const collarRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.092, 0.015, 8, 20),
      jacketMat,
    );
    collarRim.rotation.x = Math.PI * 0.45;
    collarRim.scale.set(1.06, 0.94, 1);
    collarRim.position.set(0, 0.525, 0.016);
    torsoGroup.add(collarRim);
  }

  if (protagonistStyle === 'michael') {
    const shirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.078, 0.068, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 }),
    );
    shirt.scale.set(0.95, 1, 0.45);
    shirt.position.set(0, 0.3, 0.125);
    torsoGroup.add(shirt);

    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.34, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.12 }),
    );
    tie.position.set(0, 0.31, 0.155);
    torsoGroup.add(tie);

    const pocketSq = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.022, 0.012),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }),
    );
    pocketSq.position.set(-0.095, 0.39, 0.145);
    pocketSq.rotation.z = -0.15;
    torsoGroup.add(pocketSq);

    [-0.068, 0.068].forEach((lx) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.28, 0.025), jacketMat);
      lapel.position.set(lx, 0.38, 0.145);
      lapel.rotation.z = lx > 0 ? 0.16 : -0.16;
      torsoGroup.add(lapel);
    });
  } else if (protagonistStyle === 'franklin') {
    const collarSkin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.104, 0.065, 14),
      skinMat,
    );
    collarSkin.position.set(0, 0.525, 0.018);
    torsoGroup.add(collarSkin);

    const chain = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.0075, 6, 18),
      _sharedChromeMat,
    );
    chain.rotation.x = Math.PI * 0.42;
    chain.position.set(0, 0.47, 0.055);
    torsoGroup.add(chain);
  } else if (protagonistStyle === 'trevor') {
    // Ribbed tank-top shoulder straps
    [-0.108, 0.108].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.08, 0.135), jacketMat);
      strap.position.set(sx, 0.515, 0.0);
      strap.rotation.z = sx > 0 ? -0.16 : 0.16;
      torsoGroup.add(strap);
    });

    const tagCord = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.004, 5, 16),
      _sharedChromeMat,
    );
    tagCord.rotation.x = Math.PI * 0.44;
    tagCord.position.set(0, 0.47, 0.048);
    torsoGroup.add(tagCord);
    const dogTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.042, 0.005),
      _sharedChromeMat,
    );
    dogTag.position.set(0.015, 0.42, 0.145);
    dogTag.rotation.z = 0.14;
    torsoGroup.add(dogTag);
  } else if (protagonistStyle === 'cop') {
    const badge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.024, 8),
      _sharedGoldRimMat,
    );
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0.11, 0.41, 0.148);
    torsoGroup.add(badge);

    const radioMic = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.052, 0.028),
      _sharedDarkTrimMat,
    );
    radioMic.position.set(-0.14, 0.47, 0.11);
    torsoGroup.add(radioMic);

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.186, 0.186, 0.075, 16),
      _sharedDarkTrimMat,
    );
    belt.scale.set(1.16, 1, 0.76);
    belt.position.set(0, 0.02, 0);
    torsoGroup.add(belt);

    const holster = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.13, 0.075),
      _sharedDarkTrimMat,
    );
    holster.position.set(0.215, -0.02, 0.02);
    torsoGroup.add(holster);
    [-0.14, -0.06, 0.08].forEach((px) => {
      const pouch = new THREE.Mesh(
        new THREE.BoxGeometry(0.062, 0.068, 0.045),
        _sharedDarkTrimMat,
      );
      pouch.position.set(px, 0.02, 0.145);
      torsoGroup.add(pouch);
    });
  } else if (pedSeed % 4 === 2) {
    const pack = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.115, 0.16, 6, 10),
      new THREE.MeshStandardMaterial({
        color: (pedSeed & 1) === 0 ? 0x1e293b : 0x57534e,
        roughness: 0.82,
      }),
    );
    pack.scale.set(1.15, 1.0, 0.62);
    pack.position.set(0, 0.31, -0.17);
    pack.castShadow = true;
    torsoGroup.add(pack);
  }

  // Seamless Vertex-Sculpted Anatomical Human Head (no mismatched jaw sphere!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.695, 0.012);

  const faceTex = getFaceTexture(skinColor, hairColor, protagonistStyle);
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    bumpMap: textures?.faceBump,
    bumpScale: textures ? 0.0026 : 0,
    roughness: 0.47,
    metalness: 0.01,
    sheen: 0.28,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffcab0),
    clearcoat: 0.05,
    clearcoatRoughness: 0.46,
  });

  // SphereGeometry rotated so U=0.5 faces straight +Z; natural elongated head proportions
  const cranium = new THREE.Mesh(getSculptedHeadGeometry(), faceMat);
  cranium.rotation.y = -Math.PI / 2;
  cranium.scale.set(1.03, 1.09, 0.92);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Anatomical Multi-Part Ears (outer helix pinna + darker inner concha recess)
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(skinColor).multiplyScalar(0.72),
    roughness: 0.68,
  });
  [-0.096, 0.096].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), skinMat);
    ear.scale.set(0.38, 1.18, 0.72);
    ear.position.set(ex, -0.01, -0.01);
    ear.rotation.y = ex > 0 ? 0.22 : -0.22;
    headGroup.add(ear);

    const concha = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), innerEarMat);
    concha.scale.set(0.32, 0.95, 0.58);
    concha.position.set(ex * 1.015, -0.011, -0.008);
    headGroup.add(concha);
  });

  // Sculpted Nose Bridge & Tip aligned smoothly to facial contours
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.0135, 0.036, 6, 10), skinMat);
  nose.rotation.x = -0.24;
  nose.position.set(0, -0.011, 0.12);
  headGroup.add(nose);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 8, 8), skinMat);
  noseTip.scale.set(1.18, 0.84, 0.94);
  noseTip.position.set(0, -0.028, 0.125);
  headGroup.add(noseTip);

  // Fibrous Textured Hair Cap + Barber-switchable crowns
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.122, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.53),
    hairMat,
  );
  hairCap.scale.set(0.84, 1.07, 1.04);
  hairCap.position.set(0, 0.012, -0.006);
  headGroup.add(hairCap);

  const hairFadeCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.108, 0.044, 18),
    hairMat,
  );
  hairFadeCrown.scale.set(0.88, 1, 1.08);
  hairFadeCrown.position.set(0, 0.125, -0.005);
  hairFadeCrown.visible = protagonistStyle === 'franklin';
  headGroup.add(hairFadeCrown);

  const hairPompadour = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.118, 6, 10),
    hairMat,
  );
  hairPompadour.rotation.x = Math.PI / 2;
  hairPompadour.scale.set(1.22, 1.0, 0.54);
  hairPompadour.position.set(0.01, 0.122, 0.018);
  hairPompadour.visible = protagonistStyle === 'michael';
  headGroup.add(hairPompadour);

  const hairMohawk = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.078, 0.22), hairMat);
  hairMohawk.position.set(0, 0.136, -0.01);
  hairMohawk.visible = false;
  headGroup.add(hairMohawk);

  if (protagonistStyle === 'michael') {
    const shadesMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0e14,
      roughness: 0.08,
      metalness: 0.85,
      clearcoat: 1.0,
    });
    [-0.039, 0.039].forEach((lx) => {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.027, 0.016, 12), shadesMat);
      lens.rotation.x = Math.PI / 2;
      lens.scale.set(1.2, 1, 0.82);
      lens.position.set(lx, 0.016, 0.119);
      headGroup.add(lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.009, 0.014), shadesMat);
    bridge.position.set(0, 0.02, 0.121);
    headGroup.add(bridge);
  } else if (protagonistStyle === 'trevor') {
    [-0.095, 0.095].forEach((tx) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.033, 8, 8), hairMat);
      tuft.scale.set(0.62, 1.15, 1.32);
      tuft.position.set(tx, 0.064, -0.02);
      headGroup.add(tuft);
    });
  } else if (protagonistStyle === 'cop') {
    const capMat = new THREE.MeshStandardMaterial({
      color: 0x121c2d,
      roughness: 0.62,
      metalness: 0.1,
    });
    const capCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.124, 0.13, 0.075, 16),
      capMat,
    );
    capCrown.scale.set(0.9, 1, 1.06);
    capCrown.position.set(0, 0.114, 0);
    headGroup.add(capCrown);

    const capVisor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.134, 0.134, 0.02, 14, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
      _sharedDarkTrimMat,
    );
    capVisor.position.set(0, 0.08, 0.062);
    capVisor.rotation.x = 0.14;
    headGroup.add(capVisor);

    const capBadge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.018, 8),
      _sharedGoldRimMat,
    );
    capBadge.rotation.x = Math.PI / 2;
    capBadge.position.set(0, 0.114, 0.13);
    headGroup.add(capBadge);
  } else {
    if (pedSeed % 5 === 1) {
      const pedCapMat = new THREE.MeshStandardMaterial({
        color: pedSeed % 2 === 0 ? 0x1e3a8a : 0x991b1b,
        roughness: 0.72,
      });
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.125, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        pedCapMat,
      );
      crown.scale.set(0.86, 1.04, 1.06);
      crown.position.set(0, 0.022, 0);
      headGroup.add(crown);
      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.132, 0.132, 0.015, 12, 1, false, -Math.PI * 0.34, Math.PI * 0.68),
        pedCapMat,
      );
      visor.position.set(0, 0.044, 0.054);
      visor.rotation.x = 0.12;
      headGroup.add(visor);
    } else if (pedSeed % 5 === 3) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), hairMat);
      bun.position.set(0, 0.058, -0.134);
      headGroup.add(bun);
    }
    if (pedSeed % 3 === 0) {
      const shadesMat = new THREE.MeshPhysicalMaterial({
        color: 0x090b10,
        roughness: 0.1,
        metalness: 0.8,
        clearcoat: 1.0,
      });
      [-0.038, 0.038].forEach((lx) => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.026, 0.014), shadesMat);
        lens.position.set(lx, 0.016, 0.121);
        headGroup.add(lens);
      });
    }
  }

  torsoGroup.add(headGroup);

  // Articulated 2-Segment Anatomical Human Arms + Tailored Sleeves/Cuffs + 5-Digit Hands
  const shoulderMat = protagonistStyle === 'trevor' ? skinMat : jacketMat;
  const upperArmMat = isLongSleeve ? jacketMat : skinMat;
  const upperArmGeo = getSculptedUpperArmGeometry();
  const forearmGeo = getSculptedForearmGeometry();

  const makeArm = (x: number) => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(x, 0.46, 0);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), shoulderMat);
    deltoid.scale.set(1.06, 0.96, 1.0);
    shoulderPivot.add(deltoid);

    const upperArm = new THREE.Mesh(upperArmGeo, upperArmMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulderPivot.add(upperArm);

    // Crisp short-sleeve cloth cuff wrapping upper bicep for T-shirt outfits
    if (isShortSleeve) {
      const shortSleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.062, 0.15, 14),
        jacketMat,
      );
      shortSleeve.position.y = -0.065;
      shortSleeve.castShadow = true;
      shoulderPivot.add(shortSleeve);
    }

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.27, 0);
    shoulderPivot.add(elbowPivot);

    const forearmMat = isLongSleeve ? jacketMat : skinMat;
    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), forearmMat);
    elbowPivot.add(elbowCap);

    const forearm = new THREE.Mesh(forearmGeo, forearmMat);
    forearm.position.y = -0.13;
    forearm.castShadow = true;
    elbowPivot.add(forearm);

    if (isLongSleeve) {
      const wristCuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.039, 0.037, 0.032, 12),
        jacketMat,
      );
      wristCuff.position.y = -0.232;
      elbowPivot.add(wristCuff);
    }

    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.252, 0);

    const palm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.04, 4, 8),
      skinMat,
    );
    palm.scale.set(0.82, 1.0, 1.2);
    palm.position.y = -0.012;
    handGroup.add(palm);

    // 4 tapered relaxed fingers
    [-0.019, -0.0065, 0.0065, 0.019].forEach((fz, fi) => {
      const digit = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.0078, 0.034 - (fi === 0 || fi === 3 ? 0.006 : 0), 4, 6),
        skinMat,
      );
      digit.position.set(0.004, -0.05, fz);
      digit.rotation.z = x > 0 ? 0.24 : -0.24;
      handGroup.add(digit);
    });

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.03, 4, 6), skinMat);
    thumb.position.set(x > 0 ? -0.02 : 0.02, -0.022, 0.03);
    thumb.rotation.z = x > 0 ? -0.48 : 0.48;
    handGroup.add(thumb);

    elbowPivot.add(handGroup);
    torsoGroup.add(shoulderPivot);
    return { shoulderPivot, elbowPivot };
  };

  const leftArmRig = makeArm(-0.262);
  const rightArmRig = makeArm(0.262);

  if (protagonistStyle === 'franklin' || protagonistStyle === 'michael' || protagonistStyle === 'trevor') {
    const watch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.022, 12),
      protagonistStyle === 'franklin' ? _sharedGoldRimMat : _sharedChromeMat,
    );
    watch.position.set(0, -0.215, 0);
    leftArmRig.elbowPivot.add(watch);
  }

  // Tailored jacket zipper / button placket on civilian long-sleeve jackets
  if (!protagonistStyle && isLongSleeve) {
    const placket = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.44, 0.014),
      _sharedDarkTrimMat,
    );
    placket.position.set(0, 0.28, 0.146);
    torsoGroup.add(placket);
  }

  // Multi-part Realistic 3D Weapon Arsenal Attached to Right Hand
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.26, 0.08);
  weaponGroup.visible = hasWeapon;

  const gunSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0x20252d,
    roughness: 0.24,
    metalness: 0.92,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });
  const gunMatteMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.56,
    metalness: 0.52,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x5c371c,
    roughness: 0.68,
    metalness: 0.06,
  });
  const oliveOrdMat = new THREE.MeshStandardMaterial({
    color: 0x3b4d2b,
    roughness: 0.58,
    metalness: 0.24,
  });
  const opticLensMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const redDotMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  const weaponBarrel = new THREE.Group();
  weaponGroup.add(weaponBarrel);

  // 1. Tactical Pistol
  const pistolMesh = new THREE.Group();
  const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.052, 0.24), gunSteelMat);
  pSlide.position.set(0, 0.038, 0.09);
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.028, 0.21), gunMatteMat);
  pFrame.position.set(0, 0.008, 0.08);
  const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.06), gunMatteMat);
  pGrip.position.set(0, -0.042, 0.006);
  pGrip.rotation.x = -0.24;
  const pBore = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.25, 8), _sharedChromeMat);
  pBore.rotation.x = Math.PI / 2;
  pBore.position.set(0, 0.04, 0.095);
  pistolMesh.add(pSlide, pFrame, pGrip, pBore);
  weaponBarrel.add(pistolMesh);

  // 2. Micro SMG (Receiver + Suppressor + Extended Mag + Wire Stock)
  const smgMesh = new THREE.Group();
  const smgRec = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.075, 0.28), gunSteelMat);
  smgRec.position.set(0, 0.03, 0.09);
  const smgSupp = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.2, 10), gunMatteMat);
  smgSupp.rotation.x = Math.PI / 2;
  smgSupp.position.set(0, 0.038, 0.31);
  const smgGrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.056), gunMatteMat);
  smgGrip.position.set(0, -0.042, 0.01);
  smgGrip.rotation.x = -0.22;
  const smgExtMag = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.19, 0.044), gunSteelMat);
  smgExtMag.position.set(0, -0.075, 0.15);
  smgExtMag.rotation.x = 0.18;
  const smgStock = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.042, 0.16), gunSteelMat);
  smgStock.position.set(0, 0.032, -0.11);
  smgMesh.add(smgRec, smgSupp, smgGrip, smgExtMag, smgStock);
  smgMesh.visible = false;
  weaponBarrel.add(smgMesh);

  // 3. Pump Shotgun (Walnut Stock + Steel Receiver + Twin Tube + Ribbed Pump)
  const shotgunMesh = new THREE.Group();
  const sgRec = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.072, 0.24), gunSteelMat);
  sgRec.position.set(0, 0.025, 0.08);
  const sgStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.086, 0.27), walnutMat);
  sgStock.position.set(0, -0.008, -0.15);
  sgStock.rotation.x = 0.14;
  const sgTubeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 10), gunSteelMat);
  sgTubeTop.rotation.x = Math.PI / 2;
  sgTubeTop.position.set(0, 0.042, 0.45);
  const sgTubeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 10), gunMatteMat);
  sgTubeBot.rotation.x = Math.PI / 2;
  sgTubeBot.position.set(0, 0.012, 0.39);
  const sgPump = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.2, 10), walnutMat);
  sgPump.rotation.x = Math.PI / 2;
  sgPump.position.set(0, 0.012, 0.37);
  shotgunMesh.add(sgRec, sgStock, sgTubeTop, sgTubeBot, sgPump);
  shotgunMesh.visible = false;
  weaponBarrel.add(shotgunMesh);

  // 4. Tactical Carbine (Quad-Rail + Red Dot Optic + Curved STANAG Mag + Collapsible Stock)
  const carbineMesh = new THREE.Group();
  const cbRec = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.084, 0.28), gunMatteMat);
  cbRec.position.set(0, 0.028, 0.09);
  const cbRail = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.058, 0.32), gunSteelMat);
  cbRail.position.set(0, 0.036, 0.37);
  const cbBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 8), gunSteelMat);
  cbBarrel.rotation.x = Math.PI / 2;
  cbBarrel.position.set(0, 0.038, 0.58);
  const cbStock = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.098, 0.25), gunMatteMat);
  cbStock.position.set(0, 0.015, -0.15);
  const cbGrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.052), gunMatteMat);
  cbGrip.position.set(0, -0.045, 0.0);
  cbGrip.rotation.x = -0.25;
  const cbMag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.18, 0.068), gunSteelMat);
  cbMag.position.set(0, -0.072, 0.14);
  cbMag.rotation.x = 0.22;
  const cbOptic = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), gunSteelMat);
  cbOptic.rotation.x = Math.PI / 2;
  cbOptic.position.set(0, 0.092, 0.11);
  const cbLens = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.01, 10), redDotMat);
  cbLens.rotation.x = Math.PI / 2;
  cbLens.position.set(0, 0.092, 0.162);
  carbineMesh.add(cbRec, cbRail, cbBarrel, cbStock, cbGrip, cbMag, cbOptic, cbLens);
  carbineMesh.visible = false;
  weaponBarrel.add(carbineMesh);

  // 5. Heavy Sniper (Fluted Barrel + Muzzle Brake + Chassis + Telescopic Scope + Bipod)
  const sniperMesh = new THREE.Group();
  const snChassis = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.088, 0.42), oliveOrdMat);
  snChassis.position.set(0, 0.024, 0.14);
  const snStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 0.28), gunMatteMat);
  snStock.position.set(0, 0.008, -0.18);
  const snBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.56, 10), gunSteelMat);
  snBarrel.rotation.x = Math.PI / 2;
  snBarrel.position.set(0, 0.048, 0.56);
  const snBrake = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, 0.085), gunSteelMat);
  snBrake.position.set(0, 0.048, 0.86);
  const snScopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.28, 12), gunMatteMat);
  snScopeTube.rotation.x = Math.PI / 2;
  snScopeTube.position.set(0, 0.105, 0.16);
  const snScopeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.023, 0.08, 12), gunSteelMat);
  snScopeBell.rotation.x = Math.PI / 2;
  snScopeBell.position.set(0, 0.105, 0.29);
  const snGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.008, 12), opticLensMat);
  snGlass.rotation.x = Math.PI / 2;
  snGlass.position.set(0, 0.105, 0.33);
  [-0.06, 0.06].forEach((bx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), gunSteelMat);
    leg.position.set(bx, -0.055, 0.38);
    leg.rotation.z = bx > 0 ? 0.38 : -0.38;
    sniperMesh.add(leg);
  });
  sniperMesh.add(snChassis, snStock, snBarrel, snBrake, snScopeTube, snScopeBell, snGlass);
  sniperMesh.visible = false;
  weaponBarrel.add(sniperMesh);

  // 6. RPG-7 Rocket Launcher (Launch Tube + Wood Sleeve + Venturi Cone + Conical Warhead)
  const rpgMesh = new THREE.Group();
  const rpgTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.96, 12), gunSteelMat);
  rpgTube.rotation.x = Math.PI / 2;
  rpgTube.position.set(0, 0.06, 0.24);
  const rpgWood = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.36, 12), walnutMat);
  rpgWood.rotation.x = Math.PI / 2;
  rpgWood.position.set(0, 0.06, 0.16);
  const rpgRearCone = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.068, 0.16, 12), gunMatteMat);
  rpgRearCone.rotation.x = Math.PI / 2;
  rpgRearCone.position.set(0, 0.06, -0.31);
  const rpgHead = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.26, 12), oliveOrdMat);
  rpgHead.rotation.x = Math.PI / 2;
  rpgHead.position.set(0, 0.06, 0.84);
  const rpgGrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.05), walnutMat);
  rpgGrip.position.set(0, -0.025, 0.04);
  rpgMesh.add(rpgTube, rpgWood, rpgRearCone, rpgHead, rpgGrip);
  rpgMesh.visible = false;
  weaponBarrel.add(rpgMesh);

  // 7. Frag Grenade (Grooved Olive Sphere + Brass Fuse Spoon + Pin Ring)
  const grenadeMesh = new THREE.Group();
  const grBody = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), oliveOrdMat);
  grBody.scale.set(0.88, 1.18, 0.88);
  grBody.position.set(0, 0.015, 0.05);
  const grFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.038, 8), _sharedGoldRimMat);
  grFuse.position.set(0, 0.085, 0.05);
  const grRing = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 5, 10), _sharedChromeMat);
  grRing.position.set(0.026, 0.085, 0.05);
  grenadeMesh.add(grBody, grFuse, grRing);
  grenadeMesh.visible = false;
  weaponBarrel.add(grenadeMesh);

  // Multi-Petal 3D Star Muzzle Blast
  const muzzleFlash = new THREE.Group();
  const flashCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfffbeb }),
  );
  muzzleFlash.add(flashCore);
  const petalGeo = new THREE.ConeGeometry(0.055, 0.28, 6);
  const petalMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.9,
  });
  [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].forEach((ang, idx) => {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.rotation.z = ang;
    if (idx < 2) {
      petal.position.set(Math.sin(-ang) * 0.1, Math.cos(-ang) * 0.1, 0.03);
    } else {
      petal.rotation.x = Math.PI / 2;
      petal.position.set(0, 0, 0.12);
    }
    muzzleFlash.add(petal);
  });
  muzzleFlash.position.set(0, 0.04, 0.25);
  muzzleFlash.visible = false;
  weaponGroup.add(muzzleFlash);

  rightArmRig.elbowPivot.add(weaponGroup);

  const setWeaponVisual = (w: WeaponKind) => {
    weaponGroup.visible = w !== 'fists';
    pistolMesh.visible = w === 'pistol';
    smgMesh.visible = w === 'smg';
    shotgunMesh.visible = w === 'shotgun';
    carbineMesh.visible = w === 'carbine';
    sniperMesh.visible = w === 'sniper';
    rpgMesh.visible = w === 'rpg';
    grenadeMesh.visible = w === 'grenade';

    if (w === 'pistol') {
      muzzleFlash.position.set(0, 0.04, 0.26);
      muzzleFlash.scale.setScalar(0.85);
    } else if (w === 'smg') {
      muzzleFlash.position.set(0, 0.038, 0.44);
      muzzleFlash.scale.setScalar(0.95);
    } else if (w === 'shotgun') {
      muzzleFlash.position.set(0, 0.042, 0.76);
      muzzleFlash.scale.setScalar(1.35);
    } else if (w === 'carbine') {
      muzzleFlash.position.set(0, 0.038, 0.74);
      muzzleFlash.scale.setScalar(1.15);
    } else if (w === 'sniper') {
      muzzleFlash.position.set(0, 0.048, 0.94);
      muzzleFlash.scale.setScalar(1.4);
    } else if (w === 'rpg') {
      muzzleFlash.position.set(0, 0.06, 0.98);
      muzzleFlash.scale.setScalar(1.65);
    } else if (w === 'grenade') {
      muzzleFlash.position.set(0, 0.04, 0.18);
      muzzleFlash.scale.setScalar(0.4);
    }
  };

  const setOutfit = (jacketHex: number, pantsHex: number, shoeHex?: number) => {
    jacketMat.color.setHex(jacketHex);
    pantsMat.color.setHex(pantsHex);
    if (shoeHex !== undefined) shoeMat.color.setHex(shoeHex);
  };

  const setHairStyle = (styleIdx: number, hairHex: number) => {
    hairMat.color.setHex(hairHex);
    const mod = ((styleIdx % 4) + 4) % 4;
    hairCap.visible = mod !== 3; // 3 = clean buzz/shaved
    hairFadeCrown.visible = mod === 0;
    hairPompadour.visible = mod === 1;
    hairMohawk.visible = mod === 2;
  };

  return {
    group,
    shadow,
    pelvisGroup,
    torsoGroup,
    torso,
    headGroup,
    leftArm: leftArmRig.shoulderPivot,
    rightArm: rightArmRig.shoulderPivot,
    leftElbow: leftArmRig.elbowPivot,
    rightElbow: rightArmRig.elbowPivot,
    leftLeg: leftLegRig.hipPivot,
    rightLeg: rightLegRig.hipPivot,
    leftKnee: leftLegRig.kneePivot,
    rightKnee: rightLegRig.kneePivot,
    leftAnkle: leftLegRig.anklePivot,
    rightAnkle: rightLegRig.anklePivot,
    weaponGroup,
    weaponBarrel,
    muzzleFlash,
    setWeaponVisual,
    setOutfit,
    setHairStyle,
  };
}

/**
 * Biomechanical human locomotion animation:
 * - Pelvis vertical double-frequency stride bob + lateral hip sway + idle weight shift
 * - Thoracic counter-twist & forward athletic lean
 * - Articulated thigh swing + asymmetric knee flex (lift/push-off) + ankle heel-strike/toe-off
 * - Counter-swinging shoulders & naturally curved elbows + two-handed rifle support grip
 * - Gentle idle breathing, natural relaxed arm posture, and subtle head glance when stationary
 */
export function animateCharacterGait(
  rig: CharacterRig,
  phase: number,
  moveFactor: number,
  sprintFactor: number,
  isAiming: boolean,
  isShooting: boolean,
  elapsed: number,
  weapon: WeaponKind = 'pistol',
  recoil = 0,
  squat = 0,
): void {
  const amp = 0.56 + sprintFactor * 0.34;
  const sinP = Math.sin(phase);
  const cosP = Math.cos(phase);
  const idleWeight = 1 - moveFactor;

  // Pelvis vertical bounce (twice per full stride cycle) + subtle idle breathing, landing squat & weight shift
  const breath = Math.sin(elapsed * 2.2) * 0.011;
  const idleSway = Math.sin(elapsed * 1.1) * 0.024 * idleWeight;
  const strideBob = Math.abs(sinP) * (0.042 + sprintFactor * 0.032) * moveFactor;
  rig.pelvisGroup.position.y = 0.89 + strideBob + breath * idleWeight - squat * 0.14;
  rig.pelvisGroup.rotation.z = cosP * 0.046 * moveFactor + idleSway;
  rig.pelvisGroup.rotation.y = sinP * 0.08 * moveFactor;

  // Torso counter-rotation, recoil lean & forward athletic lean
  rig.torsoGroup.rotation.y = isAiming
    ? -0.22
    : -sinP * 0.14 * moveFactor + Math.sin(elapsed * 0.9) * 0.025 * idleWeight;
  rig.torsoGroup.rotation.x =
    moveFactor * (0.06 + sprintFactor * 0.14) + breath * 0.72 + squat * 0.18 - recoil * 0.11;

  // Keep head level and slightly forward-stabilized + subtle lifelike idle glance
  const idleGlance = isAiming ? 0 : Math.sin(elapsed * 0.72) * 0.09 * idleWeight;
  rig.headGroup.rotation.x =
    -rig.torsoGroup.rotation.x * 0.75 + Math.cos(elapsed * 1.1) * 0.026 * idleWeight;
  rig.headGroup.rotation.y = -rig.torsoGroup.rotation.y * 0.6 + idleGlance;

  // Left & Right Hip + Knee + Ankle heel-strike / toe-off kinematics (natural slightly relaxed idle stance)
  const lHip = -sinP * amp * moveFactor - squat * 0.42 - 0.02 * idleWeight;
  const rHip = sinP * amp * moveFactor - squat * 0.42 + 0.02 * idleWeight;
  rig.leftLeg.rotation.set(lHip, -0.04 * idleWeight, -idleSway * 0.48 - 0.015 * idleWeight);
  rig.rightLeg.rotation.set(rHip, 0.04 * idleWeight, -idleSway * 0.48 + 0.015 * idleWeight);

  const lKneeFlex =
    moveFactor *
      (Math.max(0, Math.sin(phase - 0.65)) * (0.88 + sprintFactor * 0.35) +
        Math.max(0, -sinP) * 0.25) +
    squat * 0.82 +
    0.05 * idleWeight;
  const rKneeFlex =
    moveFactor *
      (Math.max(0, Math.sin(phase + Math.PI - 0.65)) * (0.88 + sprintFactor * 0.35) +
        Math.max(0, sinP) * 0.25) +
    squat * 0.82 +
    0.05 * idleWeight;

  rig.leftKnee.rotation.x = THREE.MathUtils.clamp(lKneeFlex, 0.04, 1.35);
  rig.rightKnee.rotation.x = THREE.MathUtils.clamp(rKneeFlex, 0.04, 1.35);

  const lToeOff = Math.max(0, -cosP) * 0.28 * moveFactor;
  const rToeOff = Math.max(0, cosP) * 0.28 * moveFactor;
  rig.leftAnkle.rotation.x = -lHip * 0.35 - lKneeFlex * 0.25 + lToeOff;
  rig.rightAnkle.rotation.x = -rHip * 0.35 - rKneeFlex * 0.25 + rToeOff;

  // Arms swing opposite to legs with natural elbow curve; relaxed natural idle hang
  const armAmp = (0.44 + sprintFactor * 0.38) * moveFactor;
  const lShoulder = sinP * armAmp + 0.03 * idleWeight;
  const rShoulder = -sinP * armAmp - 0.02 * idleWeight;
  const isTwoHanded =
    weapon === 'smg' ||
    weapon === 'shotgun' ||
    weapon === 'carbine' ||
    weapon === 'sniper' ||
    weapon === 'rpg';

  if (isAiming || isShooting || recoil > 0.05) {
    const kick = recoil * (isTwoHanded ? 0.26 : 0.34);
    rig.rightArm.rotation.set(-1.38 - kick, -0.06, -0.04);
    rig.rightElbow.rotation.x = -0.22 - kick * 0.55;
    if (isTwoHanded) {
      rig.leftArm.rotation.set(-1.18 - kick * 0.75, 0.44, 0.14);
      rig.leftElbow.rotation.x = -0.68 - kick * 0.4;
    } else {
      rig.leftArm.rotation.set(-0.35, 0.12, 0.1);
      rig.leftElbow.rotation.x = -0.55;
    }
  } else {
    rig.leftArm.rotation.set(lShoulder, 0.06 * idleWeight, 0.065 + breath * 0.38);
    rig.leftElbow.rotation.x =
      -0.18 - (0.34 + sprintFactor * 0.55) * moveFactor - Math.max(0, -sinP) * 0.3 * moveFactor;
    rig.rightArm.rotation.set(rShoulder, -0.06 * idleWeight, -0.065 - breath * 0.38);
    rig.rightElbow.rotation.x =
      -0.18 - (0.34 + sprintFactor * 0.55) * moveFactor - Math.max(0, sinP) * 0.3 * moveFactor;
  }
}

export function animateCharacterSwim(
  rig: CharacterRig,
  elapsed: number,
  moveFactor: number,
  sprintFactor: number,
): void {
  const speed = 3.2 + moveFactor * (2.6 + sprintFactor * 2.2);
  const p = elapsed * speed;
  const sinP = Math.sin(p);
  const cosP = Math.cos(p);

  // Float horizontally when swimming forward, upright treading water when idle
  rig.pelvisGroup.position.y = 0.88 + Math.sin(elapsed * 2.4) * 0.04;
  rig.pelvisGroup.rotation.z = cosP * 0.14 * moveFactor;
  rig.pelvisGroup.rotation.y = sinP * 0.18 * moveFactor;

  rig.torsoGroup.rotation.x = 0.12 + moveFactor * 1.18;
  rig.torsoGroup.rotation.y = -sinP * 0.22 * moveFactor;

  rig.headGroup.rotation.x = -rig.torsoGroup.rotation.x * 0.82;
  rig.headGroup.rotation.y = -rig.torsoGroup.rotation.y * 0.7;

  // Freestyle flutter kick
  const kickAmp = 0.28 + moveFactor * 0.42;
  rig.leftLeg.rotation.set(0.2 + sinP * kickAmp, 0, 0);
  rig.rightLeg.rotation.set(0.2 - sinP * kickAmp, 0, 0);
  rig.leftKnee.rotation.x = 0.25 + Math.max(0, -sinP) * 0.35;
  rig.rightKnee.rotation.x = 0.25 + Math.max(0, sinP) * 0.35;
  rig.leftAnkle.rotation.x = 0.35;
  rig.rightAnkle.rotation.x = 0.35;

  // Freestyle arm strokes when moving / treading scull when idle
  if (moveFactor > 0.15) {
    rig.leftArm.rotation.set(-p, 0, 0.22);
    rig.rightArm.rotation.set(-p + Math.PI, 0, -0.22);
    rig.leftElbow.rotation.x = -0.35 - Math.max(0, cosP) * 0.45;
    rig.rightElbow.rotation.x = -0.35 - Math.max(0, -cosP) * 0.45;
  } else {
    rig.leftArm.rotation.set(-0.4, 0, 0.45 + Math.sin(elapsed * 2.5) * 0.28);
    rig.rightArm.rotation.set(-0.4, 0, -0.45 - Math.sin(elapsed * 2.5) * 0.28);
    rig.leftElbow.rotation.x = -0.7;
    rig.rightElbow.rotation.x = -0.7;
  }
}

export interface QuadrupedRig {
  group: THREE.Group;
  shadow: THREE.Mesh;
  bodyPivot: THREE.Group;
  neckPivot: THREE.Group;
  headPivot: THREE.Group;
  jawPivot?: THREE.Group;
  tailPivot: THREE.Group;
  flLeg: THREE.Group;
  frLeg: THREE.Group;
  blLeg: THREE.Group;
  brLeg: THREE.Group;
  flKnee: THREE.Group;
  frKnee: THREE.Group;
  blKnee: THREE.Group;
  brKnee: THREE.Group;
}

export interface BirdRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  wingLOuter: THREE.Group;
  wingROuter: THREE.Group;
  tailPivot: THREE.Group;
  legsGroup: THREE.Group;
}

export function createDeerModel(
  isStag: boolean,
  contactShadowTex: THREE.Texture,
): QuadrupedRig {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.85),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  const furMat = new THREE.MeshStandardMaterial({
    color: isStag ? 0x855532 : 0x9b6b43,
    roughness: 0.84,
    metalness: 0.02,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xf1e3cd,
    roughness: 0.88,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.86,
  });
  const hoofMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.45,
    metalness: 0.12,
  });
  const antlerMat = new THREE.MeshStandardMaterial({
    color: 0xd6c7b2,
    roughness: 0.72,
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0a09,
    roughness: 0.1,
    clearcoat: 1.0,
  });

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.86, 0);
  group.add(bodyPivot);

  // Barrel torso + chest + hindquarters
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.82, 8, 14), furMat);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.92, 1.0, 1.08);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.72, 6, 10), bellyMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, -0.09, -0.02);
  belly.scale.set(0.84, 1.0, 0.88);
  bodyPivot.add(belly);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.245, 12, 10), furMat);
  chest.position.set(0, 0.03, 0.36);
  chest.scale.set(0.9, 1.06, 1.05);
  chest.castShadow = true;
  bodyPivot.add(chest);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), furMat);
  rump.position.set(0, 0.04, -0.38);
  rump.scale.set(0.94, 1.02, 1.12);
  rump.castShadow = true;
  bodyPivot.add(rump);

  const rumpPatch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), whiteMat);
  rumpPatch.position.set(0, 0.03, -0.56);
  rumpPatch.scale.set(0.82, 0.9, 0.5);
  bodyPivot.add(rumpPatch);

  // Graceful Neck + Head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.14, 0.44);
  bodyPivot.add(neckPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.165, 0.54, 12), furMat);
  neck.position.set(0, 0.21, 0.12);
  neck.rotation.x = 0.48;
  neck.castShadow = true;
  neckPivot.add(neck);

  const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.1, 0.44, 8), bellyMat);
  throat.position.set(0, 0.18, 0.165);
  throat.rotation.x = 0.48;
  neckPivot.add(throat);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.42, 0.25);
  neckPivot.add(headPivot);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), furMat);
  skull.scale.set(0.86, 0.9, 1.18);
  skull.castShadow = true;
  headPivot.add(skull);

  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.088, 0.22, 10), furMat);
  snout.rotation.x = Math.PI / 2 + 0.14;
  snout.position.set(0, -0.028, 0.16);
  headPivot.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), hoofMat);
  nose.scale.set(1.05, 0.85, 0.85);
  nose.position.set(0, -0.035, 0.27);
  headPivot.add(nose);

  [-0.085, 0.085].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(ex, 0.03, 0.07);
    headPivot.add(eye);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.17, 7), furMat);
    ear.position.set(ex * 1.18, 0.095, -0.05);
    ear.rotation.z = ex > 0 ? -0.68 : 0.68;
    ear.rotation.x = -0.35;
    headPivot.add(ear);

    const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.12, 6), bellyMat);
    earInner.position.set(ex * 1.15, 0.095, -0.038);
    earInner.rotation.z = ear.rotation.z;
    earInner.rotation.x = ear.rotation.x;
    headPivot.add(earInner);
  });

  if (isStag) {
    [-1, 1].forEach((side) => {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.42, 7), antlerMat);
      beam.position.set(side * 0.12, 0.24, -0.06);
      beam.rotation.z = side * -0.45;
      beam.rotation.x = -0.32;
      headPivot.add(beam);

      const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.19, 6), antlerMat);
      tine1.position.set(side * 0.14, 0.26, 0.04);
      tine1.rotation.z = side * -0.18;
      tine1.rotation.x = 0.52;
      headPivot.add(tine1);

      const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.012, 0.2, 6), antlerMat);
      tine2.position.set(side * 0.21, 0.39, -0.08);
      tine2.rotation.z = side * -0.1;
      tine2.rotation.x = 0.24;
      headPivot.add(tine2);
    });
  }

  // Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.11, -0.57);
  bodyPivot.add(tailPivot);
  const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.2, 7), whiteMat);
  tailMesh.position.set(0, 0.02, -0.07);
  tailMesh.rotation.x = -Math.PI * 0.56;
  tailPivot.add(tailMesh);

  // Slender articulated deer legs reaching precisely y=0
  const makeDeerLeg = (lx: number, lz: number, isBack: boolean) => {
    const hip = new THREE.Group();
    hip.position.set(lx, -0.08, lz);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(isBack ? 0.072 : 0.06, 0.042, 0.39, 9),
      furMat,
    );
    upper.position.y = -0.195;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.39, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.36, 8), furMat);
    lower.position.y = -0.18;
    lower.castShadow = true;
    knee.add(lower);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.055, 8), hoofMat);
    hoof.position.set(0, -0.365, 0.008);
    knee.add(hoof);

    bodyPivot.add(hip);
    return { hip, knee };
  };

  const fl = makeDeerLeg(-0.145, 0.36, false);
  const fr = makeDeerLeg(0.145, 0.36, false);
  const bl = makeDeerLeg(-0.155, -0.4, true);
  const br = makeDeerLeg(0.155, -0.4, true);

  return {
    group,
    shadow,
    bodyPivot,
    neckPivot,
    headPivot,
    tailPivot,
    flLeg: fl.hip,
    frLeg: fr.hip,
    blLeg: bl.hip,
    brLeg: br.hip,
    flKnee: fl.knee,
    frKnee: fr.knee,
    blKnee: bl.knee,
    brKnee: br.knee,
  };
}

export function createTigerModel(contactShadowTex: THREE.Texture): QuadrupedRig {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 2.35),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xde6b19,
    roughness: 0.78,
    metalness: 0.02,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x161210,
    roughness: 0.85,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xf7ecd9,
    roughness: 0.84,
  });
  const noseMat = new THREE.MeshStandardMaterial({
    color: 0xbe6e67,
    roughness: 0.42,
  });
  const amberEyeMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    roughness: 0.15,
  });
  const fangMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8,
    roughness: 0.28,
  });

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.74, 0);
  group.add(bodyPivot);

  // Muscular big-cat ribcage, spine & flanks
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.02, 8, 16), orangeMat);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.95, 1.0, 1.06);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.88, 6, 12), creamMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, -0.12, 0.02);
  belly.scale.set(0.84, 1.0, 0.82);
  bodyPivot.add(belly);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.295, 14, 12), orangeMat);
  chest.position.set(0, 0.04, 0.44);
  chest.scale.set(0.96, 1.04, 1.04);
  chest.castShadow = true;
  bodyPivot.add(chest);

  const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), creamMat);
  chestBib.position.set(0, -0.05, 0.56);
  chestBib.scale.set(0.86, 0.92, 0.72);
  bodyPivot.add(chestBib);

  const shoulderHump = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), orangeMat);
  shoulderHump.position.set(0, 0.12, 0.38);
  shoulderHump.scale.set(1.02, 0.82, 0.95);
  bodyPivot.add(shoulderHump);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.265, 12, 10), orangeMat);
  rump.position.set(0, 0.02, -0.46);
  rump.scale.set(0.92, 0.98, 1.12);
  rump.castShadow = true;
  bodyPivot.add(rump);

  // Crisp tiger stripes along ribcage and hindquarters
  [-0.38, -0.22, -0.06, 0.1, 0.26, 0.42].forEach((sz, idx) => {
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.268 + (idx > 3 ? 0.015 : 0), 0.018, 6, 18, Math.PI * 1.25),
      stripeMat,
    );
    stripe.position.set(0, 0.02, sz);
    stripe.rotation.z = -Math.PI * 0.125;
    stripe.scale.set(0.96, 1.05, 1.0);
    bodyPivot.add(stripe);
  });

  // Heavy muscular neck + roaring feline head with articulated fangs/jaw
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.12, 0.56);
  bodyPivot.add(neckPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.24, 0.34, 12), orangeMat);
  neck.position.set(0, 0.08, 0.14);
  neck.rotation.x = 0.82;
  neck.castShadow = true;
  neckPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.16, 0.28);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 12), orangeMat);
  cranium.scale.set(1.06, 0.94, 1.04);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Cheek ruffs
  [-0.145, 0.145].forEach((cx) => {
    const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), creamMat);
    ruff.position.set(cx, -0.045, 0.02);
    ruff.scale.set(0.75, 0.85, 0.88);
    headPivot.add(ruff);
  });

  // Upper muzzle
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.16), orangeMat);
  muzzle.position.set(0, -0.025, 0.18);
  headPivot.add(muzzle);

  [-0.042, 0.042].forEach((wx) => {
    const whiskerPad = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), creamMat);
    whiskerPad.position.set(wx, -0.05, 0.22);
    headPivot.add(whiskerPad);

    const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.046, 6), fangMat);
    upperFang.position.set(wx * 0.95, -0.095, 0.235);
    upperFang.rotation.x = Math.PI;
    headPivot.add(upperFang);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), noseMat);
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, -0.015, 0.265);
  headPivot.add(nose);

  // Articulated Lower Jaw + lower canines
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.075, 0.08);
  headPivot.add(jawPivot);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.16), creamMat);
  lowerJaw.position.set(0, -0.02, 0.1);
  jawPivot.add(lowerJaw);

  [-0.034, 0.034].forEach((fx) => {
    const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.036, 6), fangMat);
    lowerFang.position.set(fx, 0.012, 0.155);
    jawPivot.add(lowerFang);
  });

  // Glowing amber eyes + rounded ears + brow stripes
  [-0.082, 0.082].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), amberEyeMat);
    eye.position.set(ex, 0.042, 0.168);
    headPivot.add(eye);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), orangeMat);
    ear.scale.set(0.9, 1.05, 0.45);
    ear.position.set(ex * 1.48, 0.155, -0.02);
    headPivot.add(ear);

    const earBack = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), stripeMat);
    earBack.scale.set(0.85, 0.95, 0.35);
    earBack.position.set(ex * 1.48, 0.155, -0.036);
    headPivot.add(earBack);
  });

  for (let bs = -1; bs <= 1; bs++) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.016, 0.025), stripeMat);
    brow.position.set(0, 0.115 + bs * 0.026, 0.14 - bs * 0.02);
    headPivot.add(brow);
  }

  // Long ringed tiger tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.08, -0.66);
  bodyPivot.add(tailPivot);
  const tailBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.72, 8), orangeMat);
  tailBase.rotation.x = Math.PI * 0.68;
  tailBase.position.set(0, -0.18, -0.28);
  tailPivot.add(tailBase);
  for (let tr = 0; tr < 4; tr++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.038, 8), stripeMat);
    ring.rotation.x = Math.PI * 0.68;
    ring.position.set(0, -0.07 - tr * 0.075, -0.14 - tr * 0.115);
    tailPivot.add(ring);
  }

  // Muscular Tiger Limbs reaching precisely y=0
  const makeTigerLeg = (lx: number, lz: number, isBack: boolean) => {
    const hip = new THREE.Group();
    hip.position.set(lx, -0.09, lz);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(isBack ? 0.102 : 0.095, 0.068, 0.33, 10),
      orangeMat,
    );
    upper.position.y = -0.165;
    upper.castShadow = true;
    hip.add(upper);

    const legStripe = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 5, 12), stripeMat);
    legStripe.rotation.x = Math.PI / 2;
    legStripe.position.y = -0.15;
    hip.add(legStripe);

    const knee = new THREE.Group();
    knee.position.set(0, -0.33, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.28, 9), orangeMat);
    lower.position.y = -0.14;
    lower.castShadow = true;
    knee.add(lower);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), creamMat);
    paw.scale.set(1.06, 0.55, 1.32);
    paw.position.set(0, -0.282, 0.032);
    knee.add(paw);

    bodyPivot.add(hip);
    return { hip, knee };
  };

  const fl = makeTigerLeg(-0.185, 0.44, false);
  const fr = makeTigerLeg(0.185, 0.44, false);
  const bl = makeTigerLeg(-0.19, -0.46, true);
  const br = makeTigerLeg(0.19, -0.46, true);

  return {
    group,
    shadow,
    bodyPivot,
    neckPivot,
    headPivot,
    jawPivot,
    tailPivot,
    flLeg: fl.hip,
    frLeg: fr.hip,
    blLeg: bl.hip,
    brLeg: br.hip,
    flKnee: fl.knee,
    frKnee: fr.knee,
    blKnee: bl.knee,
    brKnee: br.knee,
  };
}

export function createBirdModel(species: 'pigeon' | 'seagull' | 'hawk'): BirdRig {
  const group = new THREE.Group();
  const scale = species === 'hawk' ? 1.55 : species === 'seagull' ? 1.28 : 0.92;
  group.scale.setScalar(scale);

  const bodyColor =
    species === 'seagull' ? 0xf8fafc : species === 'hawk' ? 0x6b4226 : 0x717d8c;
  const wingColor =
    species === 'seagull' ? 0x94a3b8 : species === 'hawk' ? 0x452714 : 0x525d6b;
  const bellyColor =
    species === 'seagull' ? 0xffffff : species === 'hawk' ? 0xe7d6bd : 0x9aa6b4;
  const beakColor =
    species === 'seagull' ? 0xfbbf24 : species === 'hawk' ? 0x1f2937 : 0x475569;

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.78 });
  const wingMat = new THREE.MeshStandardMaterial({ color: wingColor, roughness: 0.82 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.82 });
  const beakMat = new THREE.MeshStandardMaterial({ color: beakColor, roughness: 0.45 });

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.22, 0);
  group.add(bodyPivot);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), bodyMat);
  torso.scale.set(0.85, 0.78, 1.65);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), bellyMat);
  breast.position.set(0, -0.025, 0.04);
  breast.scale.set(0.86, 0.76, 1.35);
  bodyPivot.add(breast);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.085, 0.19);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 10, 8),
    species === 'pigeon'
      ? new THREE.MeshStandardMaterial({ color: 0x3f4c5c, roughness: 0.65 })
      : bodyMat,
  );
  head.scale.set(0.9, 0.92, 1.05);
  headPivot.add(head);

  if (species === 'pigeon') {
    const neckSheen = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.016, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.45, roughness: 0.35 }),
    );
    neckSheen.rotation.x = Math.PI / 2;
    neckSheen.position.set(0, -0.032, -0.01);
    headPivot.add(neckSheen);
  }

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.095, 6), beakMat);
  beak.rotation.x = Math.PI / 2 + (species === 'hawk' ? 0.25 : 0.05);
  beak.position.set(0, -0.008, 0.095);
  headPivot.add(beak);

  const makeWing = (side: -1 | 1) => {
    const inner = new THREE.Group();
    inner.position.set(side * 0.085, 0.035, 0.02);

    const innerMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.19), wingMat);
    innerMesh.position.set(side * 0.14, 0, -0.02);
    innerMesh.castShadow = true;
    inner.add(innerMesh);

    const outer = new THREE.Group();
    outer.position.set(side * 0.28, 0, 0);
    inner.add(outer);

    const outerMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.016, 0.14), tipMat);
    outerMesh.position.set(side * 0.13, 0, -0.035);
    outerMesh.rotation.y = side * -0.18;
    outer.add(outerMesh);

    bodyPivot.add(inner);
    return { inner, outer };
  };

  const wL = makeWing(-1);
  const wR = makeWing(1);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.015, -0.19);
  bodyPivot.add(tailPivot);
  const tailFan = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.22), tipMat);
  tailFan.position.set(0, 0, -0.1);
  tailPivot.add(tailFan);

  const legsGroup = new THREE.Group();
  legsGroup.position.set(0, -0.08, 0.01);
  const legMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 });
  [-0.038, 0.038].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.13, 5), legMat);
    leg.position.set(lx, -0.06, 0);
    legsGroup.add(leg);
  });
  bodyPivot.add(legsGroup);

  return {
    group,
    bodyPivot,
    headPivot,
    wingL: wL.inner,
    wingR: wR.inner,
    wingLOuter: wL.outer,
    wingROuter: wR.outer,
    tailPivot,
    legsGroup,
  };
}

export function animateQuadrupedGait(
  rig: QuadrupedRig,
  phase: number,
  speedNorm: number,
  elapsed: number,
  jawOpen = 0,
  crouch = 0,
): void {
  const s = THREE.MathUtils.clamp(speedNorm, 0, 1.4);
  const move = Math.min(1, s);
  const gallop = THREE.MathUtils.clamp((s - 0.55) / 0.65, 0, 1);

  // Smooth blend between diagonal walk and bounding predator/deer gallop
  const sinWalk = Math.sin(phase);
  const sinGallopF = Math.sin(phase);
  const sinGallopB = Math.sin(phase + Math.PI * 0.85);

  const amp = 0.28 + s * 0.44;
  const flRot = THREE.MathUtils.lerp(sinWalk, sinGallopF, gallop) * amp * move;
  const frRot = THREE.MathUtils.lerp(-sinWalk, Math.sin(phase + 0.35), gallop) * amp * move;
  const blRot = THREE.MathUtils.lerp(-sinWalk, sinGallopB, gallop) * amp * move;
  const brRot = THREE.MathUtils.lerp(sinWalk, Math.sin(phase + Math.PI * 0.85 + 0.35), gallop) * amp * move;

  rig.flLeg.rotation.x = flRot + crouch * 0.45;
  rig.frLeg.rotation.x = frRot + crouch * 0.45;
  rig.blLeg.rotation.x = blRot - crouch * 0.35;
  rig.brLeg.rotation.x = brRot - crouch * 0.35;

  rig.flKnee.rotation.x = Math.max(0, -flRot * 0.65) * move - crouch * 0.7;
  rig.frKnee.rotation.x = Math.max(0, -frRot * 0.65) * move - crouch * 0.7;
  rig.blKnee.rotation.x = Math.max(0, blRot * 0.65) * move + crouch * 0.65;
  rig.brKnee.rotation.x = Math.max(0, brRot * 0.65) * move + crouch * 0.65;

  const bob = Math.abs(Math.sin(phase)) * (0.04 + gallop * 0.08) * move;
  rig.bodyPivot.position.y = (rig.jawPivot ? 0.74 : 0.86) + bob - crouch * 0.18;
  rig.bodyPivot.rotation.x =
    (sinGallopF - sinGallopB) * 0.06 * gallop * move + crouch * 0.14;

  // Tail wag / balance whip + head alert scan
  rig.tailPivot.rotation.y = Math.sin(elapsed * (2.6 + s * 3.5)) * (0.22 + move * 0.25);
  rig.tailPivot.rotation.x = move * 0.15;
  rig.headPivot.rotation.x =
    -rig.bodyPivot.rotation.x * 0.65 + (move < 0.1 ? Math.sin(elapsed * 1.4) * 0.09 : 0);
  rig.headPivot.rotation.y = move < 0.1 ? Math.sin(elapsed * 0.85) * 0.24 : 0;

  if (rig.jawPivot) {
    rig.jawPivot.rotation.x = THREE.MathUtils.clamp(jawOpen, 0, 1) * 0.62;
  }
}

export function animateBirdFlight(
  rig: BirdRig,
  flapPhase: number,
  glideFactor: number,
  perched: boolean,
  elapsed: number,
): void {
  if (perched) {
    rig.bodyPivot.position.y = 0.22;
    rig.bodyPivot.rotation.x = 0.06;
    rig.wingL.rotation.set(0, -0.35, -1.22);
    rig.wingR.rotation.set(0, 0.35, 1.22);
    rig.wingLOuter.rotation.z = -0.35;
    rig.wingROuter.rotation.z = 0.35;
    rig.legsGroup.visible = true;
    // Quick lifelike pigeon/seagull peck + head look
    const peck = Math.max(0, Math.sin(elapsed * 2.2) - 0.6) * 1.3;
    rig.headPivot.rotation.x = peck;
    rig.headPivot.rotation.y = Math.sin(elapsed * 1.3) * 0.38;
    rig.tailPivot.rotation.x = -0.12;
  } else {
    rig.legsGroup.visible = false;
    const flap = Math.sin(flapPhase) * (1 - glideFactor * 0.85);
    rig.bodyPivot.position.y = 0.22 - flap * 0.04;
    rig.bodyPivot.rotation.x = 0.04;
    const baseDihedral = glideFactor * 0.18;
    rig.wingL.rotation.set(0, 0, -flap * 0.72 + baseDihedral);
    rig.wingR.rotation.set(0, 0, flap * 0.72 - baseDihedral);
    rig.wingLOuter.rotation.z = -Math.sin(flapPhase - 0.55) * 0.42 * (1 - glideFactor * 0.85);
    rig.wingROuter.rotation.z = Math.sin(flapPhase - 0.55) * 0.42 * (1 - glideFactor * 0.85);
    rig.headPivot.rotation.set(0, 0, 0);
    rig.tailPivot.rotation.x = 0.05;
  }
}

