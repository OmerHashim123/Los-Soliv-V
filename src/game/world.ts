import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ProceduralTextureSet } from './textures';
import { BuildingCollider, LandmarkInfo, RampCollider } from './types';

export interface SkyUniforms {
  uTime: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uTopColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  uNightMix: { value: number };
}

export interface OceanUniforms {
  uTime: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uDeepColor: { value: THREE.Color };
  uShallowColor: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  uCoastZ: { value: number };
}

export interface CullableEntry {
  obj: THREE.Object3D;
  x: number;
  z: number;
  radius: number;
}

export interface AnimatedDoor {
  mesh: THREE.Object3D;
  collider: BuildingCollider;
  closedX: number;
  closedY: number;
  closedZ: number;
  openOffsetX: number;
  openOffsetY: number;
  openOffsetZ: number;
  openProgress: number;
  triggerX: number;
  triggerZ: number;
  triggerRadius: number;
}

export interface AirportRunwaySpec {
  x: number;
  z: number;
  length: number;
  width: number;
  rotY: number;
}

export interface CityWorld {
  buildings: BuildingCollider[];
  ramps: RampCollider[];
  animatedDoors: AnimatedDoor[];
  cullables: CullableEntry[];
  roadCoords: number[];
  skyDome: THREE.Mesh;
  skyUniforms: SkyUniforms;
  waterMesh: THREE.Mesh;
  oceanUniforms: OceanUniforms;
  ferrisWheel: THREE.Group;
  barberPoles: THREE.Mesh[];
  windmills: THREE.Group[];
  boats: Array<{ mesh: THREE.Group; baseY: number; phase: number }>;
  checkpointMesh: THREE.Group;
  taxiMarkerMesh: THREE.Group;
  getawayMarkerMesh: THREE.Group;
  waypointMesh: THREE.Group;
  lsCustomsPos: { x: number; z: number };
  ammuNationPos: { x: number; z: number };
  clothesShopPos: { x: number; z: number };
  barberShopPos: { x: number; z: number };
  policeStationPos: { x: number; z: number };
  mazeBankLobbyPos: { x: number; z: number };
  mazeBankRoofPos: { x: number; y: number; z: number };
  mazeBankHeight: number;
  safehousePositions: Array<{ id: string; name: string; x: number; z: number }>;
  taxiStartPos: { x: number; z: number };
  getawayStartPos: { x: number; z: number };
  landmarks: LandmarkInfo[];
  pickupMeshes: Array<{
    mesh: THREE.Group;
    x: number;
    z: number;
    type: 'cash' | 'health';
    collected: boolean;
    respawnTimer: number;
  }>;
  worldMin: number;
  worldMax: number;
  coastZ: number;
  getDistrictAt: (x: number, z: number) => { district: string; street: string };
}

export const BLOCK_SIZE = 54;
export const ROAD_WIDTH = 16;
export const ROAD_AXES = [-210, -140, -70, 0, 70, 140, 210];
export const CITY_LIMIT = 1360;
export const NORTH_LIMIT = -1180;
export const COAST_Z = 228;
export const WATER_EDGE_Z = 315;
export const BEACH_END_Z = 315;
export const OCEAN_END_Z = 1040;

export interface VinewoodRoadSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  name: string;
}

// 99% Expanded Vinewood Hills Road Network reaching up to Z = -640
export const VINEWOOD_ROAD_SEGMENTS: VinewoodRoadSegment[] = [
  { x1: -140, z1: -210, x2: -140, z2: -540, width: 15, name: 'Galileo Ave' },
  { x1: 70, z1: -210, x2: 70, z2: -540, width: 15, name: 'Vinewood Hills Dr' },
  { x1: 210, z1: -210, x2: 210, z2: -460, width: 14, name: 'Baytree Canyon Rd' },
  { x1: -260, z1: -290, x2: 250, z2: -290, width: 14, name: 'Wild Oats Dr' },
  { x1: -280, z1: -410, x2: 260, z2: -410, width: 15, name: 'Mulholland Dr' },
  { x1: -270, z1: -535, x2: 220, z2: -535, width: 15, name: 'Observatory Crest Rd' },
  { x1: -210, z1: -210, x2: -210, z2: -410, width: 14, name: 'Marlowe Dr' },
  { x1: 132, z1: -290, x2: 132, z2: -339, width: 12, name: 'Whispymound Dr' },
];

// Very Big Harmony Village Road Grid on the East Side of the City
export const VILLAGE_ROAD_SEGMENTS: VinewoodRoadSegment[] = [
  { x1: 210, z1: -140, x2: 910, z2: -140, width: 16, name: 'Harmony Hwy' },
  { x1: 210, z1: 0, x2: 910, z2: 0, width: 16, name: 'Route 68' },
  { x1: 210, z1: 140, x2: 910, z2: 140, width: 16, name: 'Senora Way' },
  { x1: 420, z1: -440, x2: 910, z2: -440, width: 14, name: 'Algonquin Blvd' },
  { x1: 210, z1: -290, x2: 910, z2: -290, width: 14, name: 'Marina Dr' },
  { x1: 420, z1: -450, x2: 420, z2: 180, width: 14, name: 'Panorama Dr' },
  { x1: 560, z1: -450, x2: 560, z2: 180, width: 14, name: 'Zancudo Ave' },
  { x1: 700, z1: -450, x2: 700, z2: 180, width: 14, name: 'Joshua Rd' },
  { x1: 840, z1: -450, x2: 840, z2: 180, width: 14, name: 'Grapeseed Main' },
];

// Drivable Scenic Mountain Highways across ALL Mountains (North Chiliad, East Tataviam, West Josiah)
export const MOUNTAIN_ROAD_SEGMENTS: VinewoodRoadSegment[] = [
  // North Mount Chiliad & High Ridge Connectors
  { x1: -140, z1: -535, x2: -140, z2: -860, width: 14, name: 'Galileo Mountain Rd' },
  { x1: 70, z1: -535, x2: 70, z2: -860, width: 14, name: 'Vinewood Summit Rd' },
  { x1: -480, z1: -535, x2: -270, z2: -535, width: 14, name: 'Observatory West Pass' },
  { x1: -480, z1: -535, x2: -480, z2: -860, width: 14, name: 'Chiliad West Switchback' },
  { x1: 700, z1: -440, x2: 700, z2: -860, width: 14, name: 'Joshua Canyon Pass' },
  { x1: 840, z1: -440, x2: 840, z2: -860, width: 14, name: 'Grapeseed Mountain Hwy' },
  { x1: -960, z1: -860, x2: 1120, z2: -860, width: 15, name: 'Mount Chiliad Rim Hwy' },
  { x1: 140, z1: -860, x2: 140, z2: -1070, width: 14, name: 'Mount Chiliad Summit Spur' },

  // East Tataviam & San Chianski Mountain Loop
  { x1: 910, z1: -440, x2: 1220, z2: -440, width: 14, name: 'San Chianski Pass' },
  { x1: 910, z1: -140, x2: 1220, z2: -140, width: 14, name: 'Tataviam Mountain Hwy' },
  { x1: 910, z1: 140, x2: 1220, z2: 140, width: 14, name: 'Palomino Highlands Rd' },
  { x1: 1120, z1: -860, x2: 1120, z2: 140, width: 15, name: 'Tataviam Skyline Pkwy' },
  { x1: 1220, z1: -440, x2: 1220, z2: 140, width: 14, name: 'Mount Gordo East Loop' },

  // West Mount Josiah & Pacific Palisades Mountain Highway
  { x1: -210, z1: 140, x2: -960, z2: 140, width: 14, name: 'Great Ocean West Hwy' },
  { x1: -210, z1: -290, x2: -960, z2: -290, width: 14, name: 'Zancudo Canyon Rd' },
  { x1: -480, z1: -535, x2: -960, z2: -535, width: 14, name: 'Mount Josiah Ridge Rd' },
  { x1: -620, z1: -860, x2: -620, z2: 140, width: 15, name: 'Mount Josiah Highland Hwy' },
  { x1: -960, z1: -860, x2: -960, z2: 140, width: 15, name: 'Pacific Bluffs Pkwy' },
];

export const ALL_HILL_AND_MOUNTAIN_ROADS: VinewoodRoadSegment[] = [
  ...VINEWOOD_ROAD_SEGMENTS,
  ...MOUNTAIN_ROAD_SEGMENTS,
];

export const AIRPORT_RUNWAYS: AirportRunwaySpec[] = [
  { x: -650, z: 560, length: 580, width: 36, rotY: 0 }, // Main East-West Runway (580m long)
  { x: -460, z: 470, length: 380, width: 28, rotY: Math.PI / 2 }, // Crosswind North-South Runway
];

const VINEWOOD_TERRACE_PADS: Array<{ x: number; z: number; rx: number; rz: number }> = [
  { x: 118, z: -365, rx: 36, rz: 34 }, // Franklin's Vinewood Villa flat estate pad
  { x: -195, z: -570, rx: 46, rz: 36 }, // Larger Galileo Observatory plateau
  { x: 140, z: -1070, rx: 24, rz: 20 }, // Mount Chiliad Summit lookout pad
  { x: -85, z: -252, rx: 20, rz: 16 },
  { x: 15, z: -252, rx: 20, rz: 16 },
  { x: 140, z: -252, rx: 20, rz: 16 },
  { x: -85, z: -348, rx: 22, rz: 18 },
  { x: -250, z: -348, rx: 22, rz: 18 },
  { x: 180, z: -348, rx: 22, rz: 18 },
  { x: -85, z: -472, rx: 22, rz: 18 },
  { x: 15, z: -472, rx: 22, rz: 18 },
  { x: 140, z: -472, rx: 22, rz: 18 },
  { x: -245, z: -472, rx: 22, rz: 18 },
];

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function baseVinewoodRampHeight(z: number): number {
  if (z >= -218) return 0;
  const t = smoothstep01((-218 - z) / 260);
  const crestExtra = z < -540 ? smoothstep01((-540 - z) / 520) * 62.0 : 0;
  return t * 34.0 + crestExtra;
}

export function getMountainBaseProfile(x: number, z: number): number {
  const baseVinewood = baseVinewoodRampHeight(z);
  const eastValleyFade = 1 - smoothstep01((x - 245) / 85);
  const northCoastFade = z > 135 ? 1 - smoothstep01((z - 135) / 58) : 1;

  // Harmony Village valley floor remains gently flat around y=0 up to z=-520, then climbs north
  const northMountainRamp = smoothstep01((-540 - z) / 420) * 86.0;
  const eastMountainRamp = smoothstep01((x - 935) / 290) * 78.0 * northCoastFade;
  const westMountainRamp =
    smoothstep01((-270 - x) / 380) * 76.0 * (z > 130 ? 1 - smoothstep01((z - 130) / 58) : 1);

  const vwCore = z < -218 ? baseVinewood * eastValleyFade : 0;
  return Math.max(vwCore, northMountainRamp, eastMountainRamp, westMountainRamp);
}

export function getVinewoodTerrainHeight(x: number, z: number): number {
  // Flat coastal/LSIA corridor and Village core stay at 0
  if (x <= -290 && z >= 182) return 0;
  if (z >= 195) return 0;

  const smoothBase = getMountainBaseProfile(x, z);
  const slopeBlend = Math.max(
    z < -218 && x < 330 ? smoothstep01((-218 - z) / 36) : 0,
    smoothstep01((-540 - z) / 60),
    smoothstep01((x - 935) / 60),
    smoothstep01((-270 - x) / 60),
  );
  const coastFade = z > 135 ? 1 - smoothstep01((z - 135) / 55) : 1;

  let roadMask = 1.0;
  for (const seg of ALL_HILL_AND_MOUNTAIN_ROADS) {
    const minX = Math.min(seg.x1, seg.x2);
    const maxX = Math.max(seg.x1, seg.x2);
    const minZ = Math.min(seg.z1, seg.z2);
    const maxZ = Math.max(seg.z1, seg.z2);
    const cx = THREE.MathUtils.clamp(x, minX, maxX);
    const cz = THREE.MathUtils.clamp(z, minZ, maxZ);
    const dist = Math.hypot(x - cx, z - cz);
    const m = smoothstep01((dist - seg.width * 0.65) / 16);
    roadMask = Math.min(roadMask, m);
  }

  let padWeight = 0;
  let padFlatY = 0;
  for (const pad of VINEWOOD_TERRACE_PADS) {
    const dx = Math.abs(x - pad.x) / pad.rx;
    const dz = Math.abs(z - pad.z) / pad.rz;
    const d = Math.max(dx, dz);
    const m = smoothstep01((d - 0.85) / 0.42);
    roadMask = Math.min(roadMask, m);
    const w = 1 - m;
    if (w > padWeight) {
      padWeight = w;
      padFlatY = getMountainBaseProfile(pad.x, pad.z);
    }
  }

  // Rolling mountain ridges between roads (suppressed along paved roads & flat terraces)
  const ridgeUndulation =
    (Math.sin(x * 0.014) * 7.5 +
      Math.cos(z * 0.016 + x * 0.009) * 6.5 +
      Math.sin(x * 0.006 - z * 0.007) * 10.5) *
    slopeBlend *
    roadMask *
    coastFade;

  // High distant outer peaks outside drivable mountain highway ring
  const outerNorth = Math.max(0, -1085 - z);
  const outerEast = Math.max(0, x - 1255);
  const outerWest = Math.max(0, -995 - x);
  const outerPeak =
    Math.min(
      140,
      Math.pow(outerNorth * 0.045, 1.24) * 8 +
        Math.pow(outerEast * 0.045, 1.24) * 8 +
        Math.pow(outerWest * 0.045, 1.24) * 8,
    ) *
    (1 + 0.28 * Math.sin(x * 0.018 + z * 0.019)) *
    coastFade *
    roadMask;

  const rawHeight = Math.max(0, smoothBase + ridgeUndulation + outerPeak);
  return THREE.MathUtils.lerp(rawHeight, padFlatY, padWeight);
}

export function getWorldGroundHeight(
  x: number,
  z: number,
  includeSidewalkCurbs = true,
  includeWaterFloor = false,
): number {
  // Massive SW LSIA Airport Peninsula stays flat at y=0
  if (x <= -296 && z >= 200 && z <= 744) {
    return 0;
  }

  // Del Perro Pier deck
  if (z > COAST_Z && z < COAST_Z + 128 && Math.abs(x) < 8) {
    return 0.85;
  }

  // Beach & Swimmable Pacific Ocean south of COAST_Z
  if (z >= COAST_Z) {
    if (z <= COAST_Z + 9 && x > -290 && x < 420) {
      return 0.16; // Beach concrete promenade
    }
    const beachT = THREE.MathUtils.clamp((z - (COAST_Z + 8)) / (WATER_EDGE_Z - (COAST_Z + 8)), 0, 1.5);
    if (z <= WATER_EDGE_Z) {
      return 0.14 - beachT * 0.56;
    }
    const seaDist = z - WATER_EDGE_Z;
    const seabed = Math.max(-6.5, -0.45 - seaDist * 0.09);
    return includeWaterFloor ? seabed : seabed;
  }

  // North Vinewood / Mount Chiliad, East Tataviam Mountains, or West Mount Josiah Highlands
  if (z < -218 || x > 935 || x < -270) {
    const mh = getVinewoodTerrainHeight(x, z);
    if (mh > 0.01) return mh;
  }

  // Sidewalk curbs inside Downtown Los Santos + Michael's Rockford estate
  if (includeSidewalkCurbs) {
    const nearRoadX = ROAD_AXES.some((ax) => Math.abs(x - ax) < 8);
    const nearRoadZ = ROAD_AXES.some((az) => Math.abs(z - az) < 8);
    if (!nearRoadX && !nearRoadZ && Math.abs(x) < 210 && z > -210) {
      return 0.22;
    }
  }
  return 0;
}

export function buildCityWorld(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): CityWorld {
  const awningColors = [0x991b1b, 0x1e3a8a, 0x065f46, 0x92400e, 0x334155];
  const awningMaterials = awningColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 }),
  );
  const waterTowerWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.85 });
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const spireGeo = new THREE.CylinderGeometry(0.18, 0.4, 9.5, 8);
  const spireMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.75, roughness: 0.3 });
  const beaconGeo = new THREE.SphereGeometry(0.45, 8, 8);
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xff1111,
    emissiveIntensity: 2.2,
  });
  const tankGeo = new THREE.CylinderGeometry(1.35, 1.35, 2.4, 10);
  const tankRoofGeo = new THREE.ConeGeometry(1.5, 0.9, 10);

  const buildings: BuildingCollider[] = [];
  const ramps: RampCollider[] = [];
  const animatedDoors: AnimatedDoor[] = [];
  const cullables: CullableEntry[] = [];
  const boats: Array<{ mesh: THREE.Group; baseY: number; phase: number }> = [];
  const barberPoles: THREE.Mesh[] = [];
  const windmills: THREE.Group[] = [];

  // 0. Atmospheric GTA V Sky Dome (Scaled for 2100m Open World)
  const skyUniforms: SkyUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(-0.7, 0.32, 0.55).normalize() },
    uTopColor: { value: new THREE.Color(0x284e82) },
    uHorizonColor: { value: new THREE.Color(0xeb9860) },
    uSunColor: { value: new THREE.Color(0xffdfa8) },
    uNightMix: { value: 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms as unknown as Record<string, THREE.IUniform>,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform float uNightMix;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.04 + vec2(13.4, 7.2);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        vec3 sunDir = normalize(uSunDir);
        float h = clamp(dir.y, 0.0, 1.0);
        float sunDot = max(dot(dir, sunDir), 0.0);

        // Physically grounded Rayleigh-like zenith-to-horizon gradient + atmospheric scatter
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.46));
        float horizonBand = exp(-abs(dir.y) * 9.5);
        vec3 hazeCol = mix(uHorizonColor * 1.08 + uSunColor * 0.14, vec3(0.06, 0.09, 0.16), uNightMix);
        col = mix(col, hazeCol, horizonBand * (0.48 - uNightMix * 0.15));

        float horizonMie = pow(1.0 - h, 4.4) * pow(sunDot, 2.2);
        col += uSunColor * horizonMie * 0.56 * (1.0 - uNightMix * 0.85);

        if (dir.y > 0.012) {
          vec2 cloudUv = dir.xz / (dir.y + 0.17) * 1.12 + vec2(uTime * 0.005, uTime * 0.0025);
          float c = fbm(cloudUv * 1.32);
          float detail = fbm(cloudUv * 3.15 - vec2(uTime * 0.004, 0.0));
          float micro = fbm(cloudUv * 6.4 + vec2(0.0, uTime * 0.003));
          float density = c * 0.65 + detail * 0.25 + micro * 0.10;
          float cloudMask = smoothstep(0.50, 0.80, density) * smoothstep(0.012, 0.22, dir.y);
          vec2 cirrusUv = vec2(cloudUv.x * 0.72 + uTime * 0.008, cloudUv.y * 2.5);
          float cirrus = smoothstep(0.55, 0.84, fbm(cirrusUv * 1.95)) * smoothstep(0.08, 0.42, dir.y) * 0.26;

          float selfShade = smoothstep(0.42, 0.86, detail * 0.72 + micro * 0.28);
          float silverLining = pow(sunDot, 6.0) * (1.0 - cloudMask * 0.42);
          vec3 cloudShadowCol = mix(uTopColor * 0.76, uHorizonColor * 0.68, 0.55);
          vec3 cloudLitCol = mix(vec3(0.98, 0.985, 1.0), uSunColor, 0.46);
          vec3 cloudCol = mix(cloudShadowCol, cloudLitCol, selfShade * 0.76 + 0.20);
          cloudCol += uSunColor * silverLining * 0.58;
          cloudCol *= (1.0 - uNightMix * 0.80);

          float horizonFade = smoothstep(0.012, 0.16, dir.y);
          col = mix(col, cloudCol, clamp(cloudMask * 0.68 + cirrus, 0.0, 0.84) * horizonFade);
        }

        if (uNightMix > 0.05) {
          // Subtle city skyglow above horizon at night
          col += vec3(0.10, 0.075, 0.05) * pow(1.0 - h, 5.5) * uNightMix;
          if (dir.y > 0.04) {
            vec2 starUv = floor((dir.xz / (dir.y + 0.35)) * 220.0);
            float starVal = hash(starUv);
            if (starVal > 0.9912) {
              float twinkle = 0.55 + 0.45 * sin(uTime * 2.7 + starVal * 95.0);
              float mag = smoothstep(0.9912, 0.9995, starVal) * 0.9 + 0.35;
              col += vec3(0.88, 0.94, 1.0) * twinkle * mag * uNightMix * smoothstep(0.04, 0.25, dir.y);
            }
            // Crisp lunar halo + disc at night
            float moonDisc = smoothstep(0.9986, 0.9994, sunDot);
            float moonGlow = pow(sunDot, 24.0) * 0.35;
            col += vec3(0.78, 0.88, 1.0) * (moonGlow + moonDisc * 1.35) * uNightMix;
          }
        } else {
          col += uSunColor * pow(sunDot, 16.0) * 0.42;
          col += uSunColor * smoothstep(0.9985, 0.99945, sunDot) * 1.9;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(2650, 32, 20), skyMat);
  scene.add(skyDome);

  // 1. Massive Continental Ground Skirt (4000 x 3200)
  const outerGroundMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    color: 0x5c6848,
    roughness: 0.96,
  });
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(4000, 3200),
    outerGroundMat,
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.set(0, -0.35, -180);
  outerGround.receiveShadow = true;
  scene.add(outerGround);
  buildDistantMountains(scene);

  // Sandy Harmony Valley Ground Base on East side of City (stops cleanly north of Vespucci Beach)
  const villageGround = new THREE.Mesh(
    new THREE.PlaneGeometry(820, 740),
    new THREE.MeshStandardMaterial({
      map: textures.sand,
      bumpMap: textures.sand,
      bumpScale: 0.035,
      color: 0xbba47b,
      roughness: 0.95,
    }),
  );
  villageGround.rotation.x = -Math.PI / 2;
  villageGround.position.set(660, -0.02, -142);
  villageGround.receiveShadow = true;
  scene.add(villageGround);

  // 2. Massive Sloped Vespucci / Del Perro Beach (East of Airport) with Dry-to-Wet Sand
  const beachWidth = 1480;
  const beachCenterX = 430;
  const beachGeo = new THREE.PlaneGeometry(beachWidth, 140, 84, 22);
  beachGeo.rotateX(-Math.PI / 2);
  const bPos = beachGeo.attributes.position as THREE.BufferAttribute;
  const bCols = new Float32Array(bPos.count * 3);
  const dryCol = new THREE.Color(0xdac18c);
  const wetCol = new THREE.Color(0x766143);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < bPos.count; i++) {
    const wx = bPos.getX(i) + beachCenterX;
    const wz = bPos.getZ(i) + (COAST_Z + 70);
    const wy = getWorldGroundHeight(wx, wz, false, true);
    bPos.setY(i, wy);
    const wetMix = smoothstep01((wz - (WATER_EDGE_Z - 18)) / 20);
    tmpCol.copy(dryCol).lerp(wetCol, wetMix);
    bCols[i * 3] = tmpCol.r;
    bCols[i * 3 + 1] = tmpCol.g;
    bCols[i * 3 + 2] = tmpCol.b;
  }
  beachGeo.setAttribute('color', new THREE.BufferAttribute(bCols, 3));
  beachGeo.computeVertexNormals();

  const beachMesh = new THREE.Mesh(
    beachGeo,
    new THREE.MeshStandardMaterial({
      map: textures.sand,
      bumpMap: textures.sand,
      bumpScale: 0.05,
      vertexColors: true,
      roughness: 0.92,
    }),
  );
  beachMesh.position.set(beachCenterX, 0, COAST_Z + 70);
  beachMesh.receiveShadow = true;
  scene.add(beachMesh);

  // Beach Concrete Boardwalk Promenade
  const boardwalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    bumpMap: textures.sidewalk,
    bumpScale: 0.03,
    roughness: 0.88,
  });
  [-155, 215].forEach((bx) => {
    const bw = new THREE.Mesh(new THREE.BoxGeometry(285, 0.24, 10), boardwalkMat);
    bw.position.set(bx, 0.06, COAST_Z + 4.5);
    bw.receiveShadow = true;
    scene.add(bw);
  });

  // 3. Swimmable & Boatable Pacific Ocean Shader
  const oceanUniforms: OceanUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(-0.7, 0.32, 0.55).normalize() },
    uDeepColor: { value: new THREE.Color(0x0a4a6e) },
    uShallowColor: { value: new THREE.Color(0x1b8cb8) },
    uSunColor: { value: new THREE.Color(0xffdca3) },
    uCoastZ: { value: WATER_EDGE_Z - 7 },
  };

  const waterMat = new THREE.ShaderMaterial({
    uniforms: oceanUniforms as unknown as Record<string, THREE.IUniform>,
    transparent: true,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        if (worldPos.x < -298.0 && worldPos.z > 195.0 && worldPos.z < 746.0) {
          worldPos.y = -4.5;
        } else {
          float swell = sin(worldPos.x * 0.052 + uTime * 1.35) * 0.14
                      + cos(worldPos.z * 0.085 + uTime * 1.18) * 0.12
                      + sin((worldPos.x * 0.7 + worldPos.z * 0.8) * 0.045 - uTime * 0.95) * 0.08;
          worldPos.y += swell;
        }
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSunColor;
      uniform float uCoastZ;
      varying vec3 vWorldPos;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float waveHeight(vec2 p, float t) {
        float h = sin(p.x * 0.26 + t * 1.75) * cos(p.y * 0.22 + t * 1.2) * 0.40;
        h += cos(p.x * 0.58 - t * 2.05) * sin(p.y * 0.51 + t * 1.6) * 0.24;
        h += sin((p.x * 0.72 + p.y * 0.68) * 1.15 - t * 2.5) * 0.14;
        h += cos((p.x * 0.6 - p.y * 0.8) * 2.3 + t * 3.1) * 0.075;
        h += sin((p.x * 0.85 - p.y * 0.52) * 3.9 - t * 3.7) * 0.042;
        h += cos((p.x * 0.42 + p.y * 0.91) * 6.5 + t * 4.4) * 0.024;
        return h;
      }

      void main() {
        if (vWorldPos.x < -301.0 && vWorldPos.z > 201.0 && vWorldPos.z < 744.0) discard;
        float distFromShore = max(0.0, vWorldPos.z - uCoastZ);
        float shallowMix = exp(-distFromShore * 0.015);
        vec3 baseCol = mix(uDeepColor, uShallowColor, shallowMix);

        vec2 p = vWorldPos.xz;
        float eps = 0.20;
        float hC = waveHeight(p, uTime);
        float hx = waveHeight(p + vec2(eps, 0.0), uTime);
        float hz = waveHeight(p + vec2(0.0, eps), uTime);
        vec3 normal = normalize(vec3((hC - hx) * 0.68, 1.0, (hC - hz) * 0.68));

        vec3 sunDir = normalize(uSunDir);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        // Physical Schlick Fresnel for water (F0 = 0.02)
        float ndv = max(dot(viewDir, normal), 0.0);
        float fresnel = 0.02 + 0.98 * pow(1.0 - ndv, 4.6);

        // Coastal turquoise subsurface scattering inside shallow swells
        float sss = pow(max(dot(viewDir, -sunDir), 0.0), 3.6) * (0.35 + shallowMix * 0.75);
        baseCol += vec3(0.05, 0.26, 0.28) * sss;

        vec3 halfDir = normalize(sunDir + viewDir);
        float ndh = max(dot(normal, halfDir), 0.0);
        float specSharp = pow(ndh, 320.0);
        float specGlitter = pow(ndh, 72.0);
        float specBroad = pow(ndh, 24.0);

        float foamNoise = noise2(p * 0.22 + vec2(uTime * 0.14, -uTime * 0.22));
        float surf1 = sin(distFromShore * 0.44 - uTime * 2.6 + foamNoise * 2.1);
        float surf2 = sin(distFromShore * 0.76 - uTime * 3.1 + foamNoise * 1.7);
        float shoreFoam = (smoothstep(0.58, 0.94, surf1) * 0.85 + smoothstep(0.72, 0.97, surf2) * 0.5)
                        * (0.62 + 0.38 * foamNoise)
                        * exp(-distFromShore * 0.062);
        float crestFoam = smoothstep(0.46, 0.78, hC + foamNoise * 0.18) * 0.26;

        vec3 reflDir = reflect(-viewDir, normal);
        float reflHoriz = clamp(1.0 - max(reflDir.y, 0.0), 0.0, 1.0);
        vec3 skyZenith = mix(uDeepColor * 1.45, vec3(0.18, 0.38, 0.62), 0.65);
        vec3 skyHoriz = uSunColor * 0.62 + vec3(0.24, 0.34, 0.44);
        vec3 skyRefl = mix(skyZenith, skyHoriz, pow(reflHoriz, 2.2));

        vec3 col = mix(baseCol, skyRefl, fresnel * 0.74);
        col += uSunColor * (specSharp * 2.6 + specGlitter * 0.72 + specBroad * 0.26);
        col = mix(col, vec3(0.95, 0.98, 1.0), clamp(shoreFoam + crestFoam, 0.0, 0.90));
        float alpha = smoothstep(0.0, 4.8, distFromShore + 2.2) * 0.95 + 0.05;

        gl_FragColor = vec4(col, clamp(alpha, 0.74, 0.985));
      }
    `,
  });

  // Ocean spans East of airport coast & South of airport peninsula all the way to horizon
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(3600, 1400, 72, 48), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(200, -0.26, WATER_EDGE_Z + 686);
  scene.add(waterMesh);

  // Del Perro Pier + Ferris Wheel + Big Beach Life
  const pierDeck = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.8, 128),
    new THREE.MeshStandardMaterial({ color: 0x7a593c, roughness: 0.88 }),
  );
  pierDeck.position.set(0, 0.45, COAST_Z + 64);
  pierDeck.receiveShadow = true;
  pierDeck.castShadow = true;
  scene.add(pierDeck);

  const pilingMat = new THREE.MeshStandardMaterial({ color: 0x4b3624, roughness: 0.92 });
  for (let pz = COAST_Z + 18; pz <= COAST_Z + 122; pz += 14) {
    [-6.6, 6.6].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 3.2, 8), pilingMat);
      post.position.set(px, -1.1, pz);
      scene.add(post);
    });
  }

  const pierHouse = new THREE.Mesh(
    new THREE.BoxGeometry(12, 7.5, 14),
    new THREE.MeshStandardMaterial({ color: 0xd94b3d, roughness: 0.65 }),
  );
  pierHouse.position.set(0, 4.2, COAST_Z + 114);
  pierHouse.castShadow = true;
  scene.add(pierHouse);
  buildings.push({ minX: -6, maxX: 6, minZ: COAST_Z + 107, maxZ: COAST_Z + 121, height: 8.5 });

  const archMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });
  [-7.2, 7.2].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 7.2, 10), archMat);
    col.position.set(px, 4.2, COAST_Z + 12);
    scene.add(col);
  });
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.5, 1.1), archMat);
  archBeam.position.set(0, 8.1, COAST_Z + 12);
  scene.add(archBeam);

  const ferrisWheel = buildFerrisWheel(scene, 0, COAST_Z + 86, cullables);
  buildVespucciBeachProps(scene, buildings, boats, cullables);

  // 4. Asphalt Base & Road Grid
  const asphaltBase = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 480),
    new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.9, metalness: 0.05 }),
  );
  asphaltBase.rotation.x = -Math.PI / 2;
  asphaltBase.position.set(0, 0, 0);
  asphaltBase.receiveShadow = true;
  scene.add(asphaltBase);

  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.036,
    roughness: 0.46,
    metalness: 0.12,
    envMapIntensity: 1.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const interMat = new THREE.MeshStandardMaterial({
    map: textures.intersection,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.036,
    roughness: 0.46,
    metalness: 0.12,
    envMapIntensity: 1.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const createRoadGeo = (w: number, len: number) => {
    const geo = new THREE.PlaneGeometry(w, len);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const repY = Math.max(1, Math.round(len / 24));
    for (let i = 0; i < uv.count; i++) {
      uv.setY(i, uv.getY(i) * repY);
    }
    uv.needsUpdate = true;
    return geo;
  };
  const roadSegGeo = createRoadGeo(ROAD_WIDTH, BLOCK_SIZE);
  const interGeo = new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_WIDTH);

  for (const ax of ROAD_AXES) {
    for (const az of ROAD_AXES) {
      const inter = new THREE.Mesh(interGeo, interMat);
      inter.rotation.x = -Math.PI / 2;
      inter.position.set(ax, 0.025, az);
      inter.receiveShadow = true;
      scene.add(inter);
    }

    for (let i = 0; i < ROAD_AXES.length - 1; i++) {
      const midZ = (ROAD_AXES[i] + ROAD_AXES[i + 1]) / 2;
      const seg = new THREE.Mesh(roadSegGeo, roadMat);
      seg.rotation.x = -Math.PI / 2;
      seg.position.set(ax, 0.025, midZ);
      seg.receiveShadow = true;
      scene.add(seg);
    }

    for (let i = 0; i < ROAD_AXES.length - 1; i++) {
      const midX = (ROAD_AXES[i] + ROAD_AXES[i + 1]) / 2;
      const seg = new THREE.Mesh(roadSegGeo, roadMat);
      seg.rotation.x = -Math.PI / 2;
      seg.rotation.z = Math.PI / 2;
      seg.position.set(midX, 0.025, ax);
      seg.receiveShadow = true;
      scene.add(seg);
    }
  }

  // 5. Blocks, Signature Homes, Shops, Police Station, Maze Bank & City Skyline
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    bumpMap: textures.sidewalk,
    bumpScale: 0.035,
    roughness: 0.9,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    bumpMap: textures.grass,
    bumpScale: 0.04,
    roughness: 0.95,
  });
  const facadeMaterials = textures.buildingFacades.map(
    (tex, idx) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        bumpMap: tex,
        bumpScale: 0.06,
        roughnessMap: textures.buildingFacadeRoughness[idx],
        roughness: 1.0,
        metalness: idx < 2 ? 0.72 : 0.14,
        envMapIntensity: idx < 2 ? 1.32 : 0.72,
      }),
  );
  const lobbyMat = new THREE.MeshPhysicalMaterial({
    color: 0x161b22,
    roughness: 0.24,
    metalness: 0.45,
    clearcoat: 0.7,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x2a2e35,
    roughness: 0.9,
    metalness: 0.12,
  });
  const corniceMat = new THREE.MeshStandardMaterial({
    color: 0x4b5563,
    roughness: 0.62,
    metalness: 0.32,
  });

  const palmPositions: Array<{ x: number; y?: number; z: number; scale: number; rot: number }> = [];
  const lampPositions: Array<{ x: number; y?: number; z: number; rot: number }> = [];
  const hydrantPositions: Array<{ x: number; z: number }> = [];
  const benchPositions: Array<{ x: number; z: number; rot: number }> = [];

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  function addBuilding(bx: number, bz: number, bw: number, bh: number, bd: number) {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);

    const matIdx = Math.floor(rand() * facadeMaterials.length);
    const sideMat = facadeMaterials[matIdx];
    const tower = new THREE.Mesh(unitBoxGeo, [
      sideMat,
      sideMat,
      roofMat,
      roofMat,
      sideMat,
      sideMat,
    ]);
    tower.scale.set(bw, bh, bd);
    tower.position.set(0, 0.22 + bh / 2, 0);
    tower.castShadow = !isSoftwareGl;
    tower.receiveShadow = true;
    bGroup.add(tower);

    const lobbyPodium = new THREE.Mesh(unitBoxGeo, lobbyMat);
    lobbyPodium.scale.set(bw + 0.45, 3.8, bd + 0.45);
    lobbyPodium.position.set(0, 0.22 + 1.9, 0);
    bGroup.add(lobbyPodium);

    if (bh < 32 && rand() > 0.35) {
      const canopy = new THREE.Mesh(
        unitBoxGeo,
        awningMaterials[Math.floor(rand() * awningMaterials.length)],
      );
      canopy.scale.set(bw * 0.78, 0.24, 1.65);
      canopy.position.set(0, 3.9, bd / 2 + 0.85);
      canopy.rotation.x = 0.16;
      bGroup.add(canopy);
    }

    const cornice = new THREE.Mesh(unitBoxGeo, corniceMat);
    cornice.scale.set(bw + 0.55, 0.7, bd + 0.55);
    cornice.position.set(0, 0.22 + bh - 0.2, 0);
    bGroup.add(cornice);

    if (bh > 16) {
      const hvac = new THREE.Mesh(unitBoxGeo, corniceMat);
      hvac.scale.set(bw * 0.26, 1.5, bd * 0.24);
      hvac.position.set(bw * 0.22, 0.22 + bh + 0.75, -bd * 0.16);
      bGroup.add(hvac);
    }

    if (bh > 14 && bh < 34 && rand() > 0.55) {
      const tank = new THREE.Mesh(tankGeo, waterTowerWoodMat);
      tank.position.set(-bw * 0.24, 0.22 + bh + 2.2, bd * 0.2);
      bGroup.add(tank);
      const tankRoof = new THREE.Mesh(tankRoofGeo, roofMat);
      tankRoof.position.set(-bw * 0.24, 0.22 + bh + 3.85, bd * 0.2);
      bGroup.add(tankRoof);
    }

    if (bh > 22) {
      const pent = new THREE.Mesh(unitBoxGeo, roofMat);
      pent.scale.set(bw * 0.62, 3.6, bd * 0.62);
      pent.position.set(0, 0.22 + bh + 1.8, 0);
      bGroup.add(pent);

      if (bh > 38) {
        const crownTier = new THREE.Mesh(unitBoxGeo, sideMat);
        crownTier.scale.set(bw * 0.42, bh * 0.16, bd * 0.42);
        crownTier.position.set(0, 0.22 + bh + bh * 0.08, 0);
        bGroup.add(crownTier);

        const spire = new THREE.Mesh(spireGeo, spireMat);
        spire.position.set(0, 0.22 + bh + bh * 0.16 + 4.75, 0);
        bGroup.add(spire);

        const beacon = new THREE.Mesh(beaconGeo, beaconMat);
        beacon.position.set(0, 0.22 + bh + bh * 0.16 + 9.6, 0);
        bGroup.add(beacon);
      }
    }

    scene.add(bGroup);
    cullables.push({
      obj: bGroup,
      x: bx,
      z: bz,
      radius: Math.max(bw, bd) * 0.7 + bh * 0.28,
    });

    buildings.push({
      minX: bx - bw / 2,
      maxX: bx + bw / 2,
      minZ: bz - bd / 2,
      maxZ: bz + bd / 2,
      height: bh + 0.22,
    });
  }

  for (let gx = 0; gx < ROAD_AXES.length - 1; gx++) {
    for (let gz = 0; gz < ROAD_AXES.length - 1; gz++) {
      const cx = (ROAD_AXES[gx] + ROAD_AXES[gx + 1]) / 2;
      const cz = (ROAD_AXES[gz] + ROAD_AXES[gz + 1]) / 2;

      const pad = new THREE.Mesh(new THREE.BoxGeometry(BLOCK_SIZE, 0.22, BLOCK_SIZE), sidewalkMat);
      pad.position.set(cx, 0.11, cz);
      pad.receiveShadow = true;
      scene.add(pad);

      const cornerOff = BLOCK_SIZE / 2 - 1.5;
      lampPositions.push(
        { x: cx - cornerOff, y: 0.22, z: cz - cornerOff, rot: Math.PI / 4 },
        { x: cx + cornerOff, y: 0.22, z: cz + cornerOff, rot: -Math.PI * 0.75 },
      );

      if ((gx + gz) % 2 === 0) {
        hydrantPositions.push({ x: cx + cornerOff, z: cz - cornerOff + 2.5 });
      } else {
        benchPositions.push({ x: cx - cornerOff + 1.5, z: cz + 4, rot: Math.PI / 2 });
      }

      // Largest Building in the City: Maze Bank Tower (225m tall)
      if (cx === -35 && cz === -35) {
        buildMazeBankTower(scene, cx, cz, buildings, textures, isSoftwareGl);
        continue;
      }
      // Pay 'n' Spray
      if (cx === 35 && cz === -35) {
        buildLosSantosCustoms(scene, cx, cz, buildings, textures);
        continue;
      }
      // Ammu-Nation
      if (cx === -35 && cz === 105) {
        buildAmmuNation(scene, cx, cz, buildings, textures);
        continue;
      }
      // Clothes Shop (Suburban)
      if (cx === -105 && cz === 105) {
        buildClothesShop(scene, cx, cz, buildings, textures, isSoftwareGl);
        continue;
      }
      // Cutting Shop / Barber (Herr Kutz)
      if (cx === 105 && cz === 105) {
        buildBarberShop(scene, cx, cz, buildings, textures, barberPoles, isSoftwareGl);
        continue;
      }
      // LSPD Mission Row Police Station
      if (cx === 105 && cz === 35) {
        buildPoliceStation(scene, cx, cz, buildings, textures, isSoftwareGl);
        continue;
      }
      // Legion Square Central Park
      if (cx === 35 && cz === 35) {
        const lawn = new THREE.Mesh(
          new THREE.BoxGeometry(BLOCK_SIZE - 6, 0.08, BLOCK_SIZE - 6),
          grassMat,
        );
        lawn.position.set(cx, 0.24, cz);
        lawn.receiveShadow = true;
        scene.add(lawn);

        const basin = new THREE.Mesh(
          new THREE.CylinderGeometry(5.5, 6.0, 0.9, 20),
          new THREE.MeshStandardMaterial({ color: 0xc2c6cc, roughness: 0.6 }),
        );
        basin.position.set(cx, 0.65, cz);
        scene.add(basin);

        const waterDisk = new THREE.Mesh(
          new THREE.CylinderGeometry(4.9, 4.9, 0.2, 20),
          new THREE.MeshStandardMaterial({ color: 0x249ec9, roughness: 0.15, metalness: 0.3 }),
        );
        waterDisk.position.set(cx, 1.05, cz);
        scene.add(waterDisk);

        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2;
          palmPositions.push({
            x: cx + Math.cos(ang) * 18,
            y: 0.22,
            z: cz + Math.sin(ang) * 18,
            scale: 0.95 + rand() * 0.35,
            rot: rand() * Math.PI * 2,
          });
        }
        continue;
      }

      // Standard Urban City Skyscrapers & Retail Blocks (Capped <= 95m so Maze Bank dominates!)
      const isDowntown = cz <= 35 && Math.abs(cx) <= 105;
      const subCount = isDowntown && rand() > 0.42 ? 2 : 3;

      if (subCount === 2) {
        [-11.5, 11.5].forEach((ox) => {
          const bh = Math.min(92, isDowntown ? 34 + rand() * 44 : 16 + rand() * 18);
          addBuilding(cx + ox, cz, 20, bh, 40);
        });
      } else {
        const offsets: Array<[number, number]> = [
          [-11.5, -11.5],
          [11.5, -11.5],
          [-11.5, 11.5],
          [11.5, 11.5],
        ];

        offsets.forEach(([ox, oz]) => {
          if (rand() < 0.15) {
            palmPositions.push({
              x: cx + ox,
              y: 0.22,
              z: cz + oz,
              scale: 0.9 + rand() * 0.3,
              rot: rand() * Math.PI * 2,
            });
            return;
          }
          const bw = 18 + rand() * 2;
          const bd = 18 + rand() * 2;
          const distCenter = Math.hypot(cx + ox, cz + oz);
          const bh = Math.min(
            90,
            distCenter < 110
              ? 24 + rand() * 38
              : cz > 120
                ? 10 + rand() * 14
                : 14 + rand() * 22,
          );
          addBuilding(cx + ox, cz + oz, bw, bh, bd);
        });
      }
    }
  }

  for (let x = -220; x <= 380; x += 28) {
    if (Math.abs(x) < 12) continue;
    palmPositions.push({
      x,
      y: 0.16,
      z: COAST_Z + 8,
      scale: 1.02 + rand() * 0.32,
      rot: rand() * Math.PI * 2,
    });
  }

  // 6. Three 99% Bigger Walk-In Protagonist Estates + Garages + Automatic Gates/Doors!
  // A) Michael's Rockford Hills Walk-In Mansion & Garage (-245, -35)
  buildWalkInProtagonistEstate(scene, {
    cx: -245,
    cz: -35,
    baseY: 0,
    style: 'michael',
    buildings,
    animatedDoors,
    palmPositions,
    cullables,
    isSoftwareGl,
  });

  // B) Franklin's 99% Bigger Vinewood Hills Walk-In Villa & Garage (118, -365)
  const franklinGroundY = getWorldGroundHeight(118, -365, false);
  buildWalkInProtagonistEstate(scene, {
    cx: 118,
    cz: -365,
    baseY: franklinGroundY,
    style: 'franklin',
    buildings,
    animatedDoors,
    palmPositions,
    cullables,
    isSoftwareGl,
  });

  // C) Trevor's Walk-In Harmony Village Compound & Workshop Garage fronting Harmony Hwy (630, -175)
  buildWalkInProtagonistEstate(scene, {
    cx: 630,
    cz: -175,
    baseY: 0,
    style: 'trevor',
    buildings,
    animatedDoors,
    palmPositions,
    cullables,
    isSoftwareGl,
  });
  // Driveway apron connecting Trevor's auto gate (z=-149) straight onto Harmony Hwy (z=-140)
  const trevorDriveApron = new THREE.Mesh(
    new THREE.BoxGeometry(15, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0x525862, roughness: 0.88 }),
  );
  trevorDriveApron.position.set(644, 0.03, -145);
  trevorDriveApron.receiveShadow = true;
  scene.add(trevorDriveApron);

  // 7. Build 99% Expanded Vinewood Hills District (up to Z = -760)
  buildVinewoodHillsDistrict(
    scene,
    buildings,
    palmPositions,
    lampPositions,
    roadMat,
    textures,
    cullables,
    isSoftwareGl,
  );

  // 8. Build Very Big East Harmony Village (X: +310..+950, Z: -500..+190)
  buildHarmonyVillageDistrict(
    scene,
    buildings,
    roadMat,
    interMat,
    textures,
    windmills,
    lampPositions,
    cullables,
    isSoftwareGl,
  );

  // 9. Build Massive SW Los Santos International Airport (LSIA) with 580m & 380m Runways + 5 Open Hangars
  buildMassiveAirport(
    scene,
    buildings,
    roadMat,
    textures,
    cullables,
    isSoftwareGl,
  );

  // Populate lush deciduous shade trees & palms on ALL Downtown blocks, Legion Square, Vinewood & Mountains
  const shadeTreePositions: Array<{ x: number; y?: number; z: number; scale: number; rot: number }> = [];
  for (let gx = 0; gx < ROAD_AXES.length - 1; gx++) {
    for (let gz = 0; gz < ROAD_AXES.length - 1; gz++) {
      const cx = (ROAD_AXES[gx] + ROAD_AXES[gx + 1]) / 2;
      const cz = (ROAD_AXES[gz] + ROAD_AXES[gz + 1]) / 2;
      if (cx === 35 && cz === 35) {
        // Legion Square park lush shade oaks
        for (let t = 0; t < 8; t++) {
          const ang = (t / 8) * Math.PI * 2 + 0.38;
          shadeTreePositions.push({
            x: cx + Math.cos(ang) * 21.5,
            y: 0.22,
            z: cz + Math.sin(ang) * 21.5,
            scale: 1.05 + (t % 2) * 0.18,
            rot: t * 1.4,
          });
        }
        continue;
      }

      // Plant perimeter sidewalk shade trees + palms around EVERY Downtown block cleanly outside buildings
      const isSpecialLot =
        (cx === -35 && cz === -35) || // Maze Bank Tower
        (cx === 35 && cz === -35) || // Los Santos Customs
        (cx === -35 && cz === 105) || // Ammu-Nation
        (cx === -105 && cz === 105) || // Suburban Clothes Shop
        (cx === 105 && cz === 105) || // Herr Kutz Barber
        (cx === 105 && cz === 35); // LSPD Police Station

      if (isSpecialLot) {
        palmPositions.push(
          { x: cx - 24.4, y: 0.22, z: cz + 23.5, scale: 0.92, rot: (gx + gz) * 0.8 },
          { x: cx + 24.4, y: 0.22, z: cz + 23.5, scale: 0.96, rot: (gx + gz) * 1.7 },
        );
        shadeTreePositions.push({
          x: cx - 24.4,
          y: 0.22,
          z: cz - 23.2,
          scale: 0.88,
          rot: gx * 1.3 + gz,
        });
        continue;
      }

      // Regular Downtown blocks: 4 corner boulevard trees (mix of shade oaks & California palms)
      const blockSpots: Array<[number, number]> = [
        [cx - 24.2, cz - 23.8],
        [cx + 24.2, cz - 23.8],
        [cx - 24.2, cz + 23.8],
        [cx + 24.2, cz + 23.8],
      ];
      blockSpots.forEach(([tx, tz], bIdx) => {
        if ((gx + gz + bIdx) % 3 === 0) {
          palmPositions.push({
            x: tx,
            y: 0.22,
            z: tz,
            scale: 0.88 + ((gx + bIdx) % 3) * 0.1,
            rot: (gx * 5 + gz + bIdx) * 0.9,
          });
        } else {
          shadeTreePositions.push({
            x: tx,
            y: 0.22,
            z: tz,
            scale: 0.82 + ((gx * 3 + gz + bIdx) % 4) * 0.1,
            rot: (gx + gz + bIdx) * 1.1,
          });
        }
      });
    }
  }
  // Additional coastal & Vinewood shade oaks
  for (let i = 0; i < 36; i++) {
    const sx = -280 + ((i * 31) % 580);
    const sz = -245 - ((i * 53) % 270);
    if (Math.abs(sx - 118) < 42 && Math.abs(sz + 365) < 40) continue;
    const nearVW = VINEWOOD_ROAD_SEGMENTS.some((s) => {
      const cx = THREE.MathUtils.clamp(sx, Math.min(s.x1, s.x2), Math.max(s.x1, s.x2));
      const cz = THREE.MathUtils.clamp(sz, Math.min(s.z1, s.z2), Math.max(s.z1, s.z2));
      return Math.hypot(sx - cx, sz - cz) < 12;
    });
    if (nearVW) continue;
    shadeTreePositions.push({
      x: sx,
      y: getWorldGroundHeight(sx, sz, false),
      z: sz,
      scale: 0.95 + (i % 4) * 0.15,
      rot: i * 0.9,
    });
  }

  // Evergreen Alpine Pine Trees across ALL Mountain Ranges (North Chiliad, East Tataviam, West Josiah)
  const mountainPines: Array<{ x: number; y: number; z: number; scale: number; rot: number }> = [];
  for (let i = 0; i < 360; i++) {
    let px = 0;
    let pz = 0;
    if (i < 160) {
      // North Chiliad & High Ridge (-950..1080, z: -560..-1120)
      px = -950 + ((i * 137) % 2030);
      pz = -565 - ((i * 79) % 540);
    } else if (i < 260) {
      // East Tataviam Mountains (955..1310, z: -850..120)
      px = 955 + ((i * 67) % 350);
      pz = -840 + ((i * 113) % 940);
    } else {
      // West Mount Josiah Highlands (-1080..-310, z: -840..120)
      px = -1080 + ((i * 83) % 760);
      pz = -840 + ((i * 97) % 940);
    }
    const nearRoad = ALL_HILL_AND_MOUNTAIN_ROADS.some((seg) => {
      const cx = THREE.MathUtils.clamp(px, Math.min(seg.x1, seg.x2), Math.max(seg.x1, seg.x2));
      const cz = THREE.MathUtils.clamp(pz, Math.min(seg.z1, seg.z2), Math.max(seg.z1, seg.z2));
      return Math.hypot(px - cx, pz - cz) < seg.width * 0.8 + 8;
    });
    if (nearRoad) continue;
    const insidePad = VINEWOOD_TERRACE_PADS.some(
      (pad) => Math.abs(px - pad.x) < pad.rx + 6 && Math.abs(pz - pad.z) < pad.rz + 6,
    );
    if (insidePad) continue;
    const py = getWorldGroundHeight(px, pz, false);
    if (py < 2.0) continue;
    mountainPines.push({
      x: px,
      y: py,
      z: pz,
      scale: 0.9 + (i % 5) * 0.22,
      rot: i * 1.17,
    });
  }

  buildInstancedPalms(scene, palmPositions, textures);
  buildInstancedShadeTrees(scene, shadeTreePositions, textures);
  buildInstancedMountainPines(scene, mountainPines, textures);
  buildInstancedStreetlamps(scene, lampPositions);
  buildCityStreetProps(scene, hydrantPositions, benchPositions);
  buildTrafficSignals(scene, cullables);
  buildFreewayGantries(scene, textures, cullables);

  // 5 Hidden Stunt Jump Ramps
  const rampSpecs: RampCollider[] = [
    { x: 0, z: 186, width: 10, length: 14, height: 3.4, heading: 0 },
    { x: -70, z: -20, width: 9, length: 13, height: 3.1, heading: Math.PI },
    { x: 140, z: 85, width: 9, length: 13, height: 3.1, heading: 0 },
    { x: 560, z: -210, width: 10, length: 14, height: 3.2, heading: 0 }, // Harmony Village Ramp
    { x: -330, z: 460, width: 10, length: 14, height: 3.2, heading: -Math.PI / 2 }, // LSIA Runway Jump
  ];
  const rampMat = new THREE.MeshStandardMaterial({
    color: 0xe6a122,
    roughness: 0.5,
    metalness: 0.25,
  });
  const rampEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xb45309,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });

  rampSpecs.forEach((r) => {
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(-r.length / 2, 0);
    wedgeShape.lineTo(r.length / 2, 0);
    wedgeShape.lineTo(r.length / 2, r.height);
    wedgeShape.closePath();

    const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: r.width, bevelEnabled: false });
    wedgeGeo.translate(0, 0, -r.width / 2);
    wedgeGeo.rotateY(-Math.PI / 2);

    const mesh = new THREE.Mesh(wedgeGeo, rampMat);
    const groundY = getWorldGroundHeight(r.x, r.z, false);
    mesh.position.set(r.x, groundY + 0.02, r.z);
    mesh.rotation.y = r.heading;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const lip = new THREE.Mesh(new THREE.BoxGeometry(r.width, 0.22, 0.65), rampEdgeMat);
    lip.position.set(
      r.x + Math.sin(r.heading) * (r.length * 0.48),
      groundY + r.height,
      r.z + Math.cos(r.heading) * (r.length * 0.48),
    );
    lip.rotation.y = r.heading;
    scene.add(lip);

    ramps.push(r);
  });

  const makeBeacon = (colorHex: number, arrowHex: number, radius = 4.2, height = 7.5) => {
    const grp = new THREE.Group();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      }),
    );
    cyl.position.y = height / 2;
    grp.add(cyl);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.55, radius, 28),
      new THREE.MeshBasicMaterial({
        color: arrowHex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    grp.add(ring);

    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(1.3, 2.3, 4),
      new THREE.MeshBasicMaterial({ color: arrowHex }),
    );
    arrow.rotation.x = Math.PI;
    arrow.position.y = height + 1.8;
    grp.add(arrow);
    return grp;
  };

  const checkpointMesh = makeBeacon(0xfacc15, 0xfef08a, 4.2, 7.5);
  checkpointMesh.position.set(70, 0, 70);
  scene.add(checkpointMesh);

  const taxiStartPos = { x: -70, z: 0 };
  const taxiMarkerMesh = makeBeacon(0x06b6d4, 0x67e8f9, 3.8, 6.8);
  taxiMarkerMesh.position.set(taxiStartPos.x, 0, taxiStartPos.z);
  scene.add(taxiMarkerMesh);

  const getawayStartPos = { x: -140, z: 70 };
  const getawayMarkerMesh = makeBeacon(0xf97316, 0xfdba74, 3.8, 6.8);
  getawayMarkerMesh.position.set(getawayStartPos.x, 0, getawayStartPos.z);
  scene.add(getawayMarkerMesh);

  const waypointMesh = new THREE.Group();
  const wpCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 34, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    }),
  );
  wpCyl.position.y = 17;
  waypointMesh.add(wpCyl);
  waypointMesh.visible = false;
  scene.add(waypointMesh);

  const pickupCoords: Array<{ x: number; z: number; type: 'cash' | 'health' }> = [
    { x: -245, z: -20, type: 'health' },
    { x: 35, z: 35, type: 'cash' },
    { x: 0, z: COAST_Z + 96, type: 'cash' },
    { x: 118, z: -350, type: 'cash' },
    { x: 630, z: -125, type: 'health' },
    { x: 560, z: -20, type: 'cash' },
    { x: 700, z: -290, type: 'cash' },
    { x: -520, z: 265, type: 'health' },
    { x: -195, z: -535, type: 'cash' },
    { x: 15, z: -410, type: 'health' },
    { x: -75, z: 268, type: 'cash' },
  ];

  const cashPickupGeo = new THREE.BoxGeometry(0.95, 0.65, 0.36);
  const healthPickupGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
  const cashPickupMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x15803d,
    emissiveIntensity: 0.65,
    roughness: 0.3,
    metalness: 0.4,
  });
  const healthPickupMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.65,
    roughness: 0.3,
    metalness: 0.4,
  });

  const pickupMeshes = pickupCoords.map((p) => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(
      p.type === 'cash' ? cashPickupGeo : healthPickupGeo,
      p.type === 'cash' ? cashPickupMat : healthPickupMat,
    );
    box.position.y = 1.05;
    g.add(box);
    const groundY = getWorldGroundHeight(p.x, p.z, true);
    g.position.set(p.x, groundY, p.z);
    scene.add(g);

    return { mesh: g, x: p.x, z: p.z, type: p.type, collected: false, respawnTimer: 0 };
  });

  const lsCustomsPos = { x: 35, z: -15 };
  const ammuNationPos = { x: -35, z: 124 };
  const clothesShopPos = { x: -105, z: 125 };
  const barberShopPos = { x: 105, z: 125 };
  const policeStationPos = { x: 105, z: 58 };
  const mazeBankHeight = 225;
  const mazeBankLobbyPos = { x: -35, z: -9 };
  const mazeBankRoofPos = { x: -35, y: mazeBankHeight + 0.4, z: -35 };

  // Indoor safehouse save beacons right inside each Walk-In House!
  const safehousePositions = [
    { id: 'michael_save', name: "Michael's Rockford Mansion (Inside)", x: -252, z: -40 },
    { id: 'franklin_save', name: "Franklin's Vinewood Villa (Inside)", x: 112, z: -370 },
    { id: 'trevor_save', name: "Trevor's Village House (Inside)", x: 623, z: -180 },
  ];

  const addInteractiveGlow = (x: number, z: number, colorHex: number, radius: number, h: number, yOverride?: number) => {
    const gy = yOverride ?? getWorldGroundHeight(x, z, false);
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, h, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      }),
    );
    cyl.position.set(x, gy + h / 2, z);
    scene.add(cyl);
  };
  addInteractiveGlow(lsCustomsPos.x, lsCustomsPos.z, 0x22d3ee, 4.0, 4.6);
  addInteractiveGlow(ammuNationPos.x, ammuNationPos.z, 0xf87171, 3.2, 4.2);
  addInteractiveGlow(clothesShopPos.x, clothesShopPos.z, 0xc084fc, 3.2, 4.2);
  addInteractiveGlow(barberShopPos.x, barberShopPos.z, 0xfb7185, 3.0, 4.2);
  addInteractiveGlow(policeStationPos.x, policeStationPos.z, 0x38bdf8, 3.4, 4.4);
  addInteractiveGlow(mazeBankLobbyPos.x, mazeBankLobbyPos.z, 0xef4444, 3.0, 4.4);
  addInteractiveGlow(mazeBankRoofPos.x + 12, mazeBankRoofPos.z, 0xef4444, 2.2, 3.5, mazeBankHeight);
  safehousePositions.forEach((sh) => {
    addInteractiveGlow(sh.x, sh.z, 0x22c55e, 2.2, 3.2);
  });

  const landmarks: LandmarkInfo[] = [
    {
      id: 'michael_home',
      name: "Michael's Rockford Mansion",
      category: 'home',
      x: -245,
      z: -35,
      color: '#38bdf8',
      description: 'Walk-in Estate & Auto-Gate Garage · Rockford Hills',
    },
    {
      id: 'franklin_home',
      name: "Franklin's Vinewood Villa",
      category: 'home',
      x: 118,
      z: -365,
      color: '#22c55e',
      description: 'Walk-in Stilt Mansion & Auto Garage · Vinewood Hills',
    },
    {
      id: 'trevor_home',
      name: "Trevor's Village House",
      category: 'home',
      x: 630,
      z: -175,
      color: '#f97316',
      description: 'Walk-in Compound & Garage · Harmony Village',
    },
    {
      id: 'maze_bank',
      name: 'Maze Bank Tower (Tallest)',
      category: 'landmark',
      x: -35,
      z: -22,
      color: '#ef4444',
      description: '225m Financial Skyscraper · Flyable Buzzard on Rooftop Helipad',
    },
    {
      id: 'lsia_airport',
      name: 'LSIA International Airport',
      category: 'landmark',
      x: -600,
      z: 490,
      color: '#38bdf8',
      description: 'Huge Runways, 5 Hangars & 30 Flyable Fighter/Public/Private Jets',
    },
    {
      id: 'harmony_village',
      name: 'Harmony Countryside Village',
      category: 'landmark',
      x: 630,
      z: -210,
      color: '#f59e0b',
      description: 'Sprawling East Valley Village, Farms, Barns & Trevor Compound',
    },
    {
      id: 'vinewood_sign',
      name: 'Vinewood Sign & Crest',
      category: 'landmark',
      x: 0,
      z: -595,
      color: '#f8fafc',
      description: 'Expanded Vinewood Hills Roads, Luxury Villas & Giant Sign',
    },
    {
      id: 'galileo_observatory',
      name: 'Galileo Observatory',
      category: 'landmark',
      x: -195,
      z: -570,
      color: '#a78bfa',
      description: 'High Ridge Astronomical Domes Overlooking Los Santos',
    },
    {
      id: 'police_station',
      name: 'Mission Row Police Station',
      category: 'shop',
      x: policeStationPos.x,
      z: policeStationPos.z,
      color: '#38bdf8',
      description: 'LSPD Headquarters · Pay Bail & Equip Police Armor',
    },
    {
      id: 'clothes_shop',
      name: 'Suburban Clothes Shop',
      category: 'shop',
      x: clothesShopPos.x,
      z: clothesShopPos.z,
      color: '#c084fc',
      description: 'Change Outfits & Designer Streetwear ($75)',
    },
    {
      id: 'barber_shop',
      name: 'Herr Kutz Cutting Shop',
      category: 'shop',
      x: barberShopPos.x,
      z: barberShopPos.z,
      color: '#fb7185',
      description: 'Hairstyles, Fades & Fresh Cuts ($40)',
    },
    {
      id: 'vespucci_beach',
      name: 'Vespucci Beach & Marina',
      category: 'landmark',
      x: 45,
      z: 280,
      color: '#38bdf8',
      description: 'Swimmable Pacific Ocean, Speedboats & Jet Skis',
    },
    {
      id: 'del_perro',
      name: 'Del Perro Pier',
      category: 'landmark',
      x: 0,
      z: COAST_Z + 86,
      color: '#f472b6',
      description: 'Oceanfront Ferris Wheel, Marina & Boats',
    },
    {
      id: 'ls_customs',
      name: "Pay 'n' Spray Garage",
      category: 'shop',
      x: lsCustomsPos.x,
      z: lsCustomsPos.z,
      color: '#06b6d4',
      description: 'Repair, repaint & clear wanted stars for $100',
    },
    {
      id: 'ammu_nation',
      name: 'Ammu-Nation Weapon Shop',
      category: 'shop',
      x: ammuNationPos.x,
      z: ammuNationPos.z,
      color: '#f87171',
      description: 'Buy ammo & body armor for $150',
    },
    {
      id: 'mount_chiliad',
      name: 'Mount Chiliad Summit',
      category: 'landmark',
      x: 140,
      z: -1070,
      color: '#4ade80',
      description: 'Highest Northern Peak & Paved Summit Switchback · Wildlife Country',
    },
    {
      id: 'tataviam_mountains',
      name: 'Tataviam Mountain Pass',
      category: 'landmark',
      x: 1120,
      z: -140,
      color: '#fb923c',
      description: 'East Scenic Mountain Highway Overlooking Harmony Village',
    },
    {
      id: 'mount_josiah',
      name: 'Mount Josiah Overlook',
      category: 'landmark',
      x: -620,
      z: -535,
      color: '#a3e635',
      description: 'West Coastal Mountain Highway & Tiger Territory',
    },
    {
      id: 'street_race',
      name: 'Street Race Mission',
      category: 'race',
      x: 70,
      z: 70,
      color: '#facc15',
      description: 'Timed 5-checkpoint Los Santos Street Circuit',
    },
    {
      id: 'taxi_fare',
      name: 'Taxi Fare Mission',
      category: 'race',
      x: taxiStartPos.x,
      z: taxiStartPos.z,
      color: '#38bdf8',
      description: 'Pick up passenger & rush to drop-off for cash',
    },
    {
      id: 'getaway_escape',
      name: 'Getaway Escape Mission',
      category: 'race',
      x: getawayStartPos.x,
      z: getawayStartPos.z,
      color: '#f97316',
      description: 'Trigger 3-star heist chase & evade LSPD',
    },
  ];

  const getDistrictAt = (x: number, z: number) => {
    if (x <= -305 && z >= 205) {
      return { district: 'LSIA International Airport', street: 'LSIA Runway Apron' };
    }
    if (z < -620 || x > 945 || (x < -270 && z < 175)) {
      let bestStreet = 'Mount Chiliad Rim Hwy';
      let bestDist = 999;
      for (const seg of MOUNTAIN_ROAD_SEGMENTS) {
        const cx = THREE.MathUtils.clamp(x, Math.min(seg.x1, seg.x2), Math.max(seg.x1, seg.x2));
        const cz = THREE.MathUtils.clamp(z, Math.min(seg.z1, seg.z2), Math.max(seg.z1, seg.z2));
        const d = Math.hypot(x - cx, z - cz);
        if (d < bestDist) {
          bestDist = d;
          bestStreet = seg.name;
        }
      }
      const district =
        x > 945
          ? 'Tataviam Mountains'
          : x < -270
            ? 'Mount Josiah Highlands'
            : 'Mount Chiliad Range';
      return { district, street: bestStreet };
    }
    if (x > 315 && z <= 220) {
      let bestStreet = 'Harmony Hwy';
      let bestDist = 999;
      for (const seg of VILLAGE_ROAD_SEGMENTS) {
        const cx = THREE.MathUtils.clamp(x, Math.min(seg.x1, seg.x2), Math.max(seg.x1, seg.x2));
        const cz = THREE.MathUtils.clamp(z, Math.min(seg.z1, seg.z2), Math.max(seg.z1, seg.z2));
        const d = Math.hypot(x - cx, z - cz);
        if (d < bestDist) {
          bestDist = d;
          bestStreet = seg.name;
        }
      }
      return {
        district: z < -250 ? 'Sandy Shores North' : 'Harmony Village',
        street: bestStreet,
      };
    }
    if (z < -218) {
      let bestStreet = 'Mulholland Dr';
      let bestDist = 999;
      for (const seg of VINEWOOD_ROAD_SEGMENTS) {
        const cx = THREE.MathUtils.clamp(x, Math.min(seg.x1, seg.x2), Math.max(seg.x1, seg.x2));
        const cz = THREE.MathUtils.clamp(z, Math.min(seg.z1, seg.z2), Math.max(seg.z1, seg.z2));
        const d = Math.hypot(x - cx, z - cz);
        if (d < bestDist) {
          bestDist = d;
          bestStreet = seg.name;
        }
      }
      const district = x < -120 && z < -480 ? 'Galileo Observatory' : 'Vinewood Hills';
      return { district, street: bestStreet };
    }
    if (z > WATER_EDGE_Z + 4) {
      return { district: 'Pacific Ocean', street: 'Del Perro Coastline' };
    }

    const nearestRoadX = ROAD_AXES.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    const nearestRoadZ = ROAD_AXES.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a));

    const nsNames: Record<number, string> = {
      [-210]: 'Great Ocean Hwy',
      [-140]: 'Vinewood Blvd',
      [-70]: 'Alta St',
      0: 'Del Perro Fwy',
      70: 'Mirror Park Blvd',
      140: 'Popular St',
      210: 'El Burro Blvd',
    };
    const ewNames: Record<number, string> = {
      [-210]: 'Senora Fwy',
      [-140]: 'Eclipse Blvd',
      [-70]: 'San Andreas Ave',
      0: 'Vespucci Blvd',
      70: 'Strawberry Ave',
      140: 'Bay City Ave',
      210: 'Pacific Bluffs Rd',
    };

    const street =
      Math.abs(x - nearestRoadX) < Math.abs(z - nearestRoadZ)
        ? nsNames[nearestRoadX] || 'Vinewood Blvd'
        : ewNames[nearestRoadZ] || 'Vespucci Blvd';

    let district = 'Downtown Los Santos';
    if (z > COAST_Z + 10 && Math.abs(x) < 14) district = 'Del Perro Pier';
    else if (z > COAST_Z + 2) district = 'Vespucci Beach';
    else if (z > 140) district = 'Vespucci Canals';
    else if (x < -215) district = 'Rockford Hills';
    else if (x > 120) district = 'Mission Row';
    else if (Math.abs(x - 35) <= 35 && Math.abs(z - 35) <= 35) district = 'Legion Square';
    else if (Math.abs(x + 35) <= 35 && Math.abs(z + 35) <= 35) district = 'Pillbox Hill';

    return { district, street };
  };

  return {
    buildings,
    ramps,
    animatedDoors,
    cullables,
    roadCoords: ROAD_AXES,
    skyDome,
    skyUniforms,
    waterMesh,
    oceanUniforms,
    ferrisWheel,
    barberPoles,
    windmills,
    boats,
    checkpointMesh,
    taxiMarkerMesh,
    getawayMarkerMesh,
    waypointMesh,
    lsCustomsPos,
    ammuNationPos,
    clothesShopPos,
    barberShopPos,
    policeStationPos,
    mazeBankLobbyPos,
    mazeBankRoofPos,
    mazeBankHeight,
    safehousePositions,
    taxiStartPos,
    getawayStartPos,
    landmarks,
    pickupMeshes,
    worldMin: NORTH_LIMIT,
    worldMax: OCEAN_END_Z,
    coastZ: COAST_Z,
    getDistrictAt,
  };
}

// ---------------------------------------------------------------------------
// 99% BIGGER WALK-IN HOUSES + FURNISHED INTERIORS + GARAGES + AUTO GATES
// ---------------------------------------------------------------------------

function buildWalkInProtagonistEstate(
  scene: THREE.Scene,
  opts: {
    cx: number;
    cz: number;
    baseY: number;
    style: 'michael' | 'franklin' | 'trevor';
    buildings: BuildingCollider[];
    animatedDoors: AnimatedDoor[];
    palmPositions: Array<{ x: number; y?: number; z: number; scale: number; rot: number }>;
    cullables: CullableEntry[];
    isSoftwareGl: boolean;
  },
) {
  const { cx, cz, baseY, style, buildings, animatedDoors, palmPositions, cullables, isSoftwareGl } = opts;
  const grp = new THREE.Group();
  grp.position.set(cx, baseY, cz);
  scene.add(grp);

  const wallColor = style === 'michael' ? 0xd8cfc2 : style === 'franklin' ? 0xe2e8f0 : 0xa68b6b;
  const trimColor = style === 'michael' ? 0x7d3b29 : style === 'franklin' ? 0x1e293b : 0x5c3e26;
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.65 });
  const floorMat = new THREE.MeshStandardMaterial({
    color: style === 'trevor' ? 0x6b533b : 0xd6cbb8,
    roughness: 0.55,
  });
  const lawnMat = new THREE.MeshStandardMaterial({
    color: style === 'trevor' ? 0x9b8662 : 0x35622a,
    roughness: 0.94,
  });
  const driveMat = new THREE.MeshStandardMaterial({ color: 0x646c75, roughness: 0.88 });
  const poolMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.12, metalness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.35,
    transparent: true,
    opacity: 0.62,
  });
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.42, metalness: 0.78 });
  const garageDoorMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.45, metalness: 0.35 });
  const sofaMat = new THREE.MeshStandardMaterial({
    color: style === 'michael' ? 0x7c2d12 : style === 'franklin' ? 0xf8fafc : 0x4b5338,
    roughness: 0.85,
  });
  const warmLampMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.5,
  });

  // Helper placing local part AND world-space building collider
  const addSolidPart = (
    lx: number,
    ly: number,
    lz: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    collide = true,
  ) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(lx, ly, lz);
    m.castShadow = !isSoftwareGl && h > 1.2;
    m.receiveShadow = true;
    grp.add(m);
    if (collide) {
      buildings.push({
        minX: cx + lx - w / 2,
        maxX: cx + lx + w / 2,
        minZ: cz + lz - d / 2,
        maxZ: cz + lz + d / 2,
        height: baseY + ly + h / 2,
      });
    }
    return m;
  };

  // Hilltop concrete retaining foundation plinth beneath elevated estates + Yard + Driveway
  if (baseY > 1) {
    addSolidPart(0, -3.2, 0, 58, 6.4, 58, trimMat, false);
  }
  addSolidPart(0, 0.04, 0, 56, 0.12, 56, lawnMat, false);
  addSolidPart(14, 0.09, 7, 14, 0.1, 40, driveMat, false);
  addSolidPart(-6, 0.09, 13, 4.2, 0.1, 26, driveMat, false); // Front entrance walkway

  // Walk-In Main House Shell: 24m wide (-18..+6) x 18m deep (-18..0), height 6.4m
  // Open 5.2m wide walk-in foyer doorway centered at lx = -6, lz = 0
  const houseH = 6.2;
  addSolidPart(-6, 0.12, -9, 24, 0.14, 18, floorMat, false); // Flush interior floor
  addSolidPart(-6, houseH + 0.35, -9, 25.8, 0.7, 19.8, trimMat, false); // Main roof slab
  addSolidPart(-6, 4.05, 1.2, 23.5, 0.25, 3.2, trimMat, false); // Modern front porch overhang

  // Back wall, Left wall, Right wall (with big rear/side glass windows for Franklin's modern villa)
  addSolidPart(-6, houseH / 2, -17.6, 24, houseH, 0.8, wallMat, true);
  addSolidPart(-17.6, houseH / 2, -9, 0.8, houseH, 18, wallMat, true);
  addSolidPart(5.6, houseH / 2, -9, 0.8, houseH, 18, wallMat, true);

  // Framed Transparent Front Windows (Knee wall + Lintel + Corner Columns + See-Through Glass!)
  addSolidPart(-17.3, houseH / 2, -0.4, 1.4, houseH, 0.8, trimMat, true); // Far left pier
  addSolidPart(-8.8, houseH / 2, -0.4, 0.8, houseH, 0.8, trimMat, true); // Door left pillar
  addSolidPart(-3.2, houseH / 2, -0.4, 0.8, houseH, 0.8, trimMat, true); // Door right pillar
  addSolidPart(5.3, houseH / 2, -0.4, 1.4, houseH, 0.8, trimMat, true); // Far right pier

  addSolidPart(-13.0, 0.45, -0.4, 7.6, 0.9, 0.75, wallMat, true); // Left window knee wall
  addSolidPart(-13.0, 5.2, -0.4, 7.6, 2.0, 0.8, wallMat, false); // Left window header
  addSolidPart(-13.0, 2.55, -0.4, 7.6, 3.3, 0.16, glassMat, true); // Left panoramic glass

  addSolidPart(1.0, 0.45, -0.4, 7.6, 0.9, 0.75, wallMat, true); // Right window knee wall
  addSolidPart(1.0, 5.2, -0.4, 7.6, 2.0, 0.8, wallMat, false); // Right window header
  addSolidPart(1.0, 2.55, -0.4, 7.6, 3.3, 0.16, glassMat, true); // Right panoramic glass

  addSolidPart(-6, 5.1, -0.4, 5.2, 2.2, 0.8, wallMat, false); // Foyer doorway header

  // Second Story Architectural Penthouse & Cantilever Balcony
  addSolidPart(-6, houseH + 2.5, -10.5, 18, 4.2, 13, wallMat, false);
  addSolidPart(-6, houseH + 2.5, -3.9, 14, 2.8, 0.2, glassMat, false);
  if (style === 'franklin') {
    // Iconic Franklin Vinewood Hills cantilevered upper glass terrace & cedar soffit
    addSolidPart(-12.5, houseH + 0.85, -1.6, 12.5, 1.1, 0.18, glassMat, false);
    addSolidPart(-6, houseH + 4.75, -10.0, 21.0, 0.45, 15.5, trimMat, false);
    addSolidPart(-14.2, 3.1, 2.1, 0.55, 6.0, 0.55, trimMat, true);
    addSolidPart(3.8, 3.1, 2.1, 0.55, 6.0, 0.55, trimMat, true);
  } else if (style === 'michael') {
    const hip = new THREE.Mesh(new THREE.ConeGeometry(14, 3.6, 4), trimMat);
    hip.rotation.y = Math.PI / 4;
    hip.position.set(-6, houseH + 6.4, -10.5);
    grp.add(hip);
  }

  // Furnished Walk-In Living Room Interior (Sofa, Table, Big TV, Rug, Island Bar, Bright Lighting)
  addSolidPart(-6, 0.21, -9, 10, 0.05, 8, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }), false);
  addSolidPart(-9.5, 0.65, -11, 5.6, 0.85, 1.8, sofaMat, true); // Sofa back seat
  addSolidPart(-11.6, 0.65, -8.8, 1.6, 0.85, 3.6, sofaMat, true); // Sofa L-wing
  addSolidPart(-8.5, 0.45, -8.5, 2.8, 0.42, 1.6, trimMat, true); // Coffee table
  addSolidPart(-6, 2.2, -16.9, 5.2, 2.6, 0.25, new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.45 }), false); // Wide 4K TV
  addSolidPart(1.8, 0.72, -13.5, 4.6, 1.1, 1.6, trimMat, true); // Kitchen Bar Counter
  addSolidPart(-6, houseH - 0.25, -9, 4.2, 0.2, 4.2, warmLampMat, false); // Ceiling Light Panel
  addSolidPart(-6, 3.85, 1.2, 4.4, 0.12, 0.4, warmLampMat, false); // Porch entry light strip

  // Swimming Pool & Wooden Pool Deck in Front Left Yard (Michael & Franklin) or Ace Liquor Porch (Trevor)
  if (style !== 'trevor') {
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x7c5836, roughness: 0.85 });
    addSolidPart(-14, 0.14, 12, 16.5, 0.16, 11.5, deckMat, false);
    addSolidPart(-14, 0.23, 12, 13.5, 0.08, 8.2, poolMat, false);
  } else {
    // Ace Liquor / Country Porch Roof + Water Tank
    addSolidPart(-6, 3.8, 1.8, 22, 0.25, 4.4, trimMat, false);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(8, 2.0, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.4 }),
    );
    sign.position.set(-6, 4.9, 3.8);
    grp.add(sign);
  }

  // Adjacent Walk-In & Drive-In Garage: lx = 8..22 (width 14), lz = -16..-2 (depth 14)
  // Front faces +Z at lz = -2 with 10.6m wide automatic roll-up door!
  const garH = 4.6;
  addSolidPart(15, 0.2, -9, 14, 0.24, 14, floorMat, false);
  addSolidPart(15, garH + 0.3, -9, 14.8, 0.6, 14.8, trimMat, false);
  addSolidPart(15, garH / 2, -15.6, 14, garH, 0.8, wallMat, true); // Back wall
  addSolidPart(8.4, garH / 2, -9, 0.8, garH, 14, wallMat, true); // Left wall
  addSolidPart(21.6, garH / 2, -9, 0.8, garH, 14, wallMat, true); // Right wall
  addSolidPart(15, garH - 0.45, -2.2, 12.6, 0.9, 0.6, wallMat, false); // Garage lintel

  // Automatic Garage Roll-Up Door (slides up +3.4m smoothly when player/vehicle approaches!)
  const garageDoorW = 11.4;
  const garageDoorH = 3.5;
  const garageDoorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(garageDoorW, garageDoorH, 0.35),
    garageDoorMat,
  );
  garageDoorMesh.position.set(15, garageDoorH / 2 + 0.2, -2.2);
  grp.add(garageDoorMesh);
  const garageDoorCol: BuildingCollider = {
    minX: cx + 15 - garageDoorW / 2,
    maxX: cx + 15 + garageDoorW / 2,
    minZ: cz - 2.4,
    maxZ: cz - 2.0,
    height: baseY + garageDoorH + 0.2,
  };
  buildings.push(garageDoorCol);
  animatedDoors.push({
    mesh: garageDoorMesh,
    collider: garageDoorCol,
    closedX: 15,
    closedY: garageDoorH / 2 + 0.2,
    closedZ: -2.2,
    openOffsetX: 0,
    openOffsetY: 3.35,
    openOffsetZ: 0,
    openProgress: 0,
    triggerX: cx + 15,
    triggerZ: cz - 2.2,
    triggerRadius: 15.5,
  });

  // Perimeter Estate Walls + Automatic Sliding Driveway Security Gate at lz = +26
  addSolidPart(-13, 1.4, 26, 26, 2.8, 0.9, wallMat, true); // Front left wall
  addSolidPart(24.5, 1.4, 26, 6.5, 2.8, 0.9, wallMat, true); // Front right wall
  addSolidPart(-27.2, 1.4, 0, 0.9, 2.8, 53, wallMat, true); // West estate wall
  addSolidPart(27.2, 1.4, 0, 0.9, 2.8, 53, wallMat, true); // East estate wall
  addSolidPart(0, 1.4, -27.2, 55, 2.8, 0.9, wallMat, true); // North estate wall

  // Gate pillars around driveway opening (lx = 7..21 at lz = 26)
  addSolidPart(7.2, 1.8, 26, 1.4, 3.6, 1.4, trimMat, true);
  addSolidPart(20.8, 1.8, 26, 1.4, 3.6, 1.4, trimMat, true);

  // Automatic Sliding Driveway Gate (slides left -12m automatically when player/car approaches!)
  const gateW = 12.2;
  const gateH = 2.6;
  const gateMesh = new THREE.Mesh(new THREE.BoxGeometry(gateW, gateH, 0.35), gateMat);
  gateMesh.position.set(14, gateH / 2 + 0.1, 26);
  grp.add(gateMesh);
  const gateCol: BuildingCollider = {
    minX: cx + 14 - gateW / 2,
    maxX: cx + 14 + gateW / 2,
    minZ: cz + 25.8,
    maxZ: cz + 26.2,
    height: baseY + gateH + 0.2,
  };
  buildings.push(gateCol);
  animatedDoors.push({
    mesh: gateMesh,
    collider: gateCol,
    closedX: 14,
    closedY: gateH / 2 + 0.1,
    closedZ: 26,
    openOffsetX: -12.4,
    openOffsetY: 0,
    openOffsetZ: 0,
    openProgress: 0,
    triggerX: cx + 14,
    triggerZ: cz + 26,
    triggerRadius: 17.5,
  });

  if (style !== 'trevor') {
    palmPositions.push({ x: cx - 22, y: baseY, z: cz + 20, scale: 1.1, rot: 0.5 });
    palmPositions.push({ x: cx + 23, y: baseY, z: cz + 20, scale: 1.05, rot: 1.4 });
  }

  cullables.push({ obj: grp, x: cx, z: cz, radius: 68 });
}

// ---------------------------------------------------------------------------
// MAZE BANK TOWER (TALLEST BUILDING IN CITY, 225M + ROOFTOP HELIPAD)
// ---------------------------------------------------------------------------

function buildMazeBankTower(
  scene: THREE.Scene,
  cx: number,
  cz: number,
  buildings: BuildingCollider[],
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
) {
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b4f62,
    metalness: 0.74,
    roughness: 0.16,
    clearcoat: 0.88,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xc2c8d0,
    roughness: 0.45,
    metalness: 0.5,
  });

  const podium = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 46), trimMat);
  podium.position.set(cx, 11.2, cz);
  podium.castShadow = !isSoftwareGl;
  podium.receiveShadow = true;
  scene.add(podium);

  // Illuminated Maze Bank Entrance Marquee & Recessed Glass Lobby Doors facing South
  const lobbySign = new THREE.Mesh(
    new THREE.BoxGeometry(24, 4.2, 0.7),
    new THREE.MeshStandardMaterial({
      map: textures.mazeBankSign,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    }),
  );
  lobbySign.position.set(cx, 6.2, cz + 23.3);
  scene.add(lobbySign);

  const lobbyDoorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, 4.2, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.75, roughness: 0.25 }),
  );
  lobbyDoorFrame.position.set(cx, 2.1, cz + 23.0);
  scene.add(lobbyDoorFrame);

  const lobbyGlass = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 3.6, 0.6),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.2,
    }),
  );
  lobbyGlass.position.set(cx, 1.9, cz + 23.05);
  scene.add(lobbyGlass);

  // Towering 225m Iconic Cylindrical Shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(18.0, 19.8, 200, 28), glassMat);
  shaft.position.set(cx, 120, cz);
  shaft.castShadow = !isSoftwareGl;
  scene.add(shaft);

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(19.2, 19.2, 6.0, 28),
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xef4444,
      emissiveIntensity: 1.4,
      roughness: 0.32,
    }),
  );
  crown.position.set(cx, 222, cz);
  scene.add(crown);

  // Wide Rooftop Helipad Deck + Illuminated Rim Ring matching the walkable 36x36 roof collider
  const helipadDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(19.0, 19.0, 0.5, 28),
    trimMat,
  );
  helipadDeck.position.set(cx, 225.15, cz);
  helipadDeck.receiveShadow = true;
  scene.add(helipadDeck);

  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(16.2, 16.2, 0.14, 28),
    new THREE.MeshStandardMaterial({
      map: textures.helipad,
      roughness: 0.78,
    }),
  );
  helipad.position.set(cx, 225.44, cz);
  helipad.receiveShadow = true;
  scene.add(helipad);

  // Podium base collider (22.2m) + Tower shaft & rooftop helipad collider (225.4m)
  buildings.push({ minX: cx - 23, maxX: cx + 23, minZ: cz - 23, maxZ: cz + 23, height: 22.2 });
  buildings.push({ minX: cx - 18.2, maxX: cx + 18.2, minZ: cz - 18.2, maxZ: cz + 18.2, height: 225.4 });
}

// ---------------------------------------------------------------------------
// CITY SHOPS & LSPD POLICE STATION
// ---------------------------------------------------------------------------

function buildClothesShop(
  scene: THREE.Scene,
  cx: number,
  cz: number,
  buildings: BuildingCollider[],
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
) {
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x282636, roughness: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x161820, roughness: 0.4, metalness: 0.5 });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.suburbanSign,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.72,
    roughness: 0.28,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xb794f4,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.55,
  });
  const warmDisplayMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.6,
  });

  const store = new THREE.Mesh(new THREE.BoxGeometry(30, 8.2, 22), bldgMat);
  store.position.set(cx, 4.3, cz - 10);
  store.castShadow = !isSoftwareGl;
  store.receiveShadow = true;
  scene.add(store);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(30.8, 0.55, 22.8), trimMat);
  parapet.position.set(cx, 8.5, cz - 10);
  scene.add(parapet);

  const displayBacking = new THREE.Mesh(new THREE.BoxGeometry(21.4, 3.8, 0.25), warmDisplayMat);
  displayBacking.position.set(cx, 2.4, cz + 0.82);
  scene.add(displayBacking);

  const windowFront = new THREE.Mesh(new THREE.BoxGeometry(22, 4.2, 0.35), glassMat);
  windowFront.position.set(cx, 2.5, cz + 1.1);
  scene.add(windowFront);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.32, 2.1), trimMat);
  canopy.position.set(cx, 4.85, cz + 1.9);
  scene.add(canopy);

  const sign = new THREE.Mesh(new THREE.BoxGeometry(21, 3.2, 0.6), signMat);
  sign.position.set(cx, 6.8, cz + 1.25);
  scene.add(sign);

  const pad = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.5, 24),
    new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(cx, 0.28, cz + 20);
  scene.add(pad);

  buildings.push({ minX: cx - 15, maxX: cx + 15, minZ: cz - 21, maxZ: cz + 1, height: 8.6 });
}

function buildBarberShop(
  scene: THREE.Scene,
  cx: number,
  cz: number,
  buildings: BuildingCollider[],
  textures: ProceduralTextureSet,
  barberPoles: THREE.Mesh[],
  isSoftwareGl: boolean,
) {
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x452b29, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1c1718, roughness: 0.5 });
  const awningMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.barberSign,
    emissive: 0xbe123c,
    emissiveIntensity: 0.72,
    roughness: 0.28,
  });

  const shop = new THREE.Mesh(new THREE.BoxGeometry(28, 7.6, 22), bldgMat);
  shop.position.set(cx, 4.0, cz - 10);
  shop.castShadow = !isSoftwareGl;
  shop.receiveShadow = true;
  scene.add(shop);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(28.8, 0.5, 22.8), trimMat);
  cornice.position.set(cx, 7.9, cz - 10);
  scene.add(cornice);

  const windowPane = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 3.3, 0.3),
    new THREE.MeshPhysicalMaterial({ color: 0xfde68a, emissive: 0x78350f, emissiveIntensity: 0.45, roughness: 0.12 }),
  );
  windowPane.position.set(cx, 2.2, cz + 1.05);
  scene.add(windowPane);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(16, 0.45, 2.0), awningMat);
  awning.position.set(cx, 4.25, cz + 1.85);
  awning.rotation.x = 0.22;
  scene.add(awning);

  const sign = new THREE.Mesh(new THREE.BoxGeometry(19, 3.2, 0.6), signMat);
  sign.position.set(cx, 6.4, cz + 1.25);
  scene.add(sign);

  // Twin Spinning Red/White/Blue Barber Poles at Entrance!
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0x881337,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  [-7.5, 7.5].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.2, 10), poleMat);
    pole.position.set(cx + px, 2.1, cz + 1.45);
    scene.add(pole);
    barberPoles.push(pole);
  });

  const pad = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 3.4, 24),
    new THREE.MeshBasicMaterial({ color: 0xfb7185, side: THREE.DoubleSide }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(cx, 0.28, cz + 20);
  scene.add(pad);

  buildings.push({ minX: cx - 14, maxX: cx + 14, minZ: cz - 21, maxZ: cz + 1, height: 8.2 });
}

function buildPoliceStation(
  scene: THREE.Scene,
  cx: number,
  cz: number,
  buildings: BuildingCollider[],
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
) {
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b4454, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.5, metalness: 0.45 });
  const blueGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.1,
    metalness: 0.55,
    clearcoat: 0.95,
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.policePrecinctSign,
    emissive: 0x0369a1,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });

  const mainPrecinct = new THREE.Mesh(new THREE.BoxGeometry(38, 12.5, 26), stoneMat);
  mainPrecinct.position.set(cx, 6.45, cz - 10);
  mainPrecinct.castShadow = !isSoftwareGl;
  mainPrecinct.receiveShadow = true;
  scene.add(mainPrecinct);

  const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(32, 4.5, 26.4), blueGlassMat);
  upperGlass.position.set(cx, 8.8, cz - 10);
  scene.add(upperGlass);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.5, 3.2), trimMat);
  canopy.position.set(cx, 3.7, cz + 4.3);
  scene.add(canopy);

  const lobbyDoor = new THREE.Mesh(new THREE.BoxGeometry(7.5, 3.2, 0.4), blueGlassMat);
  lobbyDoor.position.set(cx, 1.85, cz + 3.05);
  scene.add(lobbyDoor);

  const hvac = new THREE.Mesh(new THREE.BoxGeometry(6, 1.8, 5), trimMat);
  hvac.position.set(cx - 8, 13.6, cz - 11);
  scene.add(hvac);

  const sign = new THREE.Mesh(new THREE.BoxGeometry(24, 3.6, 0.6), signMat);
  sign.position.set(cx, 5.4, cz + 3.2);
  scene.add(sign);

  // Red & Blue Beacon Lights on Precinct Facade
  [-12, 12].forEach((bx, idx) => {
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xef4444 : 0x3b82f6 }),
    );
    lamp.position.set(cx + bx, 12.9, cz + 2.8);
    scene.add(lamp);
  });

  const pad = new THREE.Mesh(
    new THREE.RingGeometry(2.8, 3.8, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(cx, 0.28, cz + 23);
  scene.add(pad);

  buildings.push({ minX: cx - 19, maxX: cx + 19, minZ: cz - 23, maxZ: cz + 3, height: 13.5 });
}

function buildLosSantosCustoms(
  scene: THREE.Scene,
  cx: number,
  cz: number,
  buildings: BuildingCollider[],
  textures: ProceduralTextureSet,
) {
  const garageMat = new THREE.MeshStandardMaterial({ color: 0x2b313a, roughness: 0.7 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.6 });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.lsCustomsSign,
    emissive: 0x0e7490,
    emissiveIntensity: 0.72,
    roughness: 0.3,
  });

  const shop = new THREE.Mesh(new THREE.BoxGeometry(32, 8.5, 22), garageMat);
  shop.position.set(cx, 4.5, cz - 10);
  shop.castShadow = true;
  shop.receiveShadow = true;
  scene.add(shop);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 2.4), steelMat);
  canopy.position.set(cx, 5.2, cz + 2.1);
  scene.add(canopy);

  const bayMat = new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.55, metalness: 0.4 });
  [-7.5, 7.5].forEach((bx) => {
    const bay = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.8, 0.3), bayMat);
    bay.position.set(cx + bx, 2.6, cz + 1.05);
    scene.add(bay);

    const bayFrame = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.3, 0.45), steelMat);
    bayFrame.position.set(cx + bx, 5.0, cz + 1.12);
    scene.add(bayFrame);
  });

  const banner = new THREE.Mesh(new THREE.BoxGeometry(22, 3.6, 0.6), signMat);
  banner.position.set(cx, 7.2, cz + 1.2);
  scene.add(banner);

  const pad = new THREE.Mesh(
    new THREE.RingGeometry(3.2, 4.2, 24),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(cx, 0.28, cz + 20);
  scene.add(pad);

  buildings.push({ minX: cx - 16, maxX: cx + 16, minZ: cz - 21, maxZ: cz + 1, height: 9 });
}

function buildAmmuNation(
  scene: THREE.Scene,
  cx: number,
  cz: number,
  buildings: BuildingCollider[],
  textures: ProceduralTextureSet,
) {
  const storeMat = new THREE.MeshStandardMaterial({ color: 0x4b4238, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x241f1a, roughness: 0.65 });
  const redSign = new THREE.MeshStandardMaterial({
    map: textures.ammuNationSign,
    emissive: 0x991b1b,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });

  const store = new THREE.Mesh(new THREE.BoxGeometry(28, 7.5, 22), storeMat);
  store.position.set(cx, 4.0, cz - 10);
  store.castShadow = true;
  store.receiveShadow = true;
  scene.add(store);

  const overhang = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.45, 2.2), trimMat);
  overhang.position.set(cx, 4.4, cz + 1.8);
  scene.add(overhang);

  const glassDoor = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 3.3, 0.3),
    new THREE.MeshPhysicalMaterial({ color: 0xfef08a, emissive: 0x713f12, emissiveIntensity: 0.4, roughness: 0.14 }),
  );
  glassDoor.position.set(cx, 1.9, cz + 1.05);
  scene.add(glassDoor);

  const sign = new THREE.Mesh(new THREE.BoxGeometry(19, 3.4, 0.6), redSign);
  sign.position.set(cx, 6.4, cz + 1.2);
  scene.add(sign);

  const pad = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.5, 24),
    new THREE.MeshBasicMaterial({ color: 0xf87171, side: THREE.DoubleSide }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(cx, 0.28, cz + 19);
  scene.add(pad);

  buildings.push({ minX: cx - 14, maxX: cx + 14, minZ: cz - 21, maxZ: cz + 1, height: 8 });
}

// ---------------------------------------------------------------------------
// 99% BIGGER VINEWOOD HILLS TERRAIN, ROADS, MANSIONS, OBSERVATORY & SIGN
// ---------------------------------------------------------------------------

function buildVinewoodHillsDistrict(
  scene: THREE.Scene,
  buildings: BuildingCollider[],
  palmPositions: Array<{ x: number; y?: number; z: number; scale: number; rot: number }>,
  lampPositions: Array<{ x: number; y?: number; z: number; rot: number }>,
  roadMat: THREE.MeshStandardMaterial,
  textures: ProceduralTextureSet,
  cullables: CullableEntry[],
  isSoftwareGl: boolean,
) {
  const wSpan = 1350;
  const dSpan = 560; // z from -778 to -218
  const terrainGeo = new THREE.PlaneGeometry(wSpan, dSpan, 110, 72);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const lushCol = new THREE.Color(0x41562d);
  const chaparralCol = new THREE.Color(0x635b3c);
  const rockCol = new THREE.Color(0x6e695c);
  const tmp = new THREE.Color();

  const zCenter = -218 - dSpan / 2;
  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i);
    const wz = pos.getZ(i) + zCenter;
    const wy = getVinewoodTerrainHeight(wx, wz);
    pos.setY(i, wy);

    const elevMix = smoothstep01((wy - 6) / 28);
    const rockyMix = smoothstep01((wy - 34) / 36);
    tmp.copy(lushCol).lerp(chaparralCol, elevMix * 0.72).lerp(rockCol, rockyMix * 0.85);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      map: textures.grass,
      bumpMap: textures.grass,
      bumpScale: 0.06,
      vertexColors: true,
      roughness: 0.95,
    }),
  );
  terrainMesh.position.set(0, -0.02, zCenter);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Paved Vinewood Hills Mountain Roads conforming smoothly to terrain elevation
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xa1a8b3,
    metalness: 0.78,
    roughness: 0.34,
  });
  const postGeo = new THREE.BoxGeometry(0.16, 0.72, 0.16);

  const buildVinewoodRoadStrip = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    width: number,
  ) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(10, Math.ceil(len / 8));
    const isHorizontal = Math.abs(x2 - x1) > Math.abs(z2 - z1);

    const geom = isHorizontal
      ? new THREE.PlaneGeometry(len, width, steps, 2)
      : new THREE.PlaneGeometry(width, len, 2, steps);
    const uv = geom.attributes.uv as THREE.BufferAttribute;
    const repLen = Math.max(1, Math.round(len / 24));
    for (let i = 0; i < uv.count; i++) {
      if (isHorizontal) {
        const u = uv.getX(i);
        const v = uv.getY(i);
        uv.setXY(i, v, (1 - u) * repLen);
      } else {
        uv.setY(i, uv.getY(i) * repLen);
      }
    }
    uv.needsUpdate = true;
    geom.rotateX(-Math.PI / 2);

    const rPos = geom.attributes.position as THREE.BufferAttribute;
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    for (let i = 0; i < rPos.count; i++) {
      const wx = rPos.getX(i) + midX;
      const wz = rPos.getZ(i) + midZ;
      rPos.setY(i, getVinewoodTerrainHeight(wx, wz) + 0.08);
    }
    geom.computeVertexNormals();

    const mesh = new THREE.Mesh(geom, roadMat);
    mesh.position.set(midX, 0, midZ);
    mesh.receiveShadow = true;
    scene.add(mesh);

    const lampEvery = 38;
    const numLamps = Math.floor(len / lampEvery);
    for (let k = 1; k <= numLamps; k++) {
      const t = k / (numLamps + 1);
      const lx = THREE.MathUtils.lerp(x1, x2, t) + (isHorizontal ? 0 : width * 0.56);
      const lz = THREE.MathUtils.lerp(z1, z2, t) + (isHorizontal ? width * 0.56 : 0);
      lampPositions.push({
        x: lx,
        y: getVinewoodTerrainHeight(lx, lz),
        z: lz,
        rot: isHorizontal ? Math.PI : Math.PI / 2,
      });
    }

    if (len > 80) {
      const railStep = 14;
      const numRails = Math.floor(len / railStep);
    for (let r = 0; r < numRails; r++) {
      const t0 = r / numRails;
      const t1 = (r + 1) / numRails;
      const rx0 = THREE.MathUtils.lerp(x1, x2, t0) + (isHorizontal ? 0 : width * 0.54);
      const rz0 = THREE.MathUtils.lerp(z1, z2, t0) + (isHorizontal ? width * 0.54 : 0);
      const rx1 = THREE.MathUtils.lerp(x1, x2, t1) + (isHorizontal ? 0 : width * 0.54);
      const rz1 = THREE.MathUtils.lerp(z1, z2, t1) + (isHorizontal ? width * 0.54 : 0);
      const y0 = getVinewoodTerrainHeight(rx0, rz0);
      const y1 = getVinewoodTerrainHeight(rx1, rz1);

      const post = new THREE.Mesh(postGeo, railMat);
      post.position.set(rx0, y0 + 0.36, rz0);
      scene.add(post);

      const segLen = Math.hypot(rx1 - rx0, rz1 - rz0);
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(isHorizontal ? segLen : 0.14, 0.24, isHorizontal ? 0.14 : segLen),
        railMat,
      );
      beam.position.set((rx0 + rx1) / 2, (y0 + y1) / 2 + 0.58, (rz0 + rz1) / 2);
      if (isHorizontal) {
        beam.rotation.z = Math.atan2(y1 - y0, rx1 - rx0);
      } else {
        beam.rotation.x = -Math.atan2(y1 - y0, rz1 - rz0);
      }
      scene.add(beam);
      }
    }
  };

  for (const seg of ALL_HILL_AND_MOUNTAIN_ROADS) {
    buildVinewoodRoadStrip(seg.x1, seg.z1, seg.x2, seg.z2, seg.width);
  }
  // Flat paved lookout apron at Mount Chiliad Summit (140, -1070)
  const chiliadPadY = getVinewoodTerrainHeight(140, -1070);
  const chiliadPad = new THREE.Mesh(
    new THREE.CylinderGeometry(20, 22, 1.2, 24),
    roadMat,
  );
  chiliadPad.position.set(140, chiliadPadY - 0.5, -1070);
  chiliadPad.receiveShadow = true;
  scene.add(chiliadPad);

  // 10 Additional Luxury Vinewood Hills Mansions (Franklin has his own giant walk-in villa at 95, -365)
  const villas: Array<{ x: number; z: number; accent: number; modern: boolean }> = [
    { x: -85, z: -252, accent: 0xf1f5f9, modern: true },
    { x: 15, z: -252, accent: 0xdccbb4, modern: false },
    { x: 140, z: -252, accent: 0xe2e8f0, modern: true },
    { x: -85, z: -348, accent: 0xcbd5e1, modern: true },
    { x: -250, z: -348, accent: 0xe7d8c5, modern: false },
    { x: 180, z: -348, accent: 0xf8fafc, modern: true },
    { x: -85, z: -472, accent: 0xf1f5f9, modern: true },
    { x: 15, z: -472, accent: 0xdccbb4, modern: false },
    { x: 140, z: -472, accent: 0xe2e8f0, modern: true },
    { x: -245, z: -472, accent: 0xf8fafc, modern: true },
  ];

  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.06,
    metalness: 0.35,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.72,
  });
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.1,
    metalness: 0.25,
  });
  const woodDeckMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.85 });
  const roofTerraceMat = new THREE.MeshStandardMaterial({ color: 0x7d3b29, roughness: 0.78 });
  const garageDoorMat = new THREE.MeshStandardMaterial({ color: 0x333a44, roughness: 0.55, metalness: 0.35 });

  villas.forEach((v, idx) => {
    const baseY = getVinewoodTerrainHeight(v.x, v.z);
    const stuccoMat = new THREE.MeshStandardMaterial({ color: v.accent, roughness: 0.76 });
    const vGrp = new THREE.Group();

    const pad = new THREE.Mesh(new THREE.BoxGeometry(30, 5.2, 24), stuccoMat);
    pad.position.set(v.x, baseY - 2.2, v.z);
    pad.receiveShadow = true;
    vGrp.add(pad);

    if (v.modern) {
      const mainWing = new THREE.Mesh(new THREE.BoxGeometry(20, 4.8, 12), stuccoMat);
      mainWing.position.set(v.x - 2, baseY + 2.6, v.z - 4);
      mainWing.castShadow = !isSoftwareGl;
      vGrp.add(mainWing);

      const garage = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 0.35), garageDoorMat);
      garage.position.set(v.x - 8.2, baseY + 1.8, v.z + 2.1);
      vGrp.add(garage);

      const upperCantilever = new THREE.Mesh(new THREE.BoxGeometry(16, 3.8, 10), stuccoMat);
      upperCantilever.position.set(v.x + 2, baseY + 6.5, v.z - 2);
      vGrp.add(upperCantilever);

      const glassFront = new THREE.Mesh(new THREE.BoxGeometry(14.5, 3.2, 0.4), glassWallMat);
      glassFront.position.set(v.x + 2, baseY + 6.4, v.z + 3.1);
      vGrp.add(glassFront);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(24, 0.25, 8), woodDeckMat);
      deck.position.set(v.x, baseY + 0.5, v.z + 5.5);
      vGrp.add(deck);

      const pool = new THREE.Mesh(new THREE.BoxGeometry(11, 0.28, 5), poolMat);
      pool.position.set(v.x + 5, baseY + 0.58, v.z + 6);
      vGrp.add(pool);
    } else {
      const villaBody = new THREE.Mesh(new THREE.BoxGeometry(22, 6.2, 14), stuccoMat);
      villaBody.position.set(v.x, baseY + 3.3, v.z - 3);
      vGrp.add(villaBody);

      const villaGlass = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.2, 0.35), glassWallMat);
      villaGlass.position.set(v.x + 3.5, baseY + 2.6, v.z + 4.1);
      vGrp.add(villaGlass);

      const hipRoof = new THREE.Mesh(new THREE.ConeGeometry(14.5, 3.4, 4), roofTerraceMat);
      hipRoof.rotation.y = Math.PI / 4;
      hipRoof.position.set(v.x, baseY + 8.0, v.z - 3);
      vGrp.add(hipRoof);

      const pool = new THREE.Mesh(new THREE.BoxGeometry(10, 0.24, 5.5), poolMat);
      pool.position.set(v.x - 5, baseY + 0.5, v.z + 7.2);
      vGrp.add(pool);
    }

    scene.add(vGrp);
    cullables.push({ obj: vGrp, x: v.x, z: v.z, radius: 42 });

    palmPositions.push({
      x: v.x - 12.5,
      y: baseY,
      z: v.z + 9,
      scale: 0.95 + (idx % 3) * 0.12,
      rot: idx * 1.1,
    });

    buildings.push({
      minX: v.x - 12.5,
      maxX: v.x + 11.5,
      minZ: v.z - 10.5,
      maxZ: v.z + 3.5,
      height: baseY + 10,
    });
  });

  // Instanced Chaparral Bushes & Granite Boulders across Expanded Vinewood Hills
  const bushSeeds: Array<{ x: number; y: number; z: number; s: number }> = [];
  const rockSeeds: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number }> = [];
  for (let i = 0; i < 240; i++) {
    const bx = -300 + ((i * 89) % 580);
    const bz = -230 - ((i * 53) % 390);
    const nearHoriz = Math.abs(bz + 290) < 10 || Math.abs(bz + 410) < 10 || Math.abs(bz + 535) < 10;
    const nearVert =
      Math.abs(bx + 140) < 10 ||
      Math.abs(bx - 70) < 10 ||
      Math.abs(bx - 210) < 10 ||
      (Math.abs(bx - 132) < 9 && bz >= -345 && bz <= -285);
    if (nearHoriz || nearVert) continue;
    const insidePad = VINEWOOD_TERRACE_PADS.some(
      (pad) => Math.abs(bx - pad.x) < pad.rx + 4 && Math.abs(bz - pad.z) < pad.rz + 4,
    );
    if (insidePad) continue;
    const by = getVinewoodTerrainHeight(bx, bz);
    if (i % 3 === 0) {
      rockSeeds.push({
        x: bx,
        y: by + 0.35,
        z: bz,
        sx: 1.2 + (i % 4) * 0.6,
        sy: 0.7 + (i % 3) * 0.4,
        sz: 1.1 + (i % 5) * 0.45,
        ry: i * 0.9,
      });
    } else {
      bushSeeds.push({
        x: bx,
        y: by + 0.55,
        z: bz,
        s: 0.9 + (i % 5) * 0.35,
      });
    }
  }

  const dummyNat = new THREE.Object3D();
  if (bushSeeds.length > 0) {
    const b1 = new THREE.DodecahedronGeometry(1.15, 1);
    const b2 = new THREE.DodecahedronGeometry(0.85, 1);
    b2.translate(0.75, -0.18, 0.35);
    const bushGeo = mergeGeometries([b1.toNonIndexed(), b2.toNonIndexed()]) || b1;
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x3b5c2b, roughness: 0.9 });
    const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, bushSeeds.length);
    bushSeeds.forEach((b, idx) => {
      dummyNat.position.set(b.x, b.y, b.z);
      dummyNat.rotation.set(0, idx * 0.7, 0);
      dummyNat.scale.setScalar(b.s);
      dummyNat.updateMatrix();
      bushInst.setMatrixAt(idx, dummyNat.matrix);
    });
    bushInst.instanceMatrix.needsUpdate = true;
    bushInst.computeBoundingSphere();
    scene.add(bushInst);
  }

  if (rockSeeds.length > 0) {
    const rockGeo = new THREE.DodecahedronGeometry(1.0, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x716c61, roughness: 0.95 });
    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockSeeds.length);
    rockSeeds.forEach((r, idx) => {
      dummyNat.position.set(r.x, r.y, r.z);
      dummyNat.rotation.set(0.1 * (idx % 3), r.ry, 0.12 * (idx % 2));
      dummyNat.scale.set(r.sx, r.sy, r.sz);
      dummyNat.updateMatrix();
      rockInst.setMatrixAt(idx, dummyNat.matrix);
    });
    rockInst.instanceMatrix.needsUpdate = true;
    rockInst.computeBoundingSphere();
    scene.add(rockInst);
  }

  // Enlarged Galileo Observatory (-195, -570)
  const obsX = -195;
  const obsZ = -570;
  const obsY = getVinewoodTerrainHeight(obsX, obsZ);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.78 });
  const copperDomeMat = new THREE.MeshStandardMaterial({
    color: 0x4b7f72,
    roughness: 0.42,
    metalness: 0.48,
  });

  const obsPlaza = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, 5, 24), stoneMat);
  obsPlaza.position.set(obsX, obsY - 2.1, obsZ);
  obsPlaza.receiveShadow = true;
  scene.add(obsPlaza);

  const centralRotunda = new THREE.Mesh(new THREE.CylinderGeometry(12, 13, 11, 20), stoneMat);
  centralRotunda.position.set(obsX, obsY + 5.8, obsZ - 3);
  scene.add(centralRotunda);

  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(12.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    copperDomeMat,
  );
  mainDome.position.set(obsX, obsY + 11.2, obsZ - 3);
  scene.add(mainDome);

  [-18, 18].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(13, 7.2, 12), stoneMat);
    wing.position.set(obsX + wx, obsY + 3.9, obsZ - 3);
    scene.add(wing);

    const sideDome = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      copperDomeMat,
    );
    sideDome.position.set(obsX + wx, obsY + 7.5, obsZ - 3);
    scene.add(sideDome);
  });

  buildings.push({
    minX: obsX - 24,
    maxX: obsX + 24,
    minZ: obsZ - 14,
    maxZ: obsZ + 8,
    height: obsY + 22,
  });

  // Larger Iconic V I N E W O O D Sign on the High Northern Crest (z = -598)
  const signZ = -598;
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x374151,
    roughness: 0.7,
    metalness: 0.5,
  });
  const letters = 'VINEWOOD'.split('');
  const spacing = 22.0;
  const startX = -((letters.length - 1) * spacing) / 2;

  letters.forEach((ch, idx) => {
    const lx = startX + idx * spacing;
    const groundAtLetter = getVinewoodTerrainHeight(lx, signZ);
    const letterTex = createSingleLetterTexture(ch);
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(17.5, 28, 1.8),
      new THREE.MeshStandardMaterial({
        map: letterTex,
        transparent: true,
        alphaTest: 0.35,
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
    );
    panel.position.set(lx, groundAtLetter + 19.5, signZ);
    scene.add(panel);

    [-4.6, 4.6].forEach((ox) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(1.1, 31, 1.1), trussMat);
      strut.position.set(lx + ox, groundAtLetter + 14.5, signZ - 1.8);
      strut.rotation.x = 0.12;
      scene.add(strut);
    });
  });
}

function createSingleLetterTexture(ch: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 384);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 295px Oswald, Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ch, 128, 206);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// VERY BIG COUNTRYSIDE VILLAGE (EAST OF CITY: HARMONY / BLAINE COUNTY)
// ---------------------------------------------------------------------------

function buildHarmonyVillageDistrict(
  scene: THREE.Scene,
  buildings: BuildingCollider[],
  roadMat: THREE.MeshStandardMaterial,
  interMat: THREE.MeshStandardMaterial,
  textures: ProceduralTextureSet,
  windmills: THREE.Group[],
  lampPositions: Array<{ x: number; y?: number; z: number; rot: number }>,
  cullables: CullableEntry[],
  isSoftwareGl: boolean,
) {
  // 1. Crisp UV-Tiled Paved Village & Highway Grid (no stretched arrows/dashes!)
  for (const seg of VILLAGE_ROAD_SEGMENTS) {
    const len = Math.hypot(seg.x2 - seg.x1, seg.z2 - seg.z1);
    const isH = Math.abs(seg.x2 - seg.x1) > Math.abs(seg.z2 - seg.z1);
    const geo = new THREE.PlaneGeometry(seg.width, len);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const repY = Math.max(1, Math.round(len / 24));
    for (let i = 0; i < uv.count; i++) {
      uv.setY(i, uv.getY(i) * repY);
    }
    uv.needsUpdate = true;

    const mesh = new THREE.Mesh(geo, roadMat);
    mesh.rotation.x = -Math.PI / 2;
    if (isH) mesh.rotation.z = Math.PI / 2;
    mesh.position.set((seg.x1 + seg.x2) / 2, 0.025, (seg.z1 + seg.z2) / 2);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const vXs = [420, 560, 700, 840];
  const vZs = [-440, -290, -140, 0, 140];
  const interGeo = new THREE.PlaneGeometry(16, 16);
  vXs.forEach((ix) => {
    vZs.forEach((iz) => {
      const m = new THREE.Mesh(interGeo, interMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(ix, 0.032, iz);
      m.receiveShadow = true;
      scene.add(m);
      lampPositions.push({ x: ix + 10.5, y: 0, z: iz + 10.5, rot: 0 });
    });
  });

  // Raised village concrete boardwalk strips along central Harmony Ave intersections
  const villageSidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    bumpMap: textures.sidewalk,
    bumpScale: 0.03,
    roughness: 0.9,
  });
  [420, 560, 700].forEach((vx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 280), villageSidewalkMat);
    sw.position.set(vx + 9.7, 0.05, -70);
    sw.receiveShadow = true;
    scene.add(sw);
  });

  // 2. Shared Realistic Village Materials
  const barnRedMat = new THREE.MeshStandardMaterial({ color: 0x8f2920, roughness: 0.85 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6b4c30, roughness: 0.88 });
  const fencePostMat = new THREE.MeshStandardMaterial({ color: 0x7c5b3b, roughness: 0.92 });
  const roofDarkMat = new THREE.MeshStandardMaterial({ color: 0x2f353d, roughness: 0.82 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x7f3d2f, roughness: 0.88 });
  const stuccoMats = [0xd6ccb8, 0xc9b498, 0xbfd0c4, 0xd8c3a5].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.84 }),
  );
  const metalSiloMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.72, roughness: 0.35 });
  const cropFieldMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    color: 0x5c8432,
    roughness: 0.94,
  });
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.92 });
  const litWindowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });

  // Farm crop plots in dedicated non-overlapping agricultural blocks
  [
    [770, -365],
    [770, -215],
    [770, 70],
    [490, -365],
  ].forEach(([fx, fz]) => {
    const field = new THREE.Mesh(new THREE.PlaneGeometry(88, 92), cropFieldMat);
    field.rotation.x = -Math.PI / 2;
    field.position.set(fx, 0.012, fz);
    field.receiveShadow = true;
    scene.add(field);

    // Split-rail wooden perimeter fence around each farm plot
    [
      [0, -47, 88, 0.28],
      [0, 47, 88, 0.28],
      [-45, 0, 0.28, 94],
      [45, 0, 0.28, 94],
    ].forEach(([ox, oz, rw, rd]) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.95, rd), fencePostMat);
      rail.position.set(fx + ox, 0.55, fz + oz);
      scene.add(rail);
    });
  });

  const addVillageHouse = (hx: number, hz: number, w: number, h: number, d: number, idx: number) => {
    const g = new THREE.Group();
    g.position.set(hx, 0, hz);

    // Concrete foundation plinth + gravel pad
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.28, d + 1.6), villageSidewalkMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    g.add(plinth);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stuccoMats[idx % stuccoMats.length]);
    wall.position.y = h / 2 + 0.15;
    wall.castShadow = !isSoftwareGl;
    wall.receiveShadow = true;
    g.add(wall);

    // Pitched overhang roof + brick chimney
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.78, 3.2, 4),
      roofDarkMat,
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + 1.65;
    g.add(roof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 1.1), brickMat);
    chimney.position.set(w * 0.26, h + 1.85, -d * 0.22);
    g.add(chimney);

    // Front wooden door & warm recessed cottage windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.7, 0.2), timberMat);
    door.position.set(0, 1.5, d / 2 + 0.06);
    g.add(door);

    [-w * 0.28, w * 0.28].forEach((wx) => {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 0.24), timberMat);
      winFrame.position.set(wx, h * 0.54, d / 2 + 0.05);
      g.add(winFrame);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.25, 0.28), litWindowMat);
      pane.position.set(wx, h * 0.54, d / 2 + 0.06);
      g.add(pane);
    });

    const porch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.22, 3.4), timberMat);
    porch.position.set(0, 0.18, d / 2 + 1.7);
    g.add(porch);

    [-w * 0.3, w * 0.3].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.0, 0.24), timberMat);
      post.position.set(px, 1.65, d / 2 + 3.1);
      g.add(post);
    });

    scene.add(g);
    cullables.push({ obj: g, x: hx, z: hz, radius: 28 });
    buildings.push({ minX: hx - w / 2, maxX: hx + w / 2, minZ: hz - d / 2, maxZ: hz + d / 2, height: h + 3 });
  };

  const addBarnAndSilo = (bx: number, bz: number) => {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);
    const barn = new THREE.Mesh(new THREE.BoxGeometry(18, 8.5, 24), barnRedMat);
    barn.position.y = 4.25;
    barn.castShadow = !isSoftwareGl;
    g.add(barn);

    // White barn X-bracing front doors
    const barnDoor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.4, 0.28), stuccoMats[0]);
    barnDoor.position.set(0, 2.75, 12.05);
    g.add(barnDoor);

    const barnRoof = new THREE.Mesh(new THREE.CylinderGeometry(12.8, 12.8, 24, 3), roofDarkMat);
    barnRoof.rotation.x = Math.PI / 2;
    barnRoof.rotation.z = Math.PI / 2;
    barnRoof.scale.set(0.32, 1, 1);
    barnRoof.position.y = 10.2;
    g.add(barnRoof);

    const silo = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 14, 14), metalSiloMat);
    silo.position.set(13, 7, -6);
    g.add(silo);
    const siloCap = new THREE.Mesh(new THREE.SphereGeometry(3.4, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), metalSiloMat);
    siloCap.position.set(13, 14, -6);
    g.add(siloCap);

    // Cylindrical hay bales beside the barn
    [
      [-12, 6],
      [-12, 9.2],
      [-14.5, 7.6],
    ].forEach(([hx, hz]) => {
      const bale = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.2, 12), hayMat);
      bale.rotation.x = Math.PI / 2;
      bale.position.set(hx, 1.15, hz);
      bale.castShadow = !isSoftwareGl;
      g.add(bale);
    });

    scene.add(g);
    cullables.push({ obj: g, x: bx, z: bz, radius: 36 });
    buildings.push({ minX: bx - 9, maxX: bx + 9, minZ: bz - 12, maxZ: bz + 12, height: 12 });
    buildings.push({ minX: bx + 9.5, maxX: bx + 16.5, minZ: bz - 9.5, maxZ: bz - 2.5, height: 16 });
  };

  // Harmony General Market + Ace Liquor Outpost at Village Square (x=490, z=-70)
  const storeGroup = new THREE.Group();
  storeGroup.position.set(490, 0, -70);
  const storePlinth = new THREE.Mesh(new THREE.BoxGeometry(28, 0.26, 22), villageSidewalkMat);
  storePlinth.position.y = 0.1;
  storeGroup.add(storePlinth);
  const genStore = new THREE.Mesh(new THREE.BoxGeometry(24, 6.8, 18), timberMat);
  genStore.position.y = 3.4;
  genStore.castShadow = !isSoftwareGl;
  storeGroup.add(genStore);
  const storeAwning = new THREE.Mesh(new THREE.BoxGeometry(23, 0.35, 3.6), barnRedMat);
  storeAwning.position.set(0, 3.9, 10.6);
  storeGroup.add(storeAwning);
  const storeWin = new THREE.Mesh(new THREE.BoxGeometry(16, 2.4, 0.25), litWindowMat);
  storeWin.position.set(0, 2.1, 9.05);
  storeGroup.add(storeWin);
  const storeBanner = new THREE.Mesh(
    new THREE.BoxGeometry(18, 3.0, 0.5),
    new THREE.MeshStandardMaterial({ map: textures.villageStoreSign }),
  );
  storeBanner.position.set(0, 6.2, 9.2);
  storeGroup.add(storeBanner);
  scene.add(storeGroup);
  cullables.push({ obj: storeGroup, x: 490, z: -70, radius: 30 });
  buildings.push({ minX: 478, maxX: 502, minZ: -79, maxZ: -61, height: 7.5 });

  // Village Water Tower (x=630, z=-242) safely North of Trevor's Compound (z=-202)
  const wtGroup = new THREE.Group();
  wtGroup.position.set(630, 0, -242);
  [
    [-3.5, -3.5],
    [3.5, -3.5],
    [-3.5, 3.5],
    [3.5, 3.5],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 16, 8), metalSiloMat);
    leg.position.set(lx, 8, lz);
    wtGroup.add(leg);
  });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 6.5, 16), metalSiloMat);
  tank.position.y = 18.5;
  wtGroup.add(tank);
  const wtCap = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.2, 16), barnRedMat);
  wtCap.position.y = 23.2;
  wtGroup.add(wtCap);
  scene.add(wtGroup);
  cullables.push({ obj: wtGroup, x: 630, z: -242, radius: 26 });

  // Populate 18 Non-Overlapping Village Cottages, Ranches & Shops cleanly centered inside Grid Blocks
  const villageHouseSpots: Array<[number, number, number, number, number]> = [
    [355, -365, 16, 5.4, 13],
    [355, -215, 16, 5.2, 13],
    [355, -70, 16, 5.2, 14],
    [355, 70, 15, 5.2, 13],
    [490, -215, 16, 5.5, 13],
    [522, -255, 14, 4.8, 12],
    [490, 70, 18, 6.0, 14],
    [524, 34, 14, 4.8, 12],
    [630, -365, 18, 5.8, 14],
    [630, -68, 17, 5.6, 14],
    [668, -42, 14, 5.0, 12],
    [630, 70, 17, 5.6, 14],
    [770, -72, 18, 5.5, 15],
    [740, -34, 14, 5.0, 12],
    [895, -70, 16, 5.2, 13],
    [895, -365, 17, 5.4, 13],
    [895, 70, 16, 5.0, 13],
    [490, -306, 14, 5.0, 11],
  ];
  villageHouseSpots.forEach(([x, z, w, h, d], idx) => addVillageHouse(x, z, w, h, d, idx));

  // 3 Countryside Red Barns + Silos placed safely beside (never inside) farm fields
  [
    [895, -215],
    [770, 118],
    [630, -326],
  ].forEach(([bx, bz]) => addBarnAndSilo(bx, bz));

  // 4 Animated Countryside Windmills (clear of crop plots & houses)
  [
    [720, -312],
    [820, -264],
    [720, 114],
    [440, -318],
  ].forEach(([wx, wz]) => {
    const wm = new THREE.Group();
    wm.position.set(wx, 0, wz);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.85, 22, 10), metalSiloMat);
    mast.position.y = 11;
    wm.add(mast);

    const hub = new THREE.Group();
    hub.position.set(0, 21.5, 0.85);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 7.5, 0.14), stuccoMats[0]);
      blade.position.set(0, 3.75, 0);
      const arm = new THREE.Group();
      arm.rotation.z = (b * Math.PI * 2) / 3;
      arm.add(blade);
      hub.add(arm);
    }
    wm.add(hub);
    scene.add(wm);
    windmills.push(hub);
    cullables.push({ obj: wm, x: wx, z: wz, radius: 28 });
  });

  // Wooden Utility / Power Poles bordering Harmony Hwy & Route 68
  const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, 9.5, 7);
  poleGeo.translate(0, 4.75, 0);
  const crossArmGeo = new THREE.BoxGeometry(2.6, 0.2, 0.22);
  crossArmGeo.translate(0, 8.9, 0);
  const poleMerged = mergeGeometries([poleGeo.toNonIndexed(), crossArmGeo.toNonIndexed()]) || poleGeo;
  const poleCoords: Array<[number, number]> = [];
  for (let px = 315; px <= 900; px += 48) {
    if (vXs.some((rx) => Math.abs(px - rx) < 12)) continue;
    poleCoords.push([px, -151], [px, 11]);
  }
  if (poleCoords.length > 0) {
    const poleInst = new THREE.InstancedMesh(poleMerged, timberMat, poleCoords.length);
    const pDummy = new THREE.Object3D();
    poleCoords.forEach(([px, pz], idx) => {
      pDummy.position.set(px, 0, pz);
      pDummy.updateMatrix();
      poleInst.setMatrixAt(idx, pDummy.matrix);
    });
    poleInst.instanceMatrix.needsUpdate = true;
    poleInst.computeBoundingSphere();
    scene.add(poleInst);
  }

  // Instanced Desert Joshua Trees across East Village Valley (clear of roads, houses, Trevor's estate & crops)
  const treeCoords: Array<[number, number]> = [];
  for (let i = 0; i < 95; i++) {
    const tx = 335 + ((i * 71) % 610);
    const tz = -470 + ((i * 97) % 640);
    const nearRoad =
      vXs.some((rx) => Math.abs(tx - rx) < 15) ||
      vZs.some((rz) => Math.abs(tz - rz) < 15) ||
      (Math.abs(tx - 630) < 38 && Math.abs(tz + 175) < 38) ||
      villageHouseSpots.some(([hx, hz]) => Math.abs(tx - hx) < 15 && Math.abs(tz - hz) < 14);
    if (!nearRoad) treeCoords.push([tx, tz]);
  }
  if (treeCoords.length > 0) {
    const trunkG = new THREE.CylinderGeometry(0.28, 0.42, 5.2, 7);
    trunkG.translate(0, 2.6, 0);
    const crownG = new THREE.DodecahedronGeometry(1.85, 1);
    crownG.translate(0, 5.6, 0);
    const joshGeo = mergeGeometries([trunkG.toNonIndexed(), crownG.toNonIndexed()]) || trunkG;
    const joshMat = new THREE.MeshStandardMaterial({ color: 0x4c6232, roughness: 0.9 });
    const inst = new THREE.InstancedMesh(joshGeo, joshMat, treeCoords.length);
    const dummy = new THREE.Object3D();
    treeCoords.forEach(([tx, tz], idx) => {
      dummy.position.set(tx, 0, tz);
      dummy.rotation.set(0, idx * 0.8, 0);
      dummy.scale.setScalar(0.85 + (idx % 4) * 0.2);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    scene.add(inst);
  }
}

// ---------------------------------------------------------------------------
// MASSIVE SW AIRPORT (LSIA): HUGE 580M RUNWAY, 5 HANGARS, ATC TOWER & TERMINAL
// ---------------------------------------------------------------------------

function buildMassiveAirport(
  scene: THREE.Scene,
  buildings: BuildingCollider[],
  roadMat: THREE.MeshStandardMaterial,
  textures: ProceduralTextureSet,
  cullables: CullableEntry[],
  isSoftwareGl: boolean,
) {
  // West Freeway Links connecting Downtown to Airport Terminal
  [140, 210].forEach((rz) => {
    const link = new THREE.Mesh(new THREE.PlaneGeometry(16, 360), roadMat);
    link.rotation.x = -Math.PI / 2;
    link.rotation.z = Math.PI / 2;
    link.position.set(-390, 0.03, rz);
    link.receiveShadow = true;
    scene.add(link);
  });
  const termLoop = new THREE.Mesh(new THREE.PlaneGeometry(16, 220), roadMat);
  termLoop.rotation.x = -Math.PI / 2;
  termLoop.position.set(-330, 0.03, 300);
  termLoop.receiveShadow = true;
  scene.add(termLoop);

  // Giant Concrete Tarmac Apron (X: -990..-305, Z: 205..740)
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(690, 540),
    new THREE.MeshStandardMaterial({ color: 0x383e46, roughness: 0.85 }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(-648, 0.015, 472);
  apron.receiveShadow = true;
  scene.add(apron);

  // Huge Main Runway + Crosswind Runway
  const runwayMat = new THREE.MeshStandardMaterial({
    map: textures.runwaySurface,
    roughness: 0.65,
    metalness: 0.08,
  });

  AIRPORT_RUNWAYS.forEach((rw) => {
    const rwMesh = new THREE.Mesh(new THREE.PlaneGeometry(rw.width, rw.length), runwayMat);
    rwMesh.rotation.x = -Math.PI / 2;
    rwMesh.rotation.z = rw.rotY === 0 ? Math.PI / 2 : 0;
    rwMesh.position.set(rw.x, 0.04, rw.z);
    rwMesh.receiveShadow = true;
    scene.add(rwMesh);
  });

  // Instanced Glowing Blue/Amber Runway Edge Lights
  const lightPos: Array<[number, number, number]> = [];
  for (let x = -930; x <= -370; x += 28) {
    lightPos.push([x, 540, 0x38bdf8], [x, 580, 0x38bdf8]);
  }
  for (let z = 290; z <= 650; z += 28) {
    lightPos.push([-444, z, 0xfacc15], [-476, z, 0xfacc15]);
  }
  const rwLightGeo = new THREE.SphereGeometry(0.42, 6, 6);
  const rwLightMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const rwLightInst = new THREE.InstancedMesh(rwLightGeo, rwLightMat, lightPos.length);
  const dummy = new THREE.Object3D();
  lightPos.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 0.35, lz);
    dummy.updateMatrix();
    rwLightInst.setMatrixAt(i, dummy.matrix);
  });
  rwLightInst.instanceMatrix.needsUpdate = true;
  rwLightInst.computeBoundingSphere();
  scene.add(rwLightInst);

  // Passenger Terminal Concourse (-520, 245)
  const termMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 });
  const termGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.08,
    metalness: 0.4,
    clearcoat: 1.0,
  });
  const terminal = new THREE.Mesh(new THREE.BoxGeometry(150, 14, 34), termMat);
  terminal.position.set(-520, 7, 242);
  terminal.castShadow = !isSoftwareGl;
  scene.add(terminal);
  const termWindow = new THREE.Mesh(new THREE.BoxGeometry(144, 7, 34.4), termGlass);
  termWindow.position.set(-520, 8.5, 242);
  scene.add(termWindow);
  buildings.push({ minX: -595, maxX: -445, minZ: 225, maxZ: 259, height: 15 });

  // 56m Air Traffic Control Tower (-370, 285)
  const atcGroup = new THREE.Group();
  atcGroup.position.set(-370, 0, 285);
  const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 6.2, 46, 12), termMat);
  atcShaft.position.y = 23;
  atcGroup.add(atcShaft);
  const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 6.5, 6.5, 12), termGlass);
  atcCab.position.y = 48.5;
  atcGroup.add(atcCab);
  const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 1.5, 12), termMat);
  atcRoof.position.y = 52.5;
  atcGroup.add(atcRoof);
  const atcBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  atcBeacon.position.y = 56;
  atcGroup.add(atcBeacon);
  scene.add(atcGroup);
  cullables.push({ obj: atcGroup, x: -370, z: 285, radius: 60 });
  buildings.push({ minX: -376, maxX: -364, minZ: 279, maxZ: 291, height: 56 });

  // 5 Open Giant Steel Aircraft Hangars along Northern Apron (Z = 330)
  const hangarMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, metalness: 0.4 });
  [-860, -760, -660, -560, -460].forEach((hx) => {
    const hg = new THREE.Group();
    hg.position.set(hx, 0, 325);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 42, 12, 1, false, 0, Math.PI), hangarMat);
    roof.rotation.z = Math.PI / 2;
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 6;
    hg.add(roof);
    [-17.2, 17.2].forEach((wx) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 11, 42), hangarMat);
      wall.position.set(wx, 5.5, 0);
      hg.add(wall);
      buildings.push({ minX: hx + wx - 0.8, maxX: hx + wx + 0.8, minZ: 304, maxZ: 346, height: 12 });
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 11, 1.2), hangarMat);
    backWall.position.set(0, 5.5, -20.4);
    hg.add(backWall);
    buildings.push({ minX: hx - 18, maxX: hx + 18, minZ: 304, maxZ: 305.5, height: 12 });

    scene.add(hg);
    cullables.push({ obj: hg, x: hx, z: 325, radius: 48 });
  });
}

// ---------------------------------------------------------------------------
// BEACH, FERRIS WHEEL & STREET PROPS (SHARED WITH EXISTING MAP)
// ---------------------------------------------------------------------------

function buildVespucciBeachProps(
  scene: THREE.Scene,
  buildings: BuildingCollider[],
  boats: Array<{ mesh: THREE.Group; baseY: number; phase: number }>,
  cullables: CullableEntry[],
) {
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5b3b, roughness: 0.86 });
  const towerPaintMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.55 });
  const roofWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const umbrellaColors = [0xef4444, 0xf59e0b, 0x0ea5e9, 0x10b981, 0xf43f5e, 0x8b5cf6];
  const umbrellaMats = umbrellaColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 }),
  );
  const towelMats = umbrellaColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 }),
  );

  const legGeo = new THREE.BoxGeometry(0.28, 3.6, 0.28);
  const deckGeo = new THREE.BoxGeometry(4.2, 0.26, 4.2);
  const cabinGeo = new THREE.BoxGeometry(3.0, 2.3, 3.0);
  const towerRoofGeo = new THREE.ConeGeometry(2.6, 1.2, 4);
  const rampGeo = new THREE.BoxGeometry(1.1, 0.16, 4.4);

  [-145, -62, 96, 220].forEach((tx) => {
    const tz = 266;
    const gy = getWorldGroundHeight(tx, tz, false);
    const towerGrp = new THREE.Group();
    towerGrp.position.set(tx, gy, tz);

    [-1.4, 1.4].forEach((sx) => {
      [-1.4, 1.4].forEach((sz) => {
        const leg = new THREE.Mesh(legGeo, woodMat);
        leg.position.set(sx, 1.7, sz);
        towerGrp.add(leg);
      });
    });

    const deck = new THREE.Mesh(deckGeo, woodMat);
    deck.position.set(0, 3.4, 0);
    towerGrp.add(deck);

    const cabin = new THREE.Mesh(cabinGeo, towerPaintMat);
    cabin.position.set(0, 4.65, 0);
    cabin.castShadow = true;
    towerGrp.add(cabin);

    const roof = new THREE.Mesh(towerRoofGeo, roofWhiteMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 6.4, 0);
    towerGrp.add(roof);

    const ramp = new THREE.Mesh(rampGeo, woodMat);
    ramp.position.set(0, 1.6, -2.9);
    ramp.rotation.x = 0.72;
    towerGrp.add(ramp);

    scene.add(towerGrp);
    cullables.push({ obj: towerGrp, x: tx, z: tz, radius: 10 });
    buildings.push({ minX: tx - 2.1, maxX: tx + 2.1, minZ: tz - 2.1, maxZ: tz + 2.1, height: gy + 7 });
  });

  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.45, metalness: 0.4 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 });
  const uPoleGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6);
  const uCanopyGeo = new THREE.ConeGeometry(1.65, 0.65, 8);
  const loungerGeo = new THREE.BoxGeometry(0.85, 0.24, 1.9);
  const towelGeo = new THREE.BoxGeometry(0.95, 0.04, 1.85);

  const umbrellaSpots: Array<[number, number]> = [
    [-185, 250], [-168, 258], [-125, 248], [-110, 260], [-95, 252],
    [-82, 268], [-45, 250], [-32, 262], [-22, 248],
    [24, 248], [38, 260], [74, 252], [86, 266], [116, 250],
    [130, 262], [154, 248], [170, 258], [190, 252], [240, 255], [275, 262], [310, 252],
  ];

  umbrellaSpots.forEach(([ux, uz], idx) => {
    const gy = getWorldGroundHeight(ux, uz, false);
    const spotGrp = new THREE.Group();
    spotGrp.position.set(ux, gy, uz);

    const pole = new THREE.Mesh(uPoleGeo, poleMat);
    pole.position.set(0, 1.15, 0);
    spotGrp.add(pole);

    const canopy = new THREE.Mesh(uCanopyGeo, umbrellaMats[idx % umbrellaMats.length]);
    canopy.position.set(0, 2.35, 0);
    spotGrp.add(canopy);

    const lounger = new THREE.Mesh(loungerGeo, chairMat);
    lounger.position.set(0.9, 0.14, 0.35);
    lounger.rotation.y = 0.15;
    spotGrp.add(lounger);

    const towel = new THREE.Mesh(towelGeo, towelMats[(idx + 2) % towelMats.length]);
    towel.position.set(-0.95, 0.04, 0.45);
    towel.rotation.y = -0.08;
    spotGrp.add(towel);

    scene.add(spotGrp);
    cullables.push({ obj: spotGrp, x: ux, z: uz, radius: 5 });
  });

  // 4 Offshore Pacific Ocean Yachts & Sailboats
  const hullMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.22, clearcoat: 0.85 });
  const deckAccentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8, side: THREE.DoubleSide });
  const hullGeo = new THREE.BoxGeometry(3.6, 1.5, 11.5);
  const bowGeo = new THREE.ConeGeometry(1.85, 3.2, 4);
  const cabinGeoBoat = new THREE.BoxGeometry(2.6, 1.35, 4.4);
  const mastGeo = new THREE.CylinderGeometry(0.08, 0.1, 10.5, 8);
  const sailGeo = new THREE.ConeGeometry(3.2, 8.2, 3);

  [
    [-160, 415, 0.4],
    [-45, 460, -0.6],
    [110, 425, 0.8],
    [260, 455, -0.3],
  ].forEach(([bx, bz, rot], idx) => {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.y = 0.3;
    boat.add(hull);

    const bow = new THREE.Mesh(bowGeo, hullMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.scale.set(1, 0.65, 1);
    bow.position.set(0, 0.45, 6.8);
    boat.add(bow);

    const cabin = new THREE.Mesh(cabinGeoBoat, deckAccentMat);
    cabin.position.set(0, 1.55, -0.6);
    boat.add(cabin);

    if (idx % 2 === 0) {
      const mast = new THREE.Mesh(mastGeo, poleMat);
      mast.position.set(0, 5.8, 0.8);
      boat.add(mast);
      const sail = new THREE.Mesh(sailGeo, sailMat);
      sail.scale.set(0.08, 1, 1);
      sail.position.set(0, 6.2, -0.8);
      boat.add(sail);
    }

    boat.position.set(bx, -0.15, bz);
    boat.rotation.y = rot;
    scene.add(boat);
    boats.push({ mesh: boat, baseY: -0.15, phase: idx * 1.4 });
    cullables.push({ obj: boat, x: bx, z: bz, radius: 18 });
  });
}

function buildFerrisWheel(
  scene: THREE.Scene,
  x: number,
  z: number,
  cullables: CullableEntry[],
): THREE.Group {
  const base = new THREE.Group();
  base.position.set(x, 0.85, z);

  const strutMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.35 });
  const legGeo = new THREE.CylinderGeometry(0.28, 0.4, 22, 8);
  [-3.2, 3.2].forEach((ox) => {
    const legA = new THREE.Mesh(legGeo, strutMat);
    legA.position.set(ox, 10, -4);
    legA.rotation.x = 0.22;
    base.add(legA);

    const legB = new THREE.Mesh(legGeo, strutMat);
    legB.position.set(ox, 10, 4);
    legB.rotation.x = -0.22;
    base.add(legB);
  });

  const wheel = new THREE.Group();
  wheel.position.set(0, 19.5, 0);

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 1.2,
    roughness: 0.3,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(15, 0.45, 8, 28), rimMat);
  ring.rotation.y = Math.PI / 2;
  wheel.add(ring);

  const spokeGeo = new THREE.CylinderGeometry(0.12, 0.12, 30, 6);
  const gondolaGeo = new THREE.BoxGeometry(1.4, 1.5, 1.4);
  const gondolaMatEven = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.55 });
  const gondolaMatOdd = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.55 });

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, strutMat);
    spoke.rotation.x = ang;
    wheel.add(spoke);

    const gondola = new THREE.Mesh(gondolaGeo, i % 2 === 0 ? gondolaMatEven : gondolaMatOdd);
    gondola.position.set(0, Math.sin(ang) * 14.5, Math.cos(ang) * 14.5);
    wheel.add(gondola);
  }

  base.add(wheel);
  scene.add(base);
  cullables.push({ obj: base, x, z, radius: 26 });
  return wheel;
}

function buildFreewayGantries(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  cullables: CullableEntry[],
) {
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.72, roughness: 0.35 });
  const signMat = new THREE.MeshStandardMaterial({ map: textures.highwayGantry, roughness: 0.35 });
  const postGeo = new THREE.CylinderGeometry(0.24, 0.28, 8.2, 8);
  const barGeo = new THREE.BoxGeometry(19.2, 0.45, 0.45);
  const signGeo = new THREE.BoxGeometry(11.5, 2.8, 0.35);

  const placements: Array<{ x: number; z: number; rotY: number }> = [
    { x: 0, z: -105, rotY: 0 },
    { x: 0, z: 105, rotY: 0 },
    { x: -105, z: 0, rotY: Math.PI / 2 },
    { x: 260, z: 0, rotY: Math.PI / 2 },
    { x: -270, z: 140, rotY: Math.PI / 2 },
  ];

  placements.forEach((p) => {
    const g = new THREE.Group();
    [-9.2, 9.2].forEach((sx) => {
      const post = new THREE.Mesh(postGeo, trussMat);
      post.position.set(sx, 4.1, 0);
      g.add(post);
    });
    const crossbar = new THREE.Mesh(barGeo, trussMat);
    crossbar.position.set(0, 8.0, 0);
    g.add(crossbar);

    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(0, 7.8, 0.25);
    g.add(sign);

    g.position.set(p.x, 0, p.z);
    g.rotation.y = p.rotY;
    scene.add(g);
    cullables.push({ obj: g, x: p.x, z: p.z, radius: 14 });
  });
}

function buildTrafficSignals(scene: THREE.Scene, cullables: CullableEntry[]) {
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.45, metalness: 0.78 });
  const greenLampMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.6 });
  const redLampMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.6 });
  const mastGeo = new THREE.CylinderGeometry(0.14, 0.18, 6.2, 8);
  const armGeo = new THREE.BoxGeometry(6.8, 0.18, 0.18);
  const headGeo = new THREE.BoxGeometry(0.45, 1.15, 0.38);
  const lampGeo = new THREE.SphereGeometry(0.14, 6, 6);

  [-70, 0, 70].forEach((ix) => {
    [-70, 0, 70].forEach((iz) => {
      const grp = new THREE.Group();
      grp.position.set(ix, 0, iz);

      const mast = new THREE.Mesh(mastGeo, poleMat);
      mast.position.set(8.8, 3.1, 8.8);
      grp.add(mast);

      const arm = new THREE.Mesh(armGeo, poleMat);
      arm.position.set(5.5, 5.9, 8.8);
      grp.add(arm);

      const head = new THREE.Mesh(headGeo, poleMat);
      head.position.set(3.2, 5.5, 8.8);
      grp.add(head);

      const lamp = new THREE.Mesh(lampGeo, (ix + iz) % 140 === 0 ? greenLampMat : redLampMat);
      lamp.position.set(3.2, 5.25, 9.02);
      grp.add(lamp);

      scene.add(grp);
      cullables.push({ obj: grp, x: ix + 6, z: iz + 8.8, radius: 10 });
    });
  });
}

function buildDistantMountains(scene: THREE.Scene) {
  const geo = new THREE.PlaneGeometry(3600, 3200, 140, 120);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
  const lowCol = new THREE.Color(0x414e31);
  const midCol = new THREE.Color(0x635b49);
  const peakCol = new THREE.Color(0x888682);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) - 380;
    pos.setZ(i, z);

    // Match physics getVinewoodTerrainHeight across North, East & West mountains (recessed cleanly under Vinewood's dedicated mesh)
    const insideVinewoodGrass = Math.abs(x) < 670 && z < -218 && z > -775;
    let h = -0.6;
    if (z < -530 || x > 930 || (x < -270 && z < 175)) {
      const mh = getVinewoodTerrainHeight(x, z);
      h = mh > 0.01 ? mh - (insideVinewoodGrass ? 0.55 : 0.04) : -0.6;
    }
    pos.setY(i, h);

    const elevT = THREE.MathUtils.clamp(h / 145, 0, 1);
    if (elevT < 0.48) {
      tmp.copy(lowCol).lerp(midCol, elevT / 0.48);
    } else {
      tmp.copy(midCol).lerp(peakCol, (elevT - 0.48) / 0.52);
    }
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function buildInstancedMountainPines(
  scene: THREE.Scene,
  trees: Array<{ x: number; y: number; z: number; scale: number; rot: number }>,
  textures: ProceduralTextureSet,
) {
  if (trees.length === 0) return;

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.38, 3.8, 7);
  trunkGeo.translate(0, 1.9, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.palmBark,
    color: 0x5c4632,
    roughness: 0.95,
  });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
  trunkInst.castShadow = true;

  const t1 = new THREE.ConeGeometry(2.3, 3.6, 8);
  t1.translate(0, 4.2, 0);
  const t2 = new THREE.ConeGeometry(1.85, 3.2, 8);
  t2.translate(0, 6.2, 0);
  const t3 = new THREE.ConeGeometry(1.25, 2.7, 8);
  t3.translate(0, 8.0, 0);
  const crownGeo = mergeGeometries([t1.toNonIndexed(), t2.toNonIndexed(), t3.toNonIndexed()]) || t1;
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x264d2b,
    roughness: 0.88,
  });
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, trees.length);
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  trees.forEach((t, idx) => {
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set(0, t.rot, 0);
    dummy.scale.setScalar(t.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    crownInst.setMatrixAt(idx, dummy.matrix);

    color.setHSL(0.32 + (idx % 5) * 0.014, 0.44, 0.20 + (idx % 4) * 0.035);
    crownInst.setColorAt(idx, color);
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();

  scene.add(trunkInst);
  scene.add(crownInst);
}

function buildInstancedPalms(
  scene: THREE.Scene,
  palms: Array<{ x: number; y?: number; z: number; scale: number; rot: number }>,
  textures: ProceduralTextureSet,
) {
  if (palms.length === 0) return;

  const seg1 = new THREE.CylinderGeometry(0.32, 0.44, 3.6, 8);
  seg1.translate(0, 1.8, 0);
  const seg2 = new THREE.CylinderGeometry(0.25, 0.32, 3.6, 8);
  seg2.rotateZ(0.06);
  seg2.translate(-0.14, 5.2, 0);
  const seg3 = new THREE.CylinderGeometry(0.19, 0.25, 3.2, 8);
  seg3.rotateZ(0.12);
  seg3.translate(-0.42, 8.2, 0);
  const trunkGeo = mergeGeometries([seg1.toNonIndexed(), seg2.toNonIndexed(), seg3.toNonIndexed()]) || seg1;
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.palmBark,
    bumpMap: textures.palmBark,
    bumpScale: 0.045,
    roughness: 0.92,
  });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, palms.length);
  trunkInst.castShadow = true;

  const frondGeos: THREE.BufferGeometry[] = [];
  for (let f = 0; f < 9; f++) {
    const yaw = (f / 9) * Math.PI * 2 + (f % 2) * 0.12;
    const tilt = f % 2 === 0 ? 0.34 : 0.44;
    const inner = new THREE.ConeGeometry(0.54, 2.8, 4);
    inner.scale(0.65, 1.0, 0.2);
    inner.rotateX(Math.PI * tilt);
    inner.translate(0, 0.3, 1.25);

    const tip = new THREE.ConeGeometry(0.42, 2.4, 4);
    tip.scale(0.54, 1.0, 0.16);
    tip.rotateX(Math.PI * (tilt + 0.26));
    tip.translate(0, -0.35, 3.0);

    const blade = mergeGeometries([inner.toNonIndexed(), tip.toNonIndexed()]) || inner;
    blade.rotateY(yaw);
    blade.translate(-0.62, 9.55, 0);
    frondGeos.push(blade);
  }
  const frondGeo = mergeGeometries(frondGeos.map((g) => g.toNonIndexed())) || frondGeos[0];

  const frondMat = new THREE.MeshStandardMaterial({ color: 0x3b7d39, roughness: 0.82 });
  const frondInst = new THREE.InstancedMesh(frondGeo, frondMat, palms.length);
  frondInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  palms.forEach((p, idx) => {
    dummy.position.set(p.x, p.y ?? 0, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    frondInst.setMatrixAt(idx, dummy.matrix);

    color.setHSL(0.28 + (idx % 5) * 0.014, 0.46, 0.32 + (idx % 3) * 0.045);
    frondInst.setColorAt(idx, color);
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  frondInst.instanceMatrix.needsUpdate = true;
  if (frondInst.instanceColor) frondInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  frondInst.computeBoundingSphere();

  scene.add(trunkInst);
  scene.add(frondInst);
}

function buildInstancedShadeTrees(
  scene: THREE.Scene,
  trees: Array<{ x: number; y?: number; z: number; scale: number; rot: number }>,
  textures: ProceduralTextureSet,
) {
  if (trees.length === 0) return;

  const trunkBase = new THREE.CylinderGeometry(0.26, 0.38, 3.2, 8);
  trunkBase.translate(0, 1.6, 0);
  const b1 = new THREE.CylinderGeometry(0.14, 0.22, 2.2, 6);
  b1.rotateZ(0.46);
  b1.translate(-0.55, 3.4, 0.2);
  const b2 = new THREE.CylinderGeometry(0.14, 0.22, 2.2, 6);
  b2.rotateZ(-0.42);
  b2.translate(0.55, 3.5, -0.2);
  const trunkGeo = mergeGeometries([trunkBase.toNonIndexed(), b1.toNonIndexed(), b2.toNonIndexed()]) || trunkBase;
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.palmBark,
    color: 0x6b5848,
    roughness: 0.94,
  });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
  trunkInst.castShadow = true;

  const blobs: Array<[number, number, number, number]> = [
    [0, 5.1, 0, 2.1],
    [-1.25, 4.35, 0.65, 1.55],
    [1.3, 4.45, -0.55, 1.6],
    [0.2, 4.5, -1.2, 1.5],
    [-0.3, 4.65, 1.15, 1.45],
  ];
  const crownGeos = blobs.map(([bx, by, bz, r]) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    g.scale(1.08, 0.82, 1.05);
    g.translate(bx, by, bz);
    return g.toNonIndexed();
  });
  const crownGeo = mergeGeometries(crownGeos) || crownGeos[0];
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x3b6e33,
    roughness: 0.86,
  });
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, trees.length);
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  trees.forEach((t, idx) => {
    dummy.position.set(t.x, t.y ?? 0, t.z);
    dummy.rotation.set(0, t.rot, 0);
    dummy.scale.setScalar(t.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    crownInst.setMatrixAt(idx, dummy.matrix);

    color.setHSL(0.27 + (idx % 6) * 0.015, 0.42, 0.30 + (idx % 4) * 0.04);
    crownInst.setColorAt(idx, color);
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();

  scene.add(trunkInst);
  scene.add(crownInst);
}

function buildInstancedStreetlamps(
  scene: THREE.Scene,
  lamps: Array<{ x: number; y?: number; z: number; rot: number }>,
) {
  if (lamps.length === 0) return;

  // Realistic tapered galvanized cobra-head cantilevered streetlamp
  const plinth = new THREE.CylinderGeometry(0.18, 0.24, 0.55, 8);
  plinth.translate(0, 0.275, 0);
  const pole = new THREE.CylinderGeometry(0.085, 0.14, 6.1, 8);
  pole.translate(0, 3.3, 0);
  const arm = new THREE.CylinderGeometry(0.055, 0.07, 1.95, 6);
  arm.rotateZ(-Math.PI * 0.42);
  arm.translate(0.9, 6.45, 0);
  const hood = new THREE.BoxGeometry(0.76, 0.14, 0.34);
  hood.translate(1.88, 6.68, 0);

  const fixtureGeo =
    mergeGeometries([plinth.toNonIndexed(), pole.toNonIndexed(), arm.toNonIndexed(), hood.toNonIndexed()]) || pole;
  const fixtureMat = new THREE.MeshStandardMaterial({
    color: 0x454d58,
    roughness: 0.38,
    metalness: 0.82,
  });
  const poles = new THREE.InstancedMesh(fixtureGeo, fixtureMat, lamps.length);

  const lensGeo = new THREE.BoxGeometry(0.58, 0.06, 0.24);
  lensGeo.translate(1.9, 6.59, 0);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3cf,
    emissive: 0xffd584,
    emissiveIntensity: 2.1,
    roughness: 0.18,
  });
  const bulbs = new THREE.InstancedMesh(lensGeo, bulbMat, lamps.length);

  const dummy = new THREE.Object3D();
  lamps.forEach((l, idx) => {
    dummy.position.set(l.x, l.y ?? 0.22, l.z);
    dummy.rotation.set(0, l.rot, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poles.setMatrixAt(idx, dummy.matrix);
    bulbs.setMatrixAt(idx, dummy.matrix);
  });

  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  poles.computeBoundingSphere();
  bulbs.computeBoundingSphere();

  scene.add(poles);
  scene.add(bulbs);
}

function buildCityStreetProps(
  scene: THREE.Scene,
  hydrants: Array<{ x: number; z: number }>,
  benches: Array<{ x: number; z: number; rot: number }>,
) {
  const dummy = new THREE.Object3D();

  if (hydrants.length > 0) {
    const body = new THREE.CylinderGeometry(0.15, 0.19, 0.78, 8);
    body.translate(0, 0.39, 0);
    const cap = new THREE.SphereGeometry(0.17, 8, 6);
    cap.translate(0, 0.78, 0);
    const nozzle = new THREE.CylinderGeometry(0.06, 0.06, 0.42, 6);
    nozzle.rotateZ(Math.PI / 2);
    nozzle.translate(0, 0.56, 0);
    const hydrantGeo = mergeGeometries([body.toNonIndexed(), cap.toNonIndexed(), nozzle.toNonIndexed()]) || body;
    const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.42 });
    const inst = new THREE.InstancedMesh(hydrantGeo, hydrantMat, hydrants.length);
    hydrants.forEach((h, i) => {
      dummy.position.set(h.x, 0.22, h.z);
      dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    scene.add(inst);

    // Sidewalk stainless steel waste/utility bins paired near alternating corners
    const binBody = new THREE.CylinderGeometry(0.28, 0.26, 0.92, 10);
    binBody.translate(0, 0.46, 0);
    const binTop = new THREE.CylinderGeometry(0.30, 0.30, 0.14, 10);
    binTop.translate(0, 0.96, 0);
    const binGeo = mergeGeometries([binBody.toNonIndexed(), binTop.toNonIndexed()]) || binBody;
    const binMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.7 });
    const bins = new THREE.InstancedMesh(binGeo, binMat, hydrants.length);
    hydrants.forEach((h, i) => {
      dummy.position.set(h.x - 1.2, 0.22, h.z + 1.4);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bins.setMatrixAt(i, dummy.matrix);
    });
    bins.instanceMatrix.needsUpdate = true;
    bins.computeBoundingSphere();
    scene.add(bins);
  }

  if (benches.length > 0) {
    const seat = new THREE.BoxGeometry(1.75, 0.1, 0.54);
    seat.translate(0, 0.48, 0);
    const back = new THREE.BoxGeometry(1.75, 0.42, 0.08);
    back.translate(0, 0.76, -0.24);
    const legL = new THREE.BoxGeometry(0.1, 0.48, 0.5);
    legL.translate(-0.72, 0.24, 0);
    const legR = new THREE.BoxGeometry(0.1, 0.48, 0.5);
    legR.translate(0.72, 0.24, 0);
    const benchGeo =
      mergeGeometries([seat.toNonIndexed(), back.toNonIndexed(), legL.toNonIndexed(), legR.toNonIndexed()]) || seat;
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.85 });
    const inst = new THREE.InstancedMesh(benchGeo, benchMat, benches.length);
    benches.forEach((b, i) => {
      dummy.position.set(b.x, 0.22, b.z);
      dummy.rotation.set(0, b.rot, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    scene.add(inst);
  }
}  
