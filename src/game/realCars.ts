import * as THREE from 'three';
import {
  WheelStyle,
  createAeroTrim,
  createAerodynamicMirror,
  createAutomotiveWheel,
  createCarExteriorDetails,
  createCurvedWheelArches,
  createExhaustFlames,
  createHeadlightGroundCones,
  createHollowExhaustTip,
  createLedTaillightPair,
  createProjectorHeadlightPair,
  createSculptedCarShellGeometry,
  createSculptedGreenhouse,
  getCarbonMaterial,
  type VehicleRig,
} from './models';
import { ProceduralTextureSet } from './textures';
import { RealCarKind, VEHICLE_SPECS } from './types';

const _goldRimMat = new THREE.MeshPhysicalMaterial({
  color: 0xd9aa4c,
  roughness: 0.18,
  metalness: 0.92,
  clearcoat: 0.85,
  clearcoatRoughness: 0.09,
  envMapIntensity: 1.45,
});

const _chromeMat = new THREE.MeshPhysicalMaterial({
  color: 0xeef3f8,
  roughness: 0.09,
  metalness: 0.98,
  clearcoat: 0.9,
  clearcoatRoughness: 0.05,
  envMapIntensity: 1.6,
});

const _brassMat = new THREE.MeshPhysicalMaterial({
  color: 0xd9a73e,
  roughness: 0.18,
  metalness: 0.94,
  clearcoat: 0.82,
  clearcoatRoughness: 0.08,
  envMapIntensity: 1.45,
});

const _darkTrimMat = new THREE.MeshStandardMaterial({
  color: 0x181b20,
  roughness: 0.68,
  metalness: 0.24,
});

const _carbonMat = new THREE.MeshPhysicalMaterial({
  color: 0x14171c,
  roughness: 0.32,
  metalness: 0.45,
  clearcoat: 0.65,
  clearcoatRoughness: 0.2,
  envMapIntensity: 1.15,
});

const _leatherTanMat = new THREE.MeshStandardMaterial({
  color: 0x7c4a26,
  roughness: 0.76,
  metalness: 0.05,
});

const _leatherDarkMat = new THREE.MeshStandardMaterial({
  color: 0x1f2126,
  roughness: 0.8,
  metalness: 0.05,
});

const _woodMat = new THREE.MeshStandardMaterial({
  color: 0x5c381c,
  roughness: 0.78,
  metalness: 0.04,
});

const _whiteStripeMat = new THREE.MeshPhysicalMaterial({
  color: 0xf4f6f8,
  metalness: 0.2,
  roughness: 0.24,
  clearcoat: 0.9,
});

const _orangeAccentMat = new THREE.MeshPhysicalMaterial({
  color: 0xea580c,
  metalness: 0.25,
  roughness: 0.26,
  clearcoat: 0.9,
});

const _amberTurnMat = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  emissive: 0xd97706,
  emissiveIntensity: 0.55,
  roughness: 0.25,
});

function buildWheel(
  radius: number,
  width: number,
  style: WheelStyle = 'sport',
  textures?: ProceduralTextureSet,
): THREE.Group {
  return createAutomotiveWheel(radius, width, style, textures);
}

function getBodyProfile(kind: RealCarKind): {
  pts: Array<[number, number]>;
  width: number;
  bevel: number;
} {
  switch (kind) {
    case 'mclaren_f1':
      return {
        width: 1.76,
        bevel: 0.07,
        pts: [
          [-2.14, 0.2],
          [2.12, 0.2],
          [2.16, 0.42],
          [1.46, 0.7],
          [0.72, 0.82],
          [0.24, 1.15],
          [-0.78, 1.15],
          [-1.56, 0.86],
          [-2.12, 0.78],
        ],
      };

    case 'ferrari_f40':
      return {
        width: 1.84,
        bevel: 0.04,
        pts: [
          [-2.18, 0.2],
          [2.18, 0.2],
          [2.22, 0.42],
          [1.4, 0.74],
          [0.72, 0.82],
          [0.18, 1.14],
          [-0.68, 1.14],
          [-1.36, 0.86],
          [-2.16, 0.82],
        ],
      };

    case 'bugatti_veyron':
      return {
        width: 1.9,
        bevel: 0.08,
        pts: [
          [-2.22, 0.22],
          [2.18, 0.22],
          [2.26, 0.56],
          [1.45, 0.86],
          [0.7, 0.94],
          [0.15, 1.24],
          [-0.86, 1.24],
          [-1.58, 0.92],
          [-2.2, 0.84],
        ],
      };

    case 'lamborghini_miura':
      return {
        width: 1.74,
        bevel: 0.07,
        pts: [
          [-2.18, 0.2],
          [2.18, 0.2],
          [2.2, 0.44],
          [1.44, 0.7],
          [0.68, 0.78],
          [0.16, 1.09],
          [-0.76, 1.09],
          [-1.54, 0.82],
          [-2.16, 0.72],
        ],
      };

    case 'lamborghini_countach':
      return {
        width: 1.88,
        bevel: 0.03,
        pts: [
          [-2.14, 0.2],
          [2.16, 0.2],
          [2.18, 0.38],
          [1.34, 0.68],
          [0.52, 0.96],
          [0.05, 1.08],
          [-0.78, 1.08],
          [-1.48, 0.88],
          [-2.14, 0.84],
        ],
      };

    case 'porsche_959':
      return {
        width: 1.78,
        bevel: 0.07,
        pts: [
          [-2.12, 0.22],
          [2.12, 0.22],
          [2.16, 0.54],
          [1.34, 0.82],
          [0.72, 0.88],
          [0.24, 1.28],
          [-0.76, 1.28],
          [-1.54, 0.92],
          [-2.12, 0.86],
        ],
      };

    case 'porsche_carrera_gt':
      return {
        width: 1.82,
        bevel: 0.06,
        pts: [
          [-2.22, 0.2],
          [2.22, 0.2],
          [2.26, 0.46],
          [1.44, 0.76],
          [0.76, 0.84],
          [0.44, 1.12],
          [0.2, 1.12],
          [0.06, 0.84],
          [-0.95, 0.86],
          [-2.2, 0.82],
        ],
      };

    case 'pagani_zonda':
      return {
        width: 1.86,
        bevel: 0.05,
        pts: [
          [-2.2, 0.19],
          [2.22, 0.19],
          [2.26, 0.38],
          [1.48, 0.68],
          [0.78, 0.78],
          [0.24, 1.12],
          [-0.68, 1.12],
          [-1.46, 0.82],
          [-2.18, 0.76],
        ],
      };

    case 'porsche_911':
      return {
        width: 1.7,
        bevel: 0.07,
        pts: [
          [-2.1, 0.22],
          [2.1, 0.22],
          [2.14, 0.54],
          [1.36, 0.78],
          [0.74, 0.84],
          [0.22, 1.28],
          [-0.72, 1.28],
          [-1.58, 0.86],
          [-2.08, 0.78],
        ],
      };

    case 'jaguar_etype':
      return {
        width: 1.62,
        bevel: 0.07,
        pts: [
          [-2.24, 0.22],
          [2.24, 0.22],
          [2.28, 0.48],
          [1.56, 0.74],
          [0.38, 0.84],
          [-0.08, 1.18],
          [-0.92, 1.18],
          [-1.78, 0.84],
          [-2.22, 0.74],
        ],
      };

    case 'mercedes_300sl':
      return {
        width: 1.66,
        bevel: 0.07,
        pts: [
          [-2.2, 0.24],
          [2.2, 0.24],
          [2.24, 0.62],
          [1.42, 0.84],
          [0.54, 0.88],
          [0.06, 1.24],
          [-0.86, 1.24],
          [-1.62, 0.88],
          [-2.18, 0.76],
        ],
      };

    case 'ferrari_250gto':
      return {
        width: 1.64,
        bevel: 0.07,
        pts: [
          [-2.16, 0.22],
          [2.18, 0.22],
          [2.22, 0.48],
          [1.48, 0.76],
          [0.44, 0.84],
          [-0.02, 1.18],
          [-0.88, 1.18],
          [-1.7, 0.86],
          [-2.14, 0.84],
        ],
      };

    case 'ford_gt40':
      return {
        width: 1.78,
        bevel: 0.06,
        pts: [
          [-2.1, 0.19],
          [2.12, 0.19],
          [2.16, 0.46],
          [1.44, 0.7],
          [0.66, 0.78],
          [0.16, 1.04],
          [-0.78, 1.04],
          [-1.46, 0.82],
          [-2.08, 0.78],
        ],
      };

    case 'shelby_cobra':
      return {
        width: 1.68,
        bevel: 0.07,
        pts: [
          [-1.98, 0.24],
          [2.0, 0.24],
          [2.04, 0.58],
          [1.36, 0.82],
          [0.44, 0.84],
          [0.24, 0.8],
          [-1.08, 0.8],
          [-1.46, 0.86],
          [-1.98, 0.74],
        ],
      };

    case 'corvette':
      return {
        width: 1.78,
        bevel: 0.06,
        pts: [
          [-2.2, 0.22],
          [2.22, 0.22],
          [2.26, 0.48],
          [1.48, 0.78],
          [0.52, 0.84],
          [0.04, 1.18],
          [-0.92, 1.18],
          [-1.62, 0.88],
          [-2.18, 0.84],
        ],
      };

    case 'mustang':
      return {
        width: 1.78,
        bevel: 0.05,
        pts: [
          [-2.26, 0.26],
          [2.24, 0.26],
          [2.28, 0.74],
          [1.12, 0.88],
          [0.42, 0.92],
          [-0.08, 1.32],
          [-0.98, 1.32],
          [-1.84, 0.94],
          [-2.24, 0.9],
        ],
      };

    case 'nsx':
      return {
        width: 1.76,
        bevel: 0.05,
        pts: [
          [-2.18, 0.2],
          [2.18, 0.2],
          [2.22, 0.44],
          [1.44, 0.72],
          [0.74, 0.78],
          [0.22, 1.14],
          [-0.78, 1.14],
          [-1.52, 0.86],
          [-2.16, 0.82],
        ],
      };

    case 'skyline_r34':
      return {
        width: 1.76,
        bevel: 0.04,
        pts: [
          [-2.24, 0.24],
          [2.24, 0.24],
          [2.28, 0.68],
          [1.16, 0.84],
          [0.64, 0.9],
          [0.14, 1.34],
          [-0.94, 1.34],
          [-1.54, 0.94],
          [-2.22, 0.9],
        ],
      };

    case 'supra_mk4':
      return {
        width: 1.8,
        bevel: 0.07,
        pts: [
          [-2.22, 0.22],
          [2.22, 0.22],
          [2.26, 0.54],
          [1.38, 0.82],
          [0.62, 0.88],
          [0.06, 1.24],
          [-0.92, 1.24],
          [-1.64, 0.9],
          [-2.2, 0.86],
        ],
      };

    case 'bmw_m3_e30':
      return {
        width: 1.68,
        bevel: 0.03,
        pts: [
          [-2.14, 0.24],
          [2.14, 0.24],
          [2.16, 0.72],
          [1.06, 0.86],
          [0.62, 0.88],
          [0.22, 1.34],
          [-0.9, 1.34],
          [-1.34, 0.92],
          [-2.12, 0.88],
        ],
      };

    case 'mx5_miata':
      return {
        width: 1.58,
        bevel: 0.07,
        pts: [
          [-1.92, 0.22],
          [1.92, 0.22],
          [1.96, 0.54],
          [1.26, 0.78],
          [0.48, 0.82],
          [0.28, 0.76],
          [-0.98, 0.76],
          [-1.4, 0.84],
          [-1.9, 0.78],
        ],
      };

    case 'audi_quattro':
      return {
        width: 1.72,
        bevel: 0.03,
        pts: [
          [-2.16, 0.24],
          [2.16, 0.24],
          [2.18, 0.72],
          [1.08, 0.86],
          [0.58, 0.9],
          [0.14, 1.32],
          [-0.94, 1.32],
          [-1.66, 0.92],
          [-2.14, 0.88],
        ],
      };

    case 'aston_db5':
      return {
        width: 1.66,
        bevel: 0.07,
        pts: [
          [-2.2, 0.24],
          [2.2, 0.24],
          [2.24, 0.62],
          [1.48, 0.84],
          [0.54, 0.88],
          [0.06, 1.28],
          [-0.92, 1.28],
          [-1.72, 0.9],
          [-2.18, 0.82],
        ],
      };

    case 'ford_model_t':
      return {
        width: 1.44,
        bevel: 0.03,
        pts: [
          [-1.78, 0.44],
          [1.76, 0.44],
          [1.78, 1.06],
          [0.72, 1.12],
          [0.64, 1.88],
          [-1.56, 1.88],
          [-1.74, 1.08],
        ],
      };

    case 'vw_beetle':
      return {
        width: 1.56,
        bevel: 0.08,
        pts: [
          [-1.98, 0.24],
          [1.98, 0.24],
          [2.02, 0.54],
          [1.42, 0.84],
          [0.78, 0.92],
          [0.32, 1.46],
          [-0.64, 1.46],
          [-1.46, 1.06],
          [-1.96, 0.68],
        ],
      };

    case 'bmc_mini':
      return {
        width: 1.42,
        bevel: 0.05,
        pts: [
          [-1.62, 0.22],
          [1.64, 0.22],
          [1.66, 0.68],
          [0.88, 0.82],
          [0.54, 1.32],
          [-1.18, 1.32],
          [-1.58, 0.82],
          [-1.62, 0.72],
        ],
      };

    case 'toyota_corolla':
      return {
        width: 1.64,
        bevel: 0.03,
        pts: [
          [-2.06, 0.24],
          [2.06, 0.24],
          [2.08, 0.64],
          [1.06, 0.84],
          [0.54, 0.88],
          [0.12, 1.32],
          [-0.92, 1.32],
          [-1.78, 0.92],
          [-2.04, 0.84],
        ],
      };

    case 'land_rover_defender':
      return {
        width: 1.84,
        bevel: 0.03,
        pts: [
          [-2.26, 0.42],
          [2.22, 0.42],
          [2.24, 1.14],
          [1.12, 1.2],
          [0.98, 1.94],
          [-2.16, 1.94],
          [-2.24, 1.16],
        ],
      };

    case 'toyota_hilux':
      return {
        width: 1.84,
        bevel: 0.04,
        pts: [
          [-2.38, 0.42],
          [2.3, 0.42],
          [2.32, 1.08],
          [1.02, 1.16],
          [0.64, 1.76],
          [-0.36, 1.76],
          [-0.52, 1.14],
          [-2.36, 1.12],
        ],
      };

    case 'benz_motorwagen':
    default:
      return {
        width: 1.0,
        bevel: 0.02,
        pts: [
          [-1.0, 0.42],
          [1.0, 0.42],
          [1.0, 0.56],
          [-1.0, 0.56],
        ],
      };
  }
}

export function createRealCarModel(
  kind: RealCarKind,
  paintColor: number,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): VehicleRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const paintMaterials: THREE.MeshPhysicalMaterial[] = [];
  const headLights = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xfff1c4,
    emissiveIntensity: 1.5,
    roughness: 0.14,
  });
  const brakeLights = new THREE.MeshStandardMaterial({
    color: 0xcc1414,
    emissive: 0xff1f1f,
    emissiveIntensity: 0.78,
    roughness: 0.2,
  });

  // ------------------------------------------------------------------
  // SPECIAL HISTORIC CASE: 1886 Benz Patent-Motorwagen (3-Wheeler!)
  // ------------------------------------------------------------------
  if (kind === 'benz_motorwagen') {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 3.3),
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

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: paintColor || 0x1c1917,
      metalness: 0.45,
      roughness: 0.45,
      clearcoat: 0.5,
    });
    paintMaterials.push(frameMat);

    // Tubular black iron chassis loop
    [-0.48, 0.48].forEach((sx) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.9, 8), frameMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(sx, 0.48, -0.05);
      bodyPivot.add(rail);
    });
    const frontFork = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.55), frameMat);
    frontFork.position.set(0, 0.48, 0.94);
    bodyPivot.add(frontFork);

    // Wooden floorboard & footrest
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 1.55), _woodMat);
    deck.position.set(0, 0.5, -0.1);
    deck.castShadow = true;
    bodyPivot.add(deck);

    // Tufted Leather Bench Seat & Side Armrests
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.48), _leatherTanMat);
    seatBase.position.set(0, 0.82, -0.15);
    seatBase.castShadow = true;
    bodyPivot.add(seatBase);

    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.12), _leatherTanMat);
    seatBack.position.set(0, 1.04, -0.36);
    seatBack.rotation.x = -0.14;
    bodyPivot.add(seatBack);

    [-0.4, 0.4].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.46), _leatherTanMat);
      arm.position.set(ax, 0.96, -0.15);
      bodyPivot.add(arm);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 6), _brassMat);
      post.position.set(ax, 0.66, -0.15);
      bodyPivot.add(post);
    });

    // Vertical Steering Tiller Column + Crank Handle
    const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.64, 8), _brassMat);
    steerCol.position.set(0, 0.82, 0.56);
    steerCol.rotation.x = -0.12;
    bodyPivot.add(steerCol);

    const tiller = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 6), _brassMat);
    tiller.rotation.z = Math.PI / 2;
    tiller.position.set(0, 1.14, 0.52);
    bodyPivot.add(tiller);

    // Brass Front Carriage Lantern
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.16, 10), _brassMat);
    lantern.position.set(0, 0.86, 0.72);
    bodyPivot.add(lantern);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), headLights);
    lens.position.set(0, 0.86, 0.79);
    bodyPivot.add(lens);

    // Exposed Rear Single-Cylinder Engine + Horizontal Brass Flywheel!
    const flywheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.05, 18),
      _brassMat,
    );
    flywheel.position.set(0, 0.56, -0.78);
    bodyPivot.add(flywheel);

    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.48, 10), _chromeMat);
    cyl.rotation.x = Math.PI / 2;
    cyl.position.set(0.14, 0.7, -0.68);
    bodyPivot.add(cyl);

    const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10), _brassMat);
    fuelTank.position.set(-0.24, 0.74, -0.64);
    bodyPivot.add(fuelTank);

    const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.48, 8), _darkTrimMat);
    rearAxle.rotation.z = Math.PI / 2;
    rearAxle.position.set(0, 0.52, -0.68);
    bodyPivot.add(rearAxle);

    // 3 Spoked Wheels: 1 small front center steerable, 2 large thin rear carriage wheels
    const wheels: THREE.Group[] = [];
    const frontSteerPivots: THREE.Group[] = [];

    const frontWheel = buildWheel(0.32, 0.07, 'vintage', textures);
    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, 0.32, 1.02);
    frontPivot.add(frontWheel);
    group.add(frontPivot);
    frontSteerPivots.push(frontPivot);
    wheels.push(frontWheel);

    [-0.72, 0.72].forEach((wx) => {
      const rw = buildWheel(0.52, 0.08, 'vintage', textures);
      rw.position.set(wx, 0.52, -0.68);
      group.add(rw);
      wheels.push(rw);
    });

    return {
      group,
      bodyPivot,
      paintMaterials,
      wheels,
      frontSteerPivots,
      brakeLights,
      headLights,
    };
  }

  // ------------------------------------------------------------------
  // GROUND SHADOW & MAIN BODY SHELL
  // ------------------------------------------------------------------
  const spec = VEHICLE_SPECS[kind];
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.halfWidth * 3.1, spec.halfLength * 2.5),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const isGlossySuper =
    kind === 'mclaren_f1' ||
    kind === 'ferrari_f40' ||
    kind === 'bugatti_veyron' ||
    kind === 'lamborghini_miura' ||
    kind === 'lamborghini_countach' ||
    kind === 'porsche_959' ||
    kind === 'porsche_carrera_gt' ||
    kind === 'pagani_zonda' ||
    kind === 'ford_gt40';

  const isClassic =
    kind === 'jaguar_etype' ||
    kind === 'mercedes_300sl' ||
    kind === 'ferrari_250gto' ||
    kind === 'shelby_cobra' ||
    kind === 'aston_db5' ||
    kind === 'vw_beetle' ||
    kind === 'bmc_mini';

  const isRugged = kind === 'land_rover_defender' || kind === 'toyota_hilux';

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paintColor,
    metalness: isGlossySuper ? 0.68 : isClassic ? 0.52 : isRugged ? 0.3 : 0.54,
    roughness: kind === 'ford_model_t' ? 0.3 : isRugged ? 0.38 : 0.14,
    clearcoat: isRugged ? 0.45 : 1.0,
    clearcoatRoughness: 0.045,
    envMapIntensity: 1.55,
    bumpMap: textures.paintFlakeBump,
    bumpScale: 0.0022,
  });
  paintMaterials.push(paintMat);

  const profile = getBodyProfile(kind);
  const frontZ = spec.halfLength;
  const rearZ = -spec.halfLength;
  const sideX = profile.width / 2 + profile.bevel;

  // Determine wheel specs & axle positions per real car
  let wheelRadius = 0.35;
  let wheelWidth = 0.25;
  let wheelStyle: WheelStyle = 'sport';
  let frontAxleZ = frontZ * 0.63;
  let rearAxleZ = rearZ * 0.61;
  let axleX = sideX - 0.04;

  if (kind === 'ford_model_t') {
    wheelRadius = 0.43;
    wheelWidth = 0.11;
    wheelStyle = 'vintage';
    frontAxleZ = 1.32;
    rearAxleZ = -1.24;
    axleX = 0.8;
  } else if (kind === 'land_rover_defender' || kind === 'toyota_hilux') {
    wheelRadius = 0.43;
    wheelWidth = 0.28;
    wheelStyle = 'offroad';
    frontAxleZ = 1.46;
    rearAxleZ = -1.42;
    axleX = sideX - 0.02;
  } else if (kind === 'bmc_mini') {
    wheelRadius = 0.28;
    wheelWidth = 0.2;
    wheelStyle = 'chromeCap';
    frontAxleZ = 1.16;
    rearAxleZ = -1.12;
    axleX = sideX - 0.02;
  } else if (kind === 'vw_beetle') {
    wheelRadius = 0.33;
    wheelWidth = 0.2;
    wheelStyle = 'chromeCap';
    frontAxleZ = 1.24;
    rearAxleZ = -1.18;
    axleX = sideX - 0.02;
  } else if (
    kind === 'jaguar_etype' ||
    kind === 'ferrari_250gto' ||
    kind === 'aston_db5' ||
    kind === 'shelby_cobra'
  ) {
    wheelRadius = 0.34;
    wheelWidth = 0.23;
    wheelStyle = 'wire';
  } else if (kind === 'lamborghini_miura' || kind === 'skyline_r34') {
    wheelStyle = 'gold';
  } else if (kind === 'audi_quattro') {
    wheelStyle = 'white';
  } else if (kind === 'toyota_corolla' || kind === 'ferrari_f40' || kind === 'pagani_zonda') {
    wheelStyle = 'dark';
  }

  const isBoxyBody =
    kind === 'ford_model_t' ||
    kind === 'land_rover_defender' ||
    kind === 'toyota_hilux' ||
    kind === 'bmc_mini' ||
    kind === 'toyota_corolla';

  const bodyGeom = createSculptedCarShellGeometry(profile.pts, profile.width + profile.bevel * 1.85, {
    noseTaper: isBoxyBody ? 0.93 : isGlossySuper ? 0.77 : isClassic ? 0.8 : 0.85,
    tailTaper: isBoxyBody ? 0.96 : isClassic ? 0.84 : 0.89,
    cabinTumblehome: isBoxyBody ? 0.89 : isGlossySuper ? 0.73 : 0.79,
    beltBulge: isBoxyBody ? 1.015 : 1.055,
    hoodCrown: isBoxyBody ? 0.028 : isClassic ? 0.062 : 0.052,
    frontAxleZ,
    rearAxleZ,
    wheelRadius,
    boxy: isBoxyBody,
  });
  const bodyMesh = new THREE.Mesh(bodyGeom, paintMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyPivot.add(bodyMesh);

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

  // Wheel arch fender flares (customized for flared icons!)
  const hasBoxFlares =
    kind === 'bmw_m3_e30' ||
    kind === 'audi_quattro' ||
    kind === 'lamborghini_countach' ||
    kind === 'porsche_959' ||
    kind === 'shelby_cobra';
  const hasCurvedFenders =
    kind === 'ford_model_t' ||
    kind === 'vw_beetle' ||
    kind === 'mercedes_300sl' ||
    kind === 'land_rover_defender' ||
    kind === 'toyota_hilux';

  createCurvedWheelArches(
    bodyPivot,
    axleX,
    frontAxleZ,
    rearAxleZ,
    wheelRadius,
    isRugged || kind === 'ford_model_t' || kind === 'toyota_corolla' ? _darkTrimMat : paintMat,
    hasBoxFlares || hasCurvedFenders,
  );

  if (isGlossySuper || kind === 'nsx' || kind === 'skyline_r34' || kind === 'supra_mk4' || kind === 'corvette' || kind === 'bmw_m3_e30') {
    createAeroTrim(
      bodyPivot,
      profile.width,
      frontZ,
      rearZ,
      sideX,
      textures,
      isGlossySuper || kind === 'corvette',
      true,
    );
  }

  // ------------------------------------------------------------------
  // OPEN-TOP INTERIORS vs CLOSED CABIN GLAZING
  // ------------------------------------------------------------------
  const isOpenTop =
    kind === 'shelby_cobra' || kind === 'mx5_miata' || kind === 'porsche_carrera_gt';

  if (isOpenTop) {
    const cockpitFloor = new THREE.Mesh(
      new THREE.BoxGeometry(profile.width * 0.78, 0.12, 1.05),
      _darkTrimMat,
    );
    cockpitFloor.position.set(0, 0.72, -0.35);
    bodyPivot.add(cockpitFloor);

    const seatMat = kind === 'porsche_carrera_gt' ? _leatherTanMat : _leatherDarkMat;
    [-0.36, 0.36].forEach((sx) => {
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.14), seatMat);
      seatBack.position.set(sx, 0.9, -0.68);
      seatBack.rotation.x = -0.2;
      bodyPivot.add(seatBack);
    });

    // Steering wheel (left-hand drive)
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 14), _darkTrimMat);
    sw.position.set(0.36, 0.88, 0.14);
    sw.rotation.x = -0.35;
    bodyPivot.add(sw);

    // Raked Windshield Frame + Glass
    const wsGlass = new THREE.Mesh(
      new THREE.BoxGeometry(profile.width * 0.8, 0.34, 0.06),
      glassMat,
    );
    wsGlass.position.set(0, 0.96, 0.34);
    wsGlass.rotation.x = -0.78;
    bodyPivot.add(wsGlass);

    const wsFrame = new THREE.Mesh(
      new THREE.BoxGeometry(profile.width * 0.84, 0.05, 0.07),
      kind === 'shelby_cobra' ? _chromeMat : _darkTrimMat,
    );
    wsFrame.position.set(0, 1.09, 0.22);
    bodyPivot.add(wsFrame);
  } else if (kind === 'ford_model_t') {
    // Tall upright 1920s Model T window panes
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.54, 1.65), glassMat);
    sideGlass.position.set(0, 1.48, -0.45);
    bodyPivot.add(sideGlass);
    const frontPane = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.56, 0.08), glassMat);
    frontPane.position.set(0, 1.48, 0.68);
    bodyPivot.add(frontPane);
  } else if (kind === 'land_rover_defender') {
    // White Alpine Roof + boxy Defender side/front glazing
    const whiteRoof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 3.12), _whiteStripeMat);
    whiteRoof.position.set(0, 1.94, -0.6);
    bodyPivot.add(whiteRoof);
    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.56, 2.86), glassMat);
    cabinGlass.position.set(0, 1.54, -0.58);
    bodyPivot.add(cabinGlass);
  } else if (kind === 'toyota_hilux') {
    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.48, 1.02), glassMat);
    cabinGlass.position.set(0, 1.42, 0.18);
    bodyPivot.add(cabinGlass);
  } else if (kind === 'bmc_mini') {
    // Iconic White Roof over Tartan Red Mini
    const whiteRoof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 1.68), _whiteStripeMat);
    whiteRoof.position.set(0, 1.34, -0.32);
    bodyPivot.add(whiteRoof);
    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.36, 1.58), glassMat);
    cabinGlass.position.set(0, 1.04, -0.32);
    bodyPivot.add(cabinGlass);
  } else {
    const cabinW = profile.width * 0.86;
    const cabinH = isGlossySuper ? 0.32 : 0.39;
    const cabinL =
      kind === 'jaguar_etype' || kind === 'ferrari_250gto'
        ? 1.54
        : kind === 'vw_beetle'
          ? 1.56
          : 1.82;
    const cabinY =
      kind === 'lamborghini_countach' || kind === 'ford_gt40'
        ? 0.93
        : isGlossySuper
          ? 0.99
          : kind === 'vw_beetle'
            ? 1.18
            : 1.09;
    const cabinZ = kind === 'jaguar_etype' || kind === 'ferrari_250gto' ? -0.55 : -0.25;

    bodyPivot.add(
      createSculptedGreenhouse(
        cabinW,
        cabinH,
        cabinL,
        cabinY,
        cabinZ,
        isGlossySuper,
        glassMat,
        isGlossySuper ? getCarbonMaterial(textures) : paintMat,
        isClassic || isGlossySuper,
      ),
    );
  }

  // Side Mirrors (skip pre-war cars & Defender uses rugged black mirrors)
  if (kind !== 'ford_model_t') {
    [-sideX - 0.06, sideX + 0.06].forEach((mx) => {
      const mMat =
        kind === 'jaguar_etype' || kind === 'aston_db5' || kind === 'mercedes_300sl'
          ? _chromeMat
          : kind === 'nsx' || kind === 'land_rover_defender' || kind === 'toyota_hilux'
            ? _darkTrimMat
            : paintMat;
      bodyPivot.add(
        createAerodynamicMirror(mx, isGlossySuper ? 0.84 : 0.98, 0.5, mMat),
      );
    });

    createCarExteriorDetails(
      bodyPivot,
      profile.width,
      frontZ,
      rearZ,
      isGlossySuper ? 0.78 : isRugged ? 1.12 : 0.86,
      wheelRadius,
      frontAxleZ,
      rearAxleZ,
      textures,
      isClassic,
    );
  }

  // Sculpted hood power bulge on GT / muscle icons
  if (
    kind === 'mclaren_f1' ||
    kind === 'porsche_carrera_gt' ||
    kind === 'shelby_cobra' ||
    kind === 'ford_gt40' ||
    kind === 'skyline_r34' ||
    kind === 'supra_mk4'
  ) {
    const hoodBulge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.96), paintMat);
    hoodBulge.position.set(0, isGlossySuper ? 0.78 : 0.86, 1.14);
    bodyPivot.add(hoodBulge);
  }

  // San Andreas Rear Plate
  const plateMat = new THREE.MeshBasicMaterial({ map: textures.licensePlate });
  const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.17), plateMat);
  rearPlate.position.set(0, 0.52, rearZ - 0.08);
  rearPlate.rotation.y = Math.PI;
  bodyPivot.add(rearPlate);

  // ------------------------------------------------------------------
  // BESPOKE REAL-LIFE SIGNATURE DETAILS FOR ALL 29 REMAINING CARS
  // ------------------------------------------------------------------
  const addQuadExhaust = (yPos = 0.25, spread = 0.52, inner = 0.36) => {
    [-spread, -inner, inner, spread].forEach((ex) => {
      bodyPivot.add(createHollowExhaustTip(ex, yPos, rearZ - 0.06, 0.05, _chromeMat));
    });
  };

  const addTwinExhaust = (yPos = 0.26, offset = 0.48, radius = 0.055) => {
    [-offset, offset].forEach((ex) => {
      bodyPivot.add(createHollowExhaustTip(ex, yPos, rearZ - 0.06, radius, _chromeMat));
    });
  };

  const addRoundHeadlights = (xOff: number, yPos: number, zPos: number, r = 0.13) => {
    createProjectorHeadlightPair(bodyPivot, xOff, yPos, zPos, r * 2, r * 2, headLights, true);
  };

  const addRectHeadlights = (xOff: number, yPos: number, zPos: number, w = 0.34, h = 0.12) => {
    createProjectorHeadlightPair(bodyPivot, xOff, yPos, zPos, w, h, headLights, false);
  };

  const addRoundTaillights = (xOff: number, yPos: number, zPos: number, dual = false) => {
    createLedTaillightPair(bodyPivot, xOff, yPos, zPos, 0.18, 0.18, brakeLights, true, dual);
  };

  const addRectTaillights = (xOff: number, yPos: number, zPos: number, w = 0.38, h = 0.12) => {
    createLedTaillightPair(bodyPivot, xOff, yPos, zPos, w, h, brakeLights, false, false);
  };

  switch (kind) {
    case 'mclaren_f1': {
      // Signature roof snorkel + central driver seat pod + gold engine bay mesh + twin exhausts
      const snorkel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.56), paintMat);
      snorkel.position.set(0, 1.24, -0.35);
      bodyPivot.add(snorkel);

      const centerSeat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.32), _leatherTanMat);
      centerSeat.position.set(0, 0.94, -0.05);
      bodyPivot.add(centerSeat);

      const goldFoil = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.72), _brassMat);
      goldFoil.position.set(0, 0.92, -1.32);
      bodyPivot.add(goldFoil);

      [-0.86, 0.86].forEach((sx) => {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.72), _carbonMat);
        intake.position.set(sx, 0.58, -0.45);
        bodyPivot.add(intake);
      });

      const rearMesh = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.28, 0.08), _darkTrimMat);
      rearMesh.position.set(0, 0.62, rearZ - 0.02);
      bodyPivot.add(rearMesh);

      addRectHeadlights(0.62, 0.5, frontZ - 0.12, 0.32, 0.1);
      addRoundTaillights(0.62, 0.64, rearZ - 0.04, true);
      addQuadExhaust(0.24, 0.32, 0.16);
      break;
    }

    case 'ferrari_f40': {
      // Iconic full-width F40 tall box rear wing + slotted Lexan engine deck + NACA ducts + triple center exhaust!
      const wingTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.4), paintMat);
      wingTop.position.set(0, 1.26, -1.96);
      bodyPivot.add(wingTop);
      [-0.92, 0.92].forEach((wx) => {
        const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.44), paintMat);
        endplate.position.set(wx, 1.02, -1.96);
        bodyPivot.add(endplate);
      });

      // Slotted Lexan cover over red V8 intake
      const v8 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.1, 0.92), brakeLights);
      v8.position.set(0, 0.86, -1.25);
      bodyPivot.add(v8);
      for (let l = 0; l < 4; l++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.08), _carbonMat);
        louver.position.set(0, 0.93, -0.95 - l * 0.22);
        bodyPivot.add(louver);
      }

      // Black pop-up headlight covers + NACA side ducts
      [-0.64, 0.64].forEach((hx) => {
        const cover = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.26), _darkTrimMat);
        cover.position.set(hx, 0.62, frontZ - 0.36);
        bodyPivot.add(cover);
      });
      [-0.94, 0.94].forEach((sx) => {
        const duct = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.7), _darkTrimMat);
        duct.position.set(sx, 0.54, -0.35);
        bodyPivot.add(duct);
      });

      addRectHeadlights(0.62, 0.44, frontZ + 0.02, 0.34, 0.11);
      addRoundTaillights(0.66, 0.64, rearZ - 0.03, true);
      [-0.14, 0, 0.14].forEach((ex) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 10), _chromeMat);
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(ex, 0.24, rearZ - 0.06);
        bodyPivot.add(pipe);
      });
      break;
    }

    case 'bugatti_veyron': {
      // Two-tone center hood/roof + horseshoe grille + chrome C-side intakes + twin roof intakes
      const hoodTwoTone = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 1.5), _carbonMat);
      hoodTwoTone.position.set(0, 0.85, 1.18);
      bodyPivot.add(hoodTwoTone);

      const horseshoe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.1), _chromeMat);
      horseshoe.position.set(0, 0.46, frontZ + 0.04);
      bodyPivot.add(horseshoe);
      const horseshoeInner = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.12), _darkTrimMat);
      horseshoeInner.position.set(0, 0.46, frontZ + 0.05);
      bodyPivot.add(horseshoeInner);

      [-0.96, 0.96].forEach((sx) => {
        const cTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.78), _chromeMat);
        cTrim.position.set(sx, 0.62, -0.35);
        bodyPivot.add(cTrim);
      });
      [-0.3, 0.3].forEach((ix) => {
        const roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.66), _chromeMat);
        roofScoop.position.set(ix, 1.24, -0.78);
        bodyPivot.add(roofScoop);
      });

      const activeWing = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.34), paintMat);
      activeWing.position.set(0, 0.95, -1.96);
      bodyPivot.add(activeWing);

      addRectHeadlights(0.66, 0.56, frontZ + 0.02, 0.36, 0.11);
      addRoundTaillights(0.66, 0.64, rearZ - 0.04, true);
      const centerExhaust = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.2), _chromeMat);
      centerExhaust.position.set(0, 0.26, rearZ - 0.05);
      bodyPivot.add(centerExhaust);
      break;
    }

    case 'lamborghini_miura': {
      // Signature front headlamp lashes + black rear window louvers + door horn intake + gold sills
      [-0.64, 0.64].forEach((hx) => {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.26), _darkTrimMat);
        pod.position.set(hx, 0.68, frontZ - 0.28);
        bodyPivot.add(pod);
      });
      for (let l = 0; l < 5; l++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.04, 0.1), _darkTrimMat);
        slat.position.set(0, 1.04 - l * 0.05, -0.88 - l * 0.18);
        bodyPivot.add(slat);
      }
      [-0.9, 0.9].forEach((sx) => {
        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 1.9), _goldRimMat);
        sill.position.set(sx, 0.26, 0);
        bodyPivot.add(sill);
      });
      addRoundHeadlights(0.64, 0.62, frontZ - 0.16, 0.11);
      addRectTaillights(0.62, 0.58, rearZ - 0.04, 0.34, 0.1);
      addTwinExhaust(0.24, 0.52);
      break;
    }

    case 'lamborghini_countach': {
      // Dramatic V-shaped Countach rear wing + tall side intake periscopes + pop-up seams
      const vWing = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.38), paintMat);
      vWing.position.set(0, 1.24, -1.92);
      bodyPivot.add(vWing);
      [-0.56, 0.56].forEach((px) => {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.26), paintMat);
        pylon.position.set(px, 1.02, -1.9);
        bodyPivot.add(pylon);
      });
      [-0.96, 0.96].forEach((sx) => {
        const boxIntake = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.72), _darkTrimMat);
        boxIntake.position.set(sx, 0.92, -0.82);
        bodyPivot.add(boxIntake);
      });
      const frontChin = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.1, 0.22), _darkTrimMat);
      frontChin.position.set(0, 0.24, frontZ + 0.02);
      bodyPivot.add(frontChin);

      addRectHeadlights(0.64, 0.42, frontZ + 0.02, 0.32, 0.1);
      addRectTaillights(0.66, 0.64, rearZ - 0.03, 0.44, 0.14);
      addQuadExhaust(0.24, 0.54, 0.38);
      break;
    }

    case 'porsche_959': {
      // Integrated smooth 959 hoop rear wing + round front headlights + rear fender vents
      const hoop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 0.34), paintMat);
      hoop.position.set(0, 1.12, -1.96);
      bodyPivot.add(hoop);
      [-0.84, 0.84].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.36), paintMat);
        leg.position.set(px, 0.96, -1.96);
        bodyPivot.add(leg);
      });
      [-0.9, 0.9].forEach((sx) => {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.32), _darkTrimMat);
        vent.position.set(sx, 0.64, -0.88);
        bodyPivot.add(vent);
      });
      addRoundHeadlights(0.62, 0.68, frontZ - 0.18, 0.13);
      const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.11, 0.06), brakeLights);
      lightBar.position.set(0, 0.72, rearZ - 0.04);
      bodyPivot.add(lightBar);
      addTwinExhaust(0.25, 0.54);
      break;
    }

    case 'porsche_carrera_gt': {
      // Silver twin mesh speedster humps + carbon side scoops + swept headlights
      [-0.44, 0.44].forEach((hx) => {
        const hump = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.2, 0.95), paintMat);
        hump.position.set(hx, 0.96, -0.78);
        bodyPivot.add(hump);
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 12, Math.PI), _chromeMat);
        hoop.position.set(hx, 1.0, -0.56);
        bodyPivot.add(hoop);
      });
      const engineMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.92), _darkTrimMat);
      engineMesh.position.set(0, 0.88, -1.45);
      bodyPivot.add(engineMesh);
      [-0.93, 0.93].forEach((sx) => {
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.74), _carbonMat);
        scoop.position.set(sx, 0.58, -0.35);
        bodyPivot.add(scoop);
      });
      addRectHeadlights(0.62, 0.56, frontZ - 0.1, 0.3, 0.14);
      addRectTaillights(0.66, 0.68, rearZ - 0.04, 0.36, 0.1);
      addTwinExhaust(0.32, 0.34, 0.07);
      break;
    }

    case 'pagani_zonda': {
      // Roof carbon snorkel + tall carbon GT wing + iconic 4-pipe round center exhaust!
      const snorkel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.64), _carbonMat);
      snorkel.position.set(0, 1.2, -0.38);
      bodyPivot.add(snorkel);

      const gtWing = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.07, 0.38), _carbonMat);
      gtWing.position.set(0, 1.2, -2.02);
      bodyPivot.add(gtWing);
      [-0.58, 0.58].forEach((px) => {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.26), _carbonMat);
        pylon.position.set(px, 0.98, -1.96);
        bodyPivot.add(pylon);
      });

      const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.3), _carbonMat);
      splitter.position.set(0, 0.2, frontZ + 0.02);
      bodyPivot.add(splitter);

      addRoundHeadlights(0.62, 0.54, frontZ - 0.08, 0.12);
      addRoundTaillights(0.68, 0.62, rearZ - 0.04, true);

      // Iconic Zonda 4-pipe center circular cluster
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 16), _carbonMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.44, rearZ - 0.04);
      bodyPivot.add(ring);
      [
        [-0.08, 0.5],
        [0.08, 0.5],
        [-0.08, 0.38],
        [0.08, 0.38],
      ].forEach(([ex, ey]) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.2, 8), _chromeMat);
        p.rotation.x = Math.PI / 2;
        p.position.set(ex, ey, rearZ - 0.08);
        bodyPivot.add(p);
      });
      break;
    }

    case 'porsche_911': {
      // Classic 911 round frog-eye lights + black impact bumpers + ducktail/whale-tail + red rear bar
      const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.18, 0.16), _darkTrimMat);
      frontBumper.position.set(0, 0.36, frontZ + 0.04);
      bodyPivot.add(frontBumper);
      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.18, 0.16), _darkTrimMat);
      rearBumper.position.set(0, 0.36, rearZ - 0.04);
      bodyPivot.add(rearBumper);

      const whaleTail = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.09, 0.42), _darkTrimMat);
      whaleTail.position.set(0, 0.92, -1.78);
      bodyPivot.add(whaleTail);

      addRoundHeadlights(0.62, 0.68, frontZ - 0.16, 0.13);
      const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.07), brakeLights);
      rearBar.position.set(0, 0.66, rearZ - 0.04);
      bodyPivot.add(rearBar);
      addTwinExhaust(0.24, 0.48);
      break;
    }

    case 'jaguar_etype': {
      // Extra-long bonnet bulge + oval chrome mouth grille + covered headlights + chrome bumpers
      const bulge = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.09, 1.55), paintMat);
      bulge.position.set(0, 0.82, 1.12);
      bodyPivot.add(bulge);

      const ovalMouth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.1), _chromeMat);
      ovalMouth.position.set(0, 0.42, frontZ + 0.03);
      bodyPivot.add(ovalMouth);

      const fb = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 0.14), _chromeMat);
      fb.position.set(0, 0.34, frontZ + 0.08);
      bodyPivot.add(fb);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 0.14), _chromeMat);
      rb.position.set(0, 0.34, rearZ - 0.08);
      bodyPivot.add(rb);

      addRoundHeadlights(0.56, 0.58, frontZ - 0.14, 0.12);
      addRectTaillights(0.54, 0.56, rearZ - 0.04, 0.28, 0.09);
      addTwinExhaust(0.24, 0.12, 0.045);
      break;
    }

    case 'mercedes_300sl': {
      // Wide horizontal chrome grille with 3-pointed star center + eyebrow arch flares + side gills
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.08), _chromeMat);
      grille.position.set(0, 0.48, frontZ + 0.04);
      bodyPivot.add(grille);
      const starRing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.11, 14), _chromeMat);
      starRing.rotation.x = Math.PI / 2;
      starRing.position.set(0, 0.48, frontZ + 0.06);
      bodyPivot.add(starRing);

      [-0.86, 0.86].forEach((sx) => {
        const gill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.42), _chromeMat);
        gill.position.set(sx, 0.68, 0.85);
        bodyPivot.add(gill);
      });

      const fb = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 0.14), _chromeMat);
      fb.position.set(0, 0.34, frontZ + 0.08);
      bodyPivot.add(fb);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 0.14), _chromeMat);
      rb.position.set(0, 0.34, rearZ - 0.08);
      bodyPivot.add(rb);

      addRoundHeadlights(0.6, 0.64, frontZ - 0.04, 0.13);
      addRectTaillights(0.56, 0.62, rearZ - 0.04, 0.28, 0.11);
      addTwinExhaust(0.24, 0.45);
      break;
    }

    case 'ferrari_250gto': {
      // Triple hood intake nostrils + oval grille + covered headlights + kammback tail lip
      [-0.24, 0, 0.24].forEach((nx) => {
        const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.18), _darkTrimMat);
        nostril.position.set(nx, 0.72, frontZ - 0.38);
        bodyPivot.add(nostril);
      });
      const ovalGrille = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.22, 0.09), _chromeMat);
      ovalGrille.position.set(0, 0.38, frontZ + 0.04);
      bodyPivot.add(ovalGrille);

      const kammLip = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 0.12), paintMat);
      kammLip.position.set(0, 0.88, rearZ + 0.04);
      bodyPivot.add(kammLip);

      addRoundHeadlights(0.56, 0.56, frontZ - 0.12, 0.12);
      addRoundTaillights(0.56, 0.64, rearZ - 0.04, false);
      addQuadExhaust(0.24, 0.52, 0.38);
      break;
    }

    case 'ford_gt40': {
      // Gulf orange center stripe + twin hood vents + recessed quad headlamps + rear mesh + twin center exhaust
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 4.02), _orangeAccentMat);
      stripe.position.set(0, 0.77, 0);
      bodyPivot.add(stripe);

      const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.34), _darkTrimMat);
      hoodVent.position.set(0, 0.66, 1.38);
      bodyPivot.add(hoodVent);

      [-0.9, 0.9].forEach((sx) => {
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.52), _darkTrimMat);
        scoop.position.set(sx, 0.58, -0.58);
        bodyPivot.add(scoop);
      });

      addRectHeadlights(0.6, 0.48, frontZ - 0.1, 0.28, 0.11);
      addRoundTaillights(0.6, 0.62, rearZ - 0.04, false);
      addTwinExhaust(0.32, 0.16, 0.065);
      break;
    }

    case 'shelby_cobra': {
      // Twin white racing stripes + oval chrome mouth + chrome side pipes + chrome driver roll hoop!
      [-0.14, 0.14].forEach((sx) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 3.68), _whiteStripeMat);
        stripe.position.set(sx, 0.8, 0);
        bodyPivot.add(stripe);
      });

      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.1), _darkTrimMat);
      mouth.position.set(0, 0.44, frontZ + 0.04);
      bodyPivot.add(mouth);

      // Signature chrome side-exit exhaust pipes along both rocker panels!
      [-sideX - 0.06, sideX + 0.06].forEach((px) => {
        const sidePipe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 1.85, 10),
          _chromeMat,
        );
        sidePipe.rotation.x = Math.PI / 2;
        sidePipe.position.set(px, 0.28, -0.05);
        bodyPivot.add(sidePipe);
      });

      // Signature driver roll hoop
      const rollHoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.036, 8, 14, Math.PI),
        _chromeMat,
      );
      rollHoop.position.set(0.36, 0.96, -0.82);
      bodyPivot.add(rollHoop);

      addRoundHeadlights(0.58, 0.62, frontZ - 0.04, 0.13);
      addRoundTaillights(0.58, 0.62, rearZ - 0.04, false);
      break;
    }

    case 'corvette': {
      // Twin hood power bulge + front splitter + quad round tail lights + quad center exhausts
      const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.85), _darkTrimMat);
      hoodScoop.position.set(0, 0.83, 1.1);
      bodyPivot.add(hoodScoop);

      const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 0.24), _carbonMat);
      splitter.position.set(0, 0.23, frontZ + 0.02);
      bodyPivot.add(splitter);

      [-0.9, 0.9].forEach((sx) => {
        const gill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.28), _darkTrimMat);
        gill.position.set(sx, 0.62, 0.78);
        bodyPivot.add(gill);
      });

      addRectHeadlights(0.62, 0.52, frontZ - 0.04, 0.34, 0.11);
      addRoundTaillights(0.64, 0.68, rearZ - 0.04, true);
      addQuadExhaust(0.25, 0.22, 0.09);
      break;
    }

    case 'mustang': {
      // Twin white GT stripes + hood scoop + recessed grille + tri-bar vertical tail lights!
      [-0.15, 0.15].forEach((sx) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 4.32), _whiteStripeMat);
        stripe.position.set(sx, 0.9, 0);
        bodyPivot.add(stripe);
      });

      const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.65), paintMat);
      hoodScoop.position.set(0, 0.92, 1.15);
      bodyPivot.add(hoodScoop);

      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.08), _darkTrimMat);
      grille.position.set(0, 0.56, frontZ + 0.03);
      bodyPivot.add(grille);

      const fb = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.14), _chromeMat);
      fb.position.set(0, 0.34, frontZ + 0.06);
      bodyPivot.add(fb);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.14), _chromeMat);
      rb.position.set(0, 0.34, rearZ - 0.06);
      bodyPivot.add(rb);

      addRoundHeadlights(0.64, 0.56, frontZ + 0.02, 0.12);

      // Iconic Mustang Tri-bar vertical tail lights
      [-0.68, -0.56, -0.44, 0.44, 0.56, 0.68].forEach((tx) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.07), brakeLights);
        bar.position.set(tx, 0.68, rearZ - 0.04);
        bodyPivot.add(bar);
      });
      addTwinExhaust(0.25, 0.56);
      break;
    }

    case 'nsx': {
      // Signature black fighter-jet canopy roof + side engine intakes + integrated tall wing
      const blackRoof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.1, 1.32), _darkTrimMat);
      blackRoof.position.set(0, 1.14, -0.26);
      bodyPivot.add(blackRoof);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.28), paintMat);
      wing.position.set(0, 1.04, -2.02);
      bodyPivot.add(wing);
      [-0.82, 0.82].forEach((px) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.28), paintMat);
        p.position.set(px, 0.92, -2.02);
        bodyPivot.add(p);
      });

      [-0.9, 0.9].forEach((sx) => {
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.48), _darkTrimMat);
        scoop.position.set(sx, 0.56, -0.56);
        bodyPivot.add(scoop);
      });

      addRectHeadlights(0.62, 0.46, frontZ - 0.08, 0.3, 0.08);
      const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 0.07), brakeLights);
      tailBar.position.set(0, 0.72, rearZ - 0.04);
      bodyPivot.add(tailBar);
      addTwinExhaust(0.24, 0.54);
      break;
    }

    case 'skyline_r34': {
      // Bayside R34 front intercooler + tall dual-tier carbon GT-R wing + signature unequal quad round tails!
      const intercooler = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.08), _chromeMat);
      intercooler.position.set(0, 0.36, frontZ + 0.04);
      bodyPivot.add(intercooler);

      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.08), _darkTrimMat);
      grille.position.set(0, 0.58, frontZ + 0.04);
      bodyPivot.add(grille);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.32), _carbonMat);
      wing.position.set(0, 1.24, -2.02);
      bodyPivot.add(wing);
      [-0.64, 0.64].forEach((px) => {
        const end = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.32), paintMat);
        end.position.set(px, 1.06, -2.02);
        bodyPivot.add(end);
      });

      addRectHeadlights(0.62, 0.56, frontZ + 0.02, 0.34, 0.13);
      addRoundTaillights(0.64, 0.72, rearZ - 0.04, true);
      addTwinExhaust(0.24, 0.56, 0.065);
      break;
    }

    case 'supra_mk4': {
      // Iconic arched Supra Mk4 hoop wing + 3-opening front bumper + 4-bubble rear bar
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.09, 0.32), paintMat);
      wing.position.set(0, 1.26, -2.0);
      bodyPivot.add(wing);
      [-0.78, 0.78].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.3), paintMat);
        leg.position.set(px, 1.06, -2.0);
        bodyPivot.add(leg);
      });

      const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.08), _darkTrimMat);
      mouth.position.set(0, 0.36, frontZ + 0.03);
      bodyPivot.add(mouth);

      addRectHeadlights(0.62, 0.56, frontZ - 0.02, 0.36, 0.14);
      addRoundTaillights(0.64, 0.72, rearZ - 0.04, true);
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 12), _chromeMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(0.56, 0.25, rearZ - 0.07);
      bodyPivot.add(exhaust);
      break;
    }

    case 'bmw_m3_e30': {
      // Iconic BMW twin kidney grille + quad round headlights + tall DTM rear wing!
      [-0.1, 0.1].forEach((kx) => {
        const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.08), _chromeMat);
        kidney.position.set(kx, 0.56, frontZ + 0.05);
        bodyPivot.add(kidney);
      });
      const frontSlats = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.2, 0.07), _darkTrimMat);
      frontSlats.position.set(0, 0.56, frontZ + 0.03);
      bodyPivot.add(frontSlats);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 0.3), paintMat);
      wing.position.set(0, 1.12, -1.96);
      bodyPivot.add(wing);
      [-0.68, 0.68].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.26), paintMat);
        leg.position.set(px, 0.98, -1.96);
        bodyPivot.add(leg);
      });

      addRoundHeadlights(0.58, 0.56, frontZ + 0.04, 0.1);
      addRoundHeadlights(0.38, 0.56, frontZ + 0.04, 0.09);
      addRectTaillights(0.58, 0.68, rearZ - 0.04, 0.42, 0.14);
      addTwinExhaust(0.24, -0.44);
      break;
    }

    case 'mx5_miata': {
      // Open-top Miata with black rollbar + smiling oval mouth + pop-up headlight seams
      const rollbar = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.035, 8, 16, Math.PI),
        _darkTrimMat,
      );
      rollbar.position.set(0, 0.78, -0.78);
      bodyPivot.add(rollbar);

      const smile = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.08), _darkTrimMat);
      smile.position.set(0, 0.38, frontZ + 0.03);
      bodyPivot.add(smile);

      [-0.56, 0.56].forEach((hx) => {
        const lid = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.24), _darkTrimMat);
        lid.position.set(hx, 0.66, frontZ - 0.32);
        bodyPivot.add(lid);
      });

      addRectHeadlights(0.56, 0.48, frontZ + 0.01, 0.22, 0.09);
      addRectTaillights(0.54, 0.64, rearZ - 0.04, 0.32, 0.11);
      const tailPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), _chromeMat);
      tailPipe.rotation.x = Math.PI / 2;
      tailPipe.position.set(0.48, 0.24, rearZ - 0.06);
      bodyPivot.add(tailPipe);
      break;
    }

    case 'audi_quattro': {
      // Box flares + slanted quad grille + Audi Sport diagonal stripes + deck spoiler
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 0.07), _darkTrimMat);
      grille.position.set(0, 0.58, frontZ + 0.03);
      bodyPivot.add(grille);

      [-0.89, 0.89].forEach((sx) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 2.2), _orangeAccentMat);
        stripe.position.set(sx, 0.52, -0.3);
        bodyPivot.add(stripe);
      });

      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.09, 0.26), _darkTrimMat);
      spoiler.position.set(0, 0.96, -1.96);
      bodyPivot.add(spoiler);

      addRectHeadlights(0.56, 0.58, frontZ + 0.04, 0.38, 0.13);
      const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.14, 0.07), brakeLights);
      rearBar.position.set(0, 0.72, rearZ - 0.04);
      bodyPivot.add(rearBar);
      addTwinExhaust(0.25, -0.48);
      break;
    }

    case 'aston_db5': {
      // Iconic T-shaped Aston chrome grille + hood scoop + chrome bumpers + round headlamps
      const tGrille = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.08), _chromeMat);
      tGrille.position.set(0, 0.48, frontZ + 0.04);
      bodyPivot.add(tGrille);
      const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.65), paintMat);
      hoodScoop.position.set(0, 0.86, 1.15);
      bodyPivot.add(hoodScoop);

      const fb = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.13, 0.14), _chromeMat);
      fb.position.set(0, 0.34, frontZ + 0.08);
      bodyPivot.add(fb);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.13, 0.14), _chromeMat);
      rb.position.set(0, 0.34, rearZ - 0.08);
      bodyPivot.add(rb);

      addRoundHeadlights(0.6, 0.62, frontZ - 0.04, 0.13);
      addRectTaillights(0.6, 0.66, rearZ - 0.04, 0.14, 0.22);
      addTwinExhaust(0.24, 0.44);
      break;
    }

    case 'ford_model_t': {
      // Brass vertical radiator grille + twin brass round headlamps + running boards + rear spare tire
      const brassRad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.14), _brassMat);
      brassRad.position.set(0, 0.84, frontZ - 0.06);
      bodyPivot.add(brassRad);

      const radCore = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.16), _darkTrimMat);
      radCore.position.set(0, 0.84, frontZ - 0.05);
      bodyPivot.add(radCore);

      [-0.78, 0.78].forEach((rx) => {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 1.85), _darkTrimMat);
        board.position.set(rx, 0.42, 0.02);
        bodyPivot.add(board);
      });

      addRoundHeadlights(0.48, 0.78, frontZ - 0.08, 0.12);
      addRoundTaillights(0.52, 0.74, rearZ - 0.04, false);
      break;
    }

    case 'vw_beetle': {
      // Iconic curved chrome bumpers + fender-mounted round headlamps + curved running boards + rear engine louvers
      const fb = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.14), _chromeMat);
      fb.position.set(0, 0.34, frontZ + 0.08);
      bodyPivot.add(fb);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.14), _chromeMat);
      rb.position.set(0, 0.34, rearZ - 0.08);
      bodyPivot.add(rb);

      [-0.8, 0.8].forEach((rx) => {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 1.35), _darkTrimMat);
        board.position.set(rx, 0.3, 0.04);
        bodyPivot.add(board);
      });

      addRoundHeadlights(0.58, 0.62, frontZ - 0.24, 0.13);
      addRoundTaillights(0.6, 0.58, rearZ - 0.04, false);
      addTwinExhaust(0.23, 0.32, 0.04);
      break;
    }

    case 'bmc_mini': {
      // Classic Mini chrome grille + big round headlamps + bonnet stripes + tiny corner wheels
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.08), _chromeMat);
      grille.position.set(0, 0.44, frontZ + 0.04);
      bodyPivot.add(grille);

      [-0.24, 0.24].forEach((sx) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.72), _whiteStripeMat);
        stripe.position.set(sx, 0.8, 1.18);
        bodyPivot.add(stripe);
      });

      const fb = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.1, 0.12), _chromeMat);
      fb.position.set(0, 0.28, frontZ + 0.06);
      bodyPivot.add(fb);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.1, 0.12), _chromeMat);
      rb.position.set(0, 0.28, rearZ - 0.06);
      bodyPivot.add(rb);

      addRoundHeadlights(0.5, 0.56, frontZ - 0.02, 0.13);
      addRectTaillights(0.56, 0.58, rearZ - 0.04, 0.13, 0.22);
      const centerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8), _chromeMat);
      centerPipe.rotation.x = Math.PI / 2;
      centerPipe.position.set(0, 0.22, rearZ - 0.06);
      bodyPivot.add(centerPipe);
      break;
    }

    case 'toyota_corolla': {
      // AE86 Sprinter Trueno Panda: black lower bumper skirt + side molding + pop-up seams!
      const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 0.16), _darkTrimMat);
      frontBumper.position.set(0, 0.36, frontZ + 0.04);
      bodyPivot.add(frontBumper);
      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 0.16), _darkTrimMat);
      rearBumper.position.set(0, 0.36, rearZ - 0.04);
      bodyPivot.add(rearBumper);

      [-0.84, 0.84].forEach((sx) => {
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 3.85), _darkTrimMat);
        belt.position.set(sx, 0.42, 0);
        bodyPivot.add(belt);
      });

      const rearLip = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 0.18), _darkTrimMat);
      rearLip.position.set(0, 0.94, rearZ + 0.06);
      bodyPivot.add(rearLip);

      addRectHeadlights(0.54, 0.54, frontZ + 0.02, 0.28, 0.1);
      addRectTaillights(0.56, 0.68, rearZ - 0.04, 0.4, 0.14);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), _chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(-0.52, 0.25, rearZ - 0.06);
      bodyPivot.add(pipe);
      break;
    }

    case 'land_rover_defender': {
      // Classic British Defender: recessed black front grille + heavy bumper + roof rack + rear-mounted spare wheel!
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.42, 0.08), _darkTrimMat);
      grille.position.set(0, 0.84, frontZ - 0.04);
      bodyPivot.add(grille);

      const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.22), _darkTrimMat);
      frontBumper.position.set(0, 0.48, frontZ + 0.06);
      bodyPivot.add(frontBumper);
      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.22), _darkTrimMat);
      rearBumper.position.set(0, 0.48, rearZ - 0.06);
      bodyPivot.add(rearBumper);

      // Rear-door mounted spare wheel
      const spare = buildWheel(0.38, 0.24, 'offroad', textures);
      spare.rotation.y = Math.PI / 2;
      spare.position.set(0, 1.02, rearZ - 0.14);
      bodyPivot.add(spare);

      // Black roof expedition rack
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 2.75), _darkTrimMat);
      rack.position.set(0, 2.04, -0.58);
      bodyPivot.add(rack);

      addRoundHeadlights(0.68, 0.84, frontZ - 0.02, 0.13);
      addRectTaillights(0.76, 0.86, rearZ - 0.04, 0.12, 0.26);
      addTwinExhaust(0.38, -0.62, 0.045);
      break;
    }

    case 'toyota_hilux': {
      // Rugged Hilux 4x4 Pickup: dark cargo bed liner + steel bullbar + rollbar w/ KC off-road lights!
      const bedLiner = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 1.66), _darkTrimMat);
      bedLiner.position.set(0, 1.12, -1.44);
      bodyPivot.add(bedLiner);

      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 0.08), _chromeMat);
      grille.position.set(0, 0.82, frontZ - 0.02);
      bodyPivot.add(grille);

      const bullbar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.36, 0.18), _darkTrimMat);
      bullbar.position.set(0, 0.68, frontZ + 0.08);
      bodyPivot.add(bullbar);

      const rollBar = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.54, 0.12), _darkTrimMat);
      rollBar.position.set(0, 1.46, -0.6);
      bodyPivot.add(rollBar);

      [-0.45, 0, 0.45].forEach((lx) => {
        const kc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10), headLights);
        kc.rotation.x = Math.PI / 2;
        kc.position.set(lx, 1.8, -0.6);
        bodyPivot.add(kc);
      });

      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.2, 0.18), _chromeMat);
      rearBumper.position.set(0, 0.46, rearZ - 0.06);
      bodyPivot.add(rearBumper);

      addRectHeadlights(0.68, 0.82, frontZ - 0.01, 0.28, 0.16);
      addRectTaillights(0.76, 0.88, rearZ - 0.04, 0.14, 0.28);
      addTwinExhaust(0.36, 0.62, 0.05);
      break;
    }

    default:
      break;
  }

  // Amber front/side turn markers for crisp daytime realism
  [-sideX, sideX].forEach((sx) => {
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.12), _amberTurnMat);
    marker.position.set(sx, wheelRadius + 0.26, frontAxleZ + 0.42);
    bodyPivot.add(marker);
  });

  // ------------------------------------------------------------------
  // 4-WHEEL ASSEMBLY + STEERING PIVOTS
  // ------------------------------------------------------------------
  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];

  const positions: Array<[number, number, boolean]> = [
    [-axleX, frontAxleZ, true],
    [axleX, frontAxleZ, true],
    [-axleX, rearAxleZ, false],
    [axleX, rearAxleZ, false],
  ];

  positions.forEach(([wx, wz, isFront]) => {
    const w = buildWheel(wheelRadius, wheelWidth, wheelStyle, textures);
    if (isFront) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wheelRadius, wz);
      pivot.add(w);
      group.add(pivot);
      frontSteerPivots.push(pivot);
    } else {
      w.position.set(wx, wheelRadius, wz);
      group.add(w);
    }
    wheels.push(w);
  });

  return {
    group,
    bodyPivot,
    paintMaterials,
    wheels,
    frontSteerPivots,
    brakeLights,
    headLights,
    headlightBeams: createHeadlightGroundCones(bodyPivot, frontZ, 0.65, textures),
    exhaustFlames: createExhaustFlames(bodyPivot, rearZ, [-0.45, 0.45], 0.26),
  };
}
