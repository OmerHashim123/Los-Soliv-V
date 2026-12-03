import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { ProceduralAudioEngine } from './audio';
import {
  BirdRig,
  CharacterRig,
  QuadrupedRig,
  VehicleRig,
  animateBirdFlight,
  animateCharacterGait,
  animateCharacterSwim,
  animateQuadrupedGait,
  createBirdModel,
  createCharacterModel,
  createDeerModel,
  createTigerModel,
  createVehicleModel,
} from './models';
import { ProceduralTextureSet, createProceduralTextures } from './textures';
import {
  BuildingCollider,
  CameraMode,
  GraphicsQuality,
  HudSnapshot,
  MinimapBlip,
  PROTAGONISTS,
  ProtagonistId,
  RADIO_STATIONS,
  TimeOfDay,
  VEHICLE_SPECS,
  VehicleKind,
  WEAPON_SPECS,
  WeaponKind,
} from './types';
import {
  BEACH_END_Z,
  CITY_LIMIT,
  COAST_Z,
  CityWorld,
  NORTH_LIMIT,
  OCEAN_END_Z,
  ROAD_AXES,
  VINEWOOD_ROAD_SEGMENTS,
  WATER_EDGE_Z,
  buildCityWorld,
  getWorldGroundHeight,
} from './world';

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();

interface ProtagonistState {
  id: ProtagonistId;
  rig: CharacterRig;
  x: number;
  y: number;
  z: number;
  vy: number;
  heading: number;
  health: number;
  armor: number;
  stamina: number;
  specialCharge: number;
  cash: number;
  weapon: WeaponKind;
  ammo: number;
  walkPhase: number;
  walkBlend?: number;
  wasInAir?: boolean;
  landSquat?: number;
}

interface VehicleEntity {
  id: number;
  kind: VehicleKind;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  vy: number;
  heading: number;
  turretYaw: number;
  cannonRecoil: number;
  speed: number;
  vx: number;
  vz: number;
  steerAngle: number;
  roll: number;
  pitch: number;
  suspY: number;
  suspVel: number;
  prevGroundY: number;
  skidDistAccum: number;
  headlightsOn: boolean;
  health: number;
  isTraffic: boolean;
  isPolice: boolean;
  policeRole?: 'patrol' | 'chase' | 'roadblock';
  roadblockTimer?: number;
  ramCooldown?: number;
  airborneTime: number;
  onGround: boolean;
  landingDip?: number;
  exploded?: boolean;
  trafficRider?: CharacterRig;
  trafficAxis?: 'x' | 'z';
  trafficRoadCoord?: number;
  trafficDir?: 1 | -1;
  trafficBaseSpeed?: number;
  honkCooldown?: number;
  blockedTimer?: number;
  committedIntersection?: number | null;
  hornFlashTimer?: number;
  isVillageTraffic?: boolean;
}

interface CopEntity {
  rig: CharacterRig;
  car: VehicleEntity;
  x: number;
  y: number;
  z: number;
  heading: number;
  health: number;
  inCar: boolean;
  dead: boolean;
  deadTimer: number;
  shootCooldown: number;
  muzzleTimer: number;
  walkPhase: number;
  downTime?: number;
}

interface PedestrianEntity {
  rig: CharacterRig;
  x: number;
  z: number;
  heading: number;
  speed: number;
  health: number;
  hitReactTimer: number;
  fleeTimer: number;
  downed: boolean;
  downTime?: number;
  respawnTimer: number;
  walkPhase: number;
  zone: 'city' | 'beach' | 'village';
}

interface WildlifeEntity {
  kind: 'deer' | 'tiger';
  isStag: boolean;
  rig: QuadrupedRig;
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  heading: number;
  speed: number;
  health: number;
  maxHealth: number;
  state: 'patrol' | 'flee' | 'chase' | 'dead';
  gaitPhase: number;
  roarCooldown: number;
  biteCooldown: number;
  jawTimer: number;
  crouchAmount: number;
  fleeTimer: number;
  deadTime: number;
  respawnTimer: number;
  wanderTimer: number;
}

interface BirdEntity {
  species: 'pigeon' | 'seagull' | 'hawk';
  rig: BirdRig;
  anchorX: number;
  anchorZ: number;
  orbitRadius: number;
  altitudeOffset: number;
  angularSpeed: number;
  phase: number;
  flapPhase: number;
  flapSpeed: number;
  isGroundFlock: boolean;
  perched: boolean;
  flyTimer: number;
  x: number;
  y: number;
  z: number;
  heading: number;
}

interface RoadblockBarrier {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  hit: boolean;
  life: number;
}

interface CashDrop {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  amount: number;
  life: number;
}

interface Projectile {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  damage: number;
  explosive: boolean;
  gravity: number;
  fromPlayer: boolean;
  ignoreCar?: VehicleEntity;
}

interface ExplosionRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface SmokeParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  baseOpacity?: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  gravity: number;
  spin: number;
  disposeMat: boolean;
}

const CAR_COLORS = [
  0xe63946, 0xf59e0b, 0x2563eb, 0x10b981, 0xf8fafc, 0x334155, 0x8b5cf6,
];

const MISSION_ROUTES: Array<Array<{ x: number; z: number }>> = [
  [
    { x: 70, z: 0 },
    { x: 140, z: 70 },
    { x: 70, z: 140 },
    { x: 0, z: 210 },
    { x: -70, z: 70 },
  ],
  [
    { x: -140, z: 0 },
    { x: -140, z: -140 },
    { x: 0, z: -140 },
    { x: 140, z: -70 },
    { x: 0, z: 0 },
  ],
];

export class LosSolisEngine {
  private container: HTMLElement;
  private renderer!: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private filmPass: ShaderPass | null = null;
  private fxaaPass: ShaderPass | null = null;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private pmremGenerator!: THREE.PMREMGenerator;
  private envTexture: THREE.Texture | null = null;
  private textures!: ProceduralTextureSet;
  private world!: CityWorld;
  public audio = new ProceduralAudioEngine();

  private isSoftwareGl = false;
  private graphicsQuality: GraphicsQuality = 'high';
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private elapsed = 0;

  private sunLight!: THREE.DirectionalLight;
  private fillLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private headlightSpot!: THREE.SpotLight;
  private headlightTarget!: THREE.Object3D;
  private explosionFlashLight!: THREE.PointLight;
  private fog!: THREE.FogExp2;
  private timeOfDay: TimeOfDay = 'sunset';

  private activeId: ProtagonistId = 'franklin';
  private protagonists!: Record<ProtagonistId, ProtagonistState>;
  private specialActive = false;
  private fireCooldown = 0;
  private muzzleTimer = 0;
  private weaponRecoil = 0;
  private cameraShake = 0;
  private exhaustFlashTimer = 0;
  private prevPlayerGear = 1;
  private screechIntensity = 0;
  private playerThrottleActive = false;

  private activeVehicle: VehicleEntity | null = null;
  private vehicles: VehicleEntity[] = [];
  private cops: CopEntity[] = [];
  private peds: PedestrianEntity[] = [];
  private wildlife: WildlifeEntity[] = [];
  private birds: BirdEntity[] = [];
  private projectiles: Projectile[] = [];
  private explosions: ExplosionRing[] = [];
  private smokes: SmokeParticle[] = [];
  private sparks: SparkParticle[] = [];
  private roadblockBarriers: RoadblockBarrier[] = [];
  private cashDrops: CashDrop[] = [];
  private tigerWarningCooldown = 0;
  private nextVehicleId = 1;
  private openDoorColliders = new Set<BuildingCollider>();
  private outfitIndex = 0;
  private hairIndex = 0;
  private swimSplashAccum = 0;
  private wakeAccum = 0;

  private readonly maxSkidMarks = 720;
  private skidGeo = new THREE.PlaneGeometry(0.32, 0.96);
  private skidMat = new THREE.MeshBasicMaterial({
    color: 0x101114,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  private skidMesh!: THREE.InstancedMesh;
  private skidHead = 0;
  private skidDummy = new THREE.Object3D();

  private tracerGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.45, 6);
  private tracerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  private rocketGeo = new THREE.CylinderGeometry(0.085, 0.11, 0.72, 8);
  private rocketMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  private explosionGeo = new THREE.SphereGeometry(1, 14, 14);
  private smokeGeo = new THREE.SphereGeometry(0.32, 6, 6);
  private smokeMat = new THREE.MeshBasicMaterial({
    color: 0xd1d5db,
    transparent: true,
    opacity: 0.45,
  });
  private dustMat = new THREE.MeshBasicMaterial({
    color: 0xd6c39c,
    transparent: true,
    opacity: 0.42,
  });
  private sparkGeo = new THREE.BoxGeometry(0.065, 0.055, 0.16);
  private casingGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.055, 6);
  private casingBrassMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.92,
    roughness: 0.24,
  });
  private casingShellMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    metalness: 0.25,
    roughness: 0.55,
  });
  private barrierPostGeo = new THREE.BoxGeometry(0.16, 0.92, 0.16);
  private barrierBoardGeo = new THREE.BoxGeometry(2.6, 0.34, 0.14);
  private barrierPostMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  private barrierBoardMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x991b1b,
    emissiveIntensity: 0.35,
    roughness: 0.5,
  });
  private cashDropGeo = new THREE.BoxGeometry(0.65, 0.34, 0.28);
  private cashDropMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 0.85,
    roughness: 0.35,
  });

  private wantedLevel = 0;
  private wantedTimer = 0;
  private wantedEvading = false;
  private crimeShotCount = 0;
  private pedCrimeCooldown = 0;
  private policeCrashCooldown = 0;
  private lastSeenX = 0;
  private lastSeenZ = 0;
  private arrestProgress = 0;
  private wasted = false;
  private busted = false;
  private wastedTimer = 0;
  private wastedReason: string | undefined = undefined;
  private godMode = false;
  private slowMo = false;
  private explosiveBullets = false;

  private stuntSlowMoTimer = 0;
  private activeRampIndex = -1;
  private completedStuntJumps = new Set<number>();

  private missionActive = false;
  private missionKind: 'none' | 'race' | 'taxi' | 'getaway' = 'none';
  private missionTitle = 'Los Santos Street Circuit';
  private missionObjective = '';
  private missionRouteIdx = 0;
  private missionStep = 0;
  private missionTimer = 0;
  private taxiStage: 'pickup' | 'dropoff' = 'pickup';
  private taxiDropoff = { x: 0, z: 0 };
  private serviceCooldown = 0;
  private bannerText = '';
  private bannerSubtext = '';
  private bannerTimer = 0;
  private waypoint: { x: number; z: number } | null = null;

  private started = false;
  private paused = false;
  private cameraMode: CameraMode = 'chase';
  private radioIdx = 1;
  private radioEnabled = true;
  private unlockedWeapons = new Set<WeaponKind>(['fists', 'pistol', 'smg', 'carbine']);
  private unlockedVehicles = new Set<VehicleKind>(['tailgater', 'buffalo', 'bati', 'bodhi']);
  private camYaw = Math.PI;
  private camPitch = 0.24;
  private camPosCurrent = new THREE.Vector3(70, 12, -135);
  private camTargetCurrent = new THREE.Vector3(70, 2, -156);
  private pointerLocked = false;
  private draggingLook = false;
  private mouseFiring = false;
  private isAiming = false;
  private crosshairSpread = 0;
  private activeTouchId: number | null = null;
  private lastTouchX = 0;
  private lastTouchY = 0;
  private enterExitAnim: {
    mode: 'enter' | 'exit';
    timer: number;
    duration: number;
    fromX: number;
    fromY: number;
    fromZ: number;
    toX: number;
    toY: number;
    toZ: number;
    vehicle: VehicleEntity;
  } | null = null;
  private switchAnim: {
    timer: number;
    duration: number;
    fromX: number;
    fromZ: number;
    toX: number;
    toZ: number;
  } | null = null;

  private keys = new Set<string>();
  private virtualInput = {
    joyX: 0,
    joyY: 0,
    pedalY: 0,
    sprint: false,
    handbrake: false,
    firing: false,
  };

  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private hudEmitAccum = 0;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.init();
  }

  private get player(): ProtagonistState {
    return this.protagonists[this.activeId];
  }

  private detectSoftwareGl(): boolean {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private detectDefaultQuality(): GraphicsQuality {
    if (this.isSoftwareGl) return 'low';
    const isCoarse =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)')?.matches || navigator.maxTouchPoints > 0);
    if (isCoarse || window.devicePixelRatio <= 1) return 'medium';
    return 'high';
  }

  private init(): void {
    this.isSoftwareGl = this.detectSoftwareGl();
    this.graphicsQuality = this.detectDefaultQuality();

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.82;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.25, 3000);

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environmentIntensity = 0.9;

    this.hemiLight = new THREE.HemisphereLight(0x88bce8, 0x322b23, 0.44);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffd298, 1.95);
    this.sunLight.position.set(140, 170, 120);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 620;
    const d = 112;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.025;
    this.sunLight.shadow.radius = 2.6;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Secondary sky/ground atmospheric bounce fill opposite sun (no shadows for 60 FPS)
    this.fillLight = new THREE.DirectionalLight(0x8cb8e8, 0.42);
    this.fillLight.castShadow = false;
    this.fillLight.position.set(-120, 80, -100);
    this.fillLight.target = this.sunLight.target;
    this.scene.add(this.fillLight);

    this.fog = new THREE.FogExp2(0xc47e54, 0.00052);
    this.scene.fog = this.fog;

    this.headlightSpot = new THREE.SpotLight(0xfff4d6, 0, 56, Math.PI * 0.24, 0.55, 1.25);
    this.headlightSpot.castShadow = false;
    this.headlightTarget = new THREE.Object3D();
    this.scene.add(this.headlightSpot);
    this.scene.add(this.headlightTarget);
    this.headlightSpot.target = this.headlightTarget;

    this.tracerGeo.rotateX(Math.PI / 2);
    this.rocketGeo.rotateX(Math.PI / 2);
    this.explosionFlashLight = new THREE.PointLight(0xff7b29, 0, 48, 1.35);
    this.scene.add(this.explosionFlashLight);

    this.textures = createProceduralTextures(this.renderer);
    this.world = buildCityWorld(this.scene, this.textures, this.isSoftwareGl);
    this.applyTimeOfDay(this.timeOfDay);
    this.applyGraphicsQuality();

    // Build Michael, Franklin, and Trevor at their respective Walk-In Homes!
    const michaelRig = createCharacterModel(
      0x1e293b, 0x1e293b, 0xd9a17c, 0x26211e, this.textures.contactShadow, true, 'michael', this.textures,
    );
    const franklinRig = createCharacterModel(
      0x17181c, 0x9ca3af, 0x7e4d34, 0x141210, this.textures.contactShadow, true, 'franklin', this.textures,
    );
    const trevorRig = createCharacterModel(
      0xd6d3cd, 0x3b4238, 0xdab092, 0x3b2c22, this.textures.contactShadow, true, 'trevor', this.textures,
    );

    this.protagonists = {
      michael: {
        id: 'michael',
        rig: michaelRig,
        x: PROTAGONISTS.michael.homeX,
        y: getWorldGroundHeight(PROTAGONISTS.michael.homeX, PROTAGONISTS.michael.homeZ, true),
        z: PROTAGONISTS.michael.homeZ,
        vy: 0,
        heading: PROTAGONISTS.michael.spawnHeading,
        health: 100,
        armor: 60,
        stamina: 100,
        specialCharge: 100,
        cash: 45000,
        weapon: 'pistol',
        ammo: 120,
        walkPhase: 0,
      },
      franklin: {
        id: 'franklin',
        rig: franklinRig,
        x: PROTAGONISTS.franklin.homeX,
        y: getWorldGroundHeight(PROTAGONISTS.franklin.homeX, PROTAGONISTS.franklin.homeZ, true),
        z: PROTAGONISTS.franklin.homeZ,
        vy: 0,
        heading: PROTAGONISTS.franklin.spawnHeading,
        health: 100,
        armor: 50,
        stamina: 100,
        specialCharge: 100,
        cash: 8500,
        weapon: 'smg',
        ammo: 180,
        walkPhase: 0,
      },
      trevor: {
        id: 'trevor',
        rig: trevorRig,
        x: PROTAGONISTS.trevor.homeX,
        y: getWorldGroundHeight(PROTAGONISTS.trevor.homeX, PROTAGONISTS.trevor.homeZ, true),
        z: PROTAGONISTS.trevor.homeZ,
        vy: 0,
        heading: PROTAGONISTS.trevor.spawnHeading,
        health: 100,
        armor: 75,
        stamina: 100,
        specialCharge: 100,
        cash: 12400,
        weapon: 'shotgun',
        ammo: 80,
        walkPhase: 0,
      },
    };

    Object.values(this.protagonists).forEach((p) => {
      p.rig.group.position.set(p.x, p.y, p.z);
      p.rig.group.rotation.y = p.heading;
      p.rig.setWeaponVisual(p.weapon);
      this.scene.add(p.rig.group);
    });

    // Signature Home Vehicles parked inside each estate's auto-door garage + front driveway
    this.spawnVehicle('tailgater', -230, -43, 0, 0x111827, false, false);
    this.spawnVehicle('buffalo', 130, -373.5, 0, 0xf8fafc, false, false);
    this.spawnVehicle('bati', 136, -373.5, 0, 0x16a34a, false, false);
    this.spawnVehicle('bodhi', 645, -148, 0, 0xb91c1c, false, false);

    // Maze Bank Rooftop Attack Helicopter (on top of the tallest building in Los Santos!)
    this.spawnVehicle(
      'buzzard',
      this.world.mazeBankRoofPos.x,
      this.world.mazeBankRoofPos.z,
      0,
      0x1f2937,
      false,
      false,
      this.world.mazeBankRoofPos.y,
    );
    // Additional Buzzard at LSIA Helipad
    this.spawnVehicle('buzzard', -355, 295, -Math.PI / 2, 0x1e293b, false, false);

    // Iconic GTA V Supercars & Rhino Tank + Parked Mission Row LSPD Cruisers
    this.spawnVehicle('adder', -6, 20, 0, 0x2563eb, false, false);
    this.spawnVehicle('turismo', -14, -10, Math.PI / 2, 0xdc2626, false, false);
    this.spawnVehicle('zentorno', 10, 140, 0, 0x1e293b, false, false);
    this.spawnVehicle('rhino', 152, -20, -Math.PI / 2, 0x4b5338, false, false);
    this.spawnVehicle('police', 88, 56, 0, 0x111827, false, false);
    this.spawnVehicle('police', 122, 56, 0, 0x111827, false, false);

    // Ocean Speedboats & Water Bikes (Jet Skis) floating along Del Perro Pier & Vespucci Coast
    const coastalWatercraft: Array<[VehicleKind, number, number, number, number]> = [
      ['speedboat', -160, 345, Math.PI, 0xef4444],
      ['speedboat', -35, 355, Math.PI, 0x2563eb],
      ['speedboat', 90, 348, Math.PI * 0.9, 0xf8fafc],
      ['speedboat', 215, 358, Math.PI * 1.1, 0xf59e0b],
      ['jetski', -115, 334, Math.PI, 0x06b6d4],
      ['jetski', -16, 336, Math.PI, 0x22c55e],
      ['jetski', 24, 336, Math.PI, 0xf97316],
      ['jetski', 145, 334, Math.PI, 0xeab308],
    ];
    for (const [wk, wx, wz, wh, wcol] of coastalWatercraft) {
      this.spawnVehicle(wk, wx, wz, wh, wcol, false, false, -0.26);
    }

    // 30 Flyable Airplanes at LSIA International Airport (10 Fighter Jets, 10 Airliners, 10 Private Jets)
    const lsiaAircraft: Array<[VehicleKind, number, number, number, number]> = [
      // 10 Fighter Jets (P-996 Lazer) — South Fighter Apron & West Hangars
      ['fighter_jet', -860, 326, 0, 0x64748b],
      ['fighter_jet', -760, 326, 0, 0x475569],
      ['fighter_jet', -925, 642, Math.PI, 0x64748b],
      ['fighter_jet', -870, 642, Math.PI, 0x4b5563],
      ['fighter_jet', -815, 642, Math.PI, 0x334155],
      ['fighter_jet', -760, 642, Math.PI, 0x64748b],
      ['fighter_jet', -705, 642, Math.PI, 0x52525b],
      ['fighter_jet', -650, 642, Math.PI, 0x64748b],
      ['fighter_jet', -595, 642, Math.PI, 0x475569],
      ['fighter_jet', -540, 642, Math.PI, 0x334155],

      // 10 Commercial Airliners (FlyUS 747) — Terminal Concourse & Heavy South Apron
      ['airliner', -660, 286, 0, 0xf8fafc],
      ['airliner', -600, 286, 0, 0xe2e8f0],
      ['airliner', -540, 286, 0, 0xf8fafc],
      ['airliner', -480, 286, 0, 0xf1f5f9],
      ['airliner', -420, 286, 0, 0xf8fafc],
      ['airliner', -905, 700, Math.PI, 0xf8fafc],
      ['airliner', -835, 700, Math.PI, 0xe2e8f0],
      ['airliner', -765, 700, Math.PI, 0xf8fafc],
      ['airliner', -695, 700, Math.PI, 0xf1f5f9],
      ['airliner', -625, 700, Math.PI, 0xf8fafc],

      // 10 Private Jets (Buckingham Luxor) — Hangars & Executive Apron
      ['private_jet', -660, 326, 0, 0xf1f5f9],
      ['private_jet', -560, 326, 0, 0x1e293b],
      ['private_jet', -460, 326, 0, 0xf8fafc],
      ['private_jet', -915, 405, Math.PI / 2, 0xf1f5f9],
      ['private_jet', -845, 405, Math.PI / 2, 0xe2e8f0],
      ['private_jet', -775, 405, Math.PI / 2, 0x1e293b],
      ['private_jet', -705, 405, Math.PI / 2, 0xf8fafc],
      ['private_jet', -635, 405, Math.PI / 2, 0xf1f5f9],
      ['private_jet', -565, 405, Math.PI / 2, 0x334155],
      ['private_jet', -495, 405, Math.PI / 2, 0xf8fafc],
    ];
    for (const [ak, ax, az, ah, acol] of lsiaAircraft) {
      this.spawnVehicle(ak, ax, az, ah, acol, false, false, 0.05);
    }

    // 30 Iconic Real-World Cars parked across Los Santos showrooms, plazas & homes
    const realShowcases: Array<[VehicleKind, number, number, number]> = [
      // Legion Square Hypercar & Supercar Concours (cx=35, cz=35)
      ['mclaren_f1', 23, 23, Math.PI * 0.25],
      ['ferrari_f40', 22, 35, Math.PI * 0.5],
      ['bugatti_veyron', 23, 47, Math.PI * 0.75],
      ['lamborghini_miura', 35, 22, 0],
      ['lamborghini_countach', 47, 47, -Math.PI * 0.75],
      ['porsche_959', 35, 48, Math.PI],
      ['porsche_carrera_gt', 48, 35, -Math.PI * 0.5],
      ['pagani_zonda', 47, 23, -Math.PI * 0.25],

      // Rockford Hills European Classics (near Michael's Mansion)
      ['porsche_911', -146.2, -32, 0],
      ['jaguar_etype', -146.2, -20, 0],
      ['mercedes_300sl', -146.2, -8, 0],
      ['ferrari_250gto', -133.8, -26, Math.PI],
      ['aston_db5', -133.8, -14, Math.PI],

      // Vinewood Hills Performance & Muscle Strip (near Franklin's Villa)
      ['ford_gt40', 63.8, -148, 0],
      ['shelby_cobra', 63.8, -162, 0],
      ['corvette', 76.2, -148, Math.PI],
      ['mustang', 76.2, -162, Math.PI],
      ['toyota_corolla', 63.8, -132, 0],

      // Los Santos Customs Forecourt JDM & Touring Legends
      ['nsx', 21, -16, 0],
      ['skyline_r34', 27, -16, 0],
      ['supra_mk4', 43, -16, 0],
      ['bmw_m3_e30', 49, -16, 0],

      // Ammu-Nation Forecourt Rally & Roadster Icons
      ['mx5_miata', -46, 114, 0],
      ['audi_quattro', -24, 114, 0],

      // Vespucci Beach Historic & Compact Boardwalk
      ['benz_motorwagen', -28, 248, 0],
      ['ford_model_t', -19, 248, 0],
      ['vw_beetle', 19, 248, 0],
      ['bmc_mini', 28, 248, 0],

      // Sandy Ridge & Harmony Village Classics / Off-Roaders (inside Trevor's compound apron & off-road shoulder)
      ['land_rover_defender', 645, -162, 0],
      ['toyota_hilux', 676, -125, -Math.PI / 2],

      // Expanded Vinewood Hills & Galileo Observatory Showcase Supercars
      ['porsche_carrera_gt', 132, -348, Math.PI],
      ['ferrari_f40', -195, -545, Math.PI],
      ['aston_db5', -88, -282, Math.PI],
      ['mclaren_f1', 18, -402, Math.PI],
      ['land_rover_defender', 154, -296, Math.PI],
    ];
    for (const [vk, sx, sz, sh] of realShowcases) {
      this.spawnVehicle(vk, sx, sz, sh, VEHICLE_SPECS[vk].defaultColor, false, false);
    }

    // Pooled 3D tire skid marks (InstancedMesh ring buffer)
    this.skidGeo.rotateX(-Math.PI / 2);
    this.skidMesh = new THREE.InstancedMesh(this.skidGeo, this.skidMat, this.maxSkidMarks);
    this.skidMesh.frustumCulled = false;
    this.skidMesh.renderOrder = 2;
    this.skidDummy.scale.set(0, 0, 0);
    this.skidDummy.updateMatrix();
    for (let i = 0; i < this.maxSkidMarks; i++) {
      this.skidMesh.setMatrixAt(i, this.skidDummy.matrix);
    }
    this.skidMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.skidMesh);

    // 18 AI Traffic Cars driving along proper right-hand road lanes in Downtown Los Santos (+50% traffic)
    const trafficKinds: VehicleKind[] = [
      'tailgater',
      'buffalo',
      'suv',
      'porsche_911',
      'mustang',
      'corvette',
      'skyline_r34',
      'supra_mk4',
      'vw_beetle',
      'bmc_mini',
      'toyota_hilux',
      'bmw_m3_e30',
      'toyota_corolla',
      'jaguar_etype',
      'mercedes_300sl',
      'aston_db5',
      'mx5_miata',
      'audi_quattro',
    ];
    const laneSlots = [-180, -110, -40, 30, 100, 170];
    for (let i = 0; i < 18; i++) {
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const k = Math.floor(i / 2);
      const roadCoord = ROAD_AXES[(k * 2 + (axis === 'z' ? 1 : 0)) % ROAD_AXES.length];
      const dir: 1 | -1 = k % 2 === 0 ? 1 : -1;
      const laneOffset = 3.6;
      const alongPos = laneSlots[k % laneSlots.length] + Math.floor(k / 3) * 18;
      // Right-hand driving lanes:
      // +Z (dir 1) -> roadX - 3.6, -Z (dir -1) -> roadX + 3.6
      // +X (dir 1) -> roadZ + 3.6, -X (dir -1) -> roadZ - 3.6
      const x = axis === 'z' ? roadCoord + (dir === 1 ? -laneOffset : laneOffset) : alongPos;
      const z = axis === 'x' ? roadCoord + (dir === 1 ? laneOffset : -laneOffset) : alongPos;
      const heading =
        axis === 'z' ? (dir === 1 ? 0 : Math.PI) : dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      const kind = trafficKinds[i % trafficKinds.length];
      const color =
        kind === 'vw_beetle' || kind === 'bmc_mini' || kind === 'porsche_911' || kind === 'bmw_m3_e30'
          ? CAR_COLORS[i % CAR_COLORS.length]
          : VEHICLE_SPECS[kind].defaultColor;
      const tv = this.spawnVehicle(kind, x, z, heading, color, true, false);
      tv.trafficAxis = axis;
      tv.trafficRoadCoord = roadCoord;
      tv.trafficDir = dir;
      tv.trafficBaseSpeed = 12.5 + (i % 4) * 1.4;
      tv.speed = tv.trafficBaseSpeed * 0.7;
      tv.honkCooldown = 0;
      tv.blockedTimer = 0;
      tv.committedIntersection = null;
      tv.hornFlashTimer = 0;
      tv.isVillageTraffic = false;
    }

    // 10 Harmony Countryside Village AI Traffic Vehicles across N/S and E/W Village roads (+67% village traffic)
    const villageRoads = [420, 560, 700, 840];
    const villageHoriz = [-290, -140, 0, 140];
    const villageTrafficKinds: VehicleKind[] = [
      'toyota_hilux',
      'land_rover_defender',
      'bodhi',
      'toyota_corolla',
      'suv',
      'mustang',
      'bmw_m3_e30',
      'buffalo',
      'vw_beetle',
      'audi_quattro',
    ];
    for (let i = 0; i < 10; i++) {
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const k = Math.floor(i / 2);
      const roadCoord =
        axis === 'z'
          ? villageRoads[k % villageRoads.length]
          : villageHoriz[k % villageHoriz.length];
      const dir: 1 | -1 = k % 2 === 0 ? 1 : -1;
      const laneOffset = 3.6;
      const alongX = 350 + ((k * 105) % 480);
      const alongZ = -350 + ((k * 95) % 440);
      const x = axis === 'z' ? roadCoord + (dir === 1 ? -laneOffset : laneOffset) : alongX;
      const z = axis === 'x' ? roadCoord + (dir === 1 ? laneOffset : -laneOffset) : alongZ;
      const heading =
        axis === 'z' ? (dir === 1 ? 0 : Math.PI) : dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      const kind = villageTrafficKinds[i % villageTrafficKinds.length];
      const color =
        kind === 'toyota_corolla' || kind === 'vw_beetle' || kind === 'bmw_m3_e30'
          ? CAR_COLORS[(i + 3) % CAR_COLORS.length]
          : VEHICLE_SPECS[kind].defaultColor;
      const tv = this.spawnVehicle(kind, x, z, heading, color, true, false);
      tv.trafficAxis = axis;
      tv.trafficRoadCoord = roadCoord;
      tv.trafficDir = dir;
      tv.trafficBaseSpeed = 13.5 + (i % 3) * 1.5;
      tv.speed = tv.trafficBaseSpeed * 0.7;
      tv.honkCooldown = 0;
      tv.blockedTimer = 0;
      tv.committedIntersection = null;
      tv.hornFlashTimer = 0;
      tv.isVillageTraffic = true;
    }

    // 4 Patrolling LSPD Cruisers (3 Downtown + 1 Harmony Village) roaming at 0 stars
    const patrolSpots: Array<{
      axis: 'x' | 'z';
      roadCoord: number;
      along: number;
      dir: 1 | -1;
      isVillage?: boolean;
    }> = [
      { axis: 'z', roadCoord: -70, along: 35, dir: 1 },
      { axis: 'x', roadCoord: 0, along: 105, dir: -1 },
      { axis: 'z', roadCoord: 70, along: -35, dir: -1 },
      { axis: 'x', roadCoord: -140, along: 515, dir: 1, isVillage: true },
    ];
    patrolSpots.forEach((ps, idx) => {
      const laneOffset = 3.6;
      const x = ps.axis === 'z' ? ps.roadCoord + (ps.dir === 1 ? -laneOffset : laneOffset) : ps.along;
      const z = ps.axis === 'x' ? ps.roadCoord + (ps.dir === 1 ? laneOffset : -laneOffset) : ps.along;
      const heading =
        ps.axis === 'z' ? (ps.dir === 1 ? 0 : Math.PI) : ps.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      const cruiser = this.spawnVehicle('police', x, z, heading, 0x111827, true, true);
      cruiser.policeRole = 'patrol';
      cruiser.trafficAxis = ps.axis;
      cruiser.trafficRoadCoord = ps.roadCoord;
      cruiser.trafficDir = ps.dir;
      cruiser.trafficBaseSpeed = 13.2;
      cruiser.speed = 9.0;
      cruiser.honkCooldown = 0;
      cruiser.blockedTimer = 0;
      cruiser.committedIntersection = null;
      cruiser.hornFlashTimer = 0;
      cruiser.ramCooldown = 0;
      cruiser.isVillageTraffic = !!ps.isVillage;

      const copRig = createCharacterModel(
        0x16243b,
        0x0f172a,
        idx % 2 === 0 ? 0xd8a37e : 0x8d5524,
        0x1b1714,
        this.textures.contactShadow,
        true,
        'cop',
        this.textures,
      );
      copRig.setWeaponVisual('pistol');
      copRig.group.visible = false;
      this.scene.add(copRig.group);
      this.cops.push({
        rig: copRig,
        car: cruiser,
        x,
        y: this.getGroundHeight(x, z),
        z,
        heading,
        health: 100,
        inCar: true,
        dead: false,
        deadTimer: 0,
        shootCooldown: 0.5,
        muzzleTimer: 0,
        walkPhase: idx * 0.7,
      });
    });

    // 28 Sidewalk Pedestrians wearing varied outfits
    const pedOutfits = [
      0x3b82f6, 0xef4444, 0x10b981, 0xeab308, 0xec4899, 0x6366f1, 0xf97316, 0x14b8a6, 0xf8fafc,
      0xa855f7,
    ];
    const pedPants = [0x1f2937, 0x334155, 0x451a03, 0x1e293b, 0x3f3f46];
    const pedHair = [0x171412, 0x4a3121, 0xca8a04, 0x7c2d12, 0x262626];
    for (let i = 0; i < 28; i++) {
      const gx = i % (ROAD_AXES.length - 1);
      const gz = Math.floor(i / (ROAD_AXES.length - 1)) % (ROAD_AXES.length - 1);
      const bx0 = ROAD_AXES[gx];
      const bx1 = ROAD_AXES[gx + 1];
      const bz0 = ROAD_AXES[gz];
      const bz1 = ROAD_AXES[gz + 1];
      const edge = i % 4;
      const along = 14 + ((i * 19) % 42);
      let px = bx0 + 10.2;
      let pz = bz0 + along;
      let pedHeading = 0;
      if (edge === 0) {
        px = bx0 + 10.2;
        pz = bz0 + along;
        pedHeading = i % 2 === 0 ? 0 : Math.PI;
      } else if (edge === 1) {
        px = bx1 - 10.2;
        pz = bz0 + along;
        pedHeading = i % 2 === 0 ? 0 : Math.PI;
      } else if (edge === 2) {
        px = bx0 + along;
        pz = bz0 + 10.2;
        pedHeading = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        px = bx0 + along;
        pz = bz1 - 10.2;
        pedHeading = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      const rig = createCharacterModel(
        pedOutfits[i % pedOutfits.length],
        pedPants[i % pedPants.length],
        i % 3 === 0 ? 0x8d5524 : i % 3 === 1 ? 0xc68642 : 0xf1c27d,
        pedHair[i % pedHair.length],
        this.textures.contactShadow,
        false,
        undefined,
        this.textures,
      );
      rig.group.position.set(px, this.getGroundHeight(px, pz), pz);
      this.scene.add(rig.group);
      this.peds.push({
        rig,
        x: px,
        z: pz,
        heading: pedHeading,
        speed: 1.7 + (i % 3) * 0.35,
        health: 50,
        hitReactTimer: 0,
        fleeTimer: 0,
        downed: false,
        respawnTimer: 0,
        walkPhase: i * 0.8,
        zone: 'city',
      });
    }

    // Vespucci Beach & Pier Beachgoers
    const beachOutfits = [0xf59e0b, 0x38bdf8, 0xf43f5e, 0x22d3ee, 0xfacc15, 0xfb7185, 0x34d399, 0xa855f7];
    for (let i = 0; i < 22; i++) {
      const onPier = i >= 18;
      const px = onPier ? ((i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 0.8)) : -186 + ((i * 47) % 372);
      const pz = onPier ? 242 + (i - 18) * 16 : COAST_Z + 5 + ((i * 19) % 56);
      const rig = createCharacterModel(
        beachOutfits[i % beachOutfits.length],
        i % 2 === 0 ? 0xf8fafc : 0x0ea5e9,
        i % 3 === 0 ? 0x8d5524 : i % 3 === 1 ? 0xc68642 : 0xf1c27d,
        i % 4 === 0 ? 0xca8a04 : 0x171412,
        this.textures.contactShadow,
        false,
        undefined,
        this.textures,
      );
      rig.group.position.set(px, this.getGroundHeight(px, pz), pz);
      this.scene.add(rig.group);
      this.peds.push({
        rig,
        x: px,
        z: pz,
        heading: ((i * 1.1) % (Math.PI * 2)) - Math.PI,
        speed: 1.25 + (i % 3) * 0.25,
        health: 50,
        hitReactTimer: 0,
        fleeTimer: 0,
        downed: false,
        respawnTimer: 0,
        walkPhase: i * 0.65,
        zone: 'beach',
      });
    }

    // 18 Harmony Countryside Village Locals (strictly along roadside footpaths)
    const villageXs = [420, 560, 700, 840];
    const villageZs = [-440, -290, -140, 0, 140];
    for (let i = 0; i < 18; i++) {
      const vxBase = villageXs[i % (villageXs.length - 1)];
      const vzBase = villageZs[Math.floor(i / 3) % (villageZs.length - 1)];
      const alongV = 22 + ((i * 23) % 90);
      const vx = i % 2 === 0 ? vxBase + 10.5 : vxBase + alongV;
      const vz = i % 2 === 0 ? vzBase + alongV : vzBase + 10.5;
      const vHeading = i % 2 === 0 ? 0 : Math.PI / 2;
      const rig = createCharacterModel(
        i % 3 === 0 ? 0x78350f : i % 3 === 1 ? 0x3f6212 : 0x991b1b,
        0x1e293b,
        i % 2 === 0 ? 0xd8a37e : 0xc68642,
        0x292524,
        this.textures.contactShadow,
        false,
        undefined,
        this.textures,
      );
      rig.group.position.set(vx, this.getGroundHeight(vx, vz), vz);
      this.scene.add(rig.group);
      this.peds.push({
        rig,
        x: vx,
        z: vz,
        heading: vHeading,
        speed: 1.55 + (i % 3) * 0.25,
        health: 50,
        hitReactTimer: 0,
        fleeTimer: 0,
        downed: false,
        respawnTimer: 0,
        walkPhase: i * 0.9,
        zone: 'village',
      });
    }

    // Mountain Trail Off-Road Vehicles & Overlook Bikes
    const mountainVehicles: Array<[VehicleKind, number, number, number, number]> = [
      ['bodhi', 140, -1066, 0, 0xb91c1c],
      ['bati', 136, -1060, 0.4, 0xf97316],
      ['land_rover_defender', 1120, -148, 0, 0x3f6212],
      ['toyota_hilux', -620, -535, Math.PI / 2, 0xeab308],
    ];
    mountainVehicles.forEach(([kind, vx, vz, vHeading, vColor]) => {
      this.spawnVehicle(kind, vx, vz, vHeading, vColor, false, false);
    });

    this.spawnWildlife();
    this.spawnBirds();

    this.loadSavedProgress();
    this.applyGraphicsQuality();
    this.audio.setRadioEnabled(this.radioEnabled);
    this.audio.setStation(RADIO_STATIONS[this.radioIdx]);
    this.updateDistanceCulling(this.player.x, this.player.z);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHud();
    this.clock.start();
    this.scheduleNextFrame();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  };

  private handleContextRestored = () => {
    this.scheduleNextFrame();
  };

  private spawnVehicle(
    kind: VehicleKind,
    x: number,
    z: number,
    heading: number,
    color: number,
    isTraffic: boolean,
    isPolice: boolean,
    overrideY?: number,
  ): VehicleEntity {
    const rig = createVehicleModel(kind, color, this.textures, this.isSoftwareGl);
    const spawnY = overrideY ?? getWorldGroundHeight(x, z, false);
    rig.group.rotation.order = 'YXZ';
    rig.group.position.set(x, spawnY, z);
    rig.group.rotation.y = heading;
    this.scene.add(rig.group);

    const entity: VehicleEntity = {
      id: this.nextVehicleId++,
      kind,
      rig,
      x,
      y: spawnY,
      z,
      vy: 0,
      heading,
      turretYaw: 0,
      cannonRecoil: 0,
      speed: 0,
      vx: 0,
      vz: 0,
      steerAngle: 0,
      roll: 0,
      pitch: 0,
      suspY: 0,
      suspVel: 0,
      prevGroundY: spawnY,
      skidDistAccum: 0,
      headlightsOn: this.timeOfDay !== 'day',
      health: 100,
      isTraffic,
      isPolice,
      airborneTime: 0,
      onGround: true,
    };

    if (kind === 'bati' && isTraffic) {
      const rider = createCharacterModel(
        0x1f2937,
        0x111827,
        0xc68642,
        0x141210,
        this.textures.contactShadow,
        false,
        undefined,
        this.textures,
      );
      this.seatCharacterOnBike(rider, entity);
      entity.trafficRider = rider;
    }

    this.applyVehicleLightState(entity);
    this.vehicles.push(entity);
    return entity;
  }

  private applyVehicleLightState(v: VehicleEntity): void {
    const flash = (v.hornFlashTimer ?? 0) > 0;
    const lightsActive = v.headlightsOn || flash;
    const beamOpacity =
      !lightsActive
        ? 0.0
        : this.timeOfDay === 'night'
          ? 0.36
          : this.timeOfDay === 'sunset'
            ? 0.16
            : 0.09;
    v.rig.headLights.emissiveIntensity = flash
      ? 4.0
      : !lightsActive
        ? 0.25
        : this.timeOfDay === 'night'
          ? 3.4
          : this.timeOfDay === 'sunset'
            ? 2.4
            : 2.1;
    if (v.rig.headlightBeams) {
      for (const beam of v.rig.headlightBeams) {
        beam.visible = lightsActive;
        (beam.material as THREE.MeshBasicMaterial).opacity = beamOpacity;
      }
    }
  }

  private addSkidMark(
    x: number,
    y: number,
    z: number,
    angle: number,
    widthScale = 1,
    lengthScale = 1,
  ): void {
    this.skidDummy.position.set(x, y + 0.032, z);
    this.skidDummy.rotation.set(0, angle, 0);
    this.skidDummy.scale.set(widthScale, 1, lengthScale);
    this.skidDummy.updateMatrix();
    this.skidMesh.setMatrixAt(this.skidHead, this.skidDummy.matrix);
    this.skidMesh.instanceMatrix.needsUpdate = true;
    this.skidHead = (this.skidHead + 1) % this.maxSkidMarks;
  }

  private seatCharacterOnBike(rig: CharacterRig, v: VehicleEntity): void {
    v.rig.bodyPivot.add(rig.group);
    rig.group.visible = true;
    rig.shadow.visible = false;
    rig.group.position.set(0, 0.14, -0.34);
    rig.group.rotation.set(0.22, 0, 0);
    rig.pelvisGroup.position.set(0, 0.89, 0);
    rig.pelvisGroup.rotation.set(0, 0, 0);
    rig.torsoGroup.rotation.set(0.18, 0, 0);
    rig.headGroup.rotation.set(-0.18, 0, 0);
    rig.leftLeg.rotation.set(-1.12, 0.16, -0.22);
    rig.rightLeg.rotation.set(-1.12, -0.16, 0.22);
    rig.leftKnee.rotation.set(1.22, 0, 0);
    rig.rightKnee.rotation.set(1.22, 0, 0);
    rig.leftAnkle.rotation.set(-0.2, 0, 0);
    rig.rightAnkle.rotation.set(-0.2, 0, 0);
    rig.leftArm.rotation.set(-0.92, 0, 0.14);
    rig.rightArm.rotation.set(-0.92, 0, -0.14);
    rig.leftElbow.rotation.set(-0.42, 0, 0);
    rig.rightElbow.rotation.set(-0.42, 0, 0);
    rig.weaponGroup.visible = false;
  }

  private unseatCharacter(rig: CharacterRig): void {
    this.scene.add(rig.group);
    rig.shadow.visible = true;
    rig.group.rotation.set(0, 0, 0);
    rig.pelvisGroup.position.set(0, 0.89, 0);
    rig.pelvisGroup.rotation.set(0, 0, 0);
    rig.torsoGroup.rotation.set(0, 0, 0);
    rig.headGroup.rotation.set(0, 0, 0);
    rig.leftLeg.rotation.set(0, 0, 0);
    rig.rightLeg.rotation.set(0, 0, 0);
    rig.leftKnee.rotation.set(0, 0, 0);
    rig.rightKnee.rotation.set(0, 0, 0);
    rig.leftAnkle.rotation.set(0, 0, 0);
    rig.rightAnkle.rotation.set(0, 0, 0);
    rig.leftArm.rotation.set(0, 0, 0);
    rig.rightArm.rotation.set(0, 0, 0);
    rig.leftElbow.rotation.set(0, 0, 0);
    rig.rightElbow.rotation.set(0, 0, 0);
  }

  public spawnPlayerVehicle(kind: VehicleKind): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    const heading = this.activeVehicle ? this.activeVehicle.heading : p.heading;
    const spec = VEHICLE_SPECS[kind];
    const distAhead = spec.isPlane ? 16.0 : 6.5;
    let spawnX = THREE.MathUtils.clamp(px + Math.sin(heading) * distAhead, -CITY_LIMIT + 35, CITY_LIMIT - 35);
    let spawnZ: number;
    let overrideY: number | undefined;
    if (spec.isBoat) {
      if (spawnX < -280 && pz < 740) spawnX = -240;
      spawnZ = THREE.MathUtils.clamp(Math.max(WATER_EDGE_Z + 12, pz + 10), WATER_EDGE_Z + 12, OCEAN_END_Z - 35);
      overrideY = -0.26;
    } else {
      const maxLandZ = spawnX <= -290 ? 732 : BEACH_END_Z - 14;
      spawnZ = THREE.MathUtils.clamp(pz + Math.cos(heading) * distAhead, NORTH_LIMIT + 20, maxLandZ);
      if (spec.isPlane) overrideY = getWorldGroundHeight(spawnX, spawnZ, false) + 0.06;
    }
    this.spawnVehicle(kind, spawnX, spawnZ, heading, spec.defaultColor, false, kind === 'police', overrideY);
    if (!this.unlockedVehicles.has(kind)) {
      this.unlockedVehicles.add(kind);
      this.saveGameProgress(true);
    }
    this.audio.unlock();
    this.audio.playChime('cheat');
    this.showBanner('MECHANIC DELIVERY', `${spec.label} delivered nearby`);
    this.emitHud();
  }

  public toggleSpecialAbility(): void {
    if (!this.started || this.wasted) return;
    if (this.specialActive) {
      this.specialActive = false;
    } else if (this.player.specialCharge >= 15) {
      this.specialActive = true;
      this.audio.playChime('cheat');
      this.showBanner(
        PROTAGONISTS[this.activeId].specialName.toUpperCase(),
        `${PROTAGONISTS[this.activeId].name}'s Special Ability Active`,
      );
    }
    this.emitHud();
  }

  public startGame(): void {
    this.started = true;
    this.audio.unlock();
    this.audio.setStation(RADIO_STATIONS[this.radioIdx]);
    this.showBanner(
      `${PROTAGONISTS[this.activeId].fullName.toUpperCase()}`,
      `Home: ${PROTAGONISTS[this.activeId].homeName} · Tab Weapon Wheel · X Special`,
    );
    this.emitHud();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  public switchProtagonist(id: ProtagonistId): void {
    if (id === this.activeId || this.wasted) return;
    const fromX = this.activeVehicle ? this.activeVehicle.x : this.player.x;
    const fromZ = this.activeVehicle ? this.activeVehicle.z : this.player.z;
    this.specialActive = false;
    this.isAiming = false;
    if (this.activeVehicle) {
      this.tryEnterOrExitVehicle();
    }
    this.activeId = id;
    const p = this.player;
    this.camYaw = p.heading;
    if (this.started) {
      this.switchAnim = {
        timer: 0,
        duration: 1.32,
        fromX,
        fromZ,
        toX: p.x,
        toZ: p.z,
      };
      this.audio.playChime('switch');
    } else {
      this.camPosCurrent.set(p.x, p.y + 42, p.z + 25);
      this.audio.playChime('cheat');
    }
    this.showBanner(PROTAGONISTS[id].fullName.toUpperCase(), PROTAGONISTS[id].specialDesc);
    this.emitHud();
  }

  public setWaypoint(x: number, z: number): void {
    this.waypoint = { x, z };
    this.world.waypointMesh.position.set(x, getWorldGroundHeight(x, z, false), z);
    this.world.waypointMesh.visible = true;
    this.emitHud();
  }

  public clearWaypoint(): void {
    this.waypoint = null;
    this.world.waypointMesh.visible = false;
    this.emitHud();
  }

  public teleportTo(x: number, z: number): void {
    let tx = x;
    let tz = z;
    const rad = this.activeVehicle ? VEHICLE_SPECS[this.activeVehicle.kind].halfWidth + 0.5 : 0.7;
    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (b.height > 1.5) {
        const res = this.resolveCircleRect(tx, tz, rad, b);
        if (res.hit) {
          tx = res.x;
          tz = res.z;
        }
      }
    }

    if (this.activeVehicle) {
      this.activeVehicle.x = tx;
      this.activeVehicle.z = tz;
      this.activeVehicle.y = this.getVehicleGroundHeight(tx, tz) + 0.4;
      this.activeVehicle.vy = 0;
      this.activeVehicle.speed = 0;
    } else {
      this.player.x = tx;
      this.player.z = tz;
      this.player.y = this.getGroundHeight(tx, tz) + 0.35;
      this.player.vy = 0;
    }
    this.emitHud();
  }

  public setTimeOfDay(tod: TimeOfDay): void {
    this.timeOfDay = tod;
    this.applyTimeOfDay(tod);
    this.emitHud();
  }

  public cycleCamera(): void {
    const order: CameraMode[] = ['chase', 'far', 'hood'];
    this.cameraMode = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.emitHud();
  }

  private getMaxPixelRatio(): number {
    if (this.isSoftwareGl || this.graphicsQuality === 'low') return 1;
    if (this.graphicsQuality === 'medium') return Math.min(window.devicePixelRatio, 1.25);
    return Math.min(window.devicePixelRatio, 2);
  }

  private applyGraphicsQuality(): void {
    const effective: GraphicsQuality = this.isSoftwareGl ? 'low' : this.graphicsQuality;
    const enableShadows = effective !== 'low';
    const targetShadowSize = effective === 'high' ? 2048 : 1024;

    this.renderer.shadowMap.enabled = enableShadows;
    this.sunLight.castShadow = enableShadows;
    if (
      enableShadows &&
      (this.sunLight.shadow.mapSize.width !== targetShadowSize ||
        this.sunLight.shadow.mapSize.height !== targetShadowSize)
    ) {
      this.sunLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }
    this.renderer.shadowMap.needsUpdate = true;

    if (effective === 'high' && !this.isSoftwareGl && !this.composer) {
      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;
      const pr = this.getMaxPixelRatio();
      this.composer = new EffectComposer(this.renderer);
      this.composer.setPixelRatio(pr);
      this.composer.setSize(width, height);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.22, 0.38, 0.90);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
      this.filmPass = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D tDiffuse;
          varying vec2 vUv;
          void main() {
            vec4 tex = texture2D(tDiffuse, vUv);
            vec3 col = tex.rgb;
            // Subtle natural S-curve contrast + gentle optical edge vignette
            col = mix(col, smoothstep(0.0, 1.0, col), 0.14);
            vec2 centered = vUv - 0.5;
            float vig = 1.0 - dot(centered, centered) * 0.24;
            col *= clamp(vig, 0.82, 1.0);
            gl_FragColor = vec4(col, tex.a);
          }
        `,
      });
      this.composer.addPass(this.filmPass);
      this.fxaaPass = new ShaderPass(FXAAShader);
      this.fxaaPass.material.uniforms['resolution'].value.set(1 / (width * pr), 1 / (height * pr));
      this.composer.addPass(this.fxaaPass);
    }

    this.onResize();
  }

  public setGraphicsQuality(q: GraphicsQuality): void {
    this.graphicsQuality = q;
    this.applyGraphicsQuality();
    this.saveGameProgress(true);
    this.emitHud();
  }

  public cycleRadio(): void {
    this.radioIdx = (this.radioIdx + 1) % RADIO_STATIONS.length;
    const station = RADIO_STATIONS[this.radioIdx];
    this.radioEnabled = station.bpm > 0;
    this.audio.setRadioEnabled(this.radioEnabled);
    this.audio.setStation(station);
    this.saveGameProgress(true);
    this.emitHud();
  }

  public setRadioStation(idx: number): void {
    if (idx < 0 || idx >= RADIO_STATIONS.length) return;
    this.radioIdx = idx;
    const station = RADIO_STATIONS[this.radioIdx];
    this.radioEnabled = station.bpm > 0;
    this.audio.setRadioEnabled(this.radioEnabled);
    this.audio.setStation(station);
    this.saveGameProgress(true);
    this.emitHud();
  }

  public toggleRadioEnabled(): void {
    this.audio.unlock();
    this.radioEnabled = !this.radioEnabled;
    if (this.radioEnabled && RADIO_STATIONS[this.radioIdx].bpm === 0) {
      this.radioIdx = 1;
      this.audio.setStation(RADIO_STATIONS[this.radioIdx]);
    }
    this.audio.setRadioEnabled(this.radioEnabled);
    this.saveGameProgress(true);
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.muted);
    this.emitHud();
  }

  public setWeapon(w: WeaponKind): void {
    if (!this.unlockedWeapons.has(w)) {
      this.showBanner('WEAPON LOCKED', `Visit Ammu-Nation ($150) or dial TOOLUP to unlock ${WEAPON_SPECS[w].label}`);
      return;
    }
    this.player.weapon = w;
    this.player.rig.setWeaponVisual(w);
    this.saveGameProgress(true);
    this.emitHud();
  }

  public startStreetRace(): void {
    if (this.missionActive) return;
    this.missionActive = true;
    this.missionKind = 'race';
    this.missionTitle = 'Street Race · Los Santos Circuit';
    this.missionObjective = 'Hit all 5 checkpoints before time runs out';
    this.missionStep = 0;
    this.missionTimer = 68;
    this.missionRouteIdx = (this.missionRouteIdx + 1) % MISSION_ROUTES.length;
    const pt = MISSION_ROUTES[this.missionRouteIdx][0];
    this.world.checkpointMesh.position.set(pt.x, this.getGroundHeight(pt.x, pt.z), pt.z);
    this.world.checkpointMesh.visible = true;
    this.world.taxiMarkerMesh.visible = false;
    this.world.getawayMarkerMesh.visible = false;
    this.showBanner('LOS SANTOS STREET CIRCUIT', 'Hit all 5 checkpoints before time runs out!');
    this.emitHud();
  }

  public startTaxiMission(): void {
    if (this.missionActive) return;
    if (!this.activeVehicle || this.activeVehicle.kind === 'buzzard') {
      this.showBanner('TAXI FARE', 'Get in any street vehicle and drive into the cyan marker!');
      return;
    }
    const pickups = [
      { x: 0, z: 140, dropX: -140, dropZ: -70 },
      { x: 140, z: -70, dropX: -70, dropZ: 140 },
      { x: -140, z: 140, dropX: 70, dropZ: -70 },
    ];
    const fare = pickups[this.missionRouteIdx % pickups.length];
    this.missionRouteIdx++;
    this.missionActive = true;
    this.missionKind = 'taxi';
    this.missionTitle = 'Downtown Cab Co. · Taxi Fare';
    this.taxiStage = 'pickup';
    this.taxiDropoff = { x: fare.dropX, z: fare.dropZ };
    this.missionStep = 0;
    this.missionTimer = 55;
    this.missionObjective = 'Pick up passenger at the yellow beacon';
    this.world.checkpointMesh.position.set(
      fare.x,
      this.getGroundHeight(fare.x, fare.z),
      fare.z,
    );
    this.world.checkpointMesh.visible = true;
    this.world.taxiMarkerMesh.visible = false;
    this.world.getawayMarkerMesh.visible = false;
    this.audio.playChime('mission');
    this.showBanner('TAXI FARE ACCEPTED', 'Pick up the passenger at the marker!');
    this.emitHud();
  }

  public startGetawayMission(): void {
    if (this.missionActive) return;
    this.missionActive = true;
    this.missionKind = 'getaway';
    this.missionTitle = 'Vault Heist · Getaway Escape';
    this.missionObjective = 'Escape out of police sight for 15s to lose 3 stars!';
    this.missionStep = 0;
    this.missionTimer = 0;
    this.world.checkpointMesh.visible = false;
    this.world.taxiMarkerMesh.visible = false;
    this.world.getawayMarkerMesh.visible = false;
    if (this.wantedLevel < 3) {
      this.addWantedStars(3 - this.wantedLevel);
    }
    this.audio.playChime('wasted');
    this.showBanner('GETAWAY ESCAPE (3 STARS)', 'Outrun LSPD cruisers and hide for 15 seconds!');
    this.emitHud();
  }

  private saveGameProgress(silent = false): void {
    try {
      const payload = {
        activeId: this.activeId,
        graphicsQuality: this.graphicsQuality,
        radioIdx: this.radioIdx,
        radioEnabled: this.radioEnabled,
        unlockedWeapons: Array.from(this.unlockedWeapons),
        unlockedVehicles: Array.from(this.unlockedVehicles),
        completedStuntJumps: Array.from(this.completedStuntJumps),
        protagonists: {
          michael: {
            cash: this.protagonists.michael.cash,
            health: this.protagonists.michael.health,
            armor: this.protagonists.michael.armor,
            weapon: this.protagonists.michael.weapon,
            ammo: this.protagonists.michael.ammo,
          },
          franklin: {
            cash: this.protagonists.franklin.cash,
            health: this.protagonists.franklin.health,
            armor: this.protagonists.franklin.armor,
            weapon: this.protagonists.franklin.weapon,
            ammo: this.protagonists.franklin.ammo,
          },
          trevor: {
            cash: this.protagonists.trevor.cash,
            health: this.protagonists.trevor.health,
            armor: this.protagonists.trevor.armor,
            weapon: this.protagonists.trevor.weapon,
            ammo: this.protagonists.trevor.ammo,
          },
        },
      };
      window.localStorage.setItem('los_solis_save_v1', JSON.stringify(payload));
      if (!silent) {
        this.audio.playChime('mission');
        this.showBanner('SAFEHOUSE · GAME SAVED', 'Cash, Weapons, Cars & Settings saved');
      }
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  private loadSavedProgress(): void {
    try {
      const raw = window.localStorage.getItem('los_solis_save_v1');
      if (!raw) return;
      const data = JSON.parse(raw) as {
        activeId?: ProtagonistId;
        graphicsQuality?: GraphicsQuality;
        radioIdx?: number;
        radioEnabled?: boolean;
        unlockedWeapons?: WeaponKind[];
        unlockedVehicles?: VehicleKind[];
        completedStuntJumps?: number[];
        protagonists?: Partial<
          Record<
            ProtagonistId,
            { cash?: number; health?: number; armor?: number; weapon?: WeaponKind; ammo?: number }
          >
        >;
      };
      if (data.activeId && this.protagonists[data.activeId]) {
        this.activeId = data.activeId;
      }
      if (
        data.graphicsQuality === 'low' ||
        data.graphicsQuality === 'medium' ||
        data.graphicsQuality === 'high'
      ) {
        this.graphicsQuality = data.graphicsQuality;
      }
      if (typeof data.radioIdx === 'number' && data.radioIdx >= 0 && data.radioIdx < RADIO_STATIONS.length) {
        this.radioIdx = data.radioIdx;
      }
      if (typeof data.radioEnabled === 'boolean') {
        this.radioEnabled = data.radioEnabled;
      }
      if (Array.isArray(data.unlockedWeapons)) {
        data.unlockedWeapons.forEach((w) => {
          if (WEAPON_SPECS[w]) this.unlockedWeapons.add(w);
        });
      }
      if (Array.isArray(data.unlockedVehicles)) {
        data.unlockedVehicles.forEach((vk) => {
          if (VEHICLE_SPECS[vk]) this.unlockedVehicles.add(vk);
        });
      }
      if (Array.isArray(data.completedStuntJumps)) {
        data.completedStuntJumps.forEach((idx) => {
          if (typeof idx === 'number') this.completedStuntJumps.add(idx);
        });
      }
      if (data.protagonists) {
        (['michael', 'franklin', 'trevor'] as ProtagonistId[]).forEach((pid) => {
          const saved = data.protagonists?.[pid];
          const target = this.protagonists[pid];
          if (!saved || !target) return;
          if (typeof saved.cash === 'number') target.cash = Math.max(0, saved.cash);
          if (typeof saved.health === 'number') target.health = THREE.MathUtils.clamp(saved.health, 20, 100);
          if (typeof saved.armor === 'number') target.armor = THREE.MathUtils.clamp(saved.armor, 0, 100);
          if (saved.weapon && WEAPON_SPECS[saved.weapon]) {
            this.unlockedWeapons.add(saved.weapon);
            target.weapon = saved.weapon;
            target.rig.setWeaponVisual(saved.weapon);
          }
          if (typeof saved.ammo === 'number') target.ammo = Math.max(0, saved.ammo);
        });
      }
    } catch {
      // Ignore malformed storage cleanly
    }
  }

  public executeCheat(rawCode: string): { ok: boolean; message: string } {
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    const heading = this.activeVehicle ? this.activeVehicle.heading : p.heading;
    const spawnX = THREE.MathUtils.clamp(px + Math.sin(heading) * 7.5, -CITY_LIMIT + 35, CITY_LIMIT - 35);
    const maxLandZ = spawnX <= -290 ? 732 : BEACH_END_Z - 14;
    const spawnZ = THREE.MathUtils.clamp(pz + Math.cos(heading) * 7.5, NORTH_LIMIT + 20, maxLandZ);

    let msg = '';
    if (code === 'HESOYAM') {
      p.cash += 250000;
      p.health = 100;
      p.armor = 100;
      p.specialCharge = 100;
      msg = 'HESOYAM: +$250,000, Max Health, Armor & Special';
    } else if (code === 'TURTLE') {
      p.health = 100;
      p.armor = 100;
      if (this.activeVehicle) this.activeVehicle.health = 100;
      msg = 'TURTLE: Max Health, Armor & Vehicle Repair';
    } else if (code === 'PAINKILLER') {
      this.godMode = !this.godMode;
      msg = `PAINKILLER: Invincibility ${this.godMode ? 'ON' : 'OFF'}`;
    } else if (code === 'TOOLUP') {
      (['fists', 'pistol', 'smg', 'shotgun', 'carbine', 'sniper', 'rpg', 'grenade'] as WeaponKind[]).forEach(
        (w) => this.unlockedWeapons.add(w),
      );
      p.ammo = 999;
      p.weapon = 'rpg';
      p.rig.setWeaponVisual('rpg');
      msg = 'TOOLUP: Full Arsenal & 999 Ammo Unlocked';
    } else if (code === 'LAWYERUP') {
      this.wantedLevel = Math.max(0, this.wantedLevel - 1);
      if (this.wantedLevel === 0) {
        this.wantedEvading = false;
        this.crimeShotCount = 0;
      }
      msg = 'LAWYERUP: Wanted Level Decreased';
    } else if (code === 'FUGITIVE') {
      this.addWantedStars(1);
      msg = 'FUGITIVE: Wanted Level Increased';
    } else if (code === 'RAPIDGT') {
      this.spawnVehicle('adder', spawnX, spawnZ, heading, 0xe63946, false, false);
      msg = 'RAPIDGT: Spawned Truffade Adder Supercar';
    } else if (code === 'COMET') {
      this.spawnVehicle('zentorno', spawnX, spawnZ, heading, 0xf97316, false, false);
      msg = 'COMET: Spawned Pegassi Zentorno Supercar';
    } else if (code === 'TURISMO') {
      this.spawnVehicle('turismo', spawnX, spawnZ, heading, 0xdc2626, false, false);
      msg = 'TURISMO: Spawned Grotti Turismo R Supercar';
    } else if (code === 'RHINO' || code === 'AIWPRTON') {
      this.spawnVehicle('rhino', spawnX, spawnZ, heading, 0x4b5338, false, false);
      msg = `${code}: Spawned Heavy Rhino Battle Tank`;
    } else if (code === 'BUZZOFF') {
      this.spawnVehicle('buzzard', spawnX, spawnZ, heading, 0x1e293b, false, false);
      msg = 'BUZZOFF: Spawned Nagasaki Buzzard Helicopter';
    } else if (code === 'LAZER' || code === 'FIGHTER') {
      const planeX = THREE.MathUtils.clamp(px + Math.sin(heading) * 14, -CITY_LIMIT + 40, CITY_LIMIT - 40);
      const planeZ = THREE.MathUtils.clamp(pz + Math.cos(heading) * 14, NORTH_LIMIT + 25, planeX <= -290 ? 730 : BEACH_END_Z - 14);
      this.spawnVehicle('fighter_jet', planeX, planeZ, heading, 0x64748b, false, false);
      msg = `${code}: Spawned P-996 Lazer Fighter Jet`;
    } else if (code === 'LUXOR' || code === 'PRIVATEJET') {
      const planeX = THREE.MathUtils.clamp(px + Math.sin(heading) * 14, -CITY_LIMIT + 40, CITY_LIMIT - 40);
      const planeZ = THREE.MathUtils.clamp(pz + Math.cos(heading) * 14, NORTH_LIMIT + 25, planeX <= -290 ? 730 : BEACH_END_Z - 14);
      this.spawnVehicle('private_jet', planeX, planeZ, heading, 0xf1f5f9, false, false);
      msg = `${code}: Spawned Buckingham Luxor Private Jet`;
    } else if (code === 'AIRLINER' || code === 'FLYUS') {
      const planeX = THREE.MathUtils.clamp(px + Math.sin(heading) * 18, -CITY_LIMIT + 40, CITY_LIMIT - 40);
      const planeZ = THREE.MathUtils.clamp(pz + Math.cos(heading) * 18, NORTH_LIMIT + 25, planeX <= -290 ? 730 : BEACH_END_Z - 14);
      this.spawnVehicle('airliner', planeX, planeZ, heading, 0xf8fafc, false, false);
      msg = `${code}: Spawned FlyUS 747 Jetliner`;
    } else if (code === 'SPEEDER' || code === 'BOAT') {
      const bx = spawnX < -280 ? -240 : spawnX;
      const bz = THREE.MathUtils.clamp(Math.max(WATER_EDGE_Z + 12, pz + 10), WATER_EDGE_Z + 12, OCEAN_END_Z - 35);
      this.spawnVehicle('speedboat', bx, bz, Math.PI, 0xef4444, false, false, -0.26);
      msg = `${code}: Spawned Shitzu Jetmax Speedboat`;
    } else if (code === 'SEASHARK' || code === 'JETSKI') {
      const bx = spawnX < -280 ? -240 : spawnX;
      const bz = THREE.MathUtils.clamp(Math.max(WATER_EDGE_Z + 12, pz + 10), WATER_EDGE_Z + 12, OCEAN_END_Z - 35);
      this.spawnVehicle('jetski', bx, bz, Math.PI, 0x06b6d4, false, false, -0.26);
      msg = `${code}: Spawned Speedophile Seashark Water Bike`;
    } else if (code === 'BANDIT' || code === 'TRASHED') {
      this.spawnVehicle('bati', spawnX, spawnZ, heading, 0x22c55e, false, false);
      msg = `${code}: Spawned Pegassi Bati 801 Sportbike`;
    } else if (code === 'INCENDIARY') {
      this.explosiveBullets = !this.explosiveBullets;
      msg = `INCENDIARY: Explosive Ammo ${this.explosiveBullets ? 'ON' : 'OFF'}`;
    } else if (code === 'SLOWMO') {
      this.slowMo = !this.slowMo;
      msg = `SLOWMO: Cinematic Slow Motion ${this.slowMo ? 'ON' : 'OFF'}`;
    } else if (code === 'SKYFALL') {
      if (this.activeVehicle) this.tryEnterOrExitVehicle();
      p.y = 115;
      p.vy = -2;
      msg = 'SKYFALL: Dropping above Los Santos!';
    } else if (code === 'MAKEITRAIN') {
      const order: TimeOfDay[] = ['day', 'sunset', 'night'];
      const next = order[(order.indexOf(this.timeOfDay) + 1) % order.length];
      this.setTimeOfDay(next);
      msg = `MAKEITRAIN: Sky shifted to ${next.toUpperCase()}`;
    } else {
      const realCheatMap: Record<string, VehicleKind> = {
        F1: 'mclaren_f1',
        MCLAREN: 'mclaren_f1',
        MCLARENF1: 'mclaren_f1',
        F40: 'ferrari_f40',
        FERRARIF40: 'ferrari_f40',
        VEYRON: 'bugatti_veyron',
        BUGATTI: 'bugatti_veyron',
        BUGATTIVEYRON: 'bugatti_veyron',
        MIURA: 'lamborghini_miura',
        LAMBORGHINIMIURA: 'lamborghini_miura',
        COUNTACH: 'lamborghini_countach',
        LAMBORGHINICOUNTACH: 'lamborghini_countach',
        '959': 'porsche_959',
        PORSCHE959: 'porsche_959',
        CARRERAGT: 'porsche_carrera_gt',
        PORSCHECARRERAGT: 'porsche_carrera_gt',
        ZONDA: 'pagani_zonda',
        PAGANIZONDA: 'pagani_zonda',
        '911': 'porsche_911',
        PORSCHE911: 'porsche_911',
        ETYPE: 'jaguar_etype',
        JAGUARETYPE: 'jaguar_etype',
        '300SL': 'mercedes_300sl',
        GULLWING: 'mercedes_300sl',
        MERCEDES300SL: 'mercedes_300sl',
        '250GTO': 'ferrari_250gto',
        FERRARI250GTO: 'ferrari_250gto',
        GT40: 'ford_gt40',
        FORDGT40: 'ford_gt40',
        COBRA: 'shelby_cobra',
        COBRA427: 'shelby_cobra',
        SHELBYCOBRA: 'shelby_cobra',
        CORVETTE: 'corvette',
        VETTE: 'corvette',
        MUSTANG: 'mustang',
        NSX: 'nsx',
        HONDANSX: 'nsx',
        ACURANSX: 'nsx',
        SKYLINE: 'skyline_r34',
        R34: 'skyline_r34',
        GTR: 'skyline_r34',
        SUPRA: 'supra_mk4',
        SUPRAMK4: 'supra_mk4',
        E30: 'bmw_m3_e30',
        BMWM3: 'bmw_m3_e30',
        BMWM3E30: 'bmw_m3_e30',
        MIATA: 'mx5_miata',
        MX5: 'mx5_miata',
        MX5MIATA: 'mx5_miata',
        QUATTRO: 'audi_quattro',
        AUDIQUATTRO: 'audi_quattro',
        DB5: 'aston_db5',
        ASTONDB5: 'aston_db5',
        MOTORWAGEN: 'benz_motorwagen',
        BENZ: 'benz_motorwagen',
        '1886': 'benz_motorwagen',
        MODELT: 'ford_model_t',
        FORDMODELT: 'ford_model_t',
        BEETLE: 'vw_beetle',
        VWBEETLE: 'vw_beetle',
        MINI: 'bmc_mini',
        BMCMINI: 'bmc_mini',
        COROLLA: 'toyota_corolla',
        AE86: 'toyota_corolla',
        TRUENO: 'toyota_corolla',
        DEFENDER: 'land_rover_defender',
        LANDROVER: 'land_rover_defender',
        HILUX: 'toyota_hilux',
        TOYOTAHILUX: 'toyota_hilux',
      };
      const matchedKind = realCheatMap[code];
      if (!matchedKind) {
        return { ok: false, message: `Unknown code "${code}"` };
      }
      const spec = VEHICLE_SPECS[matchedKind];
      this.spawnVehicle(matchedKind, spawnX, spawnZ, heading, spec.defaultColor, false, false);
      msg = `${code}: Spawned ${spec.label}`;
    }

    this.audio.unlock();
    this.audio.playChime('cheat');
    this.showBanner('CHEAT ACTIVATED', msg);
    this.saveGameProgress(true);
    this.emitHud();
    return { ok: true, message: msg };
  }

  public setVirtualInput(
    input: Partial<{
      joyX: number;
      joyY: number;
      pedalY: number;
      moveX: number;
      moveY: number;
      sprint: boolean;
      handbrake: boolean;
      firing: boolean;
    }>,
  ): void {
    if (typeof input.joyX === 'number') this.virtualInput.joyX = input.joyX;
    if (typeof input.joyY === 'number') this.virtualInput.joyY = input.joyY;
    if (typeof input.moveX === 'number') this.virtualInput.joyX = input.moveX;
    if (typeof input.moveY === 'number') this.virtualInput.joyY = input.moveY;
    if (typeof input.pedalY === 'number') this.virtualInput.pedalY = input.pedalY;
    if (typeof input.sprint === 'boolean') this.virtualInput.sprint = input.sprint;
    if (typeof input.handbrake === 'boolean') this.virtualInput.handbrake = input.handbrake;
    if (typeof input.firing === 'boolean') {
      this.virtualInput.firing = input.firing;
      if (input.firing) {
        this.audio.unlock();
        this.tryFireWeapon();
      }
    }
  }

  public triggerAction(
    action: 'enterExit' | 'fire' | 'jump' | 'service' | 'special' | 'horn' | 'headlights',
  ): void {
    this.audio.unlock();
    if (action === 'enterExit') this.tryEnterOrExitVehicle();
    if (action === 'fire') this.tryFireWeapon();
    if (action === 'jump') this.tryJump();
    if (action === 'service') this.tryNearbyService();
    if (action === 'special') this.toggleSpecialAbility();
    if (action === 'horn') this.honkPlayerVehicle();
    if (action === 'headlights') this.togglePlayerHeadlights();
  }

  private honkPlayerVehicle(): void {
    if (!this.activeVehicle || this.wasted) return;
    this.activeVehicle.hornFlashTimer = 0.22;
    this.applyVehicleLightState(this.activeVehicle);
    this.audio.playHorn(0.28, 1.0, false);
  }

  private togglePlayerHeadlights(): void {
    if (!this.activeVehicle || this.wasted) return;
    this.activeVehicle.headlightsOn = !this.activeVehicle.headlightsOn;
    this.applyVehicleLightState(this.activeVehicle);
    this.emitHud();
  }

  private triggerPayNSpray(): void {
    if (!this.activeVehicle) return;
    const p = this.player;
    const fee = Math.min(100, p.cash);
    p.cash -= fee;
    this.activeVehicle.health = 100;
    const newColor = CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)];
    this.activeVehicle.rig.paintMaterials.forEach((m) => m.color.setHex(newColor));
    if (this.wantedLevel > 0) {
      this.clearWantedLevel();
    }
    this.serviceCooldown = 4.5;
    this.saveGameProgress(true);
    this.audio.playChime('mission');
    this.showBanner(
      "PAY 'N' SPRAY",
      fee > 0
        ? `Repaired, Repainted & Wanted Cleared (-$${fee})`
        : 'Repaired, Repainted & Wanted Cleared!',
    );
  }

  private triggerWeaponShop(): void {
    const p = this.player;
    const cost = p.cash >= 150 ? 150 : 0;
    p.cash -= cost;
    p.ammo = Math.min(999, p.ammo + 250);
    p.armor = 100;
    (['shotgun', 'carbine', 'sniper', 'rpg', 'grenade'] as WeaponKind[]).forEach((w) =>
      this.unlockedWeapons.add(w),
    );
    this.serviceCooldown = 4.0;
    this.saveGameProgress(true);
    this.audio.playChime('cash');
    this.showBanner(
      'AMMU-NATION',
      cost > 0
        ? 'All 8 Weapons Unlocked + 250 Ammo & Armor (-$150)'
        : 'All 8 Weapons Unlocked + 250 Ammo & Armor!',
    );
  }

  private triggerSafehouseSave(name: string): void {
    const p = this.player;
    p.health = 100;
    if (this.wantedLevel > 0 && this.wantedEvading) {
      this.clearWantedLevel();
    }
    this.serviceCooldown = 5.0;
    this.saveGameProgress(false);
    this.showBanner(name.toUpperCase(), 'Health Restored & Progress Saved!');
  }

  private triggerClothesShop(): void {
    const p = this.player;
    const cost = p.cash >= 75 ? 75 : 0;
    p.cash -= cost;
    this.outfitIndex = (this.outfitIndex + 1) % 6;
    const outfits: Array<[number, number, number, string]> = [
      [0x1e293b, 0x0f172a, 0x111111, 'Tailored Charcoal Suit'],
      [0xdc2626, 0x1f2937, 0xf8fafc, 'Crimson Street Jacket'],
      [0x16a34a, 0x1e293b, 0x111111, 'Grove Emerald Bomber'],
      [0xf8fafc, 0x334155, 0x0f172a, 'Vinewood White Blazer'],
      [0xf59e0b, 0x18181b, 0x1c1917, 'Gold & Black Tracksuit'],
      [0x2563eb, 0x451a03, 0x292524, 'Pacific Denim Casual'],
    ];
    const [jHex, pHex, sHex, label] = outfits[this.outfitIndex];
    p.rig.setOutfit(jHex, pHex, sHex);
    this.serviceCooldown = 3.5;
    this.saveGameProgress(true);
    this.audio.playChime('cash');
    this.showBanner('BINCO CLOTHES SHOP', `${label} equipped${cost > 0 ? ` (-$${cost})` : ''}`);
  }

  private triggerBarberShop(): void {
    const p = this.player;
    const cost = p.cash >= 40 ? 40 : 0;
    p.cash -= cost;
    this.hairIndex = (this.hairIndex + 1) % 5;
    const hairOpts: Array<[number, number, string]> = [
      [0, 0x171412, 'Classic Taper'],
      [1, 0x111111, 'High Top Fade'],
      [2, 0x4a3121, 'Vinewood Slick Back'],
      [3, 0xca8a04, 'Platinum Bleached Crop'],
      [0, 0x7c2d12, 'Auburn Executive Cut'],
    ];
    const [styleIdx, hairHex, label] = hairOpts[this.hairIndex];
    p.rig.setHairStyle(styleIdx, hairHex);
    this.serviceCooldown = 3.5;
    this.saveGameProgress(true);
    this.audio.playChime('cash');
    this.showBanner("HERR KUTZ BARBER", `${label} styled${cost > 0 ? ` (-$${cost})` : ''}`);
  }

  private triggerPoliceStation(): void {
    const p = this.player;
    const cost = p.cash >= 100 ? 100 : 0;
    p.cash -= cost;
    p.armor = 100;
    p.health = 100;
    if (this.wantedLevel > 0) this.clearWantedLevel();
    this.serviceCooldown = 4.5;
    this.saveGameProgress(true);
    this.audio.playChime('mission');
    this.showBanner(
      'MISSION ROW POLICE STATION',
      `Wanted Cleared & Kevlar Restored${cost > 0 ? ` (-$${cost})` : ''}`,
    );
  }

  private triggerMazeBankElevator(toRoof: boolean): void {
    const p = this.player;
    if (this.activeVehicle) this.tryEnterOrExitVehicle();
    if (toRoof) {
      p.x = this.world.mazeBankRoofPos.x + 12;
      p.z = this.world.mazeBankRoofPos.z;
      p.y = this.world.mazeBankRoofPos.y;
      p.vy = 0;
      this.serviceCooldown = 3.0;
      this.audio.playChime('mission');
      this.showBanner('MAZE BANK ROOFTOP HELIPAD', '225m Summit · Buzzard Attack Helicopter Ready');
    } else {
      p.x = this.world.mazeBankLobbyPos.x;
      p.z = this.world.mazeBankLobbyPos.z + 6;
      p.y = this.getGroundHeight(p.x, p.z);
      p.vy = 0;
      this.serviceCooldown = 3.0;
      this.audio.playChime('cash');
      this.showBanner('MAZE BANK PLAZA', 'Returned to Street Level');
    }
    p.rig.group.position.set(p.x, p.y, p.z);
  }

  private tryNearbyService(): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    const py = this.activeVehicle ? this.activeVehicle.y : p.y;

    if (
      this.activeVehicle &&
      Math.hypot(px - this.world.lsCustomsPos.x, pz - this.world.lsCustomsPos.z) < 9
    ) {
      this.triggerPayNSpray();
      return;
    }

    if (Math.hypot(px - this.world.ammuNationPos.x, pz - this.world.ammuNationPos.z) < 8) {
      this.triggerWeaponShop();
      return;
    }

    if (!this.activeVehicle && Math.hypot(px - this.world.clothesShopPos.x, pz - this.world.clothesShopPos.z) < 7) {
      this.triggerClothesShop();
      return;
    }

    if (!this.activeVehicle && Math.hypot(px - this.world.barberShopPos.x, pz - this.world.barberShopPos.z) < 7) {
      this.triggerBarberShop();
      return;
    }

    if (Math.hypot(px - this.world.policeStationPos.x, pz - this.world.policeStationPos.z) < 8) {
      this.triggerPoliceStation();
      return;
    }

    if (
      py < 15 &&
      Math.hypot(px - this.world.mazeBankLobbyPos.x, pz - this.world.mazeBankLobbyPos.z) < 7.5
    ) {
      this.triggerMazeBankElevator(true);
      return;
    }

    if (
      py > 180 &&
      Math.hypot(px - (this.world.mazeBankRoofPos.x + 12), pz - this.world.mazeBankRoofPos.z) < 7.0
    ) {
      this.triggerMazeBankElevator(false);
      return;
    }

    for (const sh of this.world.safehousePositions) {
      if (Math.hypot(px - sh.x, pz - sh.z) < 6.5) {
        this.triggerSafehouseSave(sh.name);
        return;
      }
    }
  }

  private applyTimeOfDay(tod: TimeOfDay): void {
    if (tod === 'day') {
      const fogHex = 0x86b3dc;
      this.scene.background = new THREE.Color(fogHex);
      this.fog.color.setHex(fogHex);
      this.fog.density = 0.00072;
      this.sunLight.color.setHex(0xfff3de);
      this.sunLight.intensity = 2.12;
      this.fillLight.color.setHex(0x88bae8);
      this.fillLight.intensity = 0.46;
      this.hemiLight.color.setHex(0x90c4f0);
      this.hemiLight.groundColor.setHex(0x3a3228);
      this.hemiLight.intensity = 0.46;
      this.scene.environmentIntensity = 0.96;
      this.renderer.toneMappingExposure = 0.96;

      this.world.skyUniforms.uTopColor.value.setHex(0x144f94);
      this.world.skyUniforms.uHorizonColor.value.setHex(0x94c1eb);
      this.world.skyUniforms.uSunColor.value.setHex(0xfff1cc);
      this.world.skyUniforms.uSunDir.value.set(0.42, 0.72, 0.35).normalize();
      this.world.skyUniforms.uNightMix.value = 0.0;
      this.world.oceanUniforms.uDeepColor.value.setHex(0x063d5c);
      this.world.oceanUniforms.uShallowColor.value.setHex(0x137ea6);
      this.world.oceanUniforms.uSunColor.value.setHex(0xfff1cc);
      this.world.oceanUniforms.uSunDir.value.copy(this.world.skyUniforms.uSunDir.value);
    } else if (tod === 'sunset') {
      const fogHex = 0xc0764e;
      this.scene.background = new THREE.Color(fogHex);
      this.fog.color.setHex(fogHex);
      this.fog.density = 0.00095;
      this.sunLight.color.setHex(0xffae60);
      this.sunLight.intensity = 1.92;
      this.fillLight.color.setHex(0x6d89b8);
      this.fillLight.intensity = 0.38;
      this.hemiLight.color.setHex(0xd9926b);
      this.hemiLight.groundColor.setHex(0x261f28);
      this.hemiLight.intensity = 0.42;
      this.scene.environmentIntensity = 0.88;
      this.renderer.toneMappingExposure = 0.94;

      this.world.skyUniforms.uTopColor.value.setHex(0x15284c);
      this.world.skyUniforms.uHorizonColor.value.setHex(0xdc7a49);
      this.world.skyUniforms.uSunColor.value.setHex(0xffc67c);
      this.world.skyUniforms.uSunDir.value.set(-0.74, 0.26, 0.56).normalize();
      this.world.skyUniforms.uNightMix.value = 0.0;
      this.world.oceanUniforms.uDeepColor.value.setHex(0x07324b);
      this.world.oceanUniforms.uShallowColor.value.setHex(0x15678a);
      this.world.oceanUniforms.uSunColor.value.setHex(0xffc070);
      this.world.oceanUniforms.uSunDir.value.copy(this.world.skyUniforms.uSunDir.value);
    } else {
      const fogHex = 0x070d1a;
      this.scene.background = new THREE.Color(fogHex);
      this.fog.color.setHex(fogHex);
      this.fog.density = 0.00145;
      this.sunLight.color.setHex(0x88b3e6);
      this.sunLight.intensity = 0.64;
      this.fillLight.color.setHex(0x263959);
      this.fillLight.intensity = 0.24;
      this.hemiLight.color.setHex(0x243b61);
      this.hemiLight.groundColor.setHex(0x10141c);
      this.hemiLight.intensity = 0.32;
      this.scene.environmentIntensity = 0.58;
      this.renderer.toneMappingExposure = 0.98;

      this.world.skyUniforms.uTopColor.value.setHex(0x030710);
      this.world.skyUniforms.uHorizonColor.value.setHex(0x101d38);
      this.world.skyUniforms.uSunColor.value.setHex(0xc2dcff);
      this.world.skyUniforms.uSunDir.value.set(-0.45, 0.62, -0.55).normalize();
      this.world.skyUniforms.uNightMix.value = 1.0;
      this.world.oceanUniforms.uDeepColor.value.setHex(0x031424);
      this.world.oceanUniforms.uShallowColor.value.setHex(0x08304a);
      this.world.oceanUniforms.uSunColor.value.setHex(0x88b6eb);
      this.world.oceanUniforms.uSunDir.value.copy(this.world.skyUniforms.uSunDir.value);
    }
    for (const v of this.vehicles) {
      v.headlightsOn = tod !== 'day';
      this.applyVehicleLightState(v);
    }
    this.updateEnvironmentReflection(tod);
  }

  private updateEnvironmentReflection(tod: TimeOfDay): void {
    if (!this.pmremGenerator) return;
    const envScene = new THREE.Scene();

    const domeGeo = new THREE.SphereGeometry(20, 28, 18);
    const pos = domeGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const topC = new THREE.Color(tod === 'day' ? 0x2268b8 : tod === 'sunset' ? 0x192d57 : 0x050c1a);
    const horizC = new THREE.Color(tod === 'day' ? 0xa9d2f4 : tod === 'sunset' ? 0xf28d54 : 0x162747);
    const groundC = new THREE.Color(tod === 'day' ? 0x3b352c : tod === 'sunset' ? 0x2a201c : 0x080b12);
    const oceanC = new THREE.Color(tod === 'day' ? 0x14648a : tod === 'sunset' ? 0x184764 : 0x06182b);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const ny = pos.getY(i) / 20;
      const nz = pos.getZ(i) / 20;
      if (ny >= 0) {
        tmp.lerpColors(horizC, topC, Math.pow(ny, 0.65));
      } else {
        const lowerBase = nz > 0.15 ? oceanC : groundC;
        tmp.lerpColors(horizC, lowerBase, Math.min(1, Math.pow(-ny, 0.58) * 1.45));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    domeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const domeMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
    });
    envScene.add(new THREE.Mesh(domeGeo, domeMat));

    // City skyline silhouette ring & bright HDR clouds/sun for sharp realistic car & glass reflections
    const skylineMat = new THREE.MeshBasicMaterial({
      color: tod === 'night' ? 0x1f3152 : tod === 'sunset' ? 0x2b262e : 0x2f3a4a,
    });
    const skylineBox = new THREE.BoxGeometry(1, 1, 1);
    for (let k = 0; k < 24; k++) {
      const ang = (k / 24) * Math.PI * 2;
      const h = 1.4 + ((k * 7) % 5) * 0.85;
      const tower = new THREE.Mesh(skylineBox, skylineMat);
      tower.scale.set(1.2 + (k % 3) * 0.5, h, 1.0);
      tower.position.set(Math.cos(ang) * 16.5, h * 0.35 - 0.6, Math.sin(ang) * 16.5);
      tower.rotation.y = -ang;
      envScene.add(tower);
    }

    const cloudColor = new THREE.Color(tod === 'day' ? 0xffffff : tod === 'sunset' ? 0xffd2ab : 0x22365a);
    if (tod !== 'night') cloudColor.multiplyScalar(1.45);
    const cloudMat = new THREE.MeshBasicMaterial({ color: cloudColor, toneMapped: false });
    const cloudGeo = new THREE.SphereGeometry(1, 8, 6);
    for (let c = 0; c < 10; c++) {
      const ang = (c / 10) * Math.PI * 2 + 0.3;
      const cm = new THREE.Mesh(cloudGeo, cloudMat);
      cm.scale.set(3.4, 0.72, 1.65);
      cm.position.set(Math.cos(ang) * 14, 4.2 + (c % 3) * 2.2, Math.sin(ang) * 14);
      cm.rotation.y = -ang;
      envScene.add(cm);
    }

    const sunGeo = new THREE.SphereGeometry(1.75, 12, 10);
    const sunColor = new THREE.Color(tod === 'day' ? 0xfff5dc : tod === 'sunset' ? 0xffbf75 : 0xa6c8fa);
    sunColor.multiplyScalar(tod === 'night' ? 1.6 : 3.4);
    const sunMat = new THREE.MeshBasicMaterial({ color: sunColor, toneMapped: false });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.copy(this.world.skyUniforms.uSunDir.value).multiplyScalar(17);
    envScene.add(sunMesh);

    const nextEnv = this.pmremGenerator.fromScene(envScene, 0.025).texture;
    if (this.envTexture) {
      this.envTexture.dispose();
    }
    this.envTexture = nextEnv;
    this.scene.environment = nextEnv;

    domeGeo.dispose();
    domeMat.dispose();
    skylineBox.dispose();
    skylineMat.dispose();
    cloudGeo.dispose();
    cloudMat.dispose();
    sunGeo.dispose();
    sunMat.dispose();
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('gesturestart', this.onGesturePrevent, { passive: false });
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenu);
    this.renderer.domElement.addEventListener('touchstart', this.onTouchStart, { passive: false });
    this.renderer.domElement.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.renderer.domElement.addEventListener('touchend', this.onTouchEnd);
    this.renderer.domElement.addEventListener('touchcancel', this.onTouchEnd);
  }

  private onGesturePrevent = (e: Event) => {
    e.preventDefault();
  };

  private onTouchStart = (e: TouchEvent) => {
    if (!this.started || this.wasted || this.busted || this.paused) return;
    e.preventDefault();
    this.audio.unlock();
    if (this.activeTouchId === null && e.changedTouches.length > 0) {
      const t = e.changedTouches[0];
      this.activeTouchId = t.identifier;
      this.lastTouchX = t.clientX;
      this.lastTouchY = t.clientY;
    }
  };

  private onTouchMove = (e: TouchEvent) => {
    if (!this.started || this.wasted || this.paused || this.activeTouchId === null) return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.activeTouchId) {
        const dx = t.clientX - this.lastTouchX;
        const dy = t.clientY - this.lastTouchY;
        this.lastTouchX = t.clientX;
        this.lastTouchY = t.clientY;
        this.camYaw -= dx * 0.0052;
        this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0038, 0.04, 0.82);
        break;
      }
    }
  };

  private onTouchEnd = (e: TouchEvent) => {
    if (this.activeTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === this.activeTouchId) {
        this.activeTouchId = null;
        break;
      }
    }
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const pr = this.getMaxPixelRatio();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(pr);
    if (this.composer && this.bloomPass) {
      this.composer.setPixelRatio(pr);
      this.composer.setSize(w, h);
      this.bloomPass.resolution.set(w, h);
      if (this.fxaaPass) {
        this.fxaaPass.material.uniforms['resolution'].value.set(1 / (w * pr), 1 / (h * pr));
      }
    }
  };

  private onPointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud();
  };

  private onMouseDown = (e: MouseEvent) => {
    if (!this.started || this.wasted || this.busted || this.paused) return;
    this.audio.unlock();
    if (e.button === 2) {
      this.isAiming = true;
      this.emitHud();
      return;
    }
    if (e.button === 1) {
      this.draggingLook = true;
      return;
    }
    if (e.button === 0) {
      this.mouseFiring = true;
      this.tryFireWeapon();
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 2) {
      this.isAiming = false;
      this.emitHud();
    }
    if (e.button === 0) {
      this.mouseFiring = false;
    }
    this.draggingLook = false;
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this.started || this.wasted || this.paused) return;
    if (this.pointerLocked || this.draggingLook) {
      this.camYaw -= e.movementX * 0.0032;
      this.camPitch = THREE.MathUtils.clamp(
        this.camPitch + e.movementY * 0.0024,
        0.04,
        0.82,
      );
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.paused) return;
    const code = e.code;
    this.keys.add(code);
    if (!this.started) return;
    this.audio.unlock();

    if (code === 'KeyE' || code === 'KeyF') this.tryEnterOrExitVehicle();
    else if (code === 'KeyC') this.cycleCamera();
    else if (code === 'KeyR') this.cycleRadio();
    else if (code === 'KeyG') this.tryNearbyService();
    else if (code === 'KeyL') this.togglePlayerHeadlights();
    else if (code === 'KeyB') this.honkPlayerVehicle();
    else if (code === 'KeyX' || code === 'CapsLock') {
      e.preventDefault();
      this.toggleSpecialAbility();
    } else if (code === 'Space' && !this.activeVehicle && !this.enterExitAnim) this.tryJump();
    else if (code === 'F1') {
      e.preventDefault();
      this.switchProtagonist('michael');
    } else if (code === 'F2') {
      e.preventDefault();
      this.switchProtagonist('franklin');
    } else if (code === 'F3') {
      e.preventDefault();
      this.switchProtagonist('trevor');
    } else if (code === 'Digit1') this.setWeapon('fists');
    else if (code === 'Digit2') this.setWeapon('pistol');
    else if (code === 'Digit3') this.setWeapon('smg');
    else if (code === 'Digit4') this.setWeapon('shotgun');
    else if (code === 'Digit5') this.setWeapon('carbine');
    else if (code === 'Digit6') this.setWeapon('sniper');
    else if (code === 'Digit7') this.setWeapon('rpg');
    else if (code === 'Digit8') this.setWeapon('grenade');
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private tryJump(): void {
    const p = this.player;
    if (!this.activeVehicle && p.y <= this.getGroundHeight(p.x, p.z) + 0.08 && !this.wasted) {
      p.vy = 8.4;
    }
  }

  private findSafeExitSpot(v: VehicleEntity): { x: number; y: number; z: number } {
    const cosH = Math.cos(v.heading);
    const sinH = Math.sin(v.heading);
    const candidates: Array<[number, number]> = [
      [v.x + cosH * 2.45, v.z - sinH * 2.45],
      [v.x - cosH * 2.45, v.z + sinH * 2.45],
      [v.x - Math.sin(v.heading) * 3.1, v.z - Math.cos(v.heading) * 3.1],
    ];
    for (const [cx, cz] of candidates) {
      const clampedX = THREE.MathUtils.clamp(cx, -CITY_LIMIT, CITY_LIMIT);
      const clampedZ = THREE.MathUtils.clamp(cz, NORTH_LIMIT, OCEAN_END_Z - 12);
      let blocked = false;
      for (const b of this.world.buildings) {
        if (this.openDoorColliders.has(b)) continue;
        if (
          clampedX >= b.minX - 0.5 &&
          clampedX <= b.maxX + 0.5 &&
          clampedZ >= b.minZ - 0.5 &&
          clampedZ <= b.maxZ + 0.5
        ) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        return {
          x: clampedX,
          y: Math.max(v.y, this.getGroundHeight(clampedX, clampedZ)),
          z: clampedZ,
        };
      }
    }
    const fallbackX = THREE.MathUtils.clamp(v.x + cosH * 2.45, -CITY_LIMIT, CITY_LIMIT);
    const fallbackZ = THREE.MathUtils.clamp(v.z - sinH * 2.45, NORTH_LIMIT, OCEAN_END_Z - 6);
    return {
      x: fallbackX,
      y: Math.max(v.y, this.getGroundHeight(fallbackX, fallbackZ)),
      z: fallbackZ,
    };
  }

  private tryEnterOrExitVehicle(): void {
    if (this.wasted || this.enterExitAnim) return;
    const p = this.player;

    if (this.activeVehicle) {
      const v = this.activeVehicle;
      if (v.rig.exhaustFlames) {
        v.rig.exhaustFlames.forEach((f) => (f.visible = false));
      }
      v.rig.brakeLights.emissiveIntensity = v.headlightsOn ? 0.75 : 0.25;
      this.headlightSpot.intensity = 0;
      const exitSpot = this.findSafeExitSpot(v);
      const doorX = v.x + Math.cos(v.heading) * 1.15;
      const doorZ = v.z - Math.sin(v.heading) * 1.15;

      v.suspVel += 1.45;
      v.roll -= 0.04;

      this.unseatCharacter(p.rig);
      p.rig.setWeaponVisual(p.weapon);
      p.x = doorX;
      p.z = doorZ;
      p.y = Math.max(v.y, this.getGroundHeight(doorX, doorZ));
      p.vy = 0;
      p.heading = Math.atan2(exitSpot.x - doorX, exitSpot.z - doorZ);
      p.rig.group.position.set(p.x, p.y, p.z);
      p.rig.group.rotation.y = p.heading;
      p.rig.group.visible = true;
      this.activeVehicle = null;
      this.screechIntensity = 0;

      this.enterExitAnim = {
        mode: 'exit',
        timer: 0,
        duration: 0.26,
        fromX: doorX,
        fromY: p.y,
        fromZ: doorZ,
        toX: exitSpot.x,
        toY: exitSpot.y,
        toZ: exitSpot.z,
        vehicle: v,
      };
      this.audio.playImpact(0.25);
      this.emitHud();
      return;
    }

    let best: VehicleEntity | null = null;
    let bestDist = 5.8;
    for (const v of this.vehicles) {
      if (v.exploded) continue;
      const dist = Math.hypot(v.x - p.x, v.z - p.z);
      if (dist < bestDist) {
        bestDist = dist;
        best = v;
      }
    }

    if (best) {
      if (best.isTraffic) {
        best.isTraffic = false;
        best.speed *= 0.25;
        best.vx *= 0.25;
        best.vz *= 0.25;
      }
      if (best.isPolice) {
        this.addWantedStars(2);
      }
      if (best.trafficRider) {
        best.trafficRider.group.visible = false;
        best.trafficRider.group.parent?.remove(best.trafficRider.group);
        best.trafficRider = undefined;
      }
      const doorX = best.x + Math.cos(best.heading) * 1.1;
      const doorZ = best.z - Math.sin(best.heading) * 1.1;
      this.isAiming = false;
      this.enterExitAnim = {
        mode: 'enter',
        timer: 0,
        duration: 0.26,
        fromX: p.x,
        fromY: p.y,
        fromZ: p.z,
        toX: doorX,
        toY: best.y,
        toZ: doorZ,
        vehicle: best,
      };
      this.audio.playImpact(0.3);
      this.emitHud();
    }
  }

  private registerShotCrime(heavy = false): void {
    const px = this.activeVehicle ? this.activeVehicle.x : this.player.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.player.z;

    if (heavy) {
      if (this.wantedLevel === 0) {
        this.addWantedStars(1);
        this.showBanner('LSPD ALERTED', 'Explosive discharge reported!');
      } else {
        this.wantedTimer = 15;
        this.wantedEvading = false;
      }
      return;
    }

    if (this.wantedLevel > 0) {
      this.wantedTimer = 15;
      this.wantedEvading = false;
      this.crimeShotCount++;
      if (this.crimeShotCount >= 5) {
        this.crimeShotCount = 0;
        if (this.wantedLevel < 5) this.addWantedStars(1);
      }
      return;
    }

    let witnessNear = false;
    for (const ped of this.peds) {
      if (!ped.downed && Math.hypot(ped.x - px, ped.z - pz) < 32) {
        witnessNear = true;
        break;
      }
    }
    if (!witnessNear) {
      for (const v of this.vehicles) {
        if (v.isPolice && v !== this.activeVehicle && Math.hypot(v.x - px, v.z - pz) < 42) {
          witnessNear = true;
          break;
        }
      }
    }

    this.crimeShotCount++;
    const threshold = witnessNear ? 2 : 3;
    if (this.crimeShotCount >= threshold) {
      this.crimeShotCount = 0;
      this.addWantedStars(1);
      this.showBanner('LSPD ALERTED', 'Shots fired — Police dispatched!');
    }
  }

  private registerPedCrime(pedX: number, pedZ: number): void {
    if (this.pedCrimeCooldown > 0) return;
    this.pedCrimeCooldown = 2.6;
    const prev = this.wantedLevel;
    this.addWantedStars(1);
    this.lastSeenX = pedX;
    this.lastSeenZ = pedZ;
    if (prev === 0) {
      this.showBanner('ASSAULT REPORTED', 'LSPD Units Dispatched!');
    }
  }

  private registerPoliceCrashCrime(): void {
    if (this.policeCrashCooldown > 0) return;
    this.policeCrashCooldown = 2.2;
    const prev = this.wantedLevel;
    this.addWantedStars(1);
    if (prev === 0) {
      this.showBanner('LSPD CRUISER RAMMED', '1-Star Wanted Level!');
    }
  }

  private clearWantedLevel(bannerTitle?: string, bannerSub?: string): void {
    this.wantedLevel = 0;
    this.wantedTimer = 0;
    this.wantedEvading = false;
    this.crimeShotCount = 0;
    this.arrestProgress = 0;
    this.clearRoadblockBarriers();
    for (let i = this.cops.length - 1; i >= 0; i--) {
      const cop = this.cops[i];
      if (cop.dead) continue;
      cop.inCar = true;
      cop.rig.group.visible = false;
      cop.rig.muzzleFlash.visible = false;
      if (cop.car.policeRole === 'patrol') {
        cop.car.isTraffic = true;
        cop.car.committedIntersection = null;
      }
    }
    if (bannerTitle) {
      this.showBanner(bannerTitle, bannerSub ?? '');
    }
  }

  private clearRoadblockBarriers(): void {
    for (const b of this.roadblockBarriers) {
      this.scene.remove(b.mesh);
    }
    this.roadblockBarriers.length = 0;
  }

  private tryFireWeapon(): void {
    if (this.wasted || this.busted || this.fireCooldown > 0) return;
    const p = this.player;
    const isTrevorRage = this.specialActive && this.activeId === 'trevor';
    const isMichaelDeadeye = this.specialActive && this.activeId === 'michael';

    // In vehicle: Rhino 120mm Cannon, Buzzard/Fighter Jet Cannons & Rockets, or Drive-by SMG
    if (this.activeVehicle) {
      const v = this.activeVehicle;
      const vSpec = VEHICLE_SPECS[v.kind];
      if (vSpec.isBoat || v.kind === 'airliner' || v.kind === 'private_jet') return;
      const isBuzzard = v.kind === 'buzzard';
      const isFighter = v.kind === 'fighter_jet';
      const isRhino = v.kind === 'rhino';
      this.fireCooldown = isRhino ? 0.95 : isBuzzard ? 0.45 : isFighter ? 0.25 : 0.14;
      const weaponKind: WeaponKind = isRhino || isBuzzard || isFighter ? 'rpg' : 'smg';
      this.audio.playGunshot(weaponKind);
      if (v.kind === 'bati') {
        this.muzzleTimer = 0.08;
        p.rig.setWeaponVisual('smg');
        p.rig.muzzleFlash.visible = true;
      }

      const fireAngle = isRhino ? v.heading + v.turretYaw : v.heading;
      const dirX = Math.sin(fireAngle);
      const dirZ = Math.cos(fireAngle);
      const dirY = isFighter ? Math.sin(v.pitch) * 0.9 : isBuzzard ? -0.18 : 0.02;

      if (isRhino) {
        v.cannonRecoil = 0.45;
        v.speed -= 3.5;
      }

      const isHeavy = isBuzzard || isRhino || isFighter;
      const mesh = new THREE.Mesh(
        isHeavy ? this.rocketGeo : this.tracerGeo,
        isHeavy ? this.rocketMat : this.tracerMat,
      );
      const muzzleDist = isFighter ? 7.6 : isRhino ? 4.8 : 2.6;
      const muzzleY = isFighter ? 1.45 : isRhino ? 1.9 : 1.25;
      mesh.position.set(v.x + dirX * muzzleDist, v.y + muzzleY, v.z + dirZ * muzzleDist);
      mesh.lookAt(mesh.position.x + dirX, mesh.position.y + dirY, mesh.position.z + dirZ);
      this.scene.add(mesh);
      if (isHeavy) {
        this.cameraShake = Math.min(1.0, this.cameraShake + 0.35);
      }
      const projSpeed = isFighter ? Math.max(135, Math.abs(v.speed) + 85) : isHeavy ? 72 : 95;
      this.projectiles.push({
        mesh,
        vx: dirX * projSpeed,
        vy: dirY * projSpeed,
        vz: dirZ * projSpeed,
        life: isFighter ? 2.2 : 1.6,
        damage: isHeavy ? 280 : 35,
        explosive: isHeavy || this.explosiveBullets || isTrevorRage,
        gravity: isRhino ? 4.5 : 0,
        fromPlayer: true,
      });
      this.registerShotCrime(isHeavy);
      return;
    }

    if (p.y < -0.35 && this.getGroundHeight(p.x, p.z) < -0.52) {
      return;
    }

    const spec = WEAPON_SPECS[p.weapon];
    if (p.weapon === 'fists') {
      this.fireCooldown = spec.cooldown;
      this.crosshairSpread = Math.min(1, this.crosshairSpread + 0.35);
      for (const ped of this.peds) {
        if (!ped.downed && Math.hypot(ped.x - p.x, ped.z - p.z) < 2.2) {
          this.damagePed(ped, spec.damage);
          this.audio.playImpact(0.75);
          if (this.explosiveBullets || isTrevorRage) this.triggerExplosion(ped.x, 0.5, ped.z);
        }
      }
      for (const cop of this.cops) {
        if (!cop.inCar && !cop.dead && Math.hypot(cop.x - p.x, cop.z - p.z) < 2.3) {
          this.damageCop(cop, spec.damage);
          this.audio.playImpact(0.75);
          if (this.explosiveBullets || isTrevorRage) this.triggerExplosion(cop.x, 0.5, cop.z);
        }
      }
      for (const w of this.wildlife) {
        if (w.state !== 'dead' && Math.hypot(w.x - p.x, w.z - p.z) < 2.6) {
          this.damageWildlife(w, spec.damage);
          this.audio.playImpact(0.78);
          if (this.explosiveBullets || isTrevorRage) this.triggerExplosion(w.x, w.y + 0.6, w.z);
        }
      }
      return;
    }

    if (p.ammo <= 0) {
      this.showBanner('OUT OF AMMO', 'Visit Ammu-Nation to buy ammo or press Tab/Q');
      this.fireCooldown = 0.35;
      return;
    }
    p.ammo--;
    this.fireCooldown = isMichaelDeadeye ? spec.cooldown * 0.55 : spec.cooldown;
    this.muzzleTimer = 0.065;
    this.weaponRecoil =
      p.weapon === 'sniper' || p.weapon === 'shotgun' || p.weapon === 'rpg' ? 1.0 : 0.72;
    this.cameraShake = Math.min(
      1.0,
      this.cameraShake +
        (p.weapon === 'rpg'
          ? 0.34
          : p.weapon === 'shotgun'
            ? 0.24
            : p.weapon === 'sniper'
              ? 0.22
              : 0.055),
    );
    this.crosshairSpread = Math.min(1, this.crosshairSpread + (this.isAiming ? 0.22 : 0.42));
    p.rig.muzzleFlash.visible = true;
    p.rig.muzzleFlash.rotation.z = Math.random() * Math.PI * 2;
    p.heading = this.camYaw;

    this.audio.playGunshot(p.weapon);
    if (p.weapon !== 'rpg' && p.weapon !== 'grenade') {
      this.spawnShellCasing(p.x, p.y + 1.4, p.z, p.heading, p.weapon);
    }

    const aimSpreadScale = this.isAiming ? 0.32 : 1.0;
    const count = spec.pellets;
    for (let i = 0; i < count; i++) {
      const yawOffset = (Math.random() - 0.5) * spec.spread * aimSpreadScale;
      const pitchOffset =
        p.weapon === 'grenade' ? 0.35 : (Math.random() - 0.5) * spec.spread * 0.5 * aimSpreadScale;
      const angle = this.camYaw + yawOffset;
      const dirX = Math.sin(angle);
      const dirZ = Math.cos(angle);
      const dirY = pitchOffset;

      const isHeavy = p.weapon === 'rpg' || p.weapon === 'grenade';
      const mesh = new THREE.Mesh(
        isHeavy ? this.rocketGeo : this.tracerGeo,
        isHeavy ? this.rocketMat : this.tracerMat,
      );
      mesh.position.set(p.x + dirX * 0.85, p.y + 1.42, p.z + dirZ * 0.85);
      mesh.lookAt(mesh.position.x + dirX, mesh.position.y + dirY, mesh.position.z + dirZ);
      this.scene.add(mesh);

      this.projectiles.push({
        mesh,
        vx: dirX * spec.speed,
        vy: dirY * spec.speed,
        vz: dirZ * spec.speed,
        life: p.weapon === 'grenade' ? 1.8 : 1.2,
        damage: isTrevorRage ? spec.damage * 2 : spec.damage,
        explosive: spec.explosive || this.explosiveBullets || isTrevorRage,
        gravity: p.weapon === 'grenade' ? 18 : 0,
        fromPlayer: true,
      });
    }

    this.registerShotCrime(p.weapon === 'rpg' || p.weapon === 'grenade');
  }

  private triggerExplosion(x: number, y: number, z: number): void {
    this.audio.playExplosion();

    // Multi-layered blast: white-hot flash core + expanding orange fireball + smoke plume + flying sparks + light
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xfffbeb,
      transparent: true,
      opacity: 0.96,
    });
    const coreMesh = new THREE.Mesh(this.explosionGeo, coreMat);
    coreMesh.position.set(x, y, z);
    coreMesh.scale.setScalar(0.95);
    this.scene.add(coreMesh);
    this.explosions.push({ mesh: coreMesh, life: 0.22, maxLife: 0.22 });

    const fireMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.86,
    });
    const fireMesh = new THREE.Mesh(this.explosionGeo, fireMat);
    fireMesh.position.set(x, y, z);
    fireMesh.scale.setScalar(1.35);
    this.scene.add(fireMesh);
    this.explosions.push({ mesh: fireMesh, life: 0.52, maxLife: 0.52 });

    for (let i = 0; i < 6; i++) {
      this.spawnSmoke(
        x + (Math.random() - 0.5) * 2.2,
        y + 0.4 + Math.random() * 1.1,
        z + (Math.random() - 0.5) * 2.2,
      );
    }
    this.spawnSparks(x, y + 0.35, z, 14, 0xffa62b, 13);

    if (!this.isSoftwareGl && this.graphicsQuality !== 'low') {
      this.explosionFlashLight.position.set(x, y + 1.8, z);
      this.explosionFlashLight.intensity = 95;
    }

    const camDist = Math.hypot(x - this.camera.position.x, z - this.camera.position.z);
    this.cameraShake = Math.min(
      1.2,
      this.cameraShake + THREE.MathUtils.clamp(1 - camDist / 90, 0.15, 0.95),
    );

    for (const ped of this.peds) {
      if (!ped.downed && Math.hypot(ped.x - x, ped.z - z) < 12) {
        this.damagePed(ped, 100);
      }
    }
    for (const cop of this.cops) {
      if (!cop.inCar && !cop.dead && Math.hypot(cop.x - x, cop.z - z) < 12) {
        this.damageCop(cop, 200);
      }
    }
    for (const w of this.wildlife) {
      if (w.state !== 'dead' && Math.hypot(w.x - x, w.z - z) < 13) {
        this.damageWildlife(w, 220);
      }
    }
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      const dx = v.x - x;
      const dz = v.z - z;
      const dist = Math.hypot(dx, dz);
      if (dist < 15 && dist > 0.1) {
        const push = (15 - dist) * 2.4;
        v.vx += (dx / dist) * push;
        v.vz += (dz / dist) * push;
        v.vy = 6.8;
        v.onGround = false;
        if (v.isPolice) {
          this.registerPoliceCrashCrime();
        }
      }
    }
    this.addWantedStars(1);
  }

  private addWantedStars(starsToAdd: number): void {
    if (starsToAdd <= 0) return;
    const prev = this.wantedLevel;
    this.wantedLevel = Math.min(5, prev + starsToAdd);
    this.wantedTimer = 15;
    this.wantedEvading = false;
    this.crimeShotCount = 0;
    this.lastSeenX = this.activeVehicle ? this.activeVehicle.x : this.player.x;
    this.lastSeenZ = this.activeVehicle ? this.activeVehicle.z : this.player.z;
    for (const v of this.vehicles) {
      if (v.isPolice && v !== this.activeVehicle && v.policeRole === 'patrol') {
        v.isTraffic = false;
      }
    }
    if (this.wantedLevel > prev) {
      this.syncPoliceCount();
    }
  }

  private deployRoadblock(car: VehicleEntity, px: number, pz: number, playerHeading: number): void {
    const fwdX = Math.sin(playerHeading);
    const fwdZ = Math.cos(playerHeading);
    const aheadX = px + fwdX * 76;
    const aheadZ = pz + fwdZ * 76;

    const roadX = ROAD_AXES.reduce((a, b) => (Math.abs(b - aheadX) < Math.abs(a - aheadX) ? b : a));
    const roadZ = ROAD_AXES.reduce((a, b) => (Math.abs(b - aheadZ) < Math.abs(a - aheadZ) ? b : a));
    const snapX = Math.abs(fwdZ) >= Math.abs(fwdX);
    const rx = THREE.MathUtils.clamp(snapX ? roadX : aheadX, -210, 210);
    const rz = THREE.MathUtils.clamp(snapX ? aheadZ : roadZ, -210, COAST_Z - 12);

    car.x = rx;
    car.z = rz;
    car.y = this.getVehicleGroundHeight(rx, rz);
    car.speed = 0;
    car.vx = 0;
    car.vz = 0;
    car.heading = snapX ? Math.PI / 2 : 0;
    car.roadblockTimer = 12;

    const sideX = Math.cos(car.heading);
    const sideZ = -Math.sin(car.heading);
    [-3.8, 3.8].forEach((offset) => {
      const bx = rx + sideX * offset;
      const bz = rz + sideZ * offset;
      const by = this.getGroundHeight(bx, bz);
      const grp = new THREE.Group();
      [-1.0, 1.0].forEach((pxOff) => {
        const post = new THREE.Mesh(this.barrierPostGeo, this.barrierPostMat);
        post.position.set(pxOff, 0.46, 0);
        grp.add(post);
      });
      const board = new THREE.Mesh(this.barrierBoardGeo, this.barrierBoardMat);
      board.position.set(0, 0.72, 0);
      grp.add(board);
      grp.position.set(bx, by, bz);
      grp.rotation.y = car.heading;
      this.scene.add(grp);
      this.roadblockBarriers.push({
        mesh: grp,
        x: bx,
        y: by,
        z: bz,
        vx: 0,
        vy: 0,
        vz: 0,
        rotX: 0,
        hit: false,
        life: 16,
      });
    });
  }

  private syncPoliceCount(): void {
    const desired = this.wantedLevel === 0 ? 0 : Math.min(6, this.wantedLevel + 1);
    const activePolice = this.vehicles.filter(
      (v) =>
        v.isPolice &&
        v !== this.activeVehicle &&
        this.cops.some((c) => c.car === v && !c.dead),
    );

    // Ensure at least 1-2 cruisers act as roadblocks at 2+ stars
    const desiredRoadblocks = this.wantedLevel >= 4 ? 2 : this.wantedLevel >= 2 ? 1 : 0;
    let currentRoadblocks = activePolice.filter((v) => v.policeRole === 'roadblock').length;
    const px = this.activeVehicle ? this.activeVehicle.x : this.player.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.player.z;
    const pHeading = this.activeVehicle ? this.activeVehicle.heading : this.player.heading;

    for (const v of activePolice) {
      if (v.policeRole === 'patrol' && this.wantedLevel > 0) {
        v.isTraffic = false;
        v.policeRole = 'chase';
      }
      if (currentRoadblocks < desiredRoadblocks && v.policeRole === 'chase') {
        const d = Math.hypot(v.x - px, v.z - pz);
        if (d > 48) {
          v.policeRole = 'roadblock';
          this.deployRoadblock(v, px, pz, pHeading);
          currentRoadblocks++;
        }
      }
    }

    if (activePolice.length < desired) {
      const toSpawn = desired - activePolice.length;
      for (let i = 0; i < toSpawn; i++) {
        const angle = (i / Math.max(1, desired)) * Math.PI * 2 + Math.random();
        const dist = 70 + Math.random() * 22;
        const rawX = THREE.MathUtils.clamp(px + Math.cos(angle) * dist, -220, 220);
        const rawZ = THREE.MathUtils.clamp(pz + Math.sin(angle) * dist, NORTH_LIMIT + 14, BEACH_END_Z - 12);
        let sx = rawX;
        let sz = rawZ;
        if (rawZ < -218) {
          const seg = VINEWOOD_ROAD_SEGMENTS[i % VINEWOOD_ROAD_SEGMENTS.length];
          sx = THREE.MathUtils.clamp(rawX, Math.min(seg.x1, seg.x2), Math.max(seg.x1, seg.x2));
          sz = THREE.MathUtils.clamp(rawZ, Math.min(seg.z1, seg.z2), Math.max(seg.z1, seg.z2));
        } else {
          const roadX = ROAD_AXES.reduce((a, b) => (Math.abs(b - rawX) < Math.abs(a - rawX) ? b : a));
          const roadZ = ROAD_AXES.reduce((a, b) => (Math.abs(b - rawZ) < Math.abs(a - rawZ) ? b : a));
          const useX = i % 2 === 0;
          sx = useX ? roadX : rawX;
          sz = useX ? Math.min(COAST_Z - 4, rawZ) : roadZ;
        }
        const heading = Math.atan2(px - sx, pz - sz);
        const car = this.spawnVehicle('police', sx, sz, heading, 0x111827, false, true);
        car.ramCooldown = 0;
        if (currentRoadblocks < desiredRoadblocks) {
          car.policeRole = 'roadblock';
          this.deployRoadblock(car, px, pz, pHeading);
          currentRoadblocks++;
        } else {
          car.policeRole = 'chase';
        }

        const copRig = createCharacterModel(
          0x16243b,
          0x0f172a,
          i % 2 === 0 ? 0xd8a37e : 0x8d5524,
          0x1b1714,
          this.textures.contactShadow,
          true,
          'cop',
          this.textures,
        );
        copRig.setWeaponVisual('pistol');
        copRig.group.visible = false;
        this.scene.add(copRig.group);

        this.cops.push({
          rig: copRig,
          car,
          x: car.x,
          y: this.getGroundHeight(car.x, car.z),
          z: car.z,
          heading: car.heading,
          health: 100,
          inCar: true,
          dead: false,
          deadTimer: 0,
          shootCooldown: 0.5,
          muzzleTimer: 0,
          walkPhase: i * 0.7,
        });
      }
    }
  }

  private spawnCashDrop(x: number, z: number, amount: number): void {
    const mesh = new THREE.Mesh(this.cashDropGeo, this.cashDropMat);
    const gy = this.getGroundHeight(x, z);
    mesh.position.set(x, gy + 0.35, z);
    this.scene.add(mesh);
    this.cashDrops.push({ mesh, x, y: gy, z, amount, life: 28 });
  }

  private damageCop(cop: CopEntity, amount: number): void {
    if (cop.dead) return;
    cop.health -= amount;
    this.audio.playImpact(0.55);
    this.addWantedStars(cop.health <= 0 && this.wantedLevel < 2 ? 1 : 0);
    if (this.wantedLevel === 0) this.addWantedStars(1);
    if (cop.health <= 0) {
      cop.health = 0;
      cop.dead = true;
      cop.downTime = 0;
      cop.deadTimer = 15;
      cop.rig.muzzleFlash.visible = false;
      this.spawnCashDrop(cop.x, cop.z, 200);
      this.player.specialCharge = Math.min(100, this.player.specialCharge + 10);
      if (this.wantedLevel > 0 && this.wantedLevel < 2) {
        this.addWantedStars(1);
      }
    }
  }

  private damagePed(ped: PedestrianEntity, amount: number): void {
    if (ped.downed) return;
    ped.health -= amount;
    this.registerPedCrime(ped.x, ped.z);
    if (ped.health > 0) {
      ped.hitReactTimer = 0.3;
      ped.fleeTimer = 6.5;
      const px = this.activeVehicle ? this.activeVehicle.x : this.player.x;
      const pz = this.activeVehicle ? this.activeVehicle.z : this.player.z;
      ped.heading = Math.atan2(ped.x - px, ped.z - pz);
      return;
    }
    this.knockDownPed(ped);
  }

  private knockDownPed(ped: PedestrianEntity): void {
    if (ped.downed) return;
    ped.downed = true;
    ped.downTime = 0;
    ped.health = 0;
    ped.respawnTimer = 12;
    this.spawnCashDrop(ped.x, ped.z, 90);
    this.player.specialCharge = Math.min(100, this.player.specialCharge + 8);
    this.registerPedCrime(ped.x, ped.z);
  }

  private showBanner(title: string, sub: string): void {
    this.bannerText = title;
    this.bannerSubtext = sub;
    this.bannerTimer = 3.8;
  }

  private renderScene(): void {
    if (this.composer && this.graphicsQuality === 'high' && !this.isSoftwareGl) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const rawDt = this.clock.getDelta();
    const baseDt = Math.min(rawDt, 0.05);
    const specialSlow =
      this.specialActive && (this.activeId === 'michael' || this.activeId === 'franklin');
    const stuntSlow =
      this.stuntSlowMoTimer > 0 && !!this.activeVehicle && !this.activeVehicle.onGround;
    const timeScale = this.slowMo ? 0.42 : stuntSlow ? 0.36 : specialSlow ? 0.44 : 1.0;
    const dt = baseDt * timeScale;
    this.elapsed += dt;

    this.world.ferrisWheel.rotation.x += dt * 0.25;
    for (const pole of this.world.barberPoles) {
      pole.rotation.y += dt * 2.4;
    }
    for (const wm of this.world.windmills) {
      wm.rotation.z += dt * 1.15;
    }
    this.world.skyUniforms.uTime.value = this.elapsed;
    this.world.oceanUniforms.uTime.value = this.elapsed;
    for (const boat of this.world.boats) {
      boat.mesh.position.y = boat.baseY + Math.sin(this.elapsed * 1.4 + boat.phase) * 0.14;
      boat.mesh.rotation.z = Math.cos(this.elapsed * 1.1 + boat.phase) * 0.04;
      boat.mesh.rotation.x = Math.sin(this.elapsed * 0.9 + boat.phase) * 0.025;
    }

    if (!this.started) {
      const angle = this.elapsed * 0.11;
      this.camera.position.set(Math.sin(angle) * 145, 58 + Math.sin(angle * 0.6) * 12, Math.cos(angle) * 145 - 20);
      this.camera.lookAt(-20, 34, -45);
      this.world.skyDome.position.copy(this.camera.position);
      this.updateAmbientVehicles(dt);
      this.renderScene();
      this.scheduleNextFrame();
      return;
    }

    if (!this.paused) {
      this.updateGameplay(dt, baseDt);
    }

    this.renderScene();
    this.scheduleNextFrame();
  };

  private updateGameplay(dt: number, realDt: number): void {
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - realDt);
      if (this.bannerTimer === 0) {
        this.bannerText = '';
        this.bannerSubtext = '';
      }
    }

    this.pedCrimeCooldown = Math.max(0, this.pedCrimeCooldown - realDt);
    this.policeCrashCooldown = Math.max(0, this.policeCrashCooldown - realDt);
    this.serviceCooldown = Math.max(0, this.serviceCooldown - realDt);
    this.stuntSlowMoTimer = Math.max(0, this.stuntSlowMoTimer - realDt);
    this.crosshairSpread = THREE.MathUtils.damp(this.crosshairSpread, 0, 7, realDt);
    this.weaponRecoil = THREE.MathUtils.damp(this.weaponRecoil, 0, 14, realDt);
    this.cameraShake = Math.max(0, this.cameraShake - realDt * 2.4);

    const p = this.player;
    if (this.specialActive) {
      p.specialCharge = Math.max(0, p.specialCharge - 15 * realDt);
      if (p.specialCharge <= 0) this.specialActive = false;
    } else {
      p.specialCharge = Math.min(100, p.specialCharge + 2.5 * realDt);
    }

    if (this.wasted || this.busted) {
      this.wastedTimer -= realDt;
      this.camera.position.y += realDt * 2.2;
      this.camera.lookAt(p.x, p.y + 1, p.z);
      if (this.wastedTimer <= 0) this.respawnPlayer(this.busted);
      this.emitHud();
      return;
    }

    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.muzzleTimer > 0) {
      this.muzzleTimer -= dt;
      if (this.muzzleTimer <= 0) p.rig.muzzleFlash.visible = false;
    }

    if (
      (this.mouseFiring || this.virtualInput.firing) &&
      this.fireCooldown <= 0 &&
      (this.virtualInput.firing ||
        this.activeVehicle ||
        p.weapon === 'smg' ||
        p.weapon === 'carbine')
    ) {
      this.tryFireWeapon();
    }

    this.updateAnimatedDoors(realDt);

    if (this.enterExitAnim) {
      this.updateEnterExitTransition(dt);
    } else if (this.activeVehicle) {
      const avSpec = VEHICLE_SPECS[this.activeVehicle.kind];
      if (this.activeVehicle.kind === 'buzzard') {
        this.screechIntensity = 0;
        this.playerThrottleActive = false;
        this.updateHelicopter(dt, this.activeVehicle);
      } else if (avSpec.isPlane) {
        this.screechIntensity = 0;
        this.updateAirplane(dt, this.activeVehicle);
      } else if (avSpec.isBoat) {
        this.screechIntensity = 0;
        this.updateWatercraft(dt, this.activeVehicle);
      } else {
        this.updatePlayerVehicle(dt, this.activeVehicle);
      }
    } else {
      this.screechIntensity = 0;
      this.playerThrottleActive = false;
      this.updatePlayerOnFoot(dt);
    }

    this.updateAmbientVehicles(dt);
    this.updateRoadblockBarriers(dt);
    this.updateCops(dt);
    this.updatePedestrians(dt);
    this.updateWildlife(dt);
    this.updateBirds(dt);
    this.updateCashDrops(dt);
    this.updateProjectiles(dt);
    this.updateExplosions(dt);
    this.updateSmokes(dt);
    this.updateSparks(dt);
    this.updatePickupsAndMissions(dt);
    this.updateWantedLogic(dt);
    this.updateCamera(realDt);

    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    this.updateDistanceCulling(px, pz);

    this.world.skyDome.position.set(px, 0, pz);
    this.sunLight.target.position.set(px, 0, pz);
    const sunDir = this.world.skyUniforms.uSunDir.value;
    this.sunLight.position.set(
      px + sunDir.x * 240,
      Math.max(58, sunDir.y * 240),
      pz + sunDir.z * 240,
    );
    this.fillLight.position.set(
      px - sunDir.x * 160,
      90,
      pz - sunDir.z * 160,
    );

    let nearestPoliceDist = 999;
    if (this.wantedLevel > 0) {
      for (const v of this.vehicles) {
        if (v.isPolice && v !== this.activeVehicle) {
          const d = Math.hypot(v.x - px, v.z - pz);
          if (d < nearestPoliceDist) nearestPoliceDist = d;
        }
      }
    }
    const policeProx =
      this.wantedLevel > 0 ? THREE.MathUtils.clamp(1 - nearestPoliceDist / 110, 0.1, 1) : 0;

    const isHeli = this.activeVehicle?.kind === 'buzzard';
    const speedNorm = this.activeVehicle
      ? Math.min(1, Math.abs(this.activeVehicle.speed) / VEHICLE_SPECS[this.activeVehicle.kind].maxSpeed)
      : 0;
    const coastalMix = THREE.MathUtils.clamp((pz - (COAST_Z - 45)) / 75, 0, 1);

    this.audio.update(
      dt,
      this.elapsed,
      !!this.activeVehicle,
      !!isHeli,
      speedNorm,
      this.screechIntensity,
      policeProx,
      this.playerThrottleActive,
      coastalMix,
    );

    this.hudEmitAccum += realDt;
    if (this.hudEmitAccum >= 0.06) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updateAnimatedDoors(dt: number): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;

    for (const door of this.world.animatedDoors) {
      let triggered = Math.hypot(px - door.triggerX, pz - door.triggerZ) < door.triggerRadius;
      if (!triggered) {
        for (const v of this.vehicles) {
          if (v !== this.activeVehicle && Math.abs(v.speed) < 0.6) continue;
          if (Math.hypot(v.x - door.triggerX, v.z - door.triggerZ) < door.triggerRadius) {
            triggered = true;
            break;
          }
        }
      }
      const target = triggered ? 1 : 0;
      door.openProgress = THREE.MathUtils.damp(door.openProgress, target, 6.5, dt);
      const t = THREE.MathUtils.clamp(door.openProgress, 0, 1);
      const smooth = t * t * (3 - 2 * t);
      door.mesh.position.set(
        door.closedX + door.openOffsetX * smooth,
        door.closedY + door.openOffsetY * smooth,
        door.closedZ + door.openOffsetZ * smooth,
      );
      if (door.openProgress > 0.45) {
        this.openDoorColliders.add(door.collider);
      } else {
        this.openDoorColliders.delete(door.collider);
      }
    }
  }

  private updateDistanceCulling(px: number, pz: number): void {
    const effective = this.isSoftwareGl ? 'low' : this.graphicsQuality;
    const py = this.activeVehicle ? this.activeVehicle.y : this.player.y;
    const airBoost = py > 35 ? Math.min(280, py * 1.15) : 0;
    const baseDist = (effective === 'low' ? 220 : effective === 'medium' ? 320 : 520) + airBoost;
    const entityCullSq = (effective === 'low' ? 160 : effective === 'medium' ? 240 : 360) ** 2;
    const pickupCullSq = 180 * 180;

    for (let i = 0; i < this.world.cullables.length; i++) {
      const c = this.world.cullables[i];
      const dx = c.x - px;
      const dz = c.z - pz;
      const maxD = baseDist + c.radius;
      c.obj.visible = dx * dx + dz * dz <= maxD * maxD;
    }

    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (v === this.activeVehicle) {
        v.rig.group.visible = true;
        continue;
      }
      const dx = v.x - px;
      const dz = v.z - pz;
      const distSq = dx * dx + dz * dz;
      const visible = distSq <= entityCullSq;
      v.rig.group.visible = visible;
      if (visible && v.rig.headlightBeams && (effective === 'low' || distSq > 95 * 95)) {
        for (const beam of v.rig.headlightBeams) {
          beam.visible = false;
        }
      }
    }

    for (let i = 0; i < this.peds.length; i++) {
      const ped = this.peds[i];
      const dx = ped.x - px;
      const dz = ped.z - pz;
      ped.rig.group.visible = dx * dx + dz * dz <= entityCullSq;
    }

    const wildlifeCullSq = entityCullSq * 1.45;
    for (let i = 0; i < this.wildlife.length; i++) {
      const w = this.wildlife[i];
      const dx = w.x - px;
      const dz = w.z - pz;
      w.rig.group.visible = dx * dx + dz * dz <= wildlifeCullSq;
    }

    const birdCullSq = (baseDist * 1.15) ** 2;
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      const dx = b.x - px;
      const dz = b.z - pz;
      b.rig.group.visible = dx * dx + dz * dz <= birdCullSq;
    }

    for (let i = 0; i < this.world.pickupMeshes.length; i++) {
      const pk = this.world.pickupMeshes[i];
      if (pk.collected) continue;
      const dx = pk.x - px;
      const dz = pk.z - pz;
      pk.mesh.visible = dx * dx + dz * dz <= pickupCullSq;
    }
  }

  private updateEnterExitTransition(dt: number): void {
    const anim = this.enterExitAnim;
    if (!anim) return;
    const p = this.player;
    const v = anim.vehicle;

    anim.timer += dt;
    const rawT = Math.min(1, anim.timer / anim.duration);
    const smoothT = rawT * rawT * (3 - 2 * rawT);

    if (anim.mode === 'enter') {
      const targetX = v.x + Math.cos(v.heading) * 0.65;
      const targetZ = v.z - Math.sin(v.heading) * 0.65;
      p.x = THREE.MathUtils.lerp(anim.fromX, targetX, smoothT);
      p.z = THREE.MathUtils.lerp(anim.fromZ, targetZ, smoothT);
      p.y = THREE.MathUtils.lerp(anim.fromY, v.y + 0.12, smoothT);
      p.heading = Math.atan2(targetX - anim.fromX, targetZ - anim.fromZ);
      p.walkPhase += dt * 11;
      animateCharacterGait(p.rig, p.walkPhase, 1 - rawT * 0.5, 0.25, false, false, this.elapsed, p.weapon);
      p.rig.group.position.set(p.x, p.y, p.z);
      p.rig.group.rotation.y = p.heading;

      if (rawT >= 1) {
        this.enterExitAnim = null;
        this.activeVehicle = v;
        if (!this.unlockedVehicles.has(v.kind)) {
          this.unlockedVehicles.add(v.kind);
          this.saveGameProgress(true);
        }
        v.suspVel -= 1.85;
        v.roll += 0.055;
        if (v.kind === 'bati' || v.kind === 'jetski') {
          this.seatCharacterOnBike(p.rig, v);
        } else {
          p.rig.group.visible = false;
        }
        p.x = v.x;
        p.y = v.y;
        p.z = v.z;
        p.heading = v.heading;
        this.applyVehicleLightState(v);
        this.emitHud();
      }
    } else {
      p.x = THREE.MathUtils.lerp(anim.fromX, anim.toX, smoothT);
      p.z = THREE.MathUtils.lerp(anim.fromZ, anim.toZ, smoothT);
      p.y = THREE.MathUtils.lerp(anim.fromY, anim.toY, smoothT);
      p.walkPhase += dt * 10.5;
      animateCharacterGait(p.rig, p.walkPhase, 1 - rawT * 0.6, 0.15, false, false, this.elapsed, p.weapon);
      p.rig.group.position.set(p.x, p.y, p.z);
      p.rig.group.rotation.y = p.heading;

      if (rawT >= 1) {
        this.enterExitAnim = null;
        p.x = anim.toX;
        p.y = anim.toY;
        p.z = anim.toZ;
        p.rig.group.position.set(p.x, p.y, p.z);
        this.emitHud();
      }
    }
  }

  private updatePlayerOnFoot(dt: number): void {
    const p = this.player;
    let moveFwd = 0;
    let moveRight = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveFwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveFwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveRight -= 1;

    moveFwd += this.virtualInput.joyY;
    moveRight += this.virtualInput.joyX;

    const mag = Math.hypot(moveFwd, moveRight);
    const sprinting =
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualInput.sprint) &&
      p.stamina > 4 &&
      mag > 0.1;

    if (sprinting) p.stamina = Math.max(0, p.stamina - 22 * dt);
    else p.stamina = Math.min(100, p.stamina + 16 * dt);

    const moving = mag > 0.05;
    const preGroundY = this.getGroundHeight(p.x, p.z);
    const swimmingNow = preGroundY < -0.52 && p.y <= -0.25;
    const baseSpeed = swimmingNow ? (sprinting ? 6.2 : 3.8) : sprinting ? 11.4 : 6.4;

    p.walkBlend = THREE.MathUtils.damp(p.walkBlend ?? 0, moving ? 1 : 0, 12, dt);
    if (moving) {
      this.crosshairSpread = Math.max(this.crosshairSpread, sprinting ? 0.42 : 0.2);
    }

    if (moving) {
      const nf = moveFwd / mag;
      const nr = moveRight / mag;
      const fwdX = Math.sin(this.camYaw);
      const fwdZ = Math.cos(this.camYaw);
      const rightX = -Math.cos(this.camYaw);
      const rightZ = Math.sin(this.camYaw);

      const dirX = fwdX * nf + rightX * nr;
      const dirZ = fwdZ * nf + rightZ * nr;
      const targetHeading = this.isAiming ? this.camYaw : Math.atan2(dirX, dirZ);

      let diff = targetHeading - p.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.heading += diff * Math.min(1, dt * (swimmingNow ? 7 : 12));

      p.x += dirX * baseSpeed * dt;
      p.z += dirZ * baseSpeed * dt;
      p.walkPhase += dt * (sprinting ? 12.2 : 8.2);

      // Automatically follow behind the character without needing manual camera turning
      if (!this.isAiming && !this.draggingLook && !this.pointerLocked && this.activeTouchId === null) {
        if (nf >= -0.25) {
          let camDiff = p.heading - this.camYaw;
          while (camDiff > Math.PI) camDiff -= Math.PI * 2;
          while (camDiff < -Math.PI) camDiff += Math.PI * 2;
          this.camYaw += camDiff * Math.min(1, dt * 3.8);
        }
        this.camPitch = THREE.MathUtils.damp(this.camPitch, 0.22, 2.8, dt);
      }
    } else if (this.isAiming) {
      let diff = this.camYaw - p.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.heading += diff * Math.min(1, dt * 14);
    } else if (!this.draggingLook && !this.pointerLocked && this.activeTouchId === null) {
      let camDiff = p.heading - this.camYaw;
      while (camDiff > Math.PI) camDiff -= Math.PI * 2;
      while (camDiff < -Math.PI) camDiff += Math.PI * 2;
      this.camYaw += camDiff * Math.min(1, dt * 2.2);
      this.camPitch = THREE.MathUtils.damp(this.camPitch, 0.22, 2.2, dt);
    }

    let groundY = this.getGroundHeight(p.x, p.z);
    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (
        p.x >= b.minX - 0.15 &&
        p.x <= b.maxX + 0.15 &&
        p.z >= b.minZ - 0.15 &&
        p.z <= b.maxZ + 0.15 &&
        p.y >= b.height - 1.35
      ) {
        groundY = Math.max(groundY, b.height);
      }
    }
    const isInDeepWater = groundY < -0.52;
    if (isInDeepWater && p.y <= -0.25) {
      p.y = THREE.MathUtils.damp(p.y, -0.48, 8, dt);
      p.vy = 0;
      p.wasInAir = false;
      this.swimSplashAccum += dt;
      if (moving && this.swimSplashAccum > 0.26) {
        this.swimSplashAccum = 0;
        this.spawnSmoke(p.x, -0.14, p.z);
      }
    } else {
      p.vy -= 22 * dt;
      p.y += p.vy * dt;
      const inAirNow = p.y > groundY + 0.18;
      if (p.y <= groundY) {
        if (p.wasInAir && p.vy < -5) {
          p.landSquat = Math.min(1, Math.abs(p.vy) / 14);
          this.spawnSmoke(p.x, groundY + 0.1, p.z, true);
        }
        if (p.vy < -28 && !this.godMode && !(this.specialActive && this.activeId === 'trevor')) {
          this.damagePlayer(45);
        }
        p.y = groundY;
        p.vy = 0;
        p.wasInAir = false;
      } else if (inAirNow) {
        p.wasInAir = true;
      }
    }
    p.landSquat = THREE.MathUtils.damp(p.landSquat ?? 0, 0, 11, dt);

    p.x = THREE.MathUtils.clamp(p.x, -CITY_LIMIT, CITY_LIMIT);
    const maxPlayerZ = OCEAN_END_Z - 12;
    p.z = THREE.MathUtils.clamp(p.z, NORTH_LIMIT, maxPlayerZ);

    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (p.y < b.height - 0.5) {
        const res = this.resolveCircleRect(p.x, p.z, 0.55, b);
        p.x = res.x;
        p.z = res.z;
      }
    }

    const inAirNow = p.y > groundY + 0.18 && !isInDeepWater;
    if (sprinting && !inAirNow && !isInDeepWater && (p.z > COAST_Z + 8 || (p.x > 110 && p.z < -110)) && Math.random() < 0.25) {
      this.spawnSmoke(p.x, groundY + 0.12, p.z, true);
    }

    if (isInDeepWater && p.y <= -0.25) {
      p.rig.weaponGroup.visible = false;
      animateCharacterSwim(p.rig, this.elapsed, moving ? 1 : 0, sprinting ? 1 : 0);
    } else if (inAirNow) {
      p.rig.pelvisGroup.position.y = 0.89;
      p.rig.torsoGroup.rotation.set(0.14, 0, 0);
      p.rig.leftLeg.rotation.set(-0.42, 0, 0);
      p.rig.leftKnee.rotation.set(0.85, 0, 0);
      p.rig.rightLeg.rotation.set(0.18, 0, 0);
      p.rig.rightKnee.rotation.set(0.45, 0, 0);
      p.rig.leftArm.rotation.set(-0.6, 0, 0.28);
      p.rig.rightArm.rotation.set(-0.6, 0, -0.28);
    } else {
      p.rig.setWeaponVisual(p.weapon);
      animateCharacterGait(
        p.rig,
        p.walkPhase,
        p.walkBlend,
        sprinting ? 1 : 0,
        this.isAiming,
        this.muzzleTimer > 0,
        this.elapsed,
        p.weapon,
        this.weaponRecoil,
        p.landSquat,
      );
    }

    p.rig.group.position.set(p.x, p.y, p.z);
    p.rig.group.rotation.y = p.heading;
  }

  private updateHelicopter(dt: number, v: VehicleEntity): void {
    const p = this.player;
    let fwd = 0;
    let yawInput = 0;
    let lift = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) yawInput += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) yawInput -= 1;
    if (this.keys.has('Space') || this.virtualInput.handbrake) lift += 1;
    if (this.keys.has('ShiftLeft') || this.keys.has('ControlLeft') || this.virtualInput.sprint) lift -= 1;

    fwd += this.virtualInput.pedalY !== 0 ? this.virtualInput.pedalY : this.virtualInput.joyY;
    yawInput -= this.virtualInput.joyX;

    v.heading += yawInput * 1.9 * dt;
    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);

    const targetSpeed = fwd * 44;
    v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, 2.2, dt);
    v.vx = THREE.MathUtils.damp(v.vx, fwdX * v.speed, 2.5, dt);
    v.vz = THREE.MathUtils.damp(v.vz, fwdZ * v.speed, 2.5, dt);

    const targetVy = lift * 18;
    v.vy = THREE.MathUtils.damp(v.vy, targetVy, 3.2, dt);

    v.x = THREE.MathUtils.clamp(v.x + v.vx * dt, -CITY_LIMIT - 80, CITY_LIMIT + 80);
    v.z = THREE.MathUtils.clamp(v.z + v.vz * dt, NORTH_LIMIT - 80, OCEAN_END_Z + 80);
    v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, 0, 520);

    let floorY = Math.max(0, this.getVehicleGroundHeight(v.x, v.z));
    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (v.x >= b.minX && v.x <= b.maxX && v.z >= b.minZ && v.z <= b.maxZ) {
        if (v.y >= b.height - 2.0) {
          floorY = Math.max(floorY, b.height);
        }
      }
    }
    if (v.y <= floorY) {
      v.y = floorY;
      v.vy = Math.max(0, v.vy);
      v.onGround = true;
    } else {
      v.onGround = false;
    }

    if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += dt * 28;
    if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += dt * 36;

    v.pitch = THREE.MathUtils.damp(v.pitch, fwd * 0.24, 5, dt);
    v.roll = THREE.MathUtils.damp(v.roll, -yawInput * 0.18, 5, dt);
    v.rig.bodyPivot.rotation.x = v.pitch;
    v.rig.bodyPivot.rotation.z = v.roll;

    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.y = v.heading;

    if (v.headlightsOn || (v.hornFlashTimer ?? 0) > 0) {
      this.headlightSpot.position.set(v.x + fwdX * 2.0, v.y + 0.7, v.z + fwdZ * 2.0);
      this.headlightTarget.position.set(v.x + fwdX * 20, 0, v.z + fwdZ * 20);
      this.headlightSpot.intensity = this.timeOfDay === 'night' ? 110 : this.timeOfDay === 'sunset' ? 45 : 22;
    } else {
      this.headlightSpot.intensity = 0;
    }

    p.x = v.x;
    p.y = v.y;
    p.z = v.z;
    p.heading = v.heading;
  }

  private updateAirplane(dt: number, v: VehicleEntity): void {
    const p = this.player;
    const spec = VEHICLE_SPECS[v.kind];

    let throttle = 0;
    let yawInput = 0;
    let pitchInput = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) throttle += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) throttle -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) yawInput += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) yawInput -= 1;
    if (this.keys.has('Space') || this.virtualInput.handbrake) pitchInput += 1;
    if (this.keys.has('ShiftLeft') || this.keys.has('ControlLeft') || this.virtualInput.sprint) pitchInput -= 1;

    throttle += this.virtualInput.pedalY !== 0 ? this.virtualInput.pedalY : this.virtualInput.joyY;
    yawInput -= this.virtualInput.joyX;
    throttle = THREE.MathUtils.clamp(throttle, -1, 1);
    yawInput = THREE.MathUtils.clamp(yawInput, -1, 1);

    this.playerThrottleActive = Math.abs(throttle) > 0.1 || v.speed > 20;

    const takeoffSpeed = v.kind === 'fighter_jet' ? 30 : v.kind === 'private_jet' ? 33 : 36;
    if (throttle > 0) {
      v.speed += spec.accel * throttle * dt;
    } else if (throttle < 0) {
      if (v.speed > 1.5) {
        v.speed -= spec.accel * (v.onGround ? 1.45 : 0.75) * (-throttle) * dt;
      } else if (v.onGround) {
        v.speed += spec.accel * 0.35 * throttle * dt;
      }
    } else {
      v.speed = THREE.MathUtils.damp(v.speed, v.onGround ? 0 : Math.max(takeoffSpeed * 0.78, v.speed * 0.992), 0.45, dt);
    }
    v.speed = THREE.MathUtils.clamp(v.speed, v.onGround ? -spec.reverseSpeed : 18, spec.maxSpeed);

    const hasLift = v.speed >= takeoffSpeed;
    const steerScale = v.onGround ? THREE.MathUtils.clamp(Math.abs(v.speed) / 8, 0.25, 1) : 1.0;
    v.heading += yawInput * spec.turnRate * steerScale * dt;

    // Automatic runway climb assist once takeoff speed is reached + manual Space climb / Shift dive
    let targetPitch = v.pitch;
    if (hasLift && pitchInput > 0) {
      targetPitch = THREE.MathUtils.clamp(v.pitch + 0.65 * dt, -0.58, 0.62);
    } else if (!v.onGround && pitchInput < 0) {
      targetPitch = THREE.MathUtils.clamp(v.pitch - 0.65 * dt, -0.58, 0.62);
    } else if (v.onGround && hasLift && throttle > 0.35) {
      // Smoothly rotate nose up on runway once reaching takeoff speed so W alone lifts into the sky
      targetPitch = THREE.MathUtils.damp(v.pitch, 0.14, 3.2, dt);
    } else if (!v.onGround) {
      // Level flight trim when airborne with no vertical key held
      targetPitch = THREE.MathUtils.damp(v.pitch, v.speed < takeoffSpeed ? -0.14 : 0.0, 2.2, dt);
    } else {
      targetPitch = THREE.MathUtils.damp(v.pitch, 0, 6.0, dt);
    }
    v.pitch = targetPitch;

    const targetRoll = v.onGround ? -yawInput * 0.04 : -yawInput * 0.58;
    v.roll = THREE.MathUtils.damp(v.roll, targetRoll, 5.2, dt);

    const horizSpeed = Math.cos(v.pitch) * v.speed;
    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);
    v.vx = fwdX * horizSpeed;
    v.vz = fwdZ * horizSpeed;
    v.vy = Math.sin(v.pitch) * v.speed;

    v.x = THREE.MathUtils.clamp(v.x + v.vx * dt, -CITY_LIMIT - 160, CITY_LIMIT + 160);
    v.z = THREE.MathUtils.clamp(v.z + v.vz * dt, NORTH_LIMIT - 160, OCEAN_END_Z + 160);

    let floorY = Math.max(-0.2, this.getVehicleGroundHeight(v.x, v.z));
    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (v.x >= b.minX - 2 && v.x <= b.maxX + 2 && v.z >= b.minZ - 2 && v.z <= b.maxZ + 2) {
        if (v.y >= b.height - 2.0) {
          floorY = Math.max(floorY, b.height);
        } else {
          const res = this.resolveCircleRect(v.x, v.z, spec.halfWidth * 0.65, b);
          if (res.hit) {
            v.x = res.x;
            v.z = res.z;
            v.speed *= 0.65;
            this.audio.playImpact(0.5);
          }
        }
      }
    }

    const nextY = v.y + v.vy * dt;
    if (nextY <= floorY) {
      v.y = floorY;
      v.vy = Math.max(0, v.vy);
      v.onGround = true;
      if (v.pitch < 0) v.pitch = 0;
    } else {
      v.y = Math.min(550, nextY);
      v.onGround = false;
    }

    if (v.onGround) {
      const wheelSpin = v.speed * dt * 2.2;
      v.rig.wheels.forEach((w) => (w.rotation.x += wheelSpin));
    }

    v.rig.bodyPivot.rotation.x = -v.pitch;
    v.rig.bodyPivot.rotation.z = v.roll;
    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.set(0, v.heading, 0);

    if (v.rig.exhaustFlames) {
      const burnerOn = throttle > 0.25 || v.speed > 36;
      for (const flame of v.rig.exhaustFlames) {
        flame.visible = burnerOn;
        if (burnerOn) {
          const pulse = 0.85 + Math.random() * 0.45;
          flame.scale.set(pulse, 0.9 + (v.speed / spec.maxSpeed) * 0.8, pulse);
        }
      }
    }

    if (v.headlightsOn) {
      this.headlightSpot.position.set(v.x + fwdX * 4.2, v.y + 1.2, v.z + fwdZ * 4.2);
      this.headlightTarget.position.set(v.x + fwdX * 32, Math.max(0, v.y - 2), v.z + fwdZ * 32);
      this.headlightSpot.intensity = this.timeOfDay === 'night' ? 95 : 28;
    } else {
      this.headlightSpot.intensity = 0;
    }

    p.x = v.x;
    p.y = v.y;
    p.z = v.z;
    p.heading = v.heading;
  }

  private updateWatercraft(dt: number, v: VehicleEntity): void {
    const p = this.player;
    const spec = VEHICLE_SPECS[v.kind];

    let throttle = 0;
    let steerInput = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) throttle += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) throttle -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) steerInput += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) steerInput -= 1;

    throttle += this.virtualInput.pedalY !== 0 ? this.virtualInput.pedalY : this.virtualInput.joyY;
    steerInput -= this.virtualInput.joyX;
    throttle = THREE.MathUtils.clamp(throttle, -1, 1);
    steerInput = THREE.MathUtils.clamp(steerInput, -1, 1);
    const handbrake = this.keys.has('Space') || this.virtualInput.handbrake;

    this.playerThrottleActive = Math.abs(throttle) > 0.1;

    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);
    const rightX = Math.cos(v.heading);
    const rightZ = -Math.sin(v.heading);

    let vForward = v.vx * fwdX + v.vz * fwdZ;
    let vLateral = v.vx * rightX + v.vz * rightZ;

    if (throttle > 0) {
      vForward += spec.accel * (handbrake ? 1.22 : 1.0) * throttle * dt;
    } else if (throttle < 0) {
      vForward += spec.accel * 0.85 * throttle * dt;
    } else {
      vForward = THREE.MathUtils.damp(vForward, 0, 0.9, dt);
    }
    vForward = THREE.MathUtils.clamp(vForward, -spec.reverseSpeed, spec.maxSpeed);

    const speedRatio = Math.min(1, Math.abs(vForward) / spec.maxSpeed);
    const steerFactor = THREE.MathUtils.clamp(Math.abs(vForward) / 4.5, 0.2, 1.0);
    v.heading += steerInput * spec.turnRate * steerFactor * (vForward >= -0.2 ? 1 : -1) * dt;

    const nfx = Math.sin(v.heading);
    const nfz = Math.cos(v.heading);
    const nrx = Math.cos(v.heading);
    const nrz = -Math.sin(v.heading);
    vLateral = THREE.MathUtils.damp(vLateral, 0, handbrake ? 2.4 : spec.grip, dt);

    v.vx = nfx * vForward + nrx * vLateral;
    v.vz = nfz * vForward + nrz * vLateral;
    v.speed = vForward;

    v.x = THREE.MathUtils.clamp(v.x + v.vx * dt, -CITY_LIMIT + 15, CITY_LIMIT - 15);
    const minWaterZ = v.x <= -285 ? 746 : WATER_EDGE_Z + 4;
    v.z = THREE.MathUtils.clamp(v.z + v.vz * dt, minWaterZ, OCEAN_END_Z - 14);
    const waveBob = Math.sin(this.elapsed * 2.6 + v.x * 0.08 + v.z * 0.05) * 0.08;
    v.y = -0.26 + waveBob;

    v.pitch = THREE.MathUtils.damp(v.pitch, -Math.min(0.18, Math.max(0, vForward) * 0.0032), 6, dt);
    v.roll = THREE.MathUtils.damp(v.roll, -steerInput * (v.kind === 'jetski' ? 0.34 : 0.16) * speedRatio, 7, dt);
    v.rig.bodyPivot.rotation.x = v.pitch;
    v.rig.bodyPivot.rotation.z = v.roll;
    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.set(0, v.heading, 0);

    this.wakeAccum += dt;
    if (Math.abs(vForward) > 8 && this.wakeAccum > 0.09) {
      this.wakeAccum = 0;
      const sternDist = spec.halfLength * 0.9;
      this.spawnSmoke(v.x - nfx * sternDist, -0.08, v.z - nfz * sternDist);
    }

    if (v.headlightsOn) {
      this.headlightSpot.position.set(v.x + nfx * 2.0, v.y + 1.0, v.z + nfz * 2.0);
      this.headlightTarget.position.set(v.x + nfx * 24, 0, v.z + nfz * 24);
      this.headlightSpot.intensity = this.timeOfDay === 'night' ? 92 : 24;
    } else {
      this.headlightSpot.intensity = 0;
    }

    p.x = v.x;
    p.y = v.y;
    p.z = v.z;
    p.heading = v.heading;
  }

  private updatePlayerVehicle(dt: number, v: VehicleEntity): void {
    const p = this.player;
    const spec = VEHICLE_SPECS[v.kind];
    const franklinFocus = this.specialActive && this.activeId === 'franklin';

    let throttle = 0;
    let steerInput = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) throttle += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) throttle -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) steerInput += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) steerInput -= 1;

    throttle += this.virtualInput.pedalY !== 0 ? this.virtualInput.pedalY : this.virtualInput.joyY;
    steerInput -= this.virtualInput.joyX;
    throttle = THREE.MathUtils.clamp(throttle, -1, 1);
    steerInput = THREE.MathUtils.clamp(steerInput, -1, 1);

    const handbrake = this.keys.has('Space') || this.virtualInput.handbrake;
    const accelBoost = franklinFocus ? 1.45 : 1.0;

    // Decompose velocity into car local Forward & Lateral axes for realistic arcade-sim drift physics
    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);
    const rightX = Math.cos(v.heading);
    const rightZ = -Math.sin(v.heading);

    let vForward = v.vx * fwdX + v.vz * fwdZ;
    let vLateral = v.vx * rightX + v.vz * rightZ;

    if (throttle > 0) {
      const torqueCurve = 1.12 - 0.34 * Math.min(1, Math.max(0, vForward) / spec.maxSpeed);
      vForward += spec.accel * accelBoost * torqueCurve * throttle * dt;
    } else if (throttle < 0) {
      if (vForward > 1.2) {
        vForward -= spec.accel * 1.8 * (-throttle) * dt;
      } else {
        vForward += spec.accel * 0.72 * throttle * dt;
      }
    } else {
      vForward = THREE.MathUtils.damp(vForward, 0, 1.15, dt);
    }

    if (handbrake) {
      vForward = THREE.MathUtils.damp(vForward, 0, 2.35, dt);
    }
    vForward = THREE.MathUtils.clamp(vForward, -spec.reverseSpeed, spec.maxSpeed);

    const speedRatio = Math.min(1, Math.abs(vForward) / spec.maxSpeed);
    const speedFactor = spec.isTank
      ? 1.0
      : THREE.MathUtils.clamp(Math.abs(vForward) / 6.5, 0, 1);
    const dirSign = vForward >= -0.2 ? 1 : -1;
    const driftBoost = handbrake ? 1.46 : franklinFocus ? 1.55 : 1.0;
    const highSpeedStability = handbrake ? 1.0 : 1.0 - speedRatio * 0.22;
    v.steerAngle = THREE.MathUtils.damp(v.steerAngle, steerInput * 0.44, 11, dt);

   if (v.kind !== 'buzzard') {
      v.heading +=
        steerInput * spec.turnRate * speedFactor * driftBoost * highSpeedStability * dirSign * dt;
    }

    const newFwdX = Math.sin(v.heading);
    const newFwdZ = Math.cos(v.heading);
    const newRightX = Math.cos(v.heading);
    const newRightZ = -Math.sin(v.heading);

    const lateralGrip = !v.onGround && !spec.isBoat && !spec.isPlane && v.kind !== 'buzzard'
      ? 0.45
      : handbrake
        ? Math.max(1.4, spec.grip * 0.24)
        : spec.isTank
          ? 14
          : franklinFocus
            ? spec.grip * 1.65
            : spec.grip * (0.96 - speedRatio * 0.16);

    vLateral = THREE.MathUtils.damp(vLateral, 0, lateralGrip, dt);

    v.vx = newFwdX * vForward + newRightX * vLateral;
    v.vz = newFwdZ * vForward + newRightZ * vLateral;
    v.speed = vForward;

    v.x += v.vx * dt;
    v.z += v.vz * dt;

    // Working Brake Lights, Reverse Indicator & Horn Flash
    v.hornFlashTimer = Math.max(0, (v.hornFlashTimer ?? 0) - dt);
    const braking = (throttle < 0 && vForward > 0.4) || handbrake;
    const reversing = vForward < -0.5;
    v.rig.brakeLights.emissiveIntensity = braking
      ? 3.2
      : reversing
        ? 2.1
        : v.headlightsOn
          ? 0.85
          : 0.3;

    // Rhino Tank Turret tracking & recoil recovery
    if (v.kind === 'rhino' && v.rig.turretPivot) {
      let targetLocalYaw = this.camYaw - v.heading;
      while (targetLocalYaw > Math.PI) targetLocalYaw -= Math.PI * 2;
      while (targetLocalYaw < -Math.PI) targetLocalYaw += Math.PI * 2;
      v.turretYaw = THREE.MathUtils.damp(v.turretYaw, targetLocalYaw, 6, dt);
      v.rig.turretPivot.rotation.y = v.turretYaw;
      if (v.rig.cannonBarrel) {
        v.cannonRecoil = THREE.MathUtils.damp(v.cannonRecoil, 0, 10, dt);
        v.rig.cannonBarrel.position.z = 1.45 - v.cannonRecoil;
      }
    }

    // Skid marks, tire smoke & analog screech calculation
    const absLateral = Math.abs(vLateral);
    const isHardBraking = throttle < -0.45 && vForward > 14;
    const isSliding =
      v.onGround &&
      !spec.isTank &&
      ((handbrake && Math.abs(vForward) > 6) ||
        (absLateral > 4.0 && Math.abs(vForward) > 8) ||
        isHardBraking);

    this.playerThrottleActive = Math.abs(throttle) > 0.1;
    this.screechIntensity =
      !v.onGround || spec.isTank
        ? 0
        : Math.min(
            1,
            Math.max(
              handbrake && Math.abs(vForward) > 6 ? 0.5 + Math.abs(vForward) / 85 : 0,
              (absLateral - 3.2) / 9.5,
              isHardBraking ? 0.45 : 0,
            ),
          );

    if (isSliding) {
      v.skidDistAccum += Math.hypot(v.vx, v.vz) * dt;
      if (v.skidDistAccum >= 0.5) {
        v.skidDistAccum = 0;
        const slipAngle = Math.atan2(v.vx, v.vz);
        const rearDist = spec.halfLength * 0.62;
        const rx = v.x - newFwdX * rearDist;
        const rz = v.z - newFwdZ * rearDist;
        const groundY = this.getVehicleGroundHeight(rx, rz);
        if (spec.isBike) {
          this.addSkidMark(rx, groundY, rz, slipAngle, 0.65, 1.05);
        } else {
          const trackHalf = spec.halfWidth * 0.7;
          this.addSkidMark(
            rx + newRightX * trackHalf,
            groundY,
            rz + newRightZ * trackHalf,
            slipAngle,
            1.0,
            1.08,
          );
          this.addSkidMark(
            rx - newRightX * trackHalf,
            groundY,
            rz - newRightZ * trackHalf,
            slipAngle,
            1.0,
            1.08,
          );
        }
      }
      if (Math.random() < (handbrake ? 0.65 : 0.35)) {
        const rearDist = spec.halfLength * 0.62;
        const trackHalf = spec.isBike ? 0 : spec.halfWidth * 0.68;
        const rx = v.x - newFwdX * rearDist;
        const rz = v.z - newFwdZ * rearDist;
        if (spec.isBike) {
          this.spawnSmoke(rx, v.y + 0.24, rz);
        } else {
          this.spawnSmoke(rx + newRightX * trackHalf, v.y + 0.24, rz + newRightZ * trackHalf);
          this.spawnSmoke(rx - newRightX * trackHalf, v.y + 0.24, rz - newRightZ * trackHalf);
        }
      }
    }

    // Off-road sand/desert dust plumes when speeding across Vespucci Beach or Sandy Ridge
    if (
      v.onGround &&
      Math.abs(vForward) > 10 &&
      (v.z > COAST_Z + 8 || (v.x > 110 && v.z < -110)) &&
      Math.random() < 0.38
    ) {
      const rearDist = spec.halfLength * 0.62;
      this.spawnSmoke(v.x - newFwdX * rearDist, v.y + 0.25, v.z - newFwdZ * rearDist, true);
    }

    if (Math.abs(v.speed) > 28 && !this.specialActive) {
      p.specialCharge = Math.min(100, p.specialCharge + 4 * dt);
    }

    this.applyVehicleGroundAndCollisions(dt, v, true);

    // Damped spring-mass suspension bounce + squat/dive + body roll
    const leanMultiplier = spec.isTank ? 0.015 : spec.isBike ? 0.38 : handbrake ? 0.085 : 0.05;
    const targetRoll =
      -steerInput * speedFactor * leanMultiplier +
      THREE.MathUtils.clamp(vLateral * 0.0042, -0.065, 0.065);
    const accelPitch =
      throttle > 0 && vForward >= 0
        ? -0.032 * throttle
        : braking
          ? 0.04
          : 0;
    v.roll = THREE.MathUtils.damp(v.roll, targetRoll, 9, dt);
    v.pitch = THREE.MathUtils.damp(v.pitch, accelPitch + v.suspVel * 0.025, 10, dt);

    const roadJitter =
      v.onGround && Math.abs(v.speed) > 12
        ? Math.sin(this.elapsed * 38) * 0.004 * Math.min(1, Math.abs(v.speed) / 40)
        : 0;
    v.rig.bodyPivot.position.y = v.suspY + roadJitter;
    v.rig.bodyPivot.rotation.z = v.roll;
    v.rig.bodyPivot.rotation.x = v.pitch;

    // Gear-shift exhaust backfire flames & active SpotLight headlights
    const speedMph = Math.abs(v.speed) * 2.35;
    const gear = v.speed < -0.5 ? 0 : Math.min(6, Math.max(1, Math.floor(speedMph / 24) + 1));
    if (gear > this.prevPlayerGear && throttle > 0.45) {
      this.exhaustFlashTimer = 0.14;
    }
    this.prevPlayerGear = gear;
    if ((handbrake && throttle > 0.4) || (franklinFocus && throttle > 0.6 && Math.random() < 0.16)) {
      this.exhaustFlashTimer = Math.max(this.exhaustFlashTimer, 0.08);
    }
    this.exhaustFlashTimer = Math.max(0, this.exhaustFlashTimer - dt);
    if (v.rig.exhaustFlames) {
      const showFlame = this.exhaustFlashTimer > 0;
      for (const flame of v.rig.exhaustFlames) {
        flame.visible = showFlame;
        if (showFlame) {
          flame.scale.set(
            0.85 + Math.random() * 0.4,
            0.75 + Math.random() * 0.65,
            0.85 + Math.random() * 0.4,
          );
        }
      }
    }

    this.applyVehicleLightState(v);
    if (v.headlightsOn || v.hornFlashTimer > 0) {
      this.headlightSpot.position.set(v.x + newFwdX * 1.9, v.y + 0.9, v.z + newFwdZ * 1.9);
      this.headlightTarget.position.set(
        v.x + newFwdX * 22,
        Math.max(0, v.y + 0.1),
        v.z + newFwdZ * 22,
      );
      this.headlightSpot.intensity =
        v.hornFlashTimer > 0
          ? 120
          : this.timeOfDay === 'night'
            ? 98
            : this.timeOfDay === 'sunset'
              ? 42
              : 24;
    } else {
      this.headlightSpot.intensity = 0;
    }

    if (v.kind === 'bati') {
      p.rig.rightArm.rotation.x = this.muzzleTimer > 0 ? -Math.PI * 0.55 : -0.92;
      p.rig.rightElbow.rotation.x = this.muzzleTimer > 0 ? -0.15 : -0.42;
      p.rig.weaponGroup.visible = this.muzzleTimer > 0;
    }

    if (v.health < 45 && !v.exploded && Math.random() < 0.32) {
      this.spawnSmoke(v.x + newFwdX * 1.4, v.y + 0.95, v.z + newFwdZ * 1.4);
    }

    p.x = v.x;
    p.y = v.y;
    p.z = v.z;
    p.heading = v.heading;
  }

  private damageVehicle(v: VehicleEntity, amount: number): void {
    if (v.exploded || v.kind === 'rhino') return;
    v.health = Math.max(0, v.health - amount);
    if (v.health <= 0 && !v.exploded) {
      v.exploded = true;
      this.triggerExplosion(v.x, v.y + 0.9, v.z);
      if (v === this.activeVehicle) {
        this.damagePlayer(65);
        if (!this.wasted) {
          this.tryEnterOrExitVehicle();
        }
      }
    }
  }

  private applyVehicleGroundAndCollisions(
    dt: number,
    v: VehicleEntity,
    isPlayerDriven: boolean,
  ): void {
    if (v.kind === 'buzzard') {
      if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += dt * 4;
      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.y = v.heading;
      return;
    }

    const spec = VEHICLE_SPECS[v.kind];
    let groundY = this.getVehicleGroundHeight(v.x, v.z);
    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (
        v.x >= b.minX - 0.35 &&
        v.x <= b.maxX + 0.35 &&
        v.z >= b.minZ - 0.35 &&
        v.z <= b.maxZ + 0.35 &&
        v.y >= b.height - 1.5
      ) {
        groundY = Math.max(groundY, b.height);
      }
    }
    const prevVy = v.vy;
    v.vy -= 24 * dt;
    v.y += v.vy * dt;

    if (v.y <= groundY) {
      if (!v.onGround && prevVy < -2.4) {
        v.suspVel -= Math.min(3.8, Math.abs(prevVy) * 0.24);
      } else if (v.onGround) {
        const groundDelta = groundY - v.prevGroundY;
        if (Math.abs(groundDelta) > 0.035) {
          v.suspVel -= THREE.MathUtils.clamp(groundDelta * 13.5, -2.0, 2.0);
        }
      }
      if (isPlayerDriven && !v.onGround) {
        if (this.activeRampIndex >= 0 && v.airborneTime > 0.4) {
          const isNew = !this.completedStuntJumps.has(this.activeRampIndex);
          if (isNew) {
            this.completedStuntJumps.add(this.activeRampIndex);
            this.player.cash += 1500;
            this.audio.playChime('mission');
            this.showBanner(
              `STUNT JUMP COMPLETED (${this.completedStuntJumps.size}/${this.world.ramps.length})`,
              '+$1,500 Hidden Jump Bonus',
            );
            this.saveGameProgress();
          } else {
            this.player.cash += 500;
            this.audio.playChime('cash');
            this.showBanner('STUNT JUMP COMPLETED', '+$500 Air Time Bonus');
          }
        } else if (v.airborneTime > 0.65) {
          this.player.cash += 500;
          this.audio.playChime('cash');
          this.showBanner('AIR TIME BONUS', '+$500');
        }
        this.activeRampIndex = -1;
        this.stuntSlowMoTimer = 0;
      }
      const rampLaunch = this.getRampLaunchVy(v);
      v.y = groundY;
      v.vy = rampLaunch.vy;
      v.onGround = rampLaunch.vy <= 0.5;
      if (isPlayerDriven && rampLaunch.vy > 0.5 && rampLaunch.rampIdx >= 0) {
        this.activeRampIndex = rampLaunch.rampIdx;
        this.stuntSlowMoTimer = 2.1;
      }
      v.airborneTime = 0;
    } else {
      v.onGround = false;
      v.airborneTime += dt;
    }
    v.prevGroundY = groundY;

    // Suspension spring-damper integration
    const suspStiff = spec.isTank ? 185 : spec.isBike ? 135 : 98;
    const suspDamp = spec.isTank ? 18 : spec.isBike ? 12 : 9.6;
    const suspAccel = -suspStiff * v.suspY - suspDamp * v.suspVel;
    v.suspVel += suspAccel * dt;
    v.suspY = THREE.MathUtils.clamp(v.suspY + v.suspVel * dt, -0.22, 0.16);
    if (!isPlayerDriven) {
      v.rig.bodyPivot.position.y = v.suspY;
    }

    v.x = THREE.MathUtils.clamp(v.x, -CITY_LIMIT, CITY_LIMIT);
    const isBoat = !!spec.isBoat;
    const minZ = isBoat ? (v.x <= -285 ? 746 : WATER_EDGE_Z + 2) : NORTH_LIMIT;
    const maxZ = isBoat
      ? OCEAN_END_Z - 12
      : spec.isPlane
        ? OCEAN_END_Z + 120
        : v.x <= -290
          ? 738
          : Math.abs(v.x) < 8
            ? COAST_Z + 102
            : WATER_EDGE_Z - 4;
    if (v.z > maxZ) {
      v.z = maxZ;
      v.speed *= -0.35;
      v.vz *= -0.35;
    }
    if (v.z < minZ) {
      v.z = minZ;
      v.speed *= -0.35;
      v.vz *= -0.35;
    }
    if (isBoat) v.y = -0.26;

    const radius = spec.halfWidth + 0.35;
    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (v.y >= b.height - 1.5) continue;
      const res = this.resolveCircleRect(v.x, v.z, radius, b);
      if (res.hit) {
        v.x = res.x;
        v.z = res.z;
        const impactSpeed = Math.abs(v.speed);
        if (impactSpeed > 14 && isPlayerDriven) {
          this.audio.playImpact(Math.min(1, impactSpeed / 45));
          v.suspVel -= Math.min(2.4, impactSpeed * 0.05);
          this.cameraShake = Math.min(1.0, this.cameraShake + Math.min(0.45, impactSpeed * 0.012));
          this.spawnSparks(v.x, v.y + 0.65, v.z, 7, 0xffb703, 9);
          if (impactSpeed > 30) {
            this.damageVehicle(v, (impactSpeed - 26) * 0.45);
          }
        }
        v.speed *= 0.45;
        v.vx *= 0.45;
        v.vz *= 0.45;
      }
    }

    const wheelSpin = v.speed * dt * 2.2;
    v.rig.wheels.forEach((w) => (w.rotation.x += wheelSpin));
    v.rig.frontSteerPivots.forEach((p) => (p.rotation.y = v.steerAngle));

    let targetTerrainPitch = 0;
    let targetTerrainRoll = 0;
    if (v.onGround) {
      const fx = Math.sin(v.heading);
      const fz = Math.cos(v.heading);
      const lx = Math.cos(v.heading);
      const lz = -Math.sin(v.heading);
      const hFront = this.getVehicleGroundHeight(v.x + fx * 1.4, v.z + fz * 1.4);
      const hBack = this.getVehicleGroundHeight(v.x - fx * 1.4, v.z - fz * 1.4);
      const hLeft = this.getVehicleGroundHeight(v.x + lx * 0.9, v.z + lz * 0.9);
      const hRight = this.getVehicleGroundHeight(v.x - lx * 0.9, v.z - lz * 0.9);
      targetTerrainPitch = THREE.MathUtils.clamp(Math.atan2(hBack - hFront, 2.8), -0.45, 0.45);
      targetTerrainRoll = THREE.MathUtils.clamp(Math.atan2(hLeft - hRight, 1.8), -0.35, 0.35);
    }

    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.y = v.heading;
    v.rig.group.rotation.x = THREE.MathUtils.damp(v.rig.group.rotation.x, targetTerrainPitch, 10, dt);
    v.rig.group.rotation.z = THREE.MathUtils.damp(v.rig.group.rotation.z, targetTerrainRoll, 10, dt);
  }

  private updateAmbientVehicles(dt: number): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;

    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (v === this.activeVehicle) continue;

      if (v.ramCooldown) v.ramCooldown = Math.max(0, v.ramCooldown - dt);

      if (v.isPolice && this.wantedLevel === 0) {
        if (v.rig.policeLight) v.rig.policeLight.intensity = 0;
        if (v.rig.policeRedBeacon) v.rig.policeRedBeacon.emissiveIntensity = 0.2;
        if (v.rig.policeBlueBeacon) v.rig.policeBlueBeacon.emissiveIntensity = 0.2;
      }

      if (v.isPolice && this.wantedLevel > 0) {
        const aimX = this.wantedEvading ? this.lastSeenX : px;
        const aimZ = this.wantedEvading ? this.lastSeenZ : pz;
        const dx = aimX - v.x;
        const dz = aimZ - v.z;
        const distToTarget = Math.hypot(dx, dz);
        const distToPlayer = Math.hypot(px - v.x, pz - v.z);
        const targetHeading = Math.atan2(dx, dz);

        const cop = this.cops.find((c) => c.car === v);
        const playerStopped = !this.activeVehicle || Math.abs(this.activeVehicle.speed) < 3.5;

        const flashPhase = Math.sin(this.elapsed * 16 + v.id);
        if (v.rig.policeRedBeacon && v.rig.policeBlueBeacon && v.rig.policeLight) {
          const activeSiren = !cop || !cop.dead;
          v.rig.policeRedBeacon.emissiveIntensity = activeSiren && flashPhase > 0 ? 4.2 : 0.2;
          v.rig.policeBlueBeacon.emissiveIntensity = activeSiren && flashPhase <= 0 ? 4.2 : 0.2;
          v.rig.policeLight.color.setHex(flashPhase > 0 ? 0xff2222 : 0x2266ff);
          v.rig.policeLight.intensity = activeSiren ? 5.5 : 0;
        }

        if (cop && (!cop.inCar || cop.dead)) {
          v.speed = THREE.MathUtils.damp(v.speed, 0, 6.5, dt);
          v.vx = Math.sin(v.heading) * v.speed;
          v.vz = Math.cos(v.heading) * v.speed;
          v.x += v.vx * dt;
          v.z += v.vz * dt;
        } else if (v.policeRole === 'roadblock') {
          v.speed = THREE.MathUtils.damp(v.speed, 0, 7.0, dt);
          v.vx = Math.sin(v.heading) * v.speed;
          v.vz = Math.cos(v.heading) * v.speed;
          v.x += v.vx * dt;
          v.z += v.vz * dt;
          v.roadblockTimer = (v.roadblockTimer ?? 0) - dt;

          if (playerStopped && distToPlayer < 24 && !this.wantedEvading && cop && cop.inCar && !cop.dead) {
            cop.inCar = false;
            let exitX = v.x + Math.cos(v.heading) * 2.55;
            let exitZ = v.z - Math.sin(v.heading) * 2.55;
            for (const b of this.world.buildings) {
              const res = this.resolveCircleRect(exitX, exitZ, 0.65, b);
              exitX = res.x;
              exitZ = res.z;
            }
            cop.x = THREE.MathUtils.clamp(exitX, -CITY_LIMIT + 2, CITY_LIMIT - 2);
            cop.z = THREE.MathUtils.clamp(exitZ, NORTH_LIMIT + 2, BEACH_END_Z - 6);
            cop.y = this.getGroundHeight(cop.x, cop.z);
            cop.heading = Math.atan2(px - cop.x, pz - cop.z);
            cop.shootCooldown = 0.45;
            cop.rig.group.visible = true;
            cop.rig.group.rotation.set(0, cop.heading, 0);
            cop.rig.group.position.set(cop.x, cop.y, cop.z);
          } else if ((v.roadblockTimer ?? 0) <= 0 && distToPlayer > 78) {
            if (this.wantedLevel >= 2 && distToPlayer > 110) {
              const pHeading = this.activeVehicle ? this.activeVehicle.heading : p.heading;
              this.deployRoadblock(v, px, pz, pHeading);
            } else {
              v.policeRole = 'chase';
            }
          }
        } else {
          let diff = targetHeading - v.heading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;

          const steer = THREE.MathUtils.clamp(diff * 2.5, -1, 1);
          v.steerAngle = steer * 0.4;
          v.heading += steer * 2.35 * dt;

          const shouldStopAndExit = playerStopped && distToPlayer < 24 && !this.wantedEvading;
          const desiredSpeed = shouldStopAndExit
            ? 0
            : distToTarget > 10
              ? 38 + this.wantedLevel * 3
              : 18;
          v.speed = THREE.MathUtils.damp(v.speed, desiredSpeed, shouldStopAndExit ? 6.5 : 3.6, dt);
          v.vx = Math.sin(v.heading) * v.speed;
          v.vz = Math.cos(v.heading) * v.speed;
          v.x += v.vx * dt;
          v.z += v.vz * dt;

          if (shouldStopAndExit && Math.abs(v.speed) < 5.2 && cop && cop.inCar && !cop.dead) {
            cop.inCar = false;
            let exitX = v.x + Math.cos(v.heading) * 2.55;
            let exitZ = v.z - Math.sin(v.heading) * 2.55;
            for (const b of this.world.buildings) {
              const res = this.resolveCircleRect(exitX, exitZ, 0.65, b);
              exitX = res.x;
              exitZ = res.z;
            }
            cop.x = THREE.MathUtils.clamp(exitX, -CITY_LIMIT + 2, CITY_LIMIT - 2);
            cop.z = THREE.MathUtils.clamp(exitZ, NORTH_LIMIT + 2, BEACH_END_Z - 6);
            cop.y = this.getGroundHeight(cop.x, cop.z);
            cop.heading = Math.atan2(px - cop.x, pz - cop.z);
            cop.shootCooldown = 0.4;
            cop.rig.group.visible = true;
            cop.rig.group.rotation.set(0, cop.heading, 0);
            cop.rig.group.position.set(cop.x, cop.y, cop.z);
          }

          if (!shouldStopAndExit && distToPlayer < 4.2 && (!this.activeVehicle || this.activeVehicle.y < 3)) {
            if (this.activeVehicle) {
              if (this.activeVehicle.kind !== 'rhino' && (v.ramCooldown ?? 0) <= 0) {
                v.ramCooldown = 1.4;
                this.activeVehicle.vx += Math.sin(v.heading) * 10;
                this.activeVehicle.vz += Math.cos(v.heading) * 10;
                this.audio.playImpact(0.65);
                this.damageVehicle(this.activeVehicle, 6);
                this.damagePlayer(6);
              }
            } else {
              this.damagePlayer(20 * dt * 4);
            }
          }
        }
      } else if (v.isTraffic) {
        const axis = v.trafficAxis ?? 'z';
        const dir = v.trafficDir ?? 1;
        const roadCoord = v.trafficRoadCoord ?? 0;
        const baseSpeed = v.trafficBaseSpeed ?? 14;
        const laneOffset = 3.6;

        // Traffic signal cycle (6.2s N/S green, 0.8s all-red clearance, 6.2s E/W green, 0.8s clearance)
        const cyclePos = this.elapsed % 14;
        const nsGreen = cyclePos < 6.2;
        const ewGreen = cyclePos >= 7.0 && cyclePos < 13.2;

        // Target lane center
        const targetLaneX = axis === 'z' ? roadCoord + (dir === 1 ? -laneOffset : laneOffset) : v.x;
        const targetLaneZ = axis === 'x' ? roadCoord + (dir === 1 ? laneOffset : -laneOffset) : v.z;
        const targetHeading =
          axis === 'z' ? (dir === 1 ? 0 : Math.PI) : dir === 1 ? Math.PI / 2 : -Math.PI / 2;

        // Smooth lane centering & heading alignment
        if (axis === 'z') {
          v.x = THREE.MathUtils.damp(v.x, targetLaneX, 3.5, dt);
        } else {
          v.z = THREE.MathUtils.damp(v.z, targetLaneZ, 3.5, dt);
        }
        let hDiff = targetHeading - v.heading;
        while (hDiff > Math.PI) hDiff -= Math.PI * 2;
        while (hDiff < -Math.PI) hDiff += Math.PI * 2;
        v.heading += hDiff * Math.min(1, dt * 6);
        v.steerAngle = THREE.MathUtils.clamp(hDiff * 0.5, -0.35, 0.35);

        // Intersection approach & right-turn / stop-line check
        const isVillage = !!v.isVillageTraffic;
        const crossAxes = isVillage
          ? axis === 'z'
            ? [-440, -290, -140, 0, 140]
            : [420, 560, 700, 840]
          : ROAD_AXES;
        const posAlong = axis === 'z' ? v.z : v.x;
        let stopAtIntersection = false;
        let approachedCoord: number | null = null;
        for (const crossCoord of crossAxes) {
          const distToCenter = (crossCoord - posAlong) * dir;
          if (distToCenter > -1 && distToCenter < 18) {
            approachedCoord = crossCoord;
            const interX = axis === 'z' ? roadCoord : crossCoord;
            const interZ = axis === 'x' ? roadCoord : crossCoord;

            const canTurnRight = isVillage
              ? (axis === 'z' ? crossCoord >= -290 && crossCoord <= 140 : crossCoord >= 420 && crossCoord <= 840) &&
                (v.id + Math.abs(Math.floor(crossCoord / 70))) % 3 === 0
              : Math.abs(crossCoord) <= 140 && (v.id + Math.floor(crossCoord / 70)) % 4 === 0;

            // Right turn onto perpendicular road when crossing center cleanly
            if (
              distToCenter > -1.0 &&
              distToCenter < 2.2 &&
              v.committedIntersection === crossCoord &&
              canTurnRight
            ) {
              v.committedIntersection = null;
              if (axis === 'z') {
                v.trafficAxis = 'x';
                v.trafficRoadCoord = crossCoord;
                // Turning right: +Z -> -X (-1), -Z -> +X (+1)
                v.trafficDir = dir === 1 ? -1 : 1;
              } else {
                v.trafficAxis = 'z';
                v.trafficRoadCoord = crossCoord;
                // Turning right: +X -> +Z (+1), -X -> -Z (-1)
                v.trafficDir = dir === 1 ? 1 : -1;
              }
              break;
            }

            if (distToCenter > 8.6 && distToCenter < 16.5 && v.committedIntersection !== crossCoord) {
              const isGreen = axis === 'z' ? nsGreen : ewGreen;
              let crossTrafficOccupied = false;
              if (Math.hypot(px - interX, pz - interZ) < 9.0) {
                crossTrafficOccupied = true;
              }
              if (!crossTrafficOccupied) {
                for (let j = 0; j < this.vehicles.length; j++) {
                  if (j === i) continue;
                  const ov = this.vehicles[j];
                  if (Math.hypot(ov.x - interX, ov.z - interZ) < 7.8) {
                    crossTrafficOccupied = true;
                    break;
                  }
                }
              }
              if (!isGreen || crossTrafficOccupied) {
                stopAtIntersection = true;
              } else {
                v.committedIntersection = crossCoord;
              }
            }
            break;
          }
        }
        if (approachedCoord === null) {
          v.committedIntersection = null;
        }

        // Forward corridor scan for blocking vehicles, player, or pedestrians
        const fwdX = Math.sin(v.heading);
        const fwdZ = Math.cos(v.heading);
        const rightX = Math.cos(v.heading);
        const rightZ = -Math.sin(v.heading);

        let blockedAhead = false;
        let blockedByActor = false;
        let slowedAhead = false;

        // Check player (on foot or in vehicle)
        const pdx = px - v.x;
        const pdz = pz - v.z;
        const pFwd = pdx * fwdX + pdz * fwdZ;
        const pLat = Math.abs(pdx * rightX + pdz * rightZ);
        if (pFwd > 1.2 && pFwd < 13.5 && pLat < 2.75 && (!this.activeVehicle || this.activeVehicle.y < 3)) {
          if (pFwd < 9.6) {
            blockedAhead = true;
            blockedByActor = true;
          } else {
            slowedAhead = true;
          }
        }

        // Check other vehicles ahead
        for (let j = 0; j < this.vehicles.length; j++) {
          if (j === i) continue;
          const ov = this.vehicles[j];
          const odx = ov.x - v.x;
          const odz = ov.z - v.z;
          const oFwd = odx * fwdX + odz * fwdZ;
          const oLat = Math.abs(odx * rightX + odz * rightZ);
          if (oFwd > 1.4 && oFwd < 13.0 && oLat < 2.35) {
            if (oFwd < 8.5) {
              blockedAhead = true;
              if (!ov.isTraffic || Math.abs(ov.speed) < 2.0) {
                blockedByActor = true;
              }
            } else {
              slowedAhead = true;
            }
          }
        }

        // Check pedestrians crossing ahead
        for (let k = 0; k < this.peds.length; k++) {
          const ped = this.peds[k];
          if (ped.downed) continue;
          const kdx = ped.x - v.x;
          const kdz = ped.z - v.z;
          const kFwd = kdx * fwdX + kdz * fwdZ;
          const kLat = Math.abs(kdx * rightX + kdz * rightZ);
          if (kFwd > 1.0 && kFwd < 9.5 && kLat < 2.1) {
            blockedAhead = true;
            blockedByActor = true;
            break;
          }
        }

        const shouldStop = stopAtIntersection || blockedAhead;
        const targetSpeed = shouldStop ? 0 : slowedAhead ? baseSpeed * 0.45 : baseSpeed;
        v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, shouldStop ? 6.5 : 3.0, dt);

        // Brake lights + horn flash + honk when blocked
        v.hornFlashTimer = Math.max(0, (v.hornFlashTimer ?? 0) - dt);
        v.honkCooldown = Math.max(0, (v.honkCooldown ?? 0) - dt);
        v.rig.brakeLights.emissiveIntensity = shouldStop || v.speed < 2.2 ? 2.9 : v.headlightsOn ? 0.8 : 0.3;
        this.applyVehicleLightState(v);

        if (blockedAhead && (blockedByActor || !stopAtIntersection) && v.speed < 4.5) {
          v.blockedTimer = (v.blockedTimer ?? 0) + dt;
          if (v.blockedTimer > 0.5 && v.honkCooldown <= 0) {
            v.honkCooldown = 2.3 + Math.random() * 1.6;
            v.hornFlashTimer = 0.22;
            const distPlayer = Math.hypot(v.x - px, v.z - pz);
            if (distPlayer < 75) {
              const vol = 0.26 * Math.pow(Math.max(0, 1 - distPlayer / 75), 1.35);
              this.audio.playHorn(vol, 0.9 + (v.id % 5) * 0.045, v.id % 2 === 0);
            }
          }
        } else {
          v.blockedTimer = Math.max(0, (v.blockedTimer ?? 0) - dt * 2.5);
        }

        v.vx = Math.sin(v.heading) * v.speed;
        v.vz = Math.cos(v.heading) * v.speed;
        v.x += v.vx * dt;
        v.z += v.vz * dt;

        if (isVillage) {
          const minVx = axis === 'x' && roadCoord < -360 ? 425 : 265;
          if (v.x > 905) {
            v.x = minVx;
            v.committedIntersection = null;
          }
          if (v.x < minVx) {
            v.x = 905;
            v.committedIntersection = null;
          }
          if (v.z > 175) {
            v.z = -435;
            v.committedIntersection = null;
          }
          if (v.z < -440) {
            v.z = 175;
            v.committedIntersection = null;
          }
        } else {
          if (v.x > 232) {
            v.x = -232;
            v.committedIntersection = null;
          }
          if (v.x < -232) {
            v.x = 232;
            v.committedIntersection = null;
          }
          if (v.z > 232) {
            v.z = -232;
            v.committedIntersection = null;
          }
          if (v.z < -232) {
            v.z = 232;
            v.committedIntersection = null;
          }
        }
      } else {
        v.speed = THREE.MathUtils.damp(v.speed, 0, 3, dt);
        v.vx = THREE.MathUtils.damp(v.vx, 0, 3, dt);
        v.vz = THREE.MathUtils.damp(v.vz, 0, 3, dt);
        v.x += v.vx * dt;
        v.z += v.vz * dt;
        v.rig.brakeLights.emissiveIntensity = v.headlightsOn ? 0.65 : 0.25;
      }

      this.applyVehicleGroundAndCollisions(dt, v, false);

      if (
        this.activeVehicle &&
        this.activeVehicle.kind !== 'buzzard' &&
        !VEHICLE_SPECS[this.activeVehicle.kind].isPlane &&
        !VEHICLE_SPECS[this.activeVehicle.kind].isBoat
      ) {
        const av = this.activeVehicle;
        const dx = av.x - v.x;
        const dz = av.z - v.z;
        const dist = Math.hypot(dx, dz);
        const hitDist = av.kind === 'rhino' ? 3.8 : 3.0;
        if (dist > 0.01 && dist < hitDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = hitDist - dist;
          if (av.kind === 'rhino') {
            v.x -= nx * (overlap + 1.5);
            v.z -= nz * (overlap + 1.5);
            v.vy = 5.5;
            v.onGround = false;
            if (Math.abs(av.speed) > 6) {
              this.triggerExplosion(v.x, v.y + 0.8, v.z);
            }
          } else {
            av.x += nx * overlap * 0.5;
            av.z += nz * overlap * 0.5;
            v.x -= nx * overlap * 0.5;
            v.z -= nz * overlap * 0.5;
            const relSpeed = Math.abs(av.speed - v.speed);
            if (relSpeed > 12) {
              this.audio.playImpact(Math.min(1, relSpeed / 40));
              this.cameraShake = Math.min(1.0, this.cameraShake + Math.min(0.4, relSpeed * 0.011));
              this.spawnSparks((av.x + v.x) * 0.5, av.y + 0.7, (av.z + v.z) * 0.5, 6, 0xffb703, 8);
            }
            if (v.isPolice && relSpeed > 4) {
              this.registerPoliceCrashCrime();
            }
            av.speed *= 0.78;
            v.speed += relSpeed * 0.4;
          }
          if (v.isPolice && av.kind === 'rhino') {
            this.registerPoliceCrashCrime();
          }
        }
      }
    }
  }

  private updateRoadblockBarriers(dt: number): void {
    for (let i = this.roadblockBarriers.length - 1; i >= 0; i--) {
      const b = this.roadblockBarriers[i];
      b.life -= dt;
      if (!b.hit) {
        for (const v of this.vehicles) {
          if (v === this.activeVehicle || Math.abs(v.speed) > 4) {
            if (Math.hypot(v.x - b.x, v.z - b.z) < 2.5 && v.y < b.y + 2.0) {
              b.hit = true;
              b.vx = v.vx * 0.7 + (Math.random() - 0.5) * 4;
              b.vy = 5.5 + Math.abs(v.speed) * 0.12;
              b.vz = v.vz * 0.7 + (Math.random() - 0.5) * 4;
              b.life = 2.4;
              this.audio.playImpact(0.45);
              break;
            }
          }
        }
      } else {
        b.vy -= 19 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        b.rotX += dt * 7;
        b.mesh.position.set(b.x, b.y, b.z);
        b.mesh.rotation.x = b.rotX;
      }

      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        this.roadblockBarriers.splice(i, 1);
      }
    }
  }

  private updateCops(dt: number): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const py = this.activeVehicle ? this.activeVehicle.y : p.y;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    const playerSpeed = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;

    for (let i = this.cops.length - 1; i >= 0; i--) {
      const cop = this.cops[i];
      if (cop.dead) {
        cop.deadTimer -= dt;
        cop.downTime = (cop.downTime ?? 0) + dt;
        const tilt = Math.min(1, cop.downTime / 0.28);
        const smoothTilt = 1 - Math.pow(1 - tilt, 3);
        cop.rig.group.rotation.x = smoothTilt * (Math.PI / 2);
        cop.rig.group.rotation.z = smoothTilt * 0.14;
        cop.rig.group.position.set(
          cop.x,
          cop.y + (1 - smoothTilt) * 0.02 + smoothTilt * 0.24,
          cop.z,
        );
        if (cop.deadTimer <= 0) {
          this.scene.remove(cop.rig.group);
          this.cops.splice(i, 1);
          if (this.wantedLevel > 0) this.syncPoliceCount();
        }
        continue;
      }

      if (cop.inCar) {
        cop.rig.group.visible = false;
        continue;
      }

      if (this.wantedLevel === 0) {
        cop.inCar = true;
        cop.rig.group.visible = false;
        cop.rig.muzzleFlash.visible = false;
        continue;
      }

      const dist = Math.hypot(px - cop.x, pz - cop.z);
      const aimX = this.wantedEvading ? this.lastSeenX : px;
      const aimZ = this.wantedEvading ? this.lastSeenZ : pz;

      // Run over by player vehicle
      if (this.activeVehicle && this.activeVehicle.y < 1.5 && playerSpeed > 7 && dist < 2.2) {
        this.damageCop(cop, 100);
        continue;
      }

      // Arrest / BUSTED mechanic when cop closes in on slow/stopped player
      if (
        !this.wasted &&
        !this.busted &&
        !this.wantedEvading &&
        dist < 3.6 &&
        playerSpeed < 3.5 &&
        (!this.activeVehicle || this.activeVehicle.kind !== 'rhino')
      ) {
        this.arrestProgress = Math.min(1, this.arrestProgress + 0.52 * dt);
        if (this.arrestProgress >= 1) {
          this.busted = true;
          this.wastedTimer = 3.2;
          this.specialActive = false;
          this.audio.playChime('wasted');
          if (this.activeVehicle) {
            this.headlightSpot.intensity = 0;
            this.unseatCharacter(p.rig);
            p.rig.setWeaponVisual(p.weapon);
            this.activeVehicle = null;
            p.rig.group.visible = true;
          }
          continue;
        }
      }

      // If player drives fast far away, officer hops back into cruiser to pursue
      if (dist > 40 && playerSpeed > 10 && cop.car !== this.activeVehicle) {
        const dxCar = cop.car.x - cop.x;
        const dzCar = cop.car.z - cop.z;
        const dCar = Math.hypot(dxCar, dzCar);
        if (dCar < 4.0) {
          cop.inCar = true;
          cop.rig.group.visible = false;
          cop.rig.muzzleFlash.visible = false;
          continue;
        }
        cop.heading = Math.atan2(dxCar, dzCar);
        cop.x += Math.sin(cop.heading) * 4.2 * dt;
        cop.z += Math.cos(cop.heading) * 4.2 * dt;
        cop.walkPhase += dt * 9.8;
        animateCharacterGait(
          cop.rig,
          cop.walkPhase,
          1,
          0.45,
          false,
          false,
          this.elapsed,
        );
      } else {
        cop.heading = Math.atan2(aimX - cop.x, aimZ - cop.z);
        const targetDist = Math.hypot(aimX - cop.x, aimZ - cop.z);
        let moving = false;
        if (targetDist > 12.5) {
          cop.x += Math.sin(cop.heading) * 3.6 * dt;
          cop.z += Math.cos(cop.heading) * 3.6 * dt;
          moving = true;
        }

        for (const b of this.world.buildings) {
          if (this.openDoorColliders.has(b)) continue;
          const res = this.resolveCircleRect(cop.x, cop.z, 0.55, b);
          if (res.hit) {
            cop.x = res.x;
            cop.z = res.z;
          }
        }
        cop.x = THREE.MathUtils.clamp(cop.x, -CITY_LIMIT + 2, CITY_LIMIT - 2);
        const maxCopZ = cop.x <= -290 ? 736 : BEACH_END_Z - 6;
        cop.z = THREE.MathUtils.clamp(cop.z, NORTH_LIMIT + 2, maxCopZ);
        cop.y = this.getGroundHeight(cop.x, cop.z);

        if (moving) cop.walkPhase += dt * 8.6;
        animateCharacterGait(
          cop.rig,
          cop.walkPhase,
          moving ? 1 : 0,
          0.25,
          true,
          cop.muzzleTimer > 0,
          this.elapsed,
        );

        if (cop.muzzleTimer > 0) {
          cop.muzzleTimer -= dt;
          if (cop.muzzleTimer <= 0) cop.rig.muzzleFlash.visible = false;
        }

        cop.shootCooldown -= dt;
        const canSeePlayer = dist < 18 || this.hasPoliceLineOfSight(cop.x, cop.z, px, pz);
        if (cop.shootCooldown <= 0 && dist < 48 && canSeePlayer && !this.wasted && !this.busted) {
          cop.shootCooldown = Math.max(0.58, 1.15 - this.wantedLevel * 0.1);
          cop.muzzleTimer = 0.08;
          cop.rig.muzzleFlash.visible = true;
          this.audio.playGunshot('pistol');

          const targetY = py + (this.activeVehicle ? 0.95 : 1.15);
          const startX = cop.x + Math.sin(cop.heading) * 0.85;
          const startY = cop.y + 1.4;
          const startZ = cop.z + Math.cos(cop.heading) * 0.85;
          const dxAim = px - startX;
          const dyAim = targetY - startY;
          const dzAim = pz - startZ;
          const aimLen = Math.max(0.1, Math.hypot(dxAim, dyAim, dzAim));

          const spreadYaw = (Math.random() - 0.5) * 0.06;
          const cosS = Math.cos(spreadYaw);
          const sinS = Math.sin(spreadYaw);
          const nx = (dxAim / aimLen) * cosS - (dzAim / aimLen) * sinS;
          const nz = (dxAim / aimLen) * sinS + (dzAim / aimLen) * cosS;
          const ny = dyAim / aimLen;

          const mesh = new THREE.Mesh(this.tracerGeo, this.tracerMat);
          mesh.position.set(startX, startY, startZ);
          mesh.lookAt(startX + nx, startY + ny, startZ + nz);
          this.scene.add(mesh);

          this.projectiles.push({
            mesh,
            vx: nx * 78,
            vy: ny * 78,
            vz: nz * 78,
            life: 1.1,
            damage: 13,
            explosive: false,
            gravity: 0,
            fromPlayer: false,
            ignoreCar: cop.car,
          });
        }
      }

      cop.rig.group.position.set(cop.x, cop.y, cop.z);
      cop.rig.group.rotation.y = cop.heading;
    }
  }

  private updatePedestrians(dt: number): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    const playerSpeed = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;

    for (const ped of this.peds) {
      if (ped.downed) {
        ped.downTime = (ped.downTime ?? 0) + dt;
        const tilt = Math.min(1, ped.downTime / 0.28);
        const smoothTilt = 1 - Math.pow(1 - tilt, 3);
        const baseY = this.getGroundHeight(ped.x, ped.z);
        ped.rig.group.rotation.x = smoothTilt * (Math.PI / 2);
        ped.rig.group.rotation.z = smoothTilt * -0.14;
        ped.rig.group.position.set(ped.x, baseY + smoothTilt * 0.16, ped.z);

        ped.respawnTimer -= dt;
        if (ped.respawnTimer <= 0) {
          let newX = ped.x;
          let newZ = ped.z;
          let newHeading = ped.heading;
          for (let attempt = 0; attempt < 10; attempt++) {
            if (ped.zone === 'beach') {
              newX = (Math.random() - 0.5) * 340;
              newZ = COAST_Z + 6 + Math.random() * (WATER_EDGE_Z - COAST_Z - 16);
              newHeading = Math.random() * Math.PI * 2;
            } else if (ped.zone === 'village') {
              const vXs = [420, 560, 700, 840];
              const vZs = [-440, -290, -140, 0, 140];
              const vx0 = vXs[Math.floor(Math.random() * (vXs.length - 1))];
              const vz0 = vZs[Math.floor(Math.random() * (vZs.length - 1))];
              const alongV = 20 + Math.random() * 100;
              if (Math.random() > 0.5) {
                newX = vx0 + 10.5;
                newZ = vz0 + alongV;
                newHeading = Math.random() > 0.5 ? 0 : Math.PI;
              } else {
                newX = vx0 + alongV;
                newZ = vz0 + 10.5;
                newHeading = Math.random() > 0.5 ? Math.PI / 2 : -Math.PI / 2;
              }
            } else {
              const gx = Math.floor(Math.random() * (ROAD_AXES.length - 1));
              const gz = Math.floor(Math.random() * (ROAD_AXES.length - 1));
              const bx0 = ROAD_AXES[gx];
              const bz0 = ROAD_AXES[gz];
              const along = 14 + Math.random() * 42;
              if (Math.random() > 0.5) {
                newX = bx0 + 10.2;
                newZ = bz0 + along;
                newHeading = Math.random() > 0.5 ? 0 : Math.PI;
              } else {
                newX = bx0 + along;
                newZ = bz0 + 10.2;
                newHeading = Math.random() > 0.5 ? Math.PI / 2 : -Math.PI / 2;
              }
            }
            if (Math.hypot(newX - px, newZ - pz) > 62) break;
          }
          ped.x = newX;
          ped.z = newZ;
          ped.heading = newHeading;
          ped.health = 50;
          ped.hitReactTimer = 0;
          ped.fleeTimer = 0;
          ped.downed = false;
          ped.downTime = 0;
          ped.rig.group.rotation.x = 0;
          ped.rig.group.rotation.z = 0;
          ped.rig.group.position.set(ped.x, this.getGroundHeight(ped.x, ped.z), ped.z);
        }
        continue;
      }

      if (ped.hitReactTimer > 0) ped.hitReactTimer = Math.max(0, ped.hitReactTimer - dt);

      const dist = Math.hypot(ped.x - px, ped.z - pz);

      if (this.activeVehicle && this.activeVehicle.y < this.getGroundHeight(ped.x, ped.z) + 1.5 && playerSpeed > 7 && dist < 2.1) {
        this.knockDownPed(ped);
        this.audio.playImpact(0.75);
        continue;
      }

      if ((dist < 28 && this.muzzleTimer > 0) || (dist < 18 && playerSpeed > 12)) {
        ped.fleeTimer = 5.0;
        ped.heading = Math.atan2(ped.x - px, ped.z - pz);
      }

      const moveSpeed = ped.hitReactTimer > 0 ? ped.speed * 0.2 : ped.fleeTimer > 0 ? ped.speed * 2.5 : ped.speed;
      if (ped.fleeTimer > 0) ped.fleeTimer -= dt;

      ped.x += Math.sin(ped.heading) * moveSpeed * dt;
      ped.z += Math.cos(ped.heading) * moveSpeed * dt;

      if (ped.zone === 'beach') {
        if (Math.abs(ped.x) > 200 || ped.z < COAST_Z + 1.5 || ped.z > WATER_EDGE_Z - 6) {
          ped.heading += Math.PI;
          ped.x = THREE.MathUtils.clamp(ped.x, -198, 198);
          ped.z = THREE.MathUtils.clamp(ped.z, COAST_Z + 2, WATER_EDGE_Z - 7);
        }
      } else if (ped.zone === 'village') {
        ped.x = THREE.MathUtils.clamp(ped.x, 429.5, 830.5);
        ped.z = THREE.MathUtils.clamp(ped.z, -430.5, 130.5);
        const vXs = [420, 560, 700, 840];
        const vZs = [-440, -290, -140, 0, 140];
        const nearVx = vXs.reduce((a, b) => (Math.abs(b - ped.x) < Math.abs(a - ped.x) ? b : a));
        const nearVz = vZs.reduce((a, b) => (Math.abs(b - ped.z) < Math.abs(a - ped.z) ? b : a));
        const vClear = 9.2;
        if (Math.abs(ped.x - nearVx) < vClear) {
          const sign = ped.x >= nearVx ? 1 : -1;
          ped.x = nearVx + sign * (vClear + 0.5);
          ped.heading = ped.z > nearVz ? Math.PI : 0;
        }
        if (Math.abs(ped.z - nearVz) < vClear) {
          const sign = ped.z >= nearVz ? 1 : -1;
          ped.z = nearVz + sign * (vClear + 0.5);
          ped.heading = ped.x > nearVx ? Math.PI / 2 : -Math.PI / 2;
        }
      } else {
        // Strictly confine city pedestrians to raised concrete sidewalk footpaths (never road asphalt!)
        ped.x = THREE.MathUtils.clamp(ped.x, -200.5, 200.5);
        ped.z = THREE.MathUtils.clamp(ped.z, -200.5, 200.5);
        const nearAx = ROAD_AXES.reduce((a, b) => (Math.abs(b - ped.x) < Math.abs(a - ped.x) ? b : a));
        const nearAz = ROAD_AXES.reduce((a, b) => (Math.abs(b - ped.z) < Math.abs(a - ped.z) ? b : a));
        const roadClear = 9.0;
        if (Math.abs(ped.x - nearAx) < roadClear) {
          const sign = ped.x >= nearAx ? 1 : -1;
          ped.x = nearAx + sign * (roadClear + 0.45);
          ped.heading = ped.z > nearAz ? Math.PI : 0;
        }
        if (Math.abs(ped.z - nearAz) < roadClear) {
          const sign = ped.z >= nearAz ? 1 : -1;
          ped.z = nearAz + sign * (roadClear + 0.45);
          ped.heading = ped.x > nearAx ? Math.PI / 2 : -Math.PI / 2;
        }
      }

      for (const b of this.world.buildings) {
        if (this.openDoorColliders.has(b)) continue;
        const res = this.resolveCircleRect(ped.x, ped.z, 0.5, b);
        if (res.hit) {
          ped.x = res.x;
          ped.z = res.z;
          if (ped.zone === 'city') {
            const nearAx = ROAD_AXES.reduce((a, c) => (Math.abs(c - ped.x) < Math.abs(a - ped.x) ? c : a));
            const nearAz = ROAD_AXES.reduce((a, c) => (Math.abs(c - ped.z) < Math.abs(a - ped.z) ? c : a));
            if (Math.abs(ped.x - nearAx) < Math.abs(ped.z - nearAz)) {
              ped.heading = Math.cos(ped.heading) >= 0 ? 0 : Math.PI;
            } else {
              ped.heading = Math.sin(ped.heading) >= 0 ? Math.PI / 2 : -Math.PI / 2;
            }
          } else {
            ped.heading += Math.PI * 0.5;
          }
        }
      }

      const isFleeing = ped.fleeTimer > 0;
      ped.walkPhase += dt * (isFleeing ? 12.2 : 6.8);
      if (dist < 75) {
        animateCharacterGait(
          ped.rig,
          ped.walkPhase,
          1,
          isFleeing ? 0.85 : 0,
          false,
          false,
          this.elapsed,
        );
        ped.rig.torsoGroup.rotation.x = ped.hitReactTimer > 0 ? 0.25 : 0;
      }

      ped.rig.group.position.set(ped.x, this.getGroundHeight(ped.x, ped.z), ped.z);
      ped.rig.group.rotation.y = ped.heading;
    }
  }

  private spawnWildlife(): void {
    const deerSpots: Array<[number, number]> = [
      // Mount Chiliad Range & North Vinewood Ridges
      [-185, -470],
      [-75, -545],
      [92, -560],
      [215, -490],
      [-190, -760],
      [48, -830],
      [195, -965],
      [-92, -985],
      // Mount Josiah Western Highlands
      [-580, -445],
      [-740, -590],
      [-880, -415],
      [-685, -185],
      [-860, -765],
      // Tataviam Mountains & Harmony Countryside Woods
      [1020, -345],
      [1140, -185],
      [1085, 85],
      [940, -540],
      [355, -425],
    ];

    deerSpots.forEach(([dx, dz], idx) => {
      const isStag = idx % 2 === 0;
      const rig = createDeerModel(isStag, this.textures.contactShadow);
      const y = this.getGroundHeight(dx, dz);
      const heading = (idx * 1.37) % (Math.PI * 2);
      rig.group.rotation.order = 'YXZ';
      rig.group.position.set(dx, y, dz);
      rig.group.rotation.y = heading;
      this.scene.add(rig.group);
      this.wildlife.push({
        kind: 'deer',
        isStag,
        rig,
        x: dx,
        y,
        z: dz,
        homeX: dx,
        homeZ: dz,
        heading,
        speed: 1.8,
        health: 55,
        maxHealth: 55,
        state: 'patrol',
        gaitPhase: idx * 0.9,
        roarCooldown: 0,
        biteCooldown: 0,
        jawTimer: 0,
        crouchAmount: 0,
        fleeTimer: 0,
        deadTime: 0,
        respawnTimer: 0,
        wanderTimer: 2 + (idx % 4),
      });
    });

    const tigerSpots: Array<[number, number]> = [
      // Mount Chiliad Man-Eating Tigers
      [-120, -640],
      [115, -720],
      [155, -945],
      [-55, -885],
      // Mount Josiah Highlands Tigers
      [-540, -470],
      [-780, -295],
      [-845, -660],
      // Tataviam Mountains & Harmony Pine Forest Tigers
      [1040, -265],
      [1155, 35],
      [960, -595],
      [445, -370],
    ];

    tigerSpots.forEach(([tx, tz], idx) => {
      const rig = createTigerModel(this.textures.contactShadow);
      const y = this.getGroundHeight(tx, tz);
      const heading = (idx * 1.9) % (Math.PI * 2);
      rig.group.rotation.order = 'YXZ';
      rig.group.position.set(tx, y, tz);
      rig.group.rotation.y = heading;
      this.scene.add(rig.group);
      this.wildlife.push({
        kind: 'tiger',
        isStag: false,
        rig,
        x: tx,
        y,
        z: tz,
        homeX: tx,
        homeZ: tz,
        heading,
        speed: 2.4,
        health: 165,
        maxHealth: 165,
        state: 'patrol',
        gaitPhase: idx * 1.1,
        roarCooldown: 0.4 + (idx % 3) * 0.4,
        biteCooldown: 0,
        jawTimer: 0,
        crouchAmount: 0,
        fleeTimer: 0,
        deadTime: 0,
        respawnTimer: 0,
        wanderTimer: 2.5 + (idx % 3),
      });
    });
  }

  private spawnBirds(): void {
    // 30 Soaring Sky Birds across Downtown, Maze Bank, Vinewood, Beach, Airport, Village & Mountain Peaks
    const skySpecs: Array<{
      species: 'pigeon' | 'seagull' | 'hawk';
      x: number;
      z: number;
      radius: number;
      alt: number;
      speed: number;
    }> = [
      // Downtown & Maze Bank flocks (visible across every city block)
      { species: 'pigeon', x: 0, z: -28, radius: 28, alt: 46, speed: 0.34 },
      { species: 'pigeon', x: 6, z: -22, radius: 34, alt: 52, speed: -0.31 },
      { species: 'pigeon', x: -140, z: -140, radius: 32, alt: 34, speed: 0.36 },
      { species: 'pigeon', x: 0, z: -140, radius: 28, alt: 38, speed: -0.33 },
      { species: 'pigeon', x: 140, z: -140, radius: 30, alt: 32, speed: 0.38 },
      { species: 'pigeon', x: -140, z: 0, radius: 26, alt: 36, speed: -0.35 },
      { species: 'pigeon', x: 0, z: 0, radius: 34, alt: 42, speed: 0.32 },
      { species: 'pigeon', x: 140, z: 0, radius: 28, alt: 35, speed: -0.37 },
      { species: 'pigeon', x: -140, z: 140, radius: 30, alt: 30, speed: 0.35 },
      { species: 'pigeon', x: 0, z: 140, radius: 26, alt: 34, speed: -0.34 },
      { species: 'pigeon', x: 140, z: 140, radius: 32, alt: 33, speed: 0.36 },
      { species: 'pigeon', x: -35, z: 45, radius: 22, alt: 26, speed: 0.42 },
      { species: 'pigeon', x: -95, z: -35, radius: 24, alt: 28, speed: -0.4 },
      { species: 'pigeon', x: 95, z: 35, radius: 24, alt: 29, speed: 0.39 },
      // Seagulls over Vespucci Beach, Pier & Airport Coastline
      { species: 'seagull', x: -110, z: 270, radius: 42, alt: 24, speed: 0.28 },
      { species: 'seagull', x: 0, z: 320, radius: 38, alt: 26, speed: -0.3 },
      { species: 'seagull', x: 120, z: 285, radius: 44, alt: 22, speed: 0.27 },
      { species: 'seagull', x: -240, z: 450, radius: 55, alt: 34, speed: -0.24 },
      { species: 'seagull', x: -450, z: 540, radius: 60, alt: 36, speed: 0.22 },
      // Vinewood, Harmony Village & Mountain Peaks Hawks
      { species: 'hawk', x: 0, z: -265, radius: 48, alt: 44, speed: 0.24 },
      { species: 'hawk', x: -165, z: -320, radius: 42, alt: 38, speed: -0.26 },
      { species: 'hawk', x: 560, z: -120, radius: 54, alt: 36, speed: 0.25 },
      { species: 'hawk', x: 740, z: -220, radius: 48, alt: 38, speed: -0.27 },
      { species: 'hawk', x: 140, z: -1070, radius: 62, alt: 46, speed: 0.23 },
      { species: 'hawk', x: -60, z: -780, radius: 58, alt: 42, speed: -0.25 },
      { species: 'hawk', x: -720, z: -480, radius: 58, alt: 44, speed: 0.24 },
      { species: 'hawk', x: -840, z: -640, radius: 52, alt: 48, speed: -0.22 },
      { species: 'hawk', x: 1120, z: -150, radius: 56, alt: 44, speed: 0.25 },
      { species: 'hawk', x: 1020, z: -460, radius: 52, alt: 42, speed: -0.24 },
      { species: 'hawk', x: 1160, z: 90, radius: 50, alt: 40, speed: 0.26 },
    ];

    skySpecs.forEach((s, idx) => {
      const rig = createBirdModel(s.species);
      const phase = idx * 0.85;
      const bx = s.x + Math.cos(phase) * s.radius;
      const bz = s.z + Math.sin(phase) * s.radius;
      const groundY = Math.max(0, this.getGroundHeight(bx, bz));
      const by = groundY + s.alt;
      rig.group.position.set(bx, by, bz);
      this.scene.add(rig.group);
      this.birds.push({
        species: s.species,
        rig,
        anchorX: s.x,
        anchorZ: s.z,
        orbitRadius: s.radius,
        altitudeOffset: s.alt,
        angularSpeed: s.speed,
        phase,
        flapPhase: idx * 1.4,
        flapSpeed: s.species === 'hawk' ? 6.5 : 10.5,
        isGroundFlock: false,
        perched: false,
        flyTimer: 0,
        x: bx,
        y: by,
        z: bz,
        heading: phase,
      });
    });

    // 16 Ground-Flock City Pigeons & Beach Seagulls (startle and fly up when approached!)
    const groundSpots: Array<{ species: 'pigeon' | 'seagull'; x: number; z: number }> = [
      { species: 'pigeon', x: 14, z: -36 },
      { species: 'pigeon', x: 16, z: -34 },
      { species: 'pigeon', x: -34, z: 46 },
      { species: 'pigeon', x: -31, z: 49 },
      { species: 'pigeon', x: -36, z: 52 },
      { species: 'pigeon', x: 18, z: 18 },
      { species: 'pigeon', x: -18, z: -18 },
      { species: 'pigeon', x: 56, z: -56 },
      { species: 'pigeon', x: -84, z: 82 },
      { species: 'pigeon', x: 84, z: 82 },
      { species: 'pigeon', x: -115, z: -118 },
      { species: 'pigeon', x: 118, z: -116 },
      { species: 'seagull', x: -45, z: 222 },
      { species: 'seagull', x: 48, z: 225 },
      { species: 'seagull', x: 6, z: 278 },
      { species: 'pigeon', x: 580, z: -120 },
    ];

    groundSpots.forEach((gs, idx) => {
      const rig = createBirdModel(gs.species);
      const gy = this.getGroundHeight(gs.x, gs.z);
      const heading = (idx * 1.7) % (Math.PI * 2);
      rig.group.position.set(gs.x, gy, gs.z);
      rig.group.rotation.y = heading;
      this.scene.add(rig.group);
      this.birds.push({
        species: gs.species,
        rig,
        anchorX: gs.x,
        anchorZ: gs.z,
        orbitRadius: 14 + (idx % 4) * 3,
        altitudeOffset: 16 + (idx % 3) * 4,
        angularSpeed: idx % 2 === 0 ? 0.55 : -0.55,
        phase: idx * 0.95,
        flapPhase: idx * 1.2,
        flapSpeed: 12.5,
        isGroundFlock: true,
        perched: true,
        flyTimer: 0,
        x: gs.x,
        y: gy,
        z: gs.z,
        heading,
      });
    });
  }

  private damageWildlife(w: WildlifeEntity, dmg: number): void {
    if (w.state === 'dead') return;
    w.health -= dmg;
    if (w.health <= 0) {
      w.health = 0;
      w.state = 'dead';
      w.deadTime = 0;
      w.respawnTimer = w.kind === 'tiger' ? 35 : 28;
      if (w.kind === 'tiger') {
        this.player.cash += 350;
        this.audio.playChime('cash');
        this.showBanner('TIGER DEFEATED', '+$350 Mountain Trophy Bonus');
      }
      return;
    }

    const px = this.activeVehicle ? this.activeVehicle.x : this.player.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.player.z;
    if (w.kind === 'deer') {
      w.state = 'flee';
      w.fleeTimer = 8.0;
      w.heading = Math.atan2(w.x - px, w.z - pz);
    } else {
      if (w.roarCooldown <= 0) {
        this.audio.playTigerRoar(0.75, true);
        w.roarCooldown = 2.6;
        w.jawTimer = 0.7;
      }
      w.state = 'chase';
    }
  }

  private updateWildlife(dt: number): void {
    const p = this.player;
    const av = this.activeVehicle;
    const px = av ? av.x : p.x;
    const py = av ? av.y : p.y;
    const pz = av ? av.z : p.z;
    const playerSpeed = av ? Math.abs(av.speed) : 0;
    const avSpec = av ? VEHICLE_SPECS[av.kind] : null;
    this.tigerWarningCooldown = Math.max(0, this.tigerWarningCooldown - dt);

    for (let i = 0; i < this.wildlife.length; i++) {
      const w = this.wildlife[i];
      if (w.state === 'dead') {
        w.deadTime += dt;
        const tilt = Math.min(1, w.deadTime / 0.32);
        const smooth = 1 - Math.pow(1 - tilt, 3);
        const gy = this.getGroundHeight(w.x, w.z);
        w.rig.group.rotation.z = smooth * (Math.PI / 2);
        w.rig.group.rotation.x = 0;
        w.rig.group.position.set(w.x, gy + smooth * 0.25, w.z);
        w.respawnTimer -= dt;
        if (w.respawnTimer <= 0) {
          w.x = w.homeX;
          w.z = w.homeZ;
          w.y = this.getGroundHeight(w.x, w.z);
          w.health = w.maxHealth;
          w.state = 'patrol';
          w.deadTime = 0;
          w.rig.group.rotation.z = 0;
          w.rig.group.rotation.x = 0;
          w.rig.group.position.set(w.x, w.y, w.z);
        }
        continue;
      }

      w.roarCooldown = Math.max(0, w.roarCooldown - dt);
      w.biteCooldown = Math.max(0, w.biteCooldown - dt);
      w.jawTimer = Math.max(0, w.jawTimer - dt);

      const dx = px - w.x;
      const dz = pz - w.z;
      const dist = Math.hypot(dx, dz);

      if (av && av.y < w.y + 1.6 && playerSpeed > 7 && dist < 2.2) {
        this.damageWildlife(w, 130);
        this.audio.playImpact(0.8);
        continue;
      }

      let moveSpeed = 0;
      let targetCrouch = 0;

      if (w.kind === 'tiger') {
        const playerVulnerable =
          (!av || av.kind === 'bati' || playerSpeed < 9.5) &&
          !avSpec?.isPlane &&
          av?.kind !== 'buzzard' &&
          py < w.y + 5.5;
        const detectRange = this.muzzleTimer > 0 ? 85 : 64;

        if (dist < detectRange && playerVulnerable) {
          w.state = 'chase';
          w.heading = Math.atan2(dx, dz);
          if (w.roarCooldown <= 0 && dist < 44) {
            this.audio.playTigerRoar(dist < 14 ? 0.8 : 0.56, dist < 8);
            w.roarCooldown = dist < 12 ? 2.4 : 4.2;
            w.jawTimer = 0.75;
          }
          if (dist < 34 && this.tigerWarningCooldown <= 0) {
            this.tigerWarningCooldown = 9.0;
            this.showBanner('BENGAL TIGER STALKING!', 'Shoot it or sprint back to your vehicle!');
          }

          if (dist > 2.25) {
            moveSpeed = dist < 14 ? 13.4 : 11.4;
            targetCrouch = dist < 5.5 ? 0.55 : 0;
          } else {
            moveSpeed = 0;
            targetCrouch = 0.35;
            if (w.biteCooldown <= 0) {
              w.biteCooldown = 1.15;
              w.jawTimer = 0.68;
              this.audio.playTigerRoar(0.92, true);
              this.cameraShake = Math.min(1.0, this.cameraShake + 0.45);
              this.spawnSparks(px, py + 0.9, pz, 8, 0xdc2626, 6);
              const biteDamage = !av ? 42 : av.kind === 'bati' ? 28 : 16;
              this.showBanner('TIGER MAULING!', 'Get clear or shoot the tiger!');
              this.damagePlayer(biteDamage, 'Mauled & eaten by a Bengal Tiger');
            }
          }
        } else {
          w.state = 'patrol';
          w.wanderTimer -= dt;
          if (w.wanderTimer <= 0) {
            w.wanderTimer = 3.2 + (i % 4);
            const distHome = Math.hypot(w.x - w.homeX, w.z - w.homeZ);
            if (distHome > 42) {
              w.heading = Math.atan2(w.homeX - w.x, w.homeZ - w.z);
            } else {
              w.heading += ((i % 2 === 0 ? 1 : -1) * (0.6 + Math.random() * 1.1));
            }
          }
          moveSpeed = 2.4;
        }
      } else {
        // Deer behavior: calm grazing & patrols; flees fast when startled
        const startled = (dist < 24 && !av) || (dist < 32 && playerSpeed > 10) || (dist < 48 && this.muzzleTimer > 0);
        if (startled) {
          w.state = 'flee';
          w.fleeTimer = 6.5;
          w.heading = Math.atan2(w.x - px, w.z - pz);
        }
        if (w.fleeTimer > 0) {
          w.fleeTimer -= dt;
          moveSpeed = 9.8;
          if (w.fleeTimer <= 0) w.state = 'patrol';
        } else {
          w.wanderTimer -= dt;
          if (w.wanderTimer <= 0) {
            w.wanderTimer = 3.5 + (i % 5);
            const distHome = Math.hypot(w.x - w.homeX, w.z - w.homeZ);
            w.heading =
              distHome > 45
                ? Math.atan2(w.homeX - w.x, w.homeZ - w.z)
                : w.heading + (Math.random() - 0.5) * 1.8;
          }
          moveSpeed = (Math.floor(this.elapsed + i) % 7) < 2 ? 0 : 1.75;
        }
      }

      if (moveSpeed > 0.05) {
        const nextX = THREE.MathUtils.clamp(w.x + Math.sin(w.heading) * moveSpeed * dt, -CITY_LIMIT + 30, CITY_LIMIT - 30);
        const nextZ = THREE.MathUtils.clamp(w.z + Math.cos(w.heading) * moveSpeed * dt, NORTH_LIMIT + 30, COAST_Z - 15);
        const nextGround = this.getGroundHeight(nextX, nextZ);
        if (nextGround > 0.25) {
          w.x = nextX;
          w.z = nextZ;
        } else {
          w.heading += Math.PI * 0.75;
        }
      }

      const gy = this.getGroundHeight(w.x, w.z);
      w.y = gy;
      const forwardY = this.getGroundHeight(w.x + Math.sin(w.heading) * 1.1, w.z + Math.cos(w.heading) * 1.1);
      const slopePitch = Math.atan2(gy - forwardY, 1.1);

      w.crouchAmount = THREE.MathUtils.damp(w.crouchAmount, targetCrouch, 8, dt);
      w.gaitPhase += dt * (moveSpeed > 8 ? 14.5 : moveSpeed > 0.1 ? 6.2 : 1.0);

      w.rig.group.position.set(w.x, w.y, w.z);
      w.rig.group.rotation.y = w.heading;
      w.rig.group.rotation.x = THREE.MathUtils.clamp(slopePitch, -0.45, 0.45);

      if (dist < 110) {
        const speedNorm = w.kind === 'tiger' ? moveSpeed / 10.5 : moveSpeed / 8.5;
        const jawOpen = w.kind === 'tiger' ? Math.min(1, w.jawTimer * 2.2) : 0;
        animateQuadrupedGait(
          w.rig,
          w.gaitPhase,
          speedNorm,
          this.elapsed + i * 0.7,
          jawOpen,
          w.crouchAmount,
        );
      }
    }
  }

  private updateBirds(dt: number): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;

    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      if (!b.rig.group.visible && !b.isGroundFlock) {
        b.phase += b.angularSpeed * dt;
        b.x = b.anchorX + Math.cos(b.phase) * b.orbitRadius;
        b.z = b.anchorZ + Math.sin(b.phase) * b.orbitRadius;
        continue;
      }

      if (b.isGroundFlock) {
        const dist = Math.hypot(b.x - px, b.z - pz);
        if (b.perched) {
          if (dist < 10.5 || (dist < 38 && this.muzzleTimer > 0)) {
            b.perched = false;
            b.flyTimer = 8.5 + (i % 4) * 1.4;
            this.audio.playBirdChirp(0.15);
          } else {
            const gy = this.getGroundHeight(b.anchorX, b.anchorZ);
            b.x = b.anchorX;
            b.y = gy;
            b.z = b.anchorZ;
            b.rig.group.position.set(b.x, b.y, b.z);
            b.rig.group.rotation.set(0, b.heading, 0);
            animateBirdFlight(b.rig, 0, 0, true, this.elapsed + b.phase);
            continue;
          }
        }

        b.flyTimer -= dt;
        b.phase += b.angularSpeed * dt;
        b.flapPhase += dt * b.flapSpeed;
        const climb = b.flyTimer > 2.2 ? Math.min(1, (10 - b.flyTimer) * 0.55) : Math.max(0, b.flyTimer / 2.2);
        const radius = b.orbitRadius * climb;
        const prevX = b.x;
        const prevZ = b.z;
        b.x = b.anchorX + Math.cos(b.phase) * radius;
        b.z = b.anchorZ + Math.sin(b.phase) * radius;
        const groundY = Math.max(0, this.getGroundHeight(b.x, b.z));
        b.y = groundY + b.altitudeOffset * climb;
        b.heading = Math.atan2(b.x - prevX, b.z - prevZ);
        b.rig.group.position.set(b.x, b.y, b.z);
        b.rig.group.rotation.set(0, b.heading, (b.angularSpeed > 0 ? -0.22 : 0.22) * climb);
        animateBirdFlight(b.rig, b.flapPhase, 0.15, false, this.elapsed);

        if (b.flyTimer <= 0) {
          b.perched = true;
          b.x = b.anchorX;
          b.z = b.anchorZ;
          b.y = this.getGroundHeight(b.anchorX, b.anchorZ);
        }
        continue;
      }

      b.phase += b.angularSpeed * dt;
      b.flapPhase += dt * b.flapSpeed;
      const nx = b.anchorX + Math.cos(b.phase) * b.orbitRadius;
      const nz = b.anchorZ + Math.sin(b.phase) * b.orbitRadius;
      const tangYaw = Math.atan2(nx - b.x, nz - b.z);
      b.x = nx;
      b.z = nz;
      const baseGround = Math.max(0, this.getGroundHeight(b.x, b.z));
      b.y = baseGround + b.altitudeOffset + Math.sin(this.elapsed * 0.7 + i) * 2.4;
      b.heading = tangYaw;

      const bank = b.angularSpeed > 0 ? -0.24 : 0.24;
      b.rig.group.position.set(b.x, b.y, b.z);
      b.rig.group.rotation.set(0, b.heading, bank);
      // Alternate rhythmic flapping and thermal soaring glides
      const glideWave = Math.sin(this.elapsed * 0.65 + i * 1.1);
      const glideFactor = glideWave > 0.15 ? 0.85 : 0.0;
      animateBirdFlight(b.rig, b.flapPhase, glideFactor, false, this.elapsed);
    }
  }

  private updateCashDrops(dt: number): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;

    for (let i = this.cashDrops.length - 1; i >= 0; i--) {
      const drop = this.cashDrops[i];
      drop.life -= dt;
      drop.mesh.rotation.y += dt * 3.0;
      drop.mesh.position.y = drop.y + 0.34 + Math.sin(this.elapsed * 4 + drop.x) * 0.08;

      if (Math.hypot(drop.x - px, drop.z - pz) < 2.6) {
        p.cash += drop.amount;
        this.audio.playChime('cash');
        this.showBanner('CASH PICKUP', `+$${drop.amount}`);
        this.saveGameProgress(true);
        this.scene.remove(drop.mesh);
        this.cashDrops.splice(i, 1);
      } else if (drop.life <= 0) {
        this.scene.remove(drop.mesh);
        this.cashDrops.splice(i, 1);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    const p = this.player;
    const av = this.activeVehicle;

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.vy -= pr.gravity * dt;
      pr.mesh.position.x += pr.vx * dt;
      pr.mesh.position.y += pr.vy * dt;
      pr.mesh.position.z += pr.vz * dt;
      if (pr.explosive && pr.gravity === 0 && Math.random() < 0.6) {
        this.spawnSmoke(pr.mesh.position.x, pr.mesh.position.y, pr.mesh.position.z);
      }

      let hit = false;
      let hitGround = false;
      let hitSurface: 'metal' | 'world' | 'body' = 'world';

      const groundAtPr = this.getGroundHeight(pr.mesh.position.x, pr.mesh.position.z);
      if (pr.mesh.position.y <= groundAtPr + 0.15) {
        if (pr.gravity > 10 && pr.life > 0.2) {
          pr.mesh.position.y = groundAtPr + 0.15;
          pr.vy = Math.abs(pr.vy) * 0.45;
          pr.vx *= 0.72;
          pr.vz *= 0.72;
        } else {
          hitGround = true;
        }
      }

      if (!hit && !pr.fromPlayer) {
        if (!av) {
          if (
            Math.hypot(pr.mesh.position.x - p.x, pr.mesh.position.z - p.z) < 0.95 &&
            pr.mesh.position.y >= p.y - 0.2 &&
            pr.mesh.position.y <= p.y + 2.2
          ) {
            this.damagePlayer(pr.damage);
            this.audio.playImpact(0.42);
            hit = true;
            hitSurface = 'body';
          }
        } else if (
          Math.hypot(pr.mesh.position.x - av.x, pr.mesh.position.z - av.z) <
            VEHICLE_SPECS[av.kind].halfWidth + 0.55 &&
          pr.mesh.position.y < av.y + 2.4
        ) {
          if (av.kind !== 'rhino') {
            const mult = av.kind === 'bati' ? 0.9 : 0.7;
            this.damagePlayer(pr.damage * mult);
          }
          av.health = Math.max(0, av.health - 3);
          this.audio.playImpact(0.38);
          hit = true;
          hitSurface = 'metal';
        }
      }

      if (!hit && pr.fromPlayer) {
        for (const cop of this.cops) {
          if (
            !cop.inCar &&
            !cop.dead &&
            Math.hypot(pr.mesh.position.x - cop.x, pr.mesh.position.z - cop.z) < 1.0 &&
            pr.mesh.position.y < cop.y + 2.3
          ) {
            this.damageCop(cop, pr.damage);
            hit = true;
            hitSurface = 'body';
            break;
          }
        }
      }

      if (!hit && pr.fromPlayer) {
        for (const ped of this.peds) {
          if (!ped.downed && Math.hypot(pr.mesh.position.x - ped.x, pr.mesh.position.z - ped.z) < 0.9) {
            const pedY = this.getGroundHeight(ped.x, ped.z);
            if (pr.mesh.position.y >= pedY - 0.2 && pr.mesh.position.y <= pedY + 2.2) {
              this.damagePed(ped, pr.damage);
              this.audio.playImpact(0.45);
              hit = true;
              hitSurface = 'body';
              break;
            }
          }
        }
      }

      if (!hit && pr.fromPlayer) {
        for (const w of this.wildlife) {
          if (w.state === 'dead') continue;
          const hitR = w.kind === 'tiger' ? 1.25 : 1.05;
          if (
            Math.hypot(pr.mesh.position.x - w.x, pr.mesh.position.z - w.z) < hitR &&
            pr.mesh.position.y >= w.y - 0.2 &&
            pr.mesh.position.y <= w.y + 1.85
          ) {
            this.damageWildlife(w, pr.damage);
            this.audio.playImpact(0.5);
            hit = true;
            hitSurface = 'body';
            break;
          }
        }
      }

      if (!hit) {
        for (const v of this.vehicles) {
          if (v === this.activeVehicle || v === pr.ignoreCar) continue;
          const vSpec = VEHICLE_SPECS[v.kind];
          const hitR = vSpec.halfWidth + 1.25;
          const hitH = vSpec.isPlane ? 5.2 : 2.5;
          if (
            Math.hypot(pr.mesh.position.x - v.x, pr.mesh.position.z - v.z) < hitR &&
            pr.mesh.position.y < v.y + hitH
          ) {
            if (pr.fromPlayer) {
              this.damageVehicle(v, pr.damage * 0.35);
              if (v.isPolice) {
                this.registerPoliceCrashCrime();
              }
            }
            hit = true;
            hitSurface = 'metal';
            break;
          }
        }
      }

      if (!hit) {
        for (const b of this.world.buildings) {
          if (this.openDoorColliders.has(b)) continue;
          if (
            pr.mesh.position.x >= b.minX &&
            pr.mesh.position.x <= b.maxX &&
            pr.mesh.position.z >= b.minZ &&
            pr.mesh.position.z <= b.maxZ &&
            pr.mesh.position.y <= b.height
          ) {
            hit = true;
            hitSurface = 'world';
            break;
          }
        }
      }

      const expired = pr.life <= 0;
      if (hit || hitGround || expired) {
        if (pr.explosive) {
          this.triggerExplosion(
            pr.mesh.position.x,
            Math.max(groundAtPr + 0.6, pr.mesh.position.y),
            pr.mesh.position.z,
          );
        } else if (hit || hitGround) {
          if (hitSurface === 'metal') {
            this.spawnSparks(pr.mesh.position.x, pr.mesh.position.y, pr.mesh.position.z, 5, 0xffb703, 7.5);
          } else if (hitSurface === 'world') {
            this.spawnSmoke(pr.mesh.position.x, Math.max(groundAtPr + 0.12, pr.mesh.position.y), pr.mesh.position.z, true);
          }
        }
        this.scene.remove(pr.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateExplosions(dt: number): void {
    if (this.explosionFlashLight.intensity > 0) {
      this.explosionFlashLight.intensity = THREE.MathUtils.damp(
        this.explosionFlashLight.intensity,
        0,
        14,
        dt,
      );
      if (this.explosionFlashLight.intensity < 0.25) {
        this.explosionFlashLight.intensity = 0;
      }
    }
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.life -= dt;
      ex.mesh.scale.addScalar(dt * 18);
      (ex.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0,
        (ex.life / ex.maxLife) * 0.84,
      );
      if (ex.life <= 0) {
        this.scene.remove(ex.mesh);
        (ex.mesh.material as THREE.Material).dispose();
        this.explosions.splice(i, 1);
      }
    }
  }

  private spawnSmoke(x: number, y: number, z: number, isDust = false): void {
    if (this.smokes.length > 75) return;
    const baseOpacity = isDust ? 0.38 : 0.45;
    const mat = (isDust ? this.dustMat : this.smokeMat).clone();
    const mesh = new THREE.Mesh(this.smokeGeo, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(isDust ? 0.72 : 1.0);
    this.scene.add(mesh);
    this.smokes.push({
      mesh,
      vx: (Math.random() - 0.5) * 1.6,
      vy: (isDust ? 0.65 : 1.2) + Math.random() * 0.8,
      vz: (Math.random() - 0.5) * 1.6,
      life: isDust ? 0.42 : 0.55,
      maxLife: isDust ? 0.42 : 0.55,
      baseOpacity,
    });
  }

  private updateSmokes(dt: number): void {
    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const s = this.smokes[i];
      s.life -= dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.scale.addScalar(dt * 2.4);
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0,
        (s.life / s.maxLife) * (s.baseOpacity ?? 0.45),
      );
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        (s.mesh.material as THREE.Material).dispose();
        this.smokes.splice(i, 1);
      }
    }
  }

  private spawnSparks(
    x: number,
    y: number,
    z: number,
    count: number,
    colorHex: number,
    speed: number,
  ): void {
    if (this.sparks.length > 75) return;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, y, z);
      const vx = (Math.random() - 0.5) * speed * 1.4;
      const vy = 2.0 + Math.random() * speed * 0.75;
      const vz = (Math.random() - 0.5) * speed * 1.4;
      mesh.lookAt(x + vx, y + vy, z + vz);
      this.scene.add(mesh);
      this.sparks.push({
        mesh,
        vx,
        vy,
        vz,
        life: 0.34 + Math.random() * 0.16,
        maxLife: 0.45,
        gravity: 22,
        spin: 0,
        disposeMat: true,
      });
    }
  }

  private spawnShellCasing(
    px: number,
    py: number,
    pz: number,
    heading: number,
    weapon: WeaponKind,
  ): void {
    if (this.sparks.length > 75) return;
    const isShotgun = weapon === 'shotgun';
    const mesh = new THREE.Mesh(
      this.casingGeo,
      isShotgun ? this.casingShellMat : this.casingBrassMat,
    );
    if (isShotgun) mesh.scale.set(1.4, 1.45, 1.4);
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    mesh.position.set(px + rightX * 0.32 + fwdX * 0.42, py, pz + rightZ * 0.32 + fwdZ * 0.42);
    this.scene.add(mesh);
    this.sparks.push({
      mesh,
      vx: rightX * (2.4 + Math.random() * 1.2) + (Math.random() - 0.5) * 0.8,
      vy: 2.3 + Math.random() * 1.0,
      vz: rightZ * (2.4 + Math.random() * 1.2) + (Math.random() - 0.5) * 0.8,
      life: 0.85,
      maxLife: 0.85,
      gravity: 17,
      spin: 18 + Math.random() * 12,
      disposeMat: false,
    });
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      sp.vy -= sp.gravity * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      if (sp.spin > 0) {
        sp.mesh.rotation.x += sp.spin * dt;
        sp.mesh.rotation.z += sp.spin * 0.7 * dt;
        const g = this.getGroundHeight(sp.mesh.position.x, sp.mesh.position.z) + 0.03;
        if (sp.mesh.position.y < g) {
          sp.mesh.position.y = g;
          sp.vy = Math.abs(sp.vy) * 0.32;
          sp.vx *= 0.6;
          sp.vz *= 0.6;
        }
      } else {
        (sp.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0,
          sp.life / sp.maxLife,
        );
      }
      if (sp.life <= 0) {
        this.scene.remove(sp.mesh);
        if (sp.disposeMat) {
          (sp.mesh.material as THREE.Material).dispose();
        }
        this.sparks.splice(i, 1);
      }
    }
  }

  private restoreMissionStartBeacons(): void {
    this.world.checkpointMesh.position.set(70, 0, 70);
    this.world.taxiMarkerMesh.visible = true;
    this.world.getawayMarkerMesh.visible = true;
  }

  private updatePickupsAndMissions(dt: number): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;

    if (this.waypoint && Math.hypot(this.waypoint.x - px, this.waypoint.z - pz) < 6) {
      this.clearWaypoint();
      this.showBanner('DESTINATION REACHED', 'GPS Waypoint cleared');
    }

    const py = this.activeVehicle ? this.activeVehicle.y : p.y;
    if (this.serviceCooldown <= 0) {
      if (
        this.activeVehicle &&
        Math.hypot(px - this.world.lsCustomsPos.x, pz - this.world.lsCustomsPos.z) < 5.2
      ) {
        this.serviceCooldown = 4.5;
        this.triggerPayNSpray();
      } else if (Math.hypot(px - this.world.ammuNationPos.x, pz - this.world.ammuNationPos.z) < 4.2) {
        this.serviceCooldown = 4.5;
        this.triggerWeaponShop();
      } else if (!this.activeVehicle && Math.hypot(px - this.world.clothesShopPos.x, pz - this.world.clothesShopPos.z) < 4.5) {
        this.serviceCooldown = 4.0;
        this.triggerClothesShop();
      } else if (!this.activeVehicle && Math.hypot(px - this.world.barberShopPos.x, pz - this.world.barberShopPos.z) < 4.5) {
        this.serviceCooldown = 4.0;
        this.triggerBarberShop();
      } else if (Math.hypot(px - this.world.policeStationPos.x, pz - this.world.policeStationPos.z) < 4.5) {
        this.serviceCooldown = 4.5;
        this.triggerPoliceStation();
      } else if (py < 15 && Math.hypot(px - this.world.mazeBankLobbyPos.x, pz - this.world.mazeBankLobbyPos.z) < 4.2) {
        this.serviceCooldown = 4.0;
        this.triggerMazeBankElevator(true);
      } else if (py > 180 && Math.hypot(px - (this.world.mazeBankRoofPos.x + 12), pz - this.world.mazeBankRoofPos.z) < 3.4) {
        this.serviceCooldown = 4.0;
        this.triggerMazeBankElevator(false);
      } else {
        for (const sh of this.world.safehousePositions) {
          if (Math.hypot(px - sh.x, pz - sh.z) < 3.6) {
            this.serviceCooldown = 6.0;
            this.triggerSafehouseSave(sh.name);
            break;
          }
        }
      }
    }

    for (const pk of this.world.pickupMeshes) {
      if (pk.collected) {
        pk.respawnTimer -= dt;
        if (pk.respawnTimer <= 0) {
          pk.collected = false;
          pk.mesh.visible = true;
        }
        continue;
      }

      pk.mesh.rotation.y += dt * 2.2;
      if (Math.hypot(pk.x - px, pk.z - pz) < 2.8) {
        pk.collected = true;
        pk.mesh.visible = false;
        pk.respawnTimer = 25;
        if (pk.type === 'cash') {
          p.cash += 500;
          this.showBanner('CASH COLLECTED', '+$500');
        } else {
          p.health = 100;
          p.armor = 100;
          p.specialCharge = 100;
          this.showBanner('HEALTH & ARMOR RESTORED', '100% Vitality & Special');
        }
        this.audio.playChime('cash');
      }
    }

    this.world.checkpointMesh.rotation.y += dt * 1.8;
    this.world.taxiMarkerMesh.rotation.y += dt * 1.8;
    this.world.getawayMarkerMesh.rotation.y += dt * 1.8;

    const cp = this.world.checkpointMesh.position;
    const distCp = Math.hypot(cp.x - px, cp.z - pz);

    if (!this.missionActive) {
      if (distCp < 5.5) {
        this.startStreetRace();
      } else if (
        this.world.taxiMarkerMesh.visible &&
        Math.hypot(this.world.taxiStartPos.x - px, this.world.taxiStartPos.z - pz) < 5.5
      ) {
        this.startTaxiMission();
      } else if (
        this.world.getawayMarkerMesh.visible &&
        Math.hypot(this.world.getawayStartPos.x - px, this.world.getawayStartPos.z - pz) < 5.5
      ) {
        this.startGetawayMission();
      }
    } else if (this.missionKind === 'race') {
      this.missionTimer -= dt;
      if (distCp < 6.5) {
        this.missionStep++;
        const route = MISSION_ROUTES[this.missionRouteIdx];
        if (this.missionStep >= route.length) {
          this.missionActive = false;
          this.missionKind = 'none';
          this.missionObjective = '';
          p.cash += 5000;
          this.audio.playChime('mission');
          this.showBanner('MISSION PASSED', '+$5,000 Street Circuit Payout');
          this.restoreMissionStartBeacons();
          this.saveGameProgress();
        } else {
          const nextPt = route[this.missionStep];
          this.world.checkpointMesh.position.set(nextPt.x, 0, nextPt.z);
          this.missionObjective = `Checkpoint ${this.missionStep + 1} / ${route.length}`;
          this.audio.playChime('cash');
        }
      } else if (this.missionTimer <= 0) {
        this.missionActive = false;
        this.missionKind = 'none';
        this.missionObjective = '';
        this.showBanner('RACE TIME EXPIRED', 'Return to the yellow beacon to retry');
        this.restoreMissionStartBeacons();
      }
    } else if (this.missionKind === 'taxi') {
      this.missionTimer -= dt;
      if (distCp < 6.5) {
        if (this.taxiStage === 'pickup') {
          this.taxiStage = 'dropoff';
          this.missionStep = 1;
          this.missionTimer += 45;
          this.world.checkpointMesh.position.set(this.taxiDropoff.x, 0, this.taxiDropoff.z);
          this.missionObjective = 'Drive passenger to destination';
          this.audio.playChime('cash');
          this.showBanner('PASSENGER ON BOARD', 'Head to the drop-off beacon');
        } else {
          const speedBonus = Math.round(Math.max(0, this.missionTimer) * 15);
          const payout = 1800 + speedBonus;
          this.missionActive = false;
          this.missionKind = 'none';
          this.missionObjective = '';
          p.cash += payout;
          this.audio.playChime('mission');
          this.showBanner('TAXI FARE COMPLETED', `+$${payout.toLocaleString()} Fare & Tip`);
          this.restoreMissionStartBeacons();
          this.saveGameProgress();
        }
      } else if (this.missionTimer <= 0) {
        this.missionActive = false;
        this.missionKind = 'none';
        this.missionObjective = '';
        this.showBanner('TAXI FARE CANCELLED', 'Customer got impatient');
        this.restoreMissionStartBeacons();
      }
    } else if (this.missionKind === 'getaway') {
      this.missionTimer -= dt;
      this.missionObjective = this.wantedEvading
        ? `Hold out of LSPD sight (${Math.ceil(this.wantedTimer)}s)`
        : 'Lose the 3-Star LSPD Wanted Level!';
      if (this.wantedLevel === 0) {
        this.missionActive = false;
        this.missionKind = 'none';
        this.missionObjective = '';
        p.cash += 4500;
        this.audio.playChime('mission');
        this.showBanner('GETAWAY ESCAPE PASSED', '+$4,500 Clean Getaway Bonus');
        this.restoreMissionStartBeacons();
        this.saveGameProgress();
      } else if (this.missionTimer <= 0) {
        this.missionActive = false;
        this.missionKind = 'none';
        this.missionObjective = '';
        this.showBanner('GETAWAY FAILED', 'Escape time ran out');
        this.restoreMissionStartBeacons();
      }
    }
  }

  private segmentIntersectsRect(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    b: BuildingCollider,
  ): boolean {
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dz = z2 - z1;
    const checks: [number, number][] = [
      [-dx, x1 - b.minX],
      [dx, b.maxX - x1],
      [-dz, z1 - b.minZ],
      [dz, b.maxZ - z1],
    ];
    for (const [pVal, qVal] of checks) {
      if (Math.abs(pVal) < 1e-6) {
        if (qVal < 0) return false;
      } else {
        const r = qVal / pVal;
        if (pVal < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 <= t1;
  }

  private hasPoliceLineOfSight(cx: number, cz: number, px: number, pz: number): boolean {
    for (const b of this.world.buildings) {
      if (this.openDoorColliders.has(b)) continue;
      if (b.height < 4) continue;
      if (this.segmentIntersectsRect(cx, cz, px, pz, b)) return false;
    }
    return true;
  }

  private updateWantedLogic(dt: number): void {
    if (this.wantedLevel === 0) {
      this.arrestProgress = 0;
      return;
    }
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    const playerSpeed = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;

    let inSight = false;
    let minFootCopDist = 999;

    for (const v of this.vehicles) {
      if (v.isPolice && v !== this.activeVehicle) {
        const d = Math.hypot(v.x - px, v.z - pz);
        if (d < 95 && this.hasPoliceLineOfSight(v.x, v.z, px, pz)) {
          inSight = true;
        }
      }
    }
    for (const cop of this.cops) {
      if (!cop.dead && !cop.inCar) {
        const d = Math.hypot(cop.x - px, cop.z - pz);
        if (d < minFootCopDist) minFootCopDist = d;
        if (d < 62 && this.hasPoliceLineOfSight(cop.x, cop.z, px, pz)) {
          inSight = true;
        }
      }
    }

    if (minFootCopDist >= 3.8 || playerSpeed >= 3.5 || !inSight) {
      this.arrestProgress = Math.max(0, this.arrestProgress - 0.55 * dt);
    }

    if (!inSight) {
      this.wantedEvading = true;
      this.wantedTimer -= dt;
      if (this.wantedTimer <= 0) {
        this.clearWantedLevel('WANTED LEVEL CLEARED', 'You lost the LSPD');
      }
    } else {
      this.wantedEvading = false;
      this.wantedTimer = 15;
      this.lastSeenX = px;
      this.lastSeenZ = pz;
    }
  }

  private damagePlayer(amount: number, reason?: string): void {
    if (this.wasted || this.busted || this.godMode || (this.specialActive && this.activeId === 'trevor')) return;
    const p = this.player;
    if (p.armor > 0) {
      const absorbed = Math.min(p.armor, amount);
      p.armor -= absorbed;
      amount -= absorbed;
    }
    p.health = Math.max(0, p.health - amount);
    if (p.health <= 0) {
      this.wasted = true;
      this.wastedReason = reason;
      this.specialActive = false;
      this.wastedTimer = 3.2;
      if (this.missionActive) {
        this.missionActive = false;
        this.missionKind = 'none';
        this.missionObjective = '';
        this.restoreMissionStartBeacons();
      }
      this.audio.playChime('wasted');
      if (this.activeVehicle) {
        this.headlightSpot.intensity = 0;
        this.unseatCharacter(p.rig);
        p.rig.setWeaponVisual(p.weapon);
        this.activeVehicle = null;
        p.rig.group.visible = true;
      }
    }
  }

  private respawnPlayer(wasBusted = false): void {
    const p = this.player;
    const prof = PROTAGONISTS[this.activeId];
    this.wasted = false;
    this.wastedReason = undefined;
    this.busted = false;
    this.arrestProgress = 0;
    this.headlightSpot.intensity = 0;
    p.walkBlend = 0;
    p.health = 100;
    p.armor = 50;
    if (this.missionActive) {
      this.missionActive = false;
      this.missionKind = 'none';
      this.missionObjective = '';
      this.restoreMissionStartBeacons();
    }
    this.clearWantedLevel();
    const fee = wasBusted ? 350 : 250;
    p.cash = Math.max(0, p.cash - fee);
    p.x = prof.homeX;
    p.z = prof.homeZ;
    p.y = this.getGroundHeight(p.x, p.z);
    p.heading = prof.spawnHeading;
    this.camYaw = prof.spawnHeading;
    this.showBanner(
      wasBusted ? 'LSPD STATION' : 'PILLBOX MEDICAL CENTER',
      wasBusted ? '-$350 Bail Posted' : '-$250 Hospital Bill',
    );
  }

  private updateCamera(dt: number): void {
    const p = this.player;

    // GTA V 3-Step Google-Earth Sky-Zoom Character Switch Transition
    if (this.switchAnim) {
      const sa = this.switchAnim;
      sa.timer += dt;
      const t = Math.min(1, sa.timer / sa.duration);
      let cx = sa.toX;
      let cy = 90;
      let cz = sa.toZ;

      if (t < 0.34) {
        const u = t / 0.34;
        const step = u < 0.35 ? 0.3 : u < 0.7 ? 0.65 : 1.0;
        cx = sa.fromX;
        cz = sa.fromZ + (1 - step) * 8;
        cy = 14 + step * 94;
      } else if (t < 0.68) {
        const u = (t - 0.34) / 0.34;
        const smoothU = u * u * (3 - 2 * u);
        cx = THREE.MathUtils.lerp(sa.fromX, sa.toX, smoothU);
        cz = THREE.MathUtils.lerp(sa.fromZ, sa.toZ, smoothU);
        cy = 108;
      } else {
        const u = (t - 0.68) / 0.32;
        const step = u < 0.35 ? 0.72 : u < 0.72 ? 0.35 : 0.0;
        cx = sa.toX - Math.sin(p.heading) * (1 - step) * 5.2;
        cz = sa.toZ - Math.cos(p.heading) * (1 - step) * 5.2;
        cy = 3.2 + step * 92;
      }

      this.camPosCurrent.lerp(_vA.set(cx, cy, cz), 1 - Math.exp(-16 * dt));
      this.camera.position.copy(this.camPosCurrent);
      this.camera.lookAt(
        t < 0.5 ? THREE.MathUtils.lerp(sa.fromX, sa.toX, Math.max(0, (t - 0.34) * 2)) : sa.toX,
        1.5,
        t < 0.5 ? THREE.MathUtils.lerp(sa.fromZ, sa.toZ, Math.max(0, (t - 0.34) * 2)) : sa.toZ,
      );
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 60, 10, dt);
      this.camera.updateProjectionMatrix();

      if (sa.timer >= sa.duration) {
        this.switchAnim = null;
      }
      return;
    }

    if (this.activeVehicle) {
      const v = this.activeVehicle;
      if (this.stuntSlowMoTimer > 0 && !v.onGround && this.cameraMode !== 'hood') {
        const sideAngle = v.heading + Math.PI * 0.62;
        _vA.set(
          v.x + Math.sin(sideAngle) * 10.2,
          Math.max(this.getGroundHeight(v.x, v.z) + 1.4, v.y - 0.8),
          v.z + Math.cos(sideAngle) * 10.2,
        );
        _vB.set(v.x, v.y + 0.85, v.z);
        this.camPosCurrent.lerp(_vA, 1 - Math.exp(-7.5 * dt));
        this.camTargetCurrent.lerp(_vB, 1 - Math.exp(-10 * dt));
        this.camera.position.copy(this.camPosCurrent);
        this.camera.lookAt(this.camTargetCurrent);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 54, 6, dt);
        this.camera.updateProjectionMatrix();
        return;
      }

      const isPlane = !!VEHICLE_SPECS[v.kind].isPlane;
      if (!this.pointerLocked && !this.draggingLook && v.kind !== 'rhino') {
        let diff = v.heading - this.camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.camYaw += diff * Math.min(1, dt * (isPlane ? 5.2 : 3.8));
      }

      if (this.cameraMode === 'hood') {
        const hoodX = v.x + Math.sin(v.heading) * (isPlane ? 3.5 : 1.2);
        const hoodZ = v.z + Math.cos(v.heading) * (isPlane ? 3.5 : 1.2);
        this.camera.position.set(hoodX, v.y + (isPlane ? 2.4 : 1.65), hoodZ);
        this.camera.lookAt(
          v.x + Math.sin(v.heading) * 28,
          v.y + (isPlane ? 2.1 + Math.sin(v.pitch) * 14 : 1.25),
          v.z + Math.cos(v.heading) * 28,
        );
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 72, 6, dt);
        this.camera.updateProjectionMatrix();
        return;
      }

      const isHeli = v.kind === 'buzzard';
      const isTank = v.kind === 'rhino';
      const dist = isPlane
        ? v.kind === 'airliner'
          ? 28
          : v.kind === 'private_jet'
            ? 19.5
            : 15.5
        : isHeli
          ? 15.5
          : isTank
            ? 11.5
            : this.cameraMode === 'far'
              ? 12.5
              : 8.4;
      const height = isPlane
        ? v.kind === 'airliner'
          ? 8.5
          : 5.0
        : isHeli
          ? 5.6
          : isTank
            ? 4.4
            : this.cameraMode === 'far'
              ? 4.4
              : 3.2;

      const planePitchCamOffset = isPlane ? -Math.sin(v.pitch) * 3.5 : 0;
      const planePitchTargetOffset = isPlane ? Math.sin(v.pitch) * 7.5 : 0;

      _vA.set(
        v.x - Math.sin(this.camYaw) * dist,
        v.y + height + planePitchCamOffset + Math.sin(this.camPitch) * 3.2,
        v.z - Math.cos(this.camYaw) * dist,
      );
      _vB.set(
        v.x + Math.sin(isTank ? this.camYaw : v.heading) * (isPlane ? 8.0 : 3.5),
        v.y + (isPlane ? 2.2 + planePitchTargetOffset : isTank ? 1.85 : 1.35),
        v.z + Math.cos(isTank ? this.camYaw : v.heading) * (isPlane ? 8.0 : 3.5),
      );

      this.camPosCurrent.lerp(_vA, 1 - Math.exp(-9 * dt));
      this.camTargetCurrent.lerp(_vB, 1 - Math.exp(-12 * dt));
      this.camera.position.copy(this.camPosCurrent);
      if (this.cameraShake > 0.005) {
        const amp = this.cameraShake * this.cameraShake * 0.45;
        this.camera.position.x += (Math.random() - 0.5) * amp;
        this.camera.position.y += (Math.random() - 0.5) * amp;
        this.camera.position.z += (Math.random() - 0.5) * amp;
      }
      this.camera.lookAt(this.camTargetCurrent);

      const speedFrac = Math.min(1, Math.abs(v.speed) / (isPlane ? 110 : 60));
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 60 + speedFrac * 15, 5, dt);
      this.camera.updateProjectionMatrix();
    } else {
      const isSniperAim = p.weapon === 'sniper' && (this.isAiming || this.draggingLook);
      const isShoulderAim = this.isAiming && !isSniperAim;
      const dist = isSniperAim ? 1.6 : isShoulderAim ? 3.2 : 5.2;
      const shoulderX = -Math.cos(this.camYaw) * (isShoulderAim ? 0.72 : 0.55);
      const shoulderZ = Math.sin(this.camYaw) * (isShoulderAim ? 0.72 : 0.55);

      const targetX = p.x + Math.sin(this.camYaw) * 6.0 + shoulderX;
      const targetY = p.y + 1.48;
      const targetZ = p.z + Math.cos(this.camYaw) * 6.0 + shoulderZ;

      const baseCamX = p.x - Math.sin(this.camYaw) * dist + shoulderX;
      const baseCamY =
        p.y + (isSniperAim ? 1.72 : isShoulderAim ? 1.88 : 2.05) + Math.sin(this.camPitch) * 2.4;
      const baseCamZ = p.z - Math.cos(this.camYaw) * dist + shoulderZ;

      // Clamp camera inward when walking inside houses or garages so walls never occlude view
      let clampedDistFrac = 1.0;
      const headX = p.x + shoulderX * 0.35;
      const headY = p.y + 1.55;
      const headZ = p.z + shoulderZ * 0.35;
      for (const b of this.world.buildings) {
        if (this.openDoorColliders.has(b)) continue;
        if (headY > b.height) continue;
        const margin = 0.42;
        for (let step = 1; step <= 6; step++) {
          const frac = step / 6;
          if (frac >= clampedDistFrac) break;
          const sx = THREE.MathUtils.lerp(headX, baseCamX, frac);
          const sy = THREE.MathUtils.lerp(headY, baseCamY, frac);
          const sz = THREE.MathUtils.lerp(headZ, baseCamZ, frac);
          if (
            sx >= b.minX - margin &&
            sx <= b.maxX + margin &&
            sz >= b.minZ - margin &&
            sz <= b.maxZ + margin &&
            sy <= b.height + 0.35
          ) {
            clampedDistFrac = Math.max(0.22, (step - 1) / 6);
            break;
          }
        }
      }

      _vA.set(
        THREE.MathUtils.lerp(headX, baseCamX, clampedDistFrac),
        THREE.MathUtils.lerp(headY, baseCamY, clampedDistFrac),
        THREE.MathUtils.lerp(headZ, baseCamZ, clampedDistFrac),
      );
      _vB.set(targetX, targetY, targetZ);

      this.camPosCurrent.lerp(_vA, 1 - Math.exp(-12 * dt));
      this.camTargetCurrent.lerp(_vB, 1 - Math.exp(-15 * dt));
      this.camera.position.copy(this.camPosCurrent);
      if (this.cameraShake > 0.005) {
        const amp = this.cameraShake * this.cameraShake * 0.35;
        this.camera.position.x += (Math.random() - 0.5) * amp;
        this.camera.position.y += (Math.random() - 0.5) * amp;
      }
      this.camera.lookAt(this.camTargetCurrent);
      this.camera.fov = THREE.MathUtils.damp(
        this.camera.fov,
        isSniperAim ? 22 : isShoulderAim ? 44 : 60,
        9,
        dt,
      );
      this.camera.updateProjectionMatrix();
    }
  }

  private getGroundHeight(x: number, z: number): number {
    return getWorldGroundHeight(x, z, true);
  }

  private getVehicleGroundHeight(x: number, z: number): number {
    const baseHeight = getWorldGroundHeight(x, z, false);
    for (const r of this.world.ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const cosH = Math.cos(-r.heading);
      const sinH = Math.sin(-r.heading);
      const lx = dx * cosH - dz * sinH;
      const lz = dx * sinH + dz * cosH;
      if (Math.abs(lx) <= r.width / 2 + 0.5 && Math.abs(lz) <= r.length / 2) {
        const t = (lz + r.length / 2) / r.length;
        return Math.max(baseHeight, THREE.MathUtils.clamp(t, 0, 1) * r.height);
      }
    }
    return baseHeight;
  }

  private getRampLaunchVy(v: VehicleEntity): { vy: number; rampIdx: number } {
    for (let idx = 0; idx < this.world.ramps.length; idx++) {
      const r = this.world.ramps[idx];
      const dx = v.x - r.x;
      const dz = v.z - r.z;
      const cosH = Math.cos(-r.heading);
      const sinH = Math.sin(-r.heading);
      const lx = dx * cosH - dz * sinH;
      const lz = dx * sinH + dz * cosH;
      if (Math.abs(lx) <= r.width / 2 + 0.5 && lz > r.length * 0.3 && lz <= r.length * 0.55) {
        const forwardDot =
          Math.sin(v.heading) * Math.sin(r.heading) + Math.cos(v.heading) * Math.cos(r.heading);
        if (forwardDot > 0.5 && v.speed > 14) {
          return { vy: Math.min(14.5, v.speed * 0.35), rampIdx: idx };
        }
      }
    }
    return { vy: 0, rampIdx: -1 };
  }

  private resolveCircleRect(
    cx: number,
    cz: number,
    radius: number,
    rect: BuildingCollider,
  ): { x: number; z: number; hit: boolean } {
    const closestX = THREE.MathUtils.clamp(cx, rect.minX, rect.maxX);
    const closestZ = THREE.MathUtils.clamp(cz, rect.minZ, rect.maxZ);
    const dx = cx - closestX;
    const dz = cz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq >= radius * radius) return { x: cx, z: cz, hit: false };
    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const overlap = radius - dist;
      return { x: cx + (dx / dist) * overlap, z: cz + (dz / dist) * overlap, hit: true };
    }

    const penLeft = Math.abs(cx - rect.minX);
    const penRight = Math.abs(rect.maxX - cx);
    const penTop = Math.abs(cz - rect.minZ);
    const penBottom = Math.abs(rect.maxZ - cz);
    const minPen = Math.min(penLeft, penRight, penTop, penBottom);

    if (minPen === penLeft) return { x: rect.minX - radius, z: cz, hit: true };
    if (minPen === penRight) return { x: rect.maxX + radius, z: cz, hit: true };
    if (minPen === penTop) return { x: cx, z: rect.minZ - radius, hit: true };
    return { x: cx, z: rect.maxZ + radius, hit: true };
  }

  private emitHud(): void {
    const p = this.player;
    const px = this.activeVehicle ? this.activeVehicle.x : p.x;
    const py = this.activeVehicle ? this.activeVehicle.y : p.y;
    const pz = this.activeVehicle ? this.activeVehicle.z : p.z;
    const loc = this.world.getDistrictAt(px, pz);

    let nearVehicleName: string | null = null;
    let nearPrompt: string | null = null;
    if (
      this.activeVehicle &&
      Math.hypot(px - this.world.lsCustomsPos.x, pz - this.world.lsCustomsPos.z) < 9
    ) {
      nearPrompt = "Pay 'n' Spray — Press [G] or Drive In ($100 Repair & Clear Stars)";
    } else if (
      Math.hypot(px - this.world.ammuNationPos.x, pz - this.world.ammuNationPos.z) < 8
    ) {
      nearPrompt = 'Ammu-Nation — Press [G] or Walk In ($150 Ammo & Armor)';
    } else if (
      !this.activeVehicle &&
      Math.hypot(px - this.world.clothesShopPos.x, pz - this.world.clothesShopPos.z) < 7
    ) {
      nearPrompt = 'Binco Clothes Shop — Press [G] or Walk In ($75 Switch Outfit)';
    } else if (
      !this.activeVehicle &&
      Math.hypot(px - this.world.barberShopPos.x, pz - this.world.barberShopPos.z) < 7
    ) {
      nearPrompt = 'Herr Kutz Barber Shop — Press [G] or Walk In ($40 New Haircut)';
    } else if (
      Math.hypot(px - this.world.policeStationPos.x, pz - this.world.policeStationPos.z) < 8
    ) {
      nearPrompt = 'Mission Row LSPD — Press [G] or Walk In ($100 Clear Stars & Armor)';
    } else if (
      py < 15 &&
      Math.hypot(px - this.world.mazeBankLobbyPos.x, pz - this.world.mazeBankLobbyPos.z) < 7.5
    ) {
      nearPrompt = 'Maze Bank Sky Elevator — Press [G] to Ride to 225m Helipad Roof';
    } else if (
      py > 180 &&
      Math.hypot(px - (this.world.mazeBankRoofPos.x + 12), pz - this.world.mazeBankRoofPos.z) < 6.5
    ) {
      nearPrompt = 'Maze Bank Roof — Press [G] for Street Elevator · [E] for Buzzard Heli';
    } else {
      for (const sh of this.world.safehousePositions) {
        if (Math.hypot(px - sh.x, pz - sh.z) < 6.5) {
          nearPrompt = `${sh.name} — Press [G] to Save Progress`;
          break;
        }
      }
    }

    if (!nearPrompt && !this.activeVehicle) {
      let bestDist = 5.8;
      for (const v of this.vehicles) {
        if (v.exploded) continue;
        const d = Math.hypot(v.x - px, v.z - pz);
        if (d < bestDist) {
          bestDist = d;
          nearVehicleName = VEHICLE_SPECS[v.kind].label;
          nearPrompt = `Press [E] to enter ${nearVehicleName}`;
        }
      }
    }

    const blips: MinimapBlip[] = [];
    for (const lm of this.world.landmarks) {
      if (lm.category === 'home' || lm.category === 'shop') {
        blips.push({
          x: lm.x,
          z: lm.z,
          type: lm.category === 'home' ? 'home' : 'shop',
          color: lm.color,
        });
      }
    }
    if (this.waypoint) {
      blips.push({ x: this.waypoint.x, z: this.waypoint.z, type: 'waypoint' });
    }
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      if (v.isPolice && this.wantedLevel > 0) {
        blips.push({ x: v.x, z: v.z, type: 'police', heading: v.heading });
      } else if (!v.isTraffic) {
        blips.push({ x: v.x, z: v.z, type: 'vehicle' });
      }
    }
    for (const pk of this.world.pickupMeshes) {
      if (!pk.collected) blips.push({ x: pk.x, z: pk.z, type: 'pickup' });
    }
    for (const drop of this.cashDrops) {
      blips.push({ x: drop.x, z: drop.z, type: 'pickup' });
    }
    if (this.missionActive) {
      const cp = this.world.checkpointMesh.position;
      blips.push({
        x: cp.x,
        z: cp.z,
        type: 'mission',
        color:
          this.missionKind === 'taxi'
            ? '#38bdf8'
            : this.missionKind === 'getaway'
              ? '#f97316'
              : '#facc15',
      });
    } else {
      blips.push({ x: 70, z: 70, type: 'mission', color: '#facc15' });
      blips.push({
        x: this.world.taxiStartPos.x,
        z: this.world.taxiStartPos.z,
        type: 'mission',
        color: '#38bdf8',
      });
      blips.push({
        x: this.world.getawayStartPos.x,
        z: this.world.getawayStartPos.z,
        type: 'mission',
        color: '#f97316',
      });
    }

    const speedMph = this.activeVehicle
      ? Math.round(Math.abs(this.activeVehicle.speed) * 2.35)
      : 0;
    const gear = !this.activeVehicle
      ? 1
      : this.activeVehicle.speed < -0.5
        ? 0
        : Math.min(6, Math.max(1, Math.floor(speedMph / 24) + 1));

    const activeSpec = this.activeVehicle ? VEHICLE_SPECS[this.activeVehicle.kind] : null;
    const isSwimming =
      !this.activeVehicle && this.getGroundHeight(p.x, p.z) < -0.52 && p.y <= -0.25;
    const isBoating = !!activeSpec?.isBoat;
    const isFlyingPlane = !!activeSpec?.isPlane;

    this.onHudUpdate({
      started: this.started,
      protagonist: this.activeId,
      health: Math.round(p.health),
      maxHealth: 100,
      armor: Math.round(p.armor),
      stamina: Math.round(p.stamina),
      specialCharge: Math.round(p.specialCharge),
      specialActive: this.specialActive,
      cash: p.cash,
      wantedLevel: this.wantedLevel,
      wantedCooldownProgress: this.wantedEvading ? Math.max(0, 1 - this.wantedTimer / 15) : 0,
      wantedEvading: this.wantedEvading,
      busted: this.busted,
      arrestProgress: this.arrestProgress,
      inVehicle: !!this.activeVehicle,
      vehicleKind: this.activeVehicle ? this.activeVehicle.kind : null,
      vehicleName: activeSpec ? activeSpec.label : '',
      vehicleClass: activeSpec ? activeSpec.vehicleClass : '',
      vehicleHealth: this.activeVehicle ? Math.round(this.activeVehicle.health) : 100,
      headlightsOn: this.activeVehicle ? this.activeVehicle.headlightsOn : this.timeOfDay !== 'day',
      nearVehicleName,
      speedMph,
      gear,
      altitudeM: Math.max(0, Math.round(py)),
      weapon: p.weapon,
      ammo: p.ammo,
      isAiming: this.isAiming && !this.activeVehicle,
      crosshairSpread: this.crosshairSpread,
      switchTransition: !!this.switchAnim,
      district: loc.district,
      streetName: loc.street,
      timeOfDay: this.timeOfDay,
      cameraMode: this.cameraMode,
      graphicsQuality: this.isSoftwareGl ? 'low' : this.graphicsQuality,
      radioStation: RADIO_STATIONS[this.radioIdx],
      radioEnabled: this.radioEnabled,
      unlockedWeapons: Array.from(this.unlockedWeapons),
      unlockedVehicles: Array.from(this.unlockedVehicles),
      wasted: this.wasted,
      wastedReason: this.wastedReason,
      godMode: this.godMode,
      slowMo: this.slowMo,
      explosiveBullets: this.explosiveBullets,
      missionActive: this.missionActive,
      missionKind: this.missionKind,
      missionTitle: this.missionTitle || 'Los Solis Side Mission',
      missionObjective: this.missionObjective,
      missionTimer: Math.max(0, Math.ceil(this.missionTimer)),
      missionCheckpointIndex: this.missionStep + 1,
      missionCheckpointTotal:
        this.missionKind === 'taxi'
          ? 2
          : this.missionKind === 'getaway'
            ? 1
            : MISSION_ROUTES[this.missionRouteIdx].length,
      stuntJumpsCompleted: this.completedStuntJumps.size,
      stuntJumpsTotal: this.world.ramps.length,
      bannerText: this.bannerText,
      bannerSubtext: this.bannerSubtext,
      nearPrompt,
      playerX: px,
      playerY: py,
      playerZ: pz,
      playerHeading: this.activeVehicle ? this.activeVehicle.heading : p.heading,
      isSwimming,
      isBoating,
      isFlyingPlane,
      waypoint: this.waypoint,
      landmarks: this.world.landmarks,
      blips,
      audioMuted: this.audio.muted,
      pointerLocked: this.pointerLocked,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('gesturestart', this.onGesturePrevent);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenu);
    this.renderer.domElement.removeEventListener('touchstart', this.onTouchStart);
    this.renderer.domElement.removeEventListener('touchmove', this.onTouchMove);
    this.renderer.domElement.removeEventListener('touchend', this.onTouchEnd);
    this.renderer.domElement.removeEventListener('touchcancel', this.onTouchEnd);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.audio.dispose();
    this.textures.dispose();
    this.envTexture?.dispose();
    this.pmremGenerator?.dispose();
    this.skidGeo.dispose();
    this.skidMat.dispose();
    this.tracerGeo.dispose();
    this.tracerMat.dispose();
    this.rocketGeo.dispose();
    this.rocketMat.dispose();
    this.explosionGeo.dispose();
    this.smokeGeo.dispose();
    this.smokeMat.dispose();
    this.dustMat.dispose();
    this.sparkGeo.dispose();
    this.casingGeo.dispose();
    this.casingBrassMat.dispose();
    this.casingShellMat.dispose();
    for (const sp of this.sparks) {
      if (sp.disposeMat) (sp.mesh.material as THREE.Material).dispose();
    }
    this.barrierPostGeo.dispose();
    this.barrierBoardGeo.dispose();
    this.barrierPostMat.dispose();
    this.barrierBoardMat.dispose();
    this.cashDropGeo.dispose();
    this.cashDropMat.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
