export type TimeOfDay = 'day' | 'sunset' | 'night';

export type CameraMode = 'chase' | 'far' | 'hood';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type TouchControlsMode = 'auto' | 'on' | 'off';

export type ProtagonistId = 'michael' | 'franklin' | 'trevor';

export interface ProtagonistStats {
  stamina: number;
  shooting: number;
  strength: number;
  stealth: number;
  flying: number;
  driving: number;
}

export interface ProtagonistProfile {
  id: ProtagonistId;
  name: string;
  fullName: string;
  homeName: string;
  homeDistrict: string;
  homeX: number;
  homeZ: number;
  spawnHeading: number;
  accentColor: string;
  signatureVehicle: VehicleKind;
  specialName: string;
  specialDesc: string;
  bio: string;
  stats: ProtagonistStats;
}

export const PROTAGONISTS: Record<ProtagonistId, ProtagonistProfile> = {
  michael: {
    id: 'michael',
    name: 'Michael',
    fullName: 'Michael De Santa',
    homeName: "Michael's Rockford Mansion",
    homeDistrict: 'Rockford Hills',
    homeX: -245,
    homeZ: -20,
    spawnHeading: 0,
    accentColor: '#38bdf8',
    signatureVehicle: 'tailgater',
    specialName: 'Deadeye Focus',
    specialDesc: 'Bullet-Time precision combat · Rockford Hills Walk-In Estate',
    bio: 'Retired bank robber living the Vinewood dream in Rockford Hills.',
    stats: { stamina: 65, shooting: 92, strength: 58, stealth: 86, flying: 64, driving: 76 },
  },
  franklin: {
    id: 'franklin',
    name: 'Franklin',
    fullName: 'Franklin Clinton',
    homeName: "Franklin's Vinewood Villa",
    homeDistrict: 'Vinewood Hills',
    homeX: 112,
    homeZ: -353,
    spawnHeading: Math.PI,
    accentColor: '#22c55e',
    signatureVehicle: 'buffalo',
    specialName: 'Driving Focus',
    specialDesc: 'Slow-motion hyper grip driving · Vinewood Hills Stilt Mansion',
    bio: 'Ambitious street driver living high in the Vinewood Hills.',
    stats: { stamina: 82, shooting: 74, strength: 72, stealth: 68, flying: 55, driving: 96 },
  },
  trevor: {
    id: 'trevor',
    name: 'Trevor',
    fullName: 'Trevor Philips',
    homeName: "Trevor's Village Compound",
    homeDistrict: 'Harmony Village',
    homeX: 630,
    homeZ: -161,
    spawnHeading: 0,
    accentColor: '#f97316',
    signatureVehicle: 'bodhi',
    specialName: 'Red Mist Rage',
    specialDesc: 'Invincible explosive fury · Harmony Village Ranch & Garage',
    bio: 'Unpredictable ex-airman running Trevor Philips Enterprises out of Harmony Village.',
    stats: { stamina: 76, shooting: 84, strength: 95, stealth: 48, flying: 94, driving: 72 },
  },
};

export type RealCarKind =
  | 'mclaren_f1'
  | 'ferrari_f40'
  | 'bugatti_veyron'
  | 'lamborghini_miura'
  | 'lamborghini_countach'
  | 'porsche_959'
  | 'porsche_carrera_gt'
  | 'pagani_zonda'
  | 'porsche_911'
  | 'jaguar_etype'
  | 'mercedes_300sl'
  | 'ferrari_250gto'
  | 'ford_gt40'
  | 'shelby_cobra'
  | 'corvette'
  | 'mustang'
  | 'nsx'
  | 'skyline_r34'
  | 'supra_mk4'
  | 'bmw_m3_e30'
  | 'mx5_miata'
  | 'audi_quattro'
  | 'aston_db5'
  | 'benz_motorwagen'
  | 'ford_model_t'
  | 'vw_beetle'
  | 'bmc_mini'
  | 'toyota_corolla'
  | 'land_rover_defender'
  | 'toyota_hilux';

export type VehicleKind =
  | 'adder'
  | 'zentorno'
  | 'turismo'
  | 'buffalo'
  | 'tailgater'
  | 'bodhi'
  | 'suv'
  | 'police'
  | 'bati'
  | 'buzzard'
  | 'rhino'
  | 'speedboat'
  | 'jetski'
  | 'fighter_jet'
  | 'airliner'
  | 'private_jet'
  | RealCarKind;

export type WeaponKind =
  | 'fists'
  | 'pistol'
  | 'smg'
  | 'shotgun'
  | 'carbine'
  | 'sniper'
  | 'rpg'
  | 'grenade';

export interface WeaponSpec {
  id: WeaponKind;
  label: string;
  category: string;
  cooldown: number;
  damage: number;
  range: number;
  pellets: number;
  spread: number;
  speed: number;
  explosive: boolean;
}

export const WEAPON_SPECS: Record<WeaponKind, WeaponSpec> = {
  fists: {
    id: 'fists',
    label: 'Unarmed',
    category: 'Melee',
    cooldown: 0.35,
    damage: 35,
    range: 2.3,
    pellets: 0,
    spread: 0,
    speed: 0,
    explosive: false,
  },
  pistol: {
    id: 'pistol',
    label: 'Combat Pistol',
    category: 'Handguns',
    cooldown: 0.28,
    damage: 45,
    range: 85,
    pellets: 1,
    spread: 0.01,
    speed: 98,
    explosive: false,
  },
  smg: {
    id: 'smg',
    label: 'Micro SMG',
    category: 'SMGs',
    cooldown: 0.095,
    damage: 28,
    range: 75,
    pellets: 1,
    spread: 0.045,
    speed: 96,
    explosive: false,
  },
  shotgun: {
    id: 'shotgun',
    label: 'Pump Shotgun',
    category: 'Shotguns',
    cooldown: 0.72,
    damage: 40,
    range: 42,
    pellets: 5,
    spread: 0.14,
    speed: 88,
    explosive: false,
  },
  carbine: {
    id: 'carbine',
    label: 'Carbine Rifle',
    category: 'Assault Rifles',
    cooldown: 0.11,
    damage: 42,
    range: 120,
    pellets: 1,
    spread: 0.018,
    speed: 125,
    explosive: false,
  },
  sniper: {
    id: 'sniper',
    label: 'Heavy Sniper',
    category: 'Sniper Rifles',
    cooldown: 0.95,
    damage: 140,
    range: 240,
    pellets: 1,
    spread: 0.002,
    speed: 210,
    explosive: false,
  },
  rpg: {
    id: 'rpg',
    label: 'RPG Launcher',
    category: 'Heavy Weapons',
    cooldown: 1.25,
    damage: 250,
    range: 150,
    pellets: 1,
    spread: 0,
    speed: 48,
    explosive: true,
  },
  grenade: {
    id: 'grenade',
    label: 'Frag Grenade',
    category: 'Thrown',
    cooldown: 0.85,
    damage: 200,
    range: 40,
    pellets: 1,
    spread: 0,
    speed: 22,
    explosive: true,
  },
};

export interface RadioStation {
  id: string;
  name: string;
  genre: string;
  bpm: number;
  bassNotes: number[];
  leadNotes: number[];
  padNotes?: number[];
  chordNotes?: number[][];
}

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'off',
    name: 'Radio Off',
    genre: 'Ambient City',
    bpm: 0,
    bassNotes: [],
    leadNotes: [],
  },
  {
    id: 'flower_hurricane',
    name: 'Flower in the Hurricane',
    genre: 'GTA 6 Rockstar · Track #1',
    bpm: 116,
    // 32-step 4-bar emotional progression: Am -> F -> C -> G (x2 with lift)
    bassNotes: [
      110.0, 0, 110.0, 130.81, 110.0, 0, 110.0, 164.81,
      87.31, 0, 87.31, 103.83, 87.31, 0, 130.81, 0,
      130.81, 0, 130.81, 164.81, 130.81, 0, 130.81, 196.0,
      98.0, 0, 98.0, 123.47, 98.0, 146.83, 123.47, 98.0,
    ],
    leadNotes: [
      659.25, 0, 587.33, 523.25, 440.0, 523.25, 587.33, 0,
      698.46, 0, 659.25, 523.25, 440.0, 0, 523.25, 587.33,
      783.99, 0, 659.25, 587.33, 523.25, 659.25, 783.99, 0,
      880.0, 783.99, 659.25, 587.33, 659.25, 0, 587.33, 523.25,
    ],
    padNotes: [
      440, 523.25, 659.25, 523.25, 440, 523.25, 659.25, 783.99,
      349.23, 440, 523.25, 440, 349.23, 440, 523.25, 659.25,
      523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 783.99, 987.77,
      392.0, 493.88, 587.33, 493.88, 392.0, 493.88, 587.33, 659.25,
    ],
    chordNotes: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'synthwave',
    name: 'Midnight Neon Drive',
    genre: 'Outrun Synthwave · Track #2',
    bpm: 118,
    bassNotes: [
      55, 55, 65.41, 65.41, 73.42, 73.42, 65.41, 49.0,
      55, 55, 82.41, 82.41, 73.42, 65.41, 61.74, 49.0,
    ],
    leadNotes: [
      440, 523.25, 659.25, 523.25, 587.33, 698.46, 880, 659.25,
      440, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 523.25,
    ],
    chordNotes: [
      [220, 261.63, 329.63],
      [196, 246.94, 293.66],
    ],
  },
  {
    id: 'radiols',
    name: 'Vinewood Boulevard Bounce',
    genre: 'West Coast Hip-Hop · Track #3',
    bpm: 96,
    bassNotes: [
      49.0, 0, 49.0, 58.27, 65.41, 0, 58.27, 49.0,
      49.0, 0, 43.65, 58.27, 65.41, 58.27, 49.0, 43.65,
    ],
    leadNotes: [
      392.0, 0, 466.16, 523.25, 0, 466.16, 392.0, 349.23,
      587.33, 0, 523.25, 466.16, 392.0, 0, 349.23, 392.0,
    ],
  },
  {
    id: 'westcoast',
    name: 'Pacific Coast Cruiser',
    genre: 'G-Funk Classics · Track #4',
    bpm: 92,
    bassNotes: [
      55, 55, 65.41, 73.42, 65.41, 55, 49, 55,
      55, 0, 65.41, 73.42, 82.41, 73.42, 65.41, 49,
    ],
    leadNotes: [
      440, 0, 523.25, 587.33, 659.25, 587.33, 523.25, 440,
      659.25, 0, 783.99, 659.25, 587.33, 523.25, 440, 0,
    ],
  },
  {
    id: 'losrock',
    name: 'Sunset Strip Anthem',
    genre: 'Classic Rock · Track #5',
    bpm: 124,
    bassNotes: [
      82.41, 82.41, 98.0, 110.0, 98.0, 82.41, 73.42, 82.41,
      82.41, 98.0, 110.0, 123.47, 110.0, 98.0, 82.41, 73.42,
    ],
    leadNotes: [
      329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 329.63, 293.66,
      329.63, 440.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0,
    ],
  },
  {
    id: 'channelx',
    name: 'Riot on Vespucci',
    genre: 'West Coast Punk · Track #6',
    bpm: 142,
    bassNotes: [
      110.0, 110.0, 130.81, 146.83, 130.81, 110.0, 98.0, 110.0,
      110.0, 130.81, 146.83, 164.81, 146.83, 130.81, 110.0, 98.0,
    ],
    leadNotes: [
      440.0, 523.25, 587.33, 440.0, 659.25, 587.33, 523.25, 440.0,
      587.33, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 440.0,
    ],
  },
];

export interface VehicleSpec {
  kind: VehicleKind;
  label: string;
  vehicleClass: string;
  defaultColor: number;
  maxSpeed: number;
  accel: number;
  reverseSpeed: number;
  turnRate: number;
  grip: number;
  mass: number;
  halfWidth: number;
  halfLength: number;
  isBike?: boolean;
  isHeli?: boolean;
  isTank?: boolean;
  isBoat?: boolean;
  isJetSki?: boolean;
  isPlane?: boolean;
}

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  adder: {
    kind: 'adder',
    label: 'Truffade Adder',
    vehicleClass: 'Super',
    defaultColor: 0x2563eb,
    maxSpeed: 65,
    accel: 39,
    reverseSpeed: 18,
    turnRate: 2.55,
    grip: 8.5,
    mass: 1.35,
    halfWidth: 1.05,
    halfLength: 2.32,
  },
  zentorno: {
    kind: 'zentorno',
    label: 'Pegassi Zentorno',
    vehicleClass: 'Super',
    defaultColor: 0x1e293b,
    maxSpeed: 63,
    accel: 42,
    reverseSpeed: 18,
    turnRate: 2.68,
    grip: 8.7,
    mass: 1.25,
    halfWidth: 1.06,
    halfLength: 2.28,
  },
  turismo: {
    kind: 'turismo',
    label: 'Grotti Turismo R',
    vehicleClass: 'Super',
    defaultColor: 0xdc2626,
    maxSpeed: 62,
    accel: 40,
    reverseSpeed: 18,
    turnRate: 2.72,
    grip: 8.9,
    mass: 1.22,
    halfWidth: 1.05,
    halfLength: 2.26,
  },
  buffalo: {
    kind: 'buffalo',
    label: 'Bravado Buffalo S',
    vehicleClass: 'Sports',
    defaultColor: 0xf8fafc,
    maxSpeed: 52,
    accel: 32,
    reverseSpeed: 16,
    turnRate: 2.35,
    grip: 6.8,
    mass: 1.45,
    halfWidth: 1.06,
    halfLength: 2.35,
  },
  tailgater: {
    kind: 'tailgater',
    label: 'Obey Tailgater',
    vehicleClass: 'Sedans',
    defaultColor: 0x111827,
    maxSpeed: 47,
    accel: 28,
    reverseSpeed: 15,
    turnRate: 2.42,
    grip: 7.7,
    mass: 1.4,
    halfWidth: 1.02,
    halfLength: 2.26,
  },
  bodhi: {
    kind: 'bodhi',
    label: 'Canis Bodhi',
    vehicleClass: 'Off-Road',
    defaultColor: 0xb91c1c,
    maxSpeed: 44,
    accel: 27,
    reverseSpeed: 15,
    turnRate: 2.15,
    grip: 6.7,
    mass: 1.8,
    halfWidth: 1.14,
    halfLength: 2.44,
  },
  suv: {
    kind: 'suv',
    label: 'Gallivanter Baller',
    vehicleClass: 'SUVs',
    defaultColor: 0x334155,
    maxSpeed: 43,
    accel: 23,
    reverseSpeed: 14,
    turnRate: 2.08,
    grip: 7.0,
    mass: 1.85,
    halfWidth: 1.15,
    halfLength: 2.45,
  },
  police: {
    kind: 'police',
    label: 'LSPD Interceptor',
    vehicleClass: 'Emergency',
    defaultColor: 0x111827,
    maxSpeed: 56,
    accel: 34,
    reverseSpeed: 18,
    turnRate: 2.45,
    grip: 7.8,
    mass: 1.5,
    halfWidth: 1.05,
    halfLength: 2.32,
  },
  bati: {
    kind: 'bati',
    label: 'Pegassi Bati 801',
    vehicleClass: 'Motorcycles',
    defaultColor: 0x16a34a,
    maxSpeed: 59,
    accel: 43,
    reverseSpeed: 10,
    turnRate: 3.18,
    grip: 8.8,
    mass: 0.65,
    halfWidth: 0.5,
    halfLength: 1.25,
    isBike: true,
  },
  buzzard: {
    kind: 'buzzard',
    label: 'Nagasaki Buzzard',
    vehicleClass: 'Helicopters',
    defaultColor: 0x1e242b,
    maxSpeed: 48,
    accel: 26,
    reverseSpeed: 22,
    turnRate: 2.1,
    grip: 4.5,
    mass: 2.4,
    halfWidth: 1.8,
    halfLength: 3.4,
    isHeli: true,
  },
  rhino: {
    kind: 'rhino',
    label: 'Rhino Tank',
    vehicleClass: 'Military',
    defaultColor: 0x4b5338,
    maxSpeed: 27,
    accel: 16,
    reverseSpeed: 12,
    turnRate: 1.45,
    grip: 9.5,
    mass: 5.5,
    halfWidth: 1.65,
    halfLength: 2.95,
    isTank: true,
  },
  speedboat: {
    kind: 'speedboat',
    label: 'Shitzu Jetmax',
    vehicleClass: 'Boats',
    defaultColor: 0xef4444,
    maxSpeed: 54,
    accel: 30,
    reverseSpeed: 14,
    turnRate: 1.95,
    grip: 4.8,
    mass: 1.75,
    halfWidth: 1.55,
    halfLength: 4.35,
    isBoat: true,
  },
  jetski: {
    kind: 'jetski',
    label: 'Speedophile Seashark',
    vehicleClass: 'Water Bike',
    defaultColor: 0x06b6d4,
    maxSpeed: 48,
    accel: 34,
    reverseSpeed: 10,
    turnRate: 2.85,
    grip: 5.4,
    mass: 0.65,
    halfWidth: 0.72,
    halfLength: 1.75,
    isBoat: true,
    isJetSki: true,
  },
  fighter_jet: {
    kind: 'fighter_jet',
    label: 'P-996 Lazer Fighter',
    vehicleClass: 'Fighter Planes',
    defaultColor: 0x64748b,
    maxSpeed: 125,
    accel: 48,
    reverseSpeed: 8,
    turnRate: 1.65,
    grip: 6.0,
    mass: 3.4,
    halfWidth: 4.2,
    halfLength: 5.8,
    isPlane: true,
  },
  airliner: {
    kind: 'airliner',
    label: 'FlyUS 747 Jetliner',
    vehicleClass: 'Commercial Planes',
    defaultColor: 0xf8fafc,
    maxSpeed: 96,
    accel: 28,
    reverseSpeed: 6,
    turnRate: 0.85,
    grip: 5.2,
    mass: 8.5,
    halfWidth: 7.4,
    halfLength: 10.2,
    isPlane: true,
  },
  private_jet: {
    kind: 'private_jet',
    label: 'Buckingham Luxor',
    vehicleClass: 'Private Jets',
    defaultColor: 0xf1f5f9,
    maxSpeed: 108,
    accel: 36,
    reverseSpeed: 7,
    turnRate: 1.25,
    grip: 5.8,
    mass: 4.2,
    halfWidth: 5.0,
    halfLength: 7.1,
    isPlane: true,
  },

  // --- 30 Iconic Real-World Cars ---
  mclaren_f1: {
    kind: 'mclaren_f1',
    label: 'McLaren F1',
    vehicleClass: 'Hypercars',
    defaultColor: 0xd97706,
    maxSpeed: 68,
    accel: 42,
    reverseSpeed: 18,
    turnRate: 2.75,
    grip: 9.1,
    mass: 1.14,
    halfWidth: 1.04,
    halfLength: 2.2,
  },
  ferrari_f40: {
    kind: 'ferrari_f40',
    label: 'Ferrari F40',
    vehicleClass: 'Supercars',
    defaultColor: 0xcc1818,
    maxSpeed: 63,
    accel: 39,
    reverseSpeed: 17,
    turnRate: 2.68,
    grip: 8.6,
    mass: 1.1,
    halfWidth: 1.05,
    halfLength: 2.22,
  },
  bugatti_veyron: {
    kind: 'bugatti_veyron',
    label: 'Bugatti Veyron',
    vehicleClass: 'Hypercars',
    defaultColor: 0x1d4ed8,
    maxSpeed: 72,
    accel: 45,
    reverseSpeed: 18,
    turnRate: 2.52,
    grip: 8.8,
    mass: 1.88,
    halfWidth: 1.08,
    halfLength: 2.28,
  },
  lamborghini_miura: {
    kind: 'lamborghini_miura',
    label: 'Lamborghini Miura',
    vehicleClass: 'Classic Super',
    defaultColor: 0xea580c,
    maxSpeed: 56,
    accel: 32,
    reverseSpeed: 15,
    turnRate: 2.55,
    grip: 7.9,
    mass: 1.25,
    halfWidth: 1.02,
    halfLength: 2.22,
  },
  lamborghini_countach: {
    kind: 'lamborghini_countach',
    label: 'Lamborghini Countach',
    vehicleClass: 'Classic Super',
    defaultColor: 0xf1f5f9,
    maxSpeed: 60,
    accel: 36,
    reverseSpeed: 15,
    turnRate: 2.55,
    grip: 8.2,
    mass: 1.4,
    halfWidth: 1.08,
    halfLength: 2.2,
  },
  porsche_959: {
    kind: 'porsche_959',
    label: 'Porsche 959',
    vehicleClass: 'Supercars',
    defaultColor: 0x94a3b8,
    maxSpeed: 61,
    accel: 40,
    reverseSpeed: 16,
    turnRate: 2.65,
    grip: 9.0,
    mass: 1.45,
    halfWidth: 1.02,
    halfLength: 2.18,
  },
  porsche_carrera_gt: {
    kind: 'porsche_carrera_gt',
    label: 'Porsche Carrera GT',
    vehicleClass: 'Hypercars',
    defaultColor: 0xcbd5e1,
    maxSpeed: 65,
    accel: 41,
    reverseSpeed: 18,
    turnRate: 2.75,
    grip: 9.0,
    mass: 1.38,
    halfWidth: 1.04,
    halfLength: 2.28,
  },
  pagani_zonda: {
    kind: 'pagani_zonda',
    label: 'Pagani Zonda',
    vehicleClass: 'Hypercars',
    defaultColor: 0x334155,
    maxSpeed: 66,
    accel: 42,
    reverseSpeed: 18,
    turnRate: 2.78,
    grip: 9.2,
    mass: 1.23,
    halfWidth: 1.06,
    halfLength: 2.26,
  },
  porsche_911: {
    kind: 'porsche_911',
    label: 'Porsche 911',
    vehicleClass: 'Sports',
    defaultColor: 0xeab308,
    maxSpeed: 56,
    accel: 35,
    reverseSpeed: 16,
    turnRate: 2.7,
    grip: 8.6,
    mass: 1.35,
    halfWidth: 0.98,
    halfLength: 2.18,
  },
  jaguar_etype: {
    kind: 'jaguar_etype',
    label: 'Jaguar E-Type',
    vehicleClass: 'Classics',
    defaultColor: 0x14532d,
    maxSpeed: 50,
    accel: 28,
    reverseSpeed: 14,
    turnRate: 2.4,
    grip: 7.4,
    mass: 1.3,
    halfWidth: 0.95,
    halfLength: 2.3,
  },
  mercedes_300sl: {
    kind: 'mercedes_300sl',
    label: 'Mercedes-Benz 300 SL Gullwing',
    vehicleClass: 'Classics',
    defaultColor: 0xcbd5e1,
    maxSpeed: 49,
    accel: 27,
    reverseSpeed: 14,
    turnRate: 2.35,
    grip: 7.3,
    mass: 1.3,
    halfWidth: 0.96,
    halfLength: 2.26,
  },
  ferrari_250gto: {
    kind: 'ferrari_250gto',
    label: 'Ferrari 250 GTO',
    vehicleClass: 'Classics',
    defaultColor: 0xb91c1c,
    maxSpeed: 54,
    accel: 31,
    reverseSpeed: 15,
    turnRate: 2.55,
    grip: 7.8,
    mass: 1.05,
    halfWidth: 0.96,
    halfLength: 2.22,
  },
  ford_gt40: {
    kind: 'ford_gt40',
    label: 'Ford GT40',
    vehicleClass: 'Classic Le Mans',
    defaultColor: 0x38bdf8,
    maxSpeed: 62,
    accel: 38,
    reverseSpeed: 16,
    turnRate: 2.65,
    grip: 8.6,
    mass: 1.15,
    halfWidth: 1.02,
    halfLength: 2.16,
  },
  shelby_cobra: {
    kind: 'shelby_cobra',
    label: 'Shelby Cobra 427',
    vehicleClass: 'Muscle & Track',
    defaultColor: 0x1d4ed8,
    maxSpeed: 56,
    accel: 38,
    reverseSpeed: 14,
    turnRate: 2.55,
    grip: 6.7,
    mass: 1.06,
    halfWidth: 0.98,
    halfLength: 2.04,
  },
  corvette: {
    kind: 'corvette',
    label: 'Chevrolet Corvette',
    vehicleClass: 'Sports',
    defaultColor: 0xdc2626,
    maxSpeed: 57,
    accel: 36,
    reverseSpeed: 16,
    turnRate: 2.52,
    grip: 7.9,
    mass: 1.45,
    halfWidth: 1.02,
    halfLength: 2.26,
  },
  mustang: {
    kind: 'mustang',
    label: 'Ford Mustang',
    vehicleClass: 'Muscle',
    defaultColor: 0x1e3a8a,
    maxSpeed: 53,
    accel: 33,
    reverseSpeed: 15,
    turnRate: 2.38,
    grip: 6.9,
    mass: 1.55,
    halfWidth: 1.02,
    halfLength: 2.3,
  },
  nsx: {
    kind: 'nsx',
    label: 'Honda / Acura NSX',
    vehicleClass: 'JDM Legends',
    defaultColor: 0xdc2626,
    maxSpeed: 56,
    accel: 35,
    reverseSpeed: 16,
    turnRate: 2.76,
    grip: 8.9,
    mass: 1.35,
    halfWidth: 1.0,
    halfLength: 2.22,
  },
  skyline_r34: {
    kind: 'skyline_r34',
    label: 'Nissan Skyline GT-R R34',
    vehicleClass: 'JDM Legends',
    defaultColor: 0x2563eb,
    maxSpeed: 58,
    accel: 38,
    reverseSpeed: 16,
    turnRate: 2.66,
    grip: 8.8,
    mass: 1.52,
    halfWidth: 1.0,
    halfLength: 2.28,
  },
  supra_mk4: {
    kind: 'supra_mk4',
    label: 'Toyota Supra Mk4',
    vehicleClass: 'JDM Legends',
    defaultColor: 0xf97316,
    maxSpeed: 58,
    accel: 37,
    reverseSpeed: 16,
    turnRate: 2.58,
    grip: 8.2,
    mass: 1.48,
    halfWidth: 1.02,
    halfLength: 2.26,
  },
  bmw_m3_e30: {
    kind: 'bmw_m3_e30',
    label: 'BMW M3 E30',
    vehicleClass: 'Touring Classics',
    defaultColor: 0xdc2626,
    maxSpeed: 51,
    accel: 32,
    reverseSpeed: 15,
    turnRate: 2.68,
    grip: 8.4,
    mass: 1.24,
    halfWidth: 0.96,
    halfLength: 2.18,
  },
  mx5_miata: {
    kind: 'mx5_miata',
    label: 'Mazda MX-5 Miata',
    vehicleClass: 'Roadsters',
    defaultColor: 0xdc2626,
    maxSpeed: 46,
    accel: 29,
    reverseSpeed: 14,
    turnRate: 2.88,
    grip: 8.8,
    mass: 1.02,
    halfWidth: 0.92,
    halfLength: 1.98,
  },
  audi_quattro: {
    kind: 'audi_quattro',
    label: 'Audi Quattro',
    vehicleClass: 'Rally Legends',
    defaultColor: 0xf1f5f9,
    maxSpeed: 52,
    accel: 36,
    reverseSpeed: 15,
    turnRate: 2.62,
    grip: 9.1,
    mass: 1.32,
    halfWidth: 0.98,
    halfLength: 2.2,
  },
  aston_db5: {
    kind: 'aston_db5',
    label: 'Aston Martin DB5',
    vehicleClass: 'Classics',
    defaultColor: 0x94a3b8,
    maxSpeed: 49,
    accel: 28,
    reverseSpeed: 14,
    turnRate: 2.38,
    grip: 7.6,
    mass: 1.45,
    halfWidth: 0.96,
    halfLength: 2.26,
  },
  benz_motorwagen: {
    kind: 'benz_motorwagen',
    label: 'Benz Patent-Motorwagen',
    vehicleClass: 'Historic (1886)',
    defaultColor: 0x1c1917,
    maxSpeed: 16,
    accel: 10,
    reverseSpeed: 6,
    turnRate: 2.2,
    grip: 7.5,
    mass: 0.45,
    halfWidth: 0.78,
    halfLength: 1.42,
  },
  ford_model_t: {
    kind: 'ford_model_t',
    label: 'Ford Model T',
    vehicleClass: 'Historic (1920s)',
    defaultColor: 0x111827,
    maxSpeed: 26,
    accel: 15,
    reverseSpeed: 10,
    turnRate: 2.0,
    grip: 6.4,
    mass: 0.95,
    halfWidth: 0.88,
    halfLength: 1.88,
  },
  vw_beetle: {
    kind: 'vw_beetle',
    label: 'Volkswagen Beetle',
    vehicleClass: 'Compacts',
    defaultColor: 0x38bdf8,
    maxSpeed: 38,
    accel: 21,
    reverseSpeed: 13,
    turnRate: 2.48,
    grip: 7.5,
    mass: 0.9,
    halfWidth: 0.9,
    halfLength: 2.04,
  },
  bmc_mini: {
    kind: 'bmc_mini',
    label: 'Austin / BMC Mini',
    vehicleClass: 'Compacts',
    defaultColor: 0xbe123c,
    maxSpeed: 40,
    accel: 25,
    reverseSpeed: 14,
    turnRate: 2.95,
    grip: 8.8,
    mass: 0.72,
    halfWidth: 0.84,
    halfLength: 1.68,
  },
  toyota_corolla: {
    kind: 'toyota_corolla',
    label: 'Toyota Corolla AE86',
    vehicleClass: 'JDM Legends',
    defaultColor: 0xf1f5f9,
    maxSpeed: 46,
    accel: 29,
    reverseSpeed: 15,
    turnRate: 2.72,
    grip: 7.1,
    mass: 1.02,
    halfWidth: 0.94,
    halfLength: 2.1,
  },
  land_rover_defender: {
    kind: 'land_rover_defender',
    label: 'Land Rover Defender',
    vehicleClass: '4x4 & Off-Road',
    defaultColor: 0x3f6212,
    maxSpeed: 40,
    accel: 22,
    reverseSpeed: 14,
    turnRate: 2.05,
    grip: 7.4,
    mass: 2.0,
    halfWidth: 1.08,
    halfLength: 2.34,
  },
  toyota_hilux: {
    kind: 'toyota_hilux',
    label: 'Toyota Hilux',
    vehicleClass: '4x4 & Off-Road',
    defaultColor: 0xd97706,
    maxSpeed: 44,
    accel: 26,
    reverseSpeed: 15,
    turnRate: 2.15,
    grip: 7.3,
    mass: 1.85,
    halfWidth: 1.08,
    halfLength: 2.42,
  },
};

export const REAL_CAR_KINDS: RealCarKind[] = [
  'mclaren_f1',
  'ferrari_f40',
  'bugatti_veyron',
  'lamborghini_miura',
  'lamborghini_countach',
  'porsche_959',
  'porsche_carrera_gt',
  'pagani_zonda',
  'porsche_911',
  'jaguar_etype',
  'mercedes_300sl',
  'ferrari_250gto',
  'ford_gt40',
  'shelby_cobra',
  'corvette',
  'mustang',
  'nsx',
  'skyline_r34',
  'supra_mk4',
  'bmw_m3_e30',
  'mx5_miata',
  'audi_quattro',
  'aston_db5',
  'benz_motorwagen',
  'ford_model_t',
  'vw_beetle',
  'bmc_mini',
  'toyota_corolla',
  'land_rover_defender',
  'toyota_hilux',
];

export interface LandmarkInfo {
  id: string;
  name: string;
  category: 'home' | 'landmark' | 'shop' | 'race';
  x: number;
  z: number;
  color: string;
  description: string;
}

export interface MinimapBlip {
  x: number;
  z: number;
  type: 'vehicle' | 'police' | 'mission' | 'pickup' | 'home' | 'shop' | 'waypoint';
  heading?: number;
  color?: string;
}

export interface HudSnapshot {
  started: boolean;
  protagonist: ProtagonistId;
  health: number;
  maxHealth: number;
  armor: number;
  stamina: number;
  specialCharge: number;
  specialActive: boolean;
  cash: number;
  wantedLevel: number;
  wantedCooldownProgress: number;
  wantedEvading: boolean;
  inVehicle: boolean;
  vehicleKind: VehicleKind | null;
  vehicleName: string;
  vehicleClass: string;
  vehicleHealth: number;
  headlightsOn: boolean;
  nearVehicleName: string | null;
  speedMph: number;
  gear: number;
  altitudeM: number;
  weapon: WeaponKind;
  ammo: number;
  isAiming: boolean;
  switchTransition: boolean;
  district: string;
  streetName: string;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  graphicsQuality: GraphicsQuality;
  radioStation: RadioStation;
  radioEnabled: boolean;
  unlockedWeapons: WeaponKind[];
  unlockedVehicles: VehicleKind[];
  wasted: boolean;
  wastedReason?: string;
  busted: boolean;
  arrestProgress: number;
  crosshairSpread: number;
  godMode: boolean;
  slowMo: boolean;
  explosiveBullets: boolean;
  missionActive: boolean;
  missionKind: 'none' | 'race' | 'taxi' | 'getaway';
  missionTitle: string;
  missionObjective: string;
  missionTimer: number;
  missionCheckpointIndex: number;
  missionCheckpointTotal: number;
  stuntJumpsCompleted: number;
  stuntJumpsTotal: number;
  bannerText: string;
  bannerSubtext: string;
  nearPrompt: string | null;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  isSwimming: boolean;
  isBoating: boolean;
  isFlyingPlane: boolean;
  waypoint: { x: number; z: number } | null;
  landmarks: LandmarkInfo[];
  blips: MinimapBlip[];
  audioMuted: boolean;
  pointerLocked: boolean;
}

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface RampCollider {
  x: number;
  z: number;
  width: number;
  length: number;
  height: number;
  heading: number;
}
