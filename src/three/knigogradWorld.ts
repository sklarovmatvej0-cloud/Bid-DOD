import * as THREE from 'three';
import mascotImage from '../landing/images/hero_mascot_right_1796074981257.jpg';
import { MEDIA, STICKERS } from '../game/assets';
import { DIORAMA_EVENTS, DioramaEventId } from '../game/dioramaEvents';
import { DEFAULT_AVATAR, WORKSHOPS } from '../game/knigogradData';
import { KnigogradSave, PlayerAvatarConfig, WorkshopId } from '../game/knigogradTypes';
import {
  createAtriumTileTexture,
  createBrickWallTexture,
  createCharacterFaceTexture,
  createContactShadowTexture,
  createPlaqueTexture,
  createRugTexture,
  createScreenCanvasTexture,
  createWoodFloorTexture,
} from './webglUtils';

export interface WorldStation {
  id: string;
  workshop: WorkshopId;
  taskIdx: number;
  title: string;
  subtitle: string;
  roomName: string;
  accentHex: string;
  /** World position where the prop sits */
  pos: THREE.Vector3;
  /** Ideal standing spot for the player when approaching this station */
  standPos: THREE.Vector3;
  interactRadius: number;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  beaconGroup: THREE.Group;
  beaconCore: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
  labelBaseY: number;
  hitMesh: THREE.Mesh;
}

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface PlayerAvatarHandle {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
}

export interface NpcHandle {
  root: THREE.Group;
  leftArm?: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  phase: number;
  mode?: 'wave' | 'work' | 'read';
}

export interface LiveEventVisuals {
  readerNpc: PlayerAvatarHandle;
  flyingBook: THREE.Group;
  rareArchivalBoxLid: THREE.Group;
  rareFolioMesh: THREE.Group;
  rareSpotLight: THREE.PointLight;
  pressJammedSheet: THREE.Mesh;
  stageBeamMat: THREE.MeshBasicMaterial;
  stageLampMat: THREE.MeshStandardMaterial;
  stageGuests: PlayerAvatarHandle[];
  smmRingMat: THREE.MeshStandardMaterial;
  smmStars: THREE.Mesh[];
  oceanBubbles: THREE.Mesh[];
  burstParticles: THREE.Mesh[];
  eventRings: Record<DioramaEventId, THREE.MeshStandardMaterial>;
}

export interface KnigogradWorldHandles {
  root: THREE.Group;
  floorClickables: THREE.Object3D[];
  stationClickables: THREE.Object3D[];
  eventClickables: THREE.Object3D[];
  guideClickables: THREE.Object3D[];
  stations: WorldStation[];
  colliders: AABB[];
  player: PlayerAvatarHandle;
  setPlayerAvatar: (cfg: PlayerAvatarConfig) => void;
  npcs: NpcHandle[];
  guideDots: THREE.Mesh[];
  worldBounds: AABB;
  roomWaypoints: Record<'lobby' | 'w1' | 'w2' | 'w3', THREE.Vector3>;
  decor: {
    w1ExhLight: THREE.PointLight;
    w2MagStack: THREE.Group;
    w2PressRoller: THREE.Mesh;
    w2PrintingSheets: THREE.Mesh[];
    w2PressLedMat: THREE.MeshStandardMaterial;
    w3StageLight: THREE.PointLight;
    w3FairyMats: THREE.MeshStandardMaterial[];
  };
  liveEvents: LiveEventVisuals;
  ambientEnhancements: {
    ambientDust: THREE.Points;
    holoBookGroup: THREE.Group;
    holoRingMat: THREE.MeshStandardMaterial;
    bidikGuideGroup: THREE.Group;
    bidikRingMat: THREE.MeshStandardMaterial;
    archNeonMats: THREE.MeshStandardMaterial[];
    updateLiveScreens: (elapsed: number) => void;
    updateCelebration: (elapsed: number, active: boolean) => void;
  };
}

function makeMat(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial(params);
}

/**
 * Creates a sleek, compact floating Russian 3D marker sprite above a station.
 */
function createFloatingLabelSprite(
  stepNum: number,
  title: string,
  accentHex: string,
  completed = false
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 104;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = completed ? 'rgba(17, 74, 48, 0.92)' : 'rgba(19, 41, 75, 0.92)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 428, 92, 22);
  ctx.fill();

  ctx.strokeStyle = completed ? '#4ade80' : accentHex;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = completed ? '#22c55e' : accentHex;
  ctx.beginPath();
  ctx.arc(54, 52, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px Unbounded, Manrope, sans-serif';
  ctx.fillText(completed ? '✓' : String(stepNum), 54, 53);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px Manrope, sans-serif';
  ctx.fillText(title, 98, 53, 318);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.55, 0.37, 1);
  return sprite;
}

export function updateStationLabelSprite(
  station: WorldStation,
  completed: boolean,
  isNear: boolean
): void {
  station.labelSprite.visible = !isNear;
  if (isNear) return;

  const mat = station.labelSprite.material as THREE.SpriteMaterial;
  const prevMap = mat.map;

  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 104;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = completed ? 'rgba(17, 74, 48, 0.92)' : 'rgba(19, 41, 75, 0.92)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 428, 92, 22);
  ctx.fill();

  ctx.strokeStyle = completed ? '#4ade80' : station.accentHex;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = completed ? '#22c55e' : station.accentHex;
  ctx.beginPath();
  ctx.arc(54, 52, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px Unbounded, Manrope, sans-serif';
  ctx.fillText(completed ? '✓' : String(station.taskIdx + 1), 54, 53);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px Manrope, sans-serif';
  ctx.fillText(station.title, 98, 53, 318);

  const nextTex = new THREE.CanvasTexture(canvas);
  nextTex.colorSpace = THREE.SRGBColorSpace;
  mat.map = nextTex;
  mat.needsUpdate = true;
  prevMap?.dispose();
}

/* =========================================================================
 * CHARMING STYLIZED MINIATURE CHARACTERS (Sculpted Lathe torso, painted face,
 * multi-part hairstyles, glasses/headphones/scarves & two-tone sneakers!)
 * ========================================================================= */
type HairStyle = 'quiff' | 'short' | 'long_m' | 'bob' | 'ponytail' | 'bun' | 'wavy';

function buildCharacter(options: {
  jacketHex: string;
  pantsHex: string;
  hairHex: string;
  accentHex: string;
  skinHex?: string;
  shirtHex?: string;
  hairStyle?: HairStyle;
  glasses?: boolean;
  headphones?: boolean;
  scarf?: boolean;
  hasBackpack?: boolean;
  hasBook?: boolean;
  hasLaptop?: boolean;
  hasCamera?: boolean;
  hasCoffee?: boolean;
  smile?: 'happy' | 'gentle' | 'focused';
  scale?: number;
}): PlayerAvatarHandle {
  const root = new THREE.Group();
  const s = options.scale ?? 1;
  root.scale.setScalar(s);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinHex = options.skinHex ?? '#f7d1b6';
  const skinMat = makeMat({ color: skinHex, roughness: 0.62, metalness: 0.0 });
  const jacketMat = makeMat({ color: options.jacketHex, roughness: 0.68, metalness: 0.04 });
  const shirtMat = makeMat({ color: options.shirtHex ?? '#f8fafc', roughness: 0.74 });
  const pantsMat = makeMat({ color: options.pantsHex, roughness: 0.78 });
  const shoeMainMat = makeMat({ color: options.accentHex, roughness: 0.55 });
  const shoeSoleMat = makeMat({ color: '#f8fafc', roughness: 0.48 });
  const hairMat = makeMat({ color: options.hairHex, roughness: 0.58, metalness: 0.04 });
  const accentMat = makeMat({ color: options.accentHex, roughness: 0.42, metalness: 0.1 });
  const frameMat = makeMat({ color: '#1e293b', roughness: 0.25, metalness: 0.75 });
  const goldMat = makeMat({ color: '#e5b84b', roughness: 0.28, metalness: 0.8 });

  // Soft ground contact shadow under feet
  const footShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.88),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    })
  );
  footShadow.rotation.x = -Math.PI / 2;
  footShadow.position.y = 0.015;
  root.add(footShadow);

  // Smooth sculpted legs + two-tone rounded sneakers
  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.58, 0);

    const pant = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.34, 8, 12), pantsMat);
    pant.position.y = -0.23;
    pant.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.055, 12), pantsMat);
    cuff.position.y = -0.43;

    // Rounded sneaker (upper + white sole + rounded toe cap)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.52, 0.04);
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.11, 6, 10), shoeSoleMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.05, 1, 0.55);
    sole.position.y = -0.025;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.09, 6, 10), shoeMainMat);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.0, 1, 0.78);
    upper.position.set(0, 0.018, -0.01);
    upper.castShadow = true;
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), shoeSoleMat);
    toeCap.scale.set(1.0, 0.65, 0.8);
    toeCap.position.set(0, 0.005, 0.09);
    shoeGroup.add(sole, upper, toeCap);

    leg.add(pant, cuff, shoeGroup);
    return leg;
  };
  const leftLeg = makeLeg(-0.115);
  const rightLeg = makeLeg(0.115);
  bodyGroup.add(leftLeg, rightLeg);

  // Sculpted organic tapered torso using LatheGeometry (smooth coat/cardigan silhouette)
  const torsoPts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.22, 0.12),
    new THREE.Vector2(0.20, 0.34),
    new THREE.Vector2(0.225, 0.5),
    new THREE.Vector2(0.16, 0.59),
    new THREE.Vector2(0.085, 0.62),
    new THREE.Vector2(0.001, 0.62),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 18);
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.scale.set(1.08, 1.0, 0.78);
  torso.position.y = 0.55;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Crisp inner shirt V-insert + collar + lanyard ID badge
  const shirtPanel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.42, 12), shirtMat);
  shirtPanel.scale.set(1.0, 1.0, 0.55);
  shirtPanel.position.set(0, 0.9, 0.13);
  bodyGroup.add(shirtPanel);

  // Collar / scarf ring around neck
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, options.scarf ? 0.048 : 0.032, 10, 20),
    options.scarf ? accentMat : shirtMat
  );
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, 1.155, 0.005);
  bodyGroup.add(collarRing);

  if (options.scarf) {
    const scarfTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.18, 6, 8), accentMat);
    scarfTail.position.set(0.08, 1.02, 0.165);
    scarfTail.rotation.z = -0.15;
    bodyGroup.add(scarfTail);
  }

  // Lanyard & brass-accented БИД name badge
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.105, 0.018), goldMat);
  badge.position.set(0.105, 0.96, 0.17);
  badge.rotation.y = 0.25;
  bodyGroup.add(badge);

  // Headphones resting stylishly around neck for creative/SMM characters
  if (options.headphones) {
    const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.018, 8, 18, Math.PI * 1.2), frameMat);
    hpBand.rotation.x = Math.PI / 2 + 0.15;
    hpBand.rotation.z = -0.3;
    hpBand.position.set(0, 1.17, 0.02);
    [-0.12, 0.12].forEach((hx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.035, 12), accentMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(hx, 1.15, 0.12);
      bodyGroup.add(cup);
    });
    bodyGroup.add(hpBand);
  }

  // Stylish rounded student backpack with front pocket & gold buckle
  if (options.hasBackpack) {
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 0.88, -0.2);
    const packMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.19, 8, 12), accentMat);
    packMain.scale.set(1.15, 1.0, 0.72);
    packMain.castShadow = true;
    const packPocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.08, 6, 10), jacketMat);
    packPocket.scale.set(1.2, 0.85, 0.55);
    packPocket.position.set(0, -0.08, -0.09);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, 0.02), goldMat);
    buckle.position.set(0, -0.01, -0.14);
    packGroup.add(packMain, packPocket, buckle);
    bodyGroup.add(packGroup);
  }

  // Smooth tapered arms with shirt cuffs & rounded hands
  const makeArm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 1.09, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), jacketMat);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.28, 8, 10), jacketMat);
    sleeve.position.y = -0.18;
    sleeve.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.04, 10), shirtMat);
    cuff.position.y = -0.34;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skinMat);
    hand.scale.set(0.95, 1.08, 0.88);
    hand.position.y = -0.4;
    arm.add(shoulder, sleeve, cuff, hand);
    return arm;
  };
  const leftArm = makeArm(-0.275);
  const rightArm = makeArm(0.275);
  if (options.hasBook) {
    const heldBook = new THREE.Group();
    const bookCov = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.045), accentMat);
    const bookPag = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.2, 0.032),
      makeMat({ color: '#f8fafc', roughness: 0.7 })
    );
    bookPag.position.x = 0.012;
    heldBook.add(bookCov, bookPag);
    heldBook.position.set(0.02, -0.43, 0.08);
    heldBook.rotation.set(0.35, 0.2, 0.12);
    leftArm.add(heldBook);
  }
  if (options.hasLaptop) {
    const heldLaptop = new THREE.Group();
    const lapShell = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.22, 0.28),
      makeMat({ color: '#94a3b8', roughness: 0.28, metalness: 0.72 })
    );
    const lapStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.03, 0.08),
      makeMat({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.6, roughness: 0.3 })
    );
    heldLaptop.add(lapShell, lapStripe);
    heldLaptop.position.set(0.04, -0.36, 0.04);
    heldLaptop.rotation.set(0.18, 0.05, -0.08);
    rightArm.add(heldLaptop);
  }
  if (options.hasCoffee) {
    const coffeeGroup = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.032, 0.125, 12),
      makeMat({ color: '#f8fafc', roughness: 0.55 })
    );
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.043, 0.039, 0.055, 12),
      makeMat({ color: '#c89b6e', roughness: 0.85 })
    );
    sleeve.position.y = -0.005;
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.046, 0.018, 12),
      makeMat({ color: '#1e293b', roughness: 0.45 })
    );
    lid.position.y = 0.068;
    coffeeGroup.add(cup, sleeve, lid);
    if (options.hasLaptop && !options.hasBook) {
      coffeeGroup.position.set(0.01, -0.43, 0.07);
      coffeeGroup.rotation.set(0.18, 0, 0);
      leftArm.add(coffeeGroup);
    } else {
      coffeeGroup.position.set(-0.01, -0.43, 0.08);
      coffeeGroup.rotation.set(0.18, 0, 0);
      rightArm.add(coffeeGroup);
    }
  }
  if (options.hasCamera) {
    const camGroup = new THREE.Group();
    const camStrap = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.01, 6, 18, Math.PI * 1.15),
      frameMat
    );
    camStrap.rotation.x = Math.PI / 2 - 0.38;
    camStrap.rotation.z = -0.2;
    camStrap.position.set(0, 1.04, 0.05);
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.078, 0.045), frameMat);
    camBody.position.set(-0.035, 0.87, 0.215);
    camBody.rotation.y = -0.15;
    const camTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.127, 0.02, 0.047),
      makeMat({ color: '#cbd5e1', roughness: 0.3, metalness: 0.7 })
    );
    camTop.position.set(0, 0.034, 0);
    camBody.add(camTop);
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.028, 0.038, 14),
      makeMat({ color: '#0f172a', roughness: 0.2, metalness: 0.8 })
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0.01, -0.005, 0.032);
    camBody.add(lens);
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.006, 12),
      makeMat({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.45, roughness: 0.15 })
    );
    glass.rotation.x = Math.PI / 2;
    glass.position.set(0.01, -0.005, 0.052);
    camBody.add(glass);
    camGroup.add(camStrap, camBody);
    bodyGroup.add(camGroup);
  }
  bodyGroup.add(leftArm, rightArm);

  // Sculpted expressive head with painted face, ears, nose, hair & optional glasses
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.19, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 12), skinMat);
  neck.position.y = 0.03;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 22, 18), skinMat);
  head.scale.set(0.98, 1.04, 0.96);
  head.position.y = 0.24;
  head.castShadow = true;

  // Curved front face decal disc with crisp painted eyes, brows, smile & rosy blush
  const faceTex = createCharacterFaceTexture({
    skinHex,
    browHex: options.hairHex,
    smile: options.smile ?? 'happy',
  });
  const faceMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.217, 18, 14, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.24, Math.PI * 0.56),
    makeMat({ map: faceTex, roughness: 0.58, metalness: 0.0 })
  );
  faceMesh.scale.set(0.98, 1.04, 0.96);
  faceMesh.position.y = 0.24;
  faceMesh.rotation.y = Math.PI / 2;

  // Cute sculpted ears + subtle button nose
  [-0.205, 0.205].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skinMat);
    ear.scale.set(0.6, 1.0, 0.78);
    ear.position.set(ex, 0.23, -0.01);
    headGroup.add(ear);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
  nose.position.set(0, 0.225, 0.21);
  headGroup.add(neck, head, faceMesh, nose);

  // Stylish glasses for librarians & editors
  if (options.glasses) {
    const gGroup = new THREE.Group();
    gGroup.position.set(0, 0.25, 0.205);
    [-0.068, 0.068].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 18), frameMat);
      rim.position.x = gx;
      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(0.044, 14),
        makeMat({ color: '#e0f2fe', transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.2 })
      );
      lens.position.set(gx, 0, 0.002);
      gGroup.add(rim, lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, 0.01), frameMat);
    gGroup.add(bridge);
    headGroup.add(gGroup);
  }

  // Sculpted volumetric hairstyle (clean smooth crown sitting cleanly above brows/eyes)
  const hairGroup = new THREE.Group();
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.226, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
    hairMat
  );
  hairCrown.scale.set(1.01, 1.04, 1.01);
  hairCrown.position.set(0, 0.262, -0.012);
  hairCrown.rotation.x = -0.24;
  hairCrown.castShadow = true;
  hairGroup.add(hairCrown);

  const style = options.hairStyle ?? 'quiff';
  if (style === 'quiff') {
    hairCrown.scale.set(1.01, 1.07, 1.01);
    const topWave = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), hairMat);
    topWave.scale.set(1.12, 0.62, 1.08);
    topWave.position.set(0.015, 0.435, 0.02);
    topWave.rotation.set(0.12, 0, -0.08);
    const backTrim = new THREE.Mesh(new THREE.SphereGeometry(0.202, 14, 12), hairMat);
    backTrim.scale.set(0.94, 0.84, 0.72);
    backTrim.position.set(0, 0.23, -0.09);
    hairGroup.add(topWave, backTrim);
  } else if (style === 'short') {
    hairCrown.scale.set(0.99, 0.98, 0.99);
    hairCrown.position.set(0, 0.258, -0.015);
    const backTrim = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), hairMat);
    backTrim.scale.set(0.95, 0.85, 0.74);
    backTrim.position.set(0, 0.24, -0.08);
    hairGroup.add(backTrim);
  } else if (style === 'long_m') {
    hairCrown.scale.set(1.04, 1.08, 1.05);
    const backFlow = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.19, 8, 12), hairMat);
    backFlow.scale.set(1.22, 1.0, 0.68);
    backFlow.position.set(0, 0.165, -0.135);
    [-0.185, 0.185].forEach((hx) => {
      const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.17, 8, 10), hairMat);
      sideLock.position.set(hx, 0.195, 0.015);
      sideLock.rotation.z = hx < 0 ? 0.14 : -0.14;
      hairGroup.add(sideLock);
    });
    hairGroup.add(backFlow);
  } else if (style === 'bob' || style === 'wavy') {
    [-0.175, 0.175].forEach((hx) => {
      const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.2, 8, 10), hairMat);
      sideLock.position.set(hx, 0.19, -0.03);
      sideLock.rotation.z = hx < 0 ? 0.12 : -0.12;
      hairGroup.add(sideLock);
    });
    const backBob = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.18, 8, 12), hairMat);
    backBob.scale.set(1.22, 1.0, 0.65);
    backBob.position.set(0, 0.19, -0.14);
    hairGroup.add(backBob);
  } else if (style === 'ponytail') {
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 8, 14), accentMat);
    tie.position.set(0, 0.32, -0.21);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.22, 8, 12), hairMat);
    tail.position.set(0, 0.2, -0.27);
    tail.rotation.x = 0.28;
    const backCup = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), hairMat);
    backCup.position.set(0, 0.24, -0.08);
    hairGroup.add(tie, tail, backCup);
  } else if (style === 'bun') {
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 8, 16), accentMat);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(0, 0.44, -0.06);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), hairMat);
    bun.position.set(0, 0.5, -0.06);
    const backCup = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), hairMat);
    backCup.position.set(0, 0.24, -0.08);
    hairGroup.add(tie, bun, backCup);
  }

  headGroup.add(hairGroup);

  if (options.headphones) {
    const hpGroup = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.02, 8, 24, Math.PI), frameMat);
    band.position.set(0, 0.25, -0.01);
    hpGroup.add(band);
    [-0.235, 0.235].forEach((hx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 14), accentMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(hx, 0.24, -0.01);
      hpGroup.add(cup);
    });
    headGroup.add(hpGroup);
  }

  bodyGroup.add(headGroup);

  return { root, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, headGroup };
}

export function createPlayerAvatarMesh(cfg: PlayerAvatarConfig): PlayerAvatarHandle {
  return buildCharacter({
    jacketHex: cfg.jacketHex,
    pantsHex: '#334155',
    hairHex: cfg.hairHex,
    accentHex: cfg.accentHex,
    hairStyle: cfg.hairStyle,
    glasses: cfg.glasses,
    headphones: cfg.headphones,
    scarf: cfg.scarf,
    hasBackpack: true,
    hasBook: cfg.hasBook,
    hasLaptop: cfg.hasLaptop,
    hasCamera: cfg.hasCamera,
    hasCoffee: cfg.hasCoffee,
    smile: 'happy',
    scale: 1.0,
  });
}

/**
 * Sculptural indoor architectural Ficus tree with curved organic trunk branches & layered foliage.
 */
function buildIndoorPlant(scale = 1, potColor = '#c86d4b', multiTrunk = false): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const potMat = makeMat({ color: potColor, roughness: 0.48, metalness: 0.08 });
  const rimMat = makeMat({ color: '#d4a345', roughness: 0.26, metalness: 0.8 });
  const soilMat = makeMat({ color: '#3b2618', roughness: 0.95 });
  const trunkMat = makeMat({ color: '#6b472b', roughness: 0.82 });
  const leafMat1 = makeMat({ color: '#245c44', roughness: 0.65 });
  const leafMat2 = makeMat({ color: '#3a8662', roughness: 0.58 });
  const leafMat3 = makeMat({ color: '#52a37a', roughness: 0.55 });

  // Sculpted ceramic planter via LatheGeometry
  const potPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.33, 0.44),
    new THREE.Vector2(0.29, 0.48),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 18), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  const brassBand = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.018, 8, 20), rimMat);
  brassBand.rotation.x = Math.PI / 2;
  brassBand.position.y = 0.42;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14), soilMat);
  soil.position.y = 0.44;
  g.add(pot, brassBand, soil);

  // Curved organic trunk(s) via TubeGeometry
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.44, 0),
    new THREE.Vector3(0.04, 0.78, 0.02),
    new THREE.Vector3(-0.03, 1.18, -0.02),
  ]);
  const mainTrunk = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 10, 0.046, 8, false), trunkMat);
  mainTrunk.castShadow = true;
  g.add(mainTrunk);

  if (multiTrunk) {
    const branch1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.72, 0.01),
      new THREE.Vector3(0.24, 1.02, 0.14),
      new THREE.Vector3(0.32, 1.24, 0.18),
    ]);
    const branch2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.01, 0.78, -0.01),
      new THREE.Vector3(-0.24, 1.08, -0.12),
      new THREE.Vector3(-0.3, 1.32, -0.14),
    ]);
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(branch1, 8, 0.03, 7, false), trunkMat),
      new THREE.Mesh(new THREE.TubeGeometry(branch2, 8, 0.028, 7, false), trunkMat)
    );
  }

  const blobs: [number, number, number, number, number][] = multiTrunk
    ? [
        [0, 1.46, 0, 0.42, 0],
        [-0.32, 1.34, -0.14, 0.32, 1],
        [0.34, 1.28, 0.18, 0.3, 1],
        [0.12, 1.22, -0.28, 0.27, 2],
        [-0.18, 1.2, 0.26, 0.28, 0],
        [0.05, 1.68, -0.04, 0.26, 2],
      ]
    : [
        [0, 1.32, 0, 0.36, 0],
        [-0.24, 1.14, 0.14, 0.25, 1],
        [0.24, 1.16, -0.1, 0.24, 2],
        [0.05, 1.12, 0.24, 0.22, 0],
        [-0.14, 1.46, -0.1, 0.23, 1],
      ];
  const mats = [leafMat1, leafMat2, leafMat3];
  blobs.forEach(([x, y, z, r, mIdx]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mats[mIdx]);
    puff.position.set(x, y, z);
    puff.castShadow = true;
    g.add(puff);
  });

  return g;
}

/**
 * Plush mid-century rounded lounge armchair with velvet cushions & tapered oak legs.
 */
function buildCozyArmchair(fabricHex: string, woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const fabricMat = makeMat({ color: fabricHex, roughness: 0.88, metalness: 0.0 });
  const cushionMat = makeMat({ color: '#ffd66b', roughness: 0.84 });

  // Rounded base cushion
  const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.44, 8, 14), fabricMat);
  seat.rotation.z = Math.PI / 2;
  seat.scale.set(0.55, 1.0, 1.55);
  seat.position.set(0, 0.36, 0.02);
  seat.castShadow = true;

  // Curved backrest
  const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.44, 8, 14), fabricMat);
  back.rotation.z = Math.PI / 2;
  back.scale.set(1.25, 1.0, 0.45);
  back.position.set(0, 0.68, -0.29);
  back.rotation.x = -0.14;
  back.castShadow = true;

  // Rounded upholstered armrests
  [-0.4, 0.4].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.56, 8, 12), fabricMat);
    arm.rotation.x = Math.PI / 2;
    arm.scale.set(0.9, 1.0, 1.6);
    arm.position.set(ax, 0.52, -0.02);
    arm.castShadow = true;
    g.add(arm);
  });

  // Accent throw pillow
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), cushionMat);
  pillow.scale.set(1.15, 0.9, 0.45);
  pillow.position.set(0.12, 0.58, -0.14);
  pillow.rotation.set(-0.22, -0.28, 0.1);
  g.add(seat, back, pillow);

  // Tapered splayed wooden legs
  const legGeo = new THREE.CylinderGeometry(0.028, 0.018, 0.25, 8);
  [
    [-0.32, -0.28, 0.08, -0.08],
    [0.32, -0.28, -0.08, -0.08],
    [-0.32, 0.28, 0.08, 0.08],
    [0.32, 0.28, -0.08, 0.08],
  ].forEach(([lx, lz, rz, rx]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.12, lz);
    leg.rotation.set(rx, 0, rz);
    g.add(leg);
  });
  return g;
}

/**
 * Architectural studio desk (beveled top + modesty apron + 4 tapered legs with brass feet).
 */
function buildDesk(
  w: number,
  d: number,
  h: number,
  topMat: THREE.Material,
  legMat: THREE.Material,
  brassMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.075, d), topMat);
  top.position.y = h - 0.038;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Subtle under-apron frame
  const apron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.065, d - 0.18), legMat);
  apron.position.y = h - 0.1;
  g.add(apron);

  const legH = h - 0.08;
  const legGeo = new THREE.CylinderGeometry(0.034, 0.022, legH, 10);
  const footGeo = new THREE.CylinderGeometry(0.024, 0.026, 0.06, 10);
  const dx = w / 2 - 0.12;
  const dz = d / 2 - 0.12;
  [
    [-dx, -dz],
    [dx, -dz],
    [-dx, dz],
    [dx, dz],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, legH / 2, lz);
    leg.castShadow = true;
    g.add(leg);
    if (brassMat) {
      const foot = new THREE.Mesh(footGeo, brassMat);
      foot.position.set(lx, 0.03, lz);
      g.add(foot);
    }
  });
  return g;
}

/**
 * Modern swivel studio chair (seat + curved backrest + pedestal base).
 */
function buildStudioChair(seatHex: string, metalMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const seatMat = makeMat({ color: seatHex, roughness: 0.72 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 14), metalMat);
  base.position.y = 0.04;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.42, 10), metalMat);
  stem.position.y = 0.25;
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.06, 16), seatMat);
  seat.position.y = 0.47;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.055), seatMat);
  back.position.set(0, 0.68, -0.2);
  back.rotation.x = -0.1;
  back.castShadow = true;
  g.add(base, stem, seat, back);
  return g;
}

/**
 * Framed gallery wall artwork with subtle brass inner fillet.
 */
function buildFramedArtwork(
  texLoader: THREE.TextureLoader,
  renderer: THREE.WebGLRenderer,
  imgUrl: string,
  width: number,
  height: number,
  frameMat: THREE.Material,
  fallbackHex: string
): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, height + 0.16, 0.08), frameMat);
  frame.castShadow = true;
  g.add(frame);

  const matBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.04, height + 0.04),
    makeMat({ color: '#f8f5ee', roughness: 0.85 })
  );
  matBoard.position.z = 0.042;
  g.add(matBoard);

  const artMat = makeMat({ color: fallbackHex, roughness: 0.42, metalness: 0.02 });
  texLoader.load(imgUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    artMat.color.set('#ffffff');
    artMat.map = tex;
    artMat.needsUpdate = true;
  });
  const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.04, height - 0.04), artMat);
  canvasMesh.position.z = 0.046;
  g.add(canvasMesh);
  return g;
}

/**
 * Tall architectural bookcase packed with InstancedMesh colorful books + cornice crown + optional brass ladder.
 */
function buildFullBookcase(
  width: number,
  height: number,
  woodMat: THREE.Material,
  brassMat: THREE.Material,
  seed = 1,
  withLadder = false
): THREE.Group {
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.06), woodMat);
  back.position.set(0, height / 2, -0.22);
  back.castShadow = true;
  g.add(back);

  // Decorative crown cornice & plinth base
  const crown = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.12, 0.58), woodMat);
  crown.position.set(0, height + 0.04, 0.02);
  crown.castShadow = true;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.14, 0.54), woodMat);
  plinth.position.set(0, 0.07, 0.01);
  g.add(crown, plinth);

  [-width / 2 + 0.05, width / 2 - 0.05].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.1, height, 0.5), woodMat);
    side.position.set(sx, height / 2, 0);
    side.castShadow = true;
    g.add(side);
  });

  const rows = 5;
  const rowStep = (height - 0.28) / rows;
  for (let r = 0; r <= rows; r++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.055, 0.48), woodMat);
    plank.position.set(0, 0.14 + r * rowStep, 0);
    plank.receiveShadow = true;
    g.add(plank);
  }

  const cols = Math.max(6, Math.floor((width - 0.25) / 0.14));
  const total = rows * cols;
  const bookGeo = new THREE.BoxGeometry(0.088, 0.34, 0.28);
  const bookMat = makeMat({ color: '#ffffff', roughness: 0.68 });
  const inst = new THREE.InstancedMesh(bookGeo, bookMat, total);
  const colors = [
    new THREE.Color('#135c75'),
    new THREE.Color('#c41e2e'),
    new THREE.Color('#d97706'),
    new THREE.Color('#157a4f'),
    new THREE.Color('#1e3a5f'),
    new THREE.Color('#6d28d9'),
    new THREE.Color('#b45309'),
    new THREE.Color('#0f766e'),
    new THREE.Color('#e11d48'),
  ];
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const yBase = 0.17 + r * rowStep;
    for (let c = 0; c < cols; c++) {
      const hScale = 0.78 + ((r * 7 + c * 3 + seed) % 5) * 0.09;
      const xPos = -width / 2 + 0.18 + c * ((width - 0.36) / Math.max(1, cols - 1));
      dummy.position.set(xPos, yBase + (0.34 * hScale) / 2, 0.04);
      dummy.rotation.set(0, 0, r === 2 && c === Math.floor(cols / 2) ? -0.16 : 0);
      dummy.scale.set(1, hScale, 0.9 + ((c + seed) % 3) * 0.08);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      inst.setColorAt(idx, colors[(r * 5 + c + seed) % colors.length]);
      idx++;
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  inst.castShadow = true;
  g.add(inst);

  // Classic rolling brass library rail & leaning ladder
  if (withLadder) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, width - 0.1, 10), brassMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, height - 0.16, 0.3);
    g.add(rail);

    const ladder = new THREE.Group();
    ladder.position.set(width * 0.22, 0, 0.44);
    ladder.rotation.x = -0.12;
    [-0.18, 0.18].forEach((lx) => {
      const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, height - 0.1, 8), brassMat);
      stile.position.set(lx, (height - 0.1) / 2, 0);
      ladder.add(stile);
    });
    for (let step = 0; step < 6; step++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 8), woodMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, 0.32 + step * 0.4, 0);
      ladder.add(rung);
    }
    g.add(ladder);
  }

  return g;
}

/**
 * Monitor workstation with glowing procedural screen + keyboard & mouse pad.
 */
function buildMonitor(screenTex: THREE.Texture, frameMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 16), frameMat);
  base.position.y = 0.013;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.25, 0.04), frameMat);
  neck.position.set(0, 0.14, -0.02);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.6, 0.045), frameMat);
  bezel.position.set(0, 0.46, 0);
  bezel.castShadow = true;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.54),
    makeMat({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.48,
      roughness: 0.16,
    })
  );
  screen.position.set(0, 0.46, 0.026);
  // Sleek wireless keyboard + mouse
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.14), makeMat({ color: '#e2e8f0', roughness: 0.4 }));
  kb.position.set(-0.04, 0.01, 0.28);
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.035, 6, 8), makeMat({ color: '#cbd5e1', roughness: 0.35 }));
  mouse.rotation.x = Math.PI / 2;
  mouse.position.set(0.28, 0.014, 0.28);
  g.add(base, neck, bezel, screen, kb, mouse);
  return g;
}

/**
 * Architectural pendant chandelier lamp with brass canopy, curved shade & warm glowing filament bulb.
 */
function buildPendantLamp(brassMat: THREE.Material, shadeHex: string): THREE.Group {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.35, 8), brassMat);
  cord.position.y = 0.675;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.12, 12), brassMat);
  collar.position.y = 0.14;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.34, 0.24, 20, 1, true),
    makeMat({ color: shadeHex, roughness: 0.32, metalness: 0.24, side: THREE.DoubleSide })
  );
  shade.position.y = 0.02;
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.014, 8, 22), brassMat);
  innerRim.rotation.x = Math.PI / 2;
  innerRim.position.y = -0.1;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 14, 14),
    makeMat({ color: '#fff8db', emissive: '#ffd66b', emissiveIntensity: 1.35, roughness: 0.15 })
  );
  bulb.position.y = -0.05;
  g.add(cord, collar, shade, innerRim, bulb);
  return g;
}

/**
 * Warm brass wall sconce lantern for architectural hall walls.
 */
function buildWallSconce(brassMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 14), brassMat);
  plate.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 8), brassMat);
  arm.rotation.x = Math.PI / 2;
  arm.position.z = 0.08;
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 14, 12),
    makeMat({ color: '#fff7e0', emissive: '#ffd66b', emissiveIntensity: 1.15, roughness: 0.2 })
  );
  globe.position.set(0, 0.05, 0.15);
  g.add(plate, arm, globe);
  return g;
}

/**
 * Architectural curved brass floor reading lamp.
 */
function buildFloorLamp(brassMat: THREE.Material, shadeHex: string): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 16), brassMat);
  base.position.y = 0.025;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.05, 0),
    new THREE.Vector3(0, 1.55, 0),
    new THREE.Vector3(0, 2.05, 0.24),
    new THREE.Vector3(0, 1.92, 0.56),
  ]);
  const pole = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.022, 8, false), brassMat);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.2, 16, 1, true),
    makeMat({ color: shadeHex, roughness: 0.35, side: THREE.DoubleSide })
  );
  shade.position.set(0, 1.84, 0.56);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 10, 10),
    makeMat({ color: '#fffbeb', emissive: '#ffd66b', emissiveIntensity: 1.25 })
  );
  bulb.position.set(0, 1.78, 0.56);
  g.add(base, pole, shade, bulb);
  return g;
}

/**
 * Builds the entire cozy, richly furnished walkable Grand Infopolis BID Cultural Center!
 */
export function buildKnigogradWorld(
  renderer: THREE.WebGLRenderer,
  save: KnigogradSave
): KnigogradWorldHandles {
  const root = new THREE.Group();
  const floorClickables: THREE.Object3D[] = [];
  const stationClickables: THREE.Object3D[] = [];
  const guideClickables: THREE.Object3D[] = [];
  const archNeonMats: THREE.MeshStandardMaterial[] = [];
  const stations: WorldStation[] = [];
  const colliders: AABB[] = [];
  const npcs: NpcHandle[] = [];

  const texLoader = new THREE.TextureLoader();

  /* ---- Rich Architectural Material Palette ---- */
  const wallCreamMat = makeMat({ color: '#ded5c5', roughness: 0.86, metalness: 0.0 });
  const wallLibMat = makeMat({ color: '#c4d4d9', roughness: 0.85, metalness: 0.0 });
  const brickTex = createBrickWallTexture(renderer, '#223352', '#1b2a45', '#152138');
  const wallHallMat = makeMat({ map: brickTex, roughness: 0.84, metalness: 0.04 });
  const wallTrimMat = makeMat({ color: '#704b2d', roughness: 0.58 });
  const oakMat = makeMat({ color: '#ad7742', roughness: 0.52, metalness: 0.04 });
  const walnutMat = makeMat({ color: '#58361d', roughness: 0.46, metalness: 0.06 });
  const brassMat = makeMat({ color: '#d8a948', roughness: 0.22, metalness: 0.88 });
  const darkMetalMat = makeMat({ color: '#222f42', roughness: 0.28, metalness: 0.76 });
  const whiteStudioMat = makeMat({ color: '#ecf0f7', roughness: 0.4, metalness: 0.04 });
  const tealMat = makeMat({ color: '#135c75', roughness: 0.52, metalness: 0.06 });
  const crimsonMat = makeMat({ color: '#c41e2e', roughness: 0.46, metalness: 0.06 });
  const navyMat = makeMat({ color: '#13294b', roughness: 0.5, metalness: 0.1 });
  const paperMat = makeMat({ color: '#faf6ee', roughness: 0.85 });
  const marbleMat = makeMat({ color: '#f3eee4', roughness: 0.24, metalness: 0.04 });

  const oakFloorTex = createWoodFloorTexture(renderer, '#bc8e5d', '#ae7f4f', 'rgba(72,42,18,0.22)');
  oakFloorTex.repeat.set(7, 5);
  const studioFloorTex = createWoodFloorTexture(renderer, '#cfc9be', '#c2bbb0', 'rgba(19,41,75,0.11)');
  studioFloorTex.repeat.set(3.5, 4);
  const hallFloorTex = createWoodFloorTexture(renderer, '#2b364c', '#232c40', 'rgba(255,214,107,0.11)');
  hallFloorTex.repeat.set(4, 4.5);
  const atriumTileTex = createAtriumTileTexture(renderer);

  const addCollider = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };

  /* ---- 1. GRAND ARCHITECTURAL FLOORS, MUSEUM PLINTH & WOVEN CARPET RUNNERS ---- */
  const plinthUpper = new THREE.Mesh(
    new THREE.BoxGeometry(31.2, 1.05, 20.7),
    makeMat({ color: '#14233b', roughness: 0.62, metalness: 0.16 })
  );
  plinthUpper.position.set(0, -0.82, -0.5);
  plinthUpper.receiveShadow = true;
  root.add(plinthUpper);

  const plinthBrassTrim = new THREE.Mesh(
    new THREE.BoxGeometry(31.42, 0.1, 20.92),
    brassMat
  );
  plinthBrassTrim.position.set(0, -0.32, -0.5);
  root.add(plinthBrassTrim);

  const plinthLower = new THREE.Mesh(
    new THREE.BoxGeometry(32.3, 0.38, 21.8),
    makeMat({ color: '#0c1628', roughness: 0.7, metalness: 0.2 })
  );
  plinthLower.position.set(0, -1.52, -0.5);
  root.add(plinthLower);

  const plinthShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 29),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    })
  );
  plinthShadow.rotation.x = -Math.PI / 2;
  plinthShadow.position.set(0, -1.72, -0.5);
  root.add(plinthShadow);

  // Main warm oak parquet floor slab
  const mainFloor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 19.5),
    makeMat({ map: oakFloorTex, roughness: 0.62, metalness: 0.04 })
  );
  mainFloor.position.set(0, -0.15, -0.5);
  mainFloor.receiveShadow = true;
  root.add(mainFloor);
  floorClickables.push(mainFloor);

  // Central Atrium terrazzo & brass inlay floor panel
  const atriumTile = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.028, 7.8),
    makeMat({
      map: atriumTileTex,
      roughness: 0.42,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  atriumTile.position.set(0, 0.014, 3.2);
  atriumTile.receiveShadow = true;
  root.add(atriumTile);
  floorClickables.push(atriumTile);

  // Zone 2 (Editorial) light Scandinavian wood studio inlay
  const editFloor = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.03, 10.6),
    makeMat({
      map: studioFloorTex,
      roughness: 0.58,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  editFloor.position.set(0, 0.015, -4.3);
  editFloor.receiveShadow = true;
  root.add(editFloor);
  floorClickables.push(editFloor);

  // Zone 3 (Biblionight Hall) dark loft timber floor inlay
  const hallFloor = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 0.03, 13.4),
    makeMat({
      map: hallFloorTex,
      roughness: 0.56,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  hallFloor.position.set(9.6, 0.015, -0.5);
  hallFloor.receiveShadow = true;
  root.add(hallFloor);
  floorClickables.push(hallFloor);

  // Directional woven carpet runners with brass trim strips
  const makeRunner = (x: number, z: number, w: number, d: number, color: string) => {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.024, d),
      makeMat({
        color,
        roughness: 0.88,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    rug.position.set(x, 0.026, z);
    rug.receiveShadow = true;
    root.add(rug);
    floorClickables.push(rug);
  };
  makeRunner(-4.2, 2.2, 5.6, 1.5, '#135c75');
  makeRunner(0, -0.4, 1.8, 4.4, '#c41e2e');
  makeRunner(4.2, 2.2, 5.6, 1.5, '#b45309');

  /* ---- 2. ARCHITECTURAL WALLS WITH PILASTERS, CORNICES, SCONCES & ARCHED SUNLIT WINDOWS ---- */
  const wallH = 4.35;
  const wallCapMat = makeMat({ color: '#f4eee3', roughness: 0.5, metalness: 0.04 });
  const buildWall = (
    x: number,
    z: number,
    w: number,
    d: number,
    mat: THREE.Material = wallCreamMat,
    withCollider = true
  ) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), mat);
    wall.position.set(x, wallH / 2, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    root.add(wall);
    // Warm carved wainscoting dado + chair rail molding
    const dado = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.88, d + 0.05), wallTrimMat);
    dado.position.set(x, 0.44, z);
    root.add(dado);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.09, 0.07, d + 0.09), walnutMat);
    rail.position.set(x, 0.9, z);
    root.add(rail);
    // Crisp architectural cornice cap molding
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.12, d + 0.1), wallCapMat);
    cap.position.set(x, wallH + 0.06, z);
    root.add(cap);
    if (withCollider) addCollider(x, z, w + 0.35, d + 0.35);
    return wall;
  };

  buildWall(-9.8, -6.9, 10.6, 0.34, wallLibMat);
  buildWall(0, -9.8, 9.6, 0.34, wallCreamMat);
  buildWall(9.8, -6.9, 10.6, 0.34, wallHallMat);
  buildWall(-14.9, -0.3, 0.34, 13.6, wallLibMat);
  buildWall(14.9, -0.3, 0.34, 13.6, wallHallMat);
  buildWall(-4.7, -8.35, 0.34, 3.2, wallCreamMat);
  buildWall(4.7, -8.35, 0.34, 3.2, wallCreamMat);

  // Fluted architectural pilasters + glowing brass wall sconces along perimeter walls
  const addPilaster = (x: number, z: number, rotY = 0, withSconce = false) => {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.rotation.y = rotY;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, 0.16), walnutMat);
    shaft.position.y = wallH / 2;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.22), walnutMat);
    base.position.y = 0.16;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.24), brassMat);
    cap.position.y = wallH - 0.06;
    p.add(shaft, base, cap);
    if (withSconce) {
      const sc = buildWallSconce(brassMat);
      sc.position.set(0, 2.65, 0.09);
      p.add(sc);
    }
    root.add(p);
  };
  addPilaster(-14.7, -6.7, 0, false);
  addPilaster(-9.8, -6.7, 0, true);
  addPilaster(-4.85, -6.7, 0, false);
  addPilaster(-4.5, -9.6, 0, true);
  addPilaster(4.5, -9.6, 0, true);
  addPilaster(5.1, -6.7, 0, true);
  addPilaster(14.65, -6.7, 0, false);
  addPilaster(-14.7, 4.2, Math.PI / 2, true);
  addPilaster(14.7, 4.2, -Math.PI / 2, true);

  // Exposed warm timber cutaway ceiling beams along the back roofs (never obstructs camera!)
  [-11.8, -7.8].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 3.4), walnutMat);
    beam.position.set(bx, wallH - 0.06, -5.2);
    root.add(beam);
  });
  [-2.8, 2.8].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 3.2), walnutMat);
    beam.position.set(bx, wallH - 0.06, -8.2);
    root.add(beam);
  });

  // Sunlit Arched Window Texture + Volumetric Sunbeam Light Shafts
  const windowCanvas = document.createElement('canvas');
  windowCanvas.width = 256;
  windowCanvas.height = 320;
  const wCtx = windowCanvas.getContext('2d')!;
  const skyGrad = wCtx.createLinearGradient(0, 0, 0, 320);
  skyGrad.addColorStop(0, '#6bb2ea');
  skyGrad.addColorStop(0.58, '#c7e6fb');
  skyGrad.addColorStop(1, '#f7e5c4');
  wCtx.fillStyle = skyGrad;
  wCtx.fillRect(0, 0, 256, 320);
  wCtx.fillStyle = '#4e8860';
  wCtx.beginPath();
  wCtx.arc(46, 285, 62, 0, Math.PI * 2);
  wCtx.arc(138, 295, 74, 0, Math.PI * 2);
  wCtx.arc(220, 280, 58, 0, Math.PI * 2);
  wCtx.fill();
  wCtx.fillStyle = 'rgba(255, 252, 230, 0.34)';
  wCtx.beginPath();
  wCtx.moveTo(0, 35);
  wCtx.lineTo(148, 0);
  wCtx.lineTo(256, 195);
  wCtx.lineTo(95, 320);
  wCtx.closePath();
  wCtx.fill();
  const windowSkyTex = new THREE.CanvasTexture(windowCanvas);
  windowSkyTex.colorSpace = THREE.SRGBColorSpace;

  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: '#fff6d4',
    transparent: true,
    opacity: 0.075,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const addWindow = (x: number, y: number, z: number, w: number, h: number, rotY = 0, withSunbeam = true) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.22, 0.14), walnutMat);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.38, 0.11, 0.3), walnutMat);
    sill.position.set(0, -h / 2 - 0.08, 0.1);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      makeMat({
        map: windowSkyTex,
        emissiveMap: windowSkyTex,
        emissive: new THREE.Color('#fff5d9'),
        emissiveIntensity: 0.38,
        roughness: 0.14,
      })
    );
    glass.position.z = 0.078;

    // Arched decorative crown above window
    const crownArch = new THREE.Mesh(new THREE.TorusGeometry(w * 0.5, 0.06, 8, 20, Math.PI), walnutMat);
    crownArch.position.set(0, h / 2 + 0.05, 0.05);

    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.065, h, 0.05), walnutMat);
    vBar.position.z = 0.1;
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.065, 0.05), walnutMat);
    hBar.position.set(0, 0.18, 0.1);

    // Tiny potted sill herb for lived-in warmth
    const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.12, 10), crimsonMat);
    miniPot.position.set(w * 0.3, -h / 2 + 0.04, 0.16);
    const miniLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), makeMat({ color: '#2d6a4f', roughness: 0.7 }));
    miniLeaf.position.set(w * 0.3, -h / 2 + 0.14, 0.16);

    wg.add(frame, sill, glass, crownArch, vBar, hBar, miniPot, miniLeaf);

    if (withSunbeam) {
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.85, 2.9), sunbeamMat);
      shaft.position.set(0, -1.05, 1.05);
      shaft.rotation.x = -0.62;
      wg.add(shaft);
    }

    root.add(wg);
  };
  addWindow(-12.2, 2.38, -6.7, 1.9, 2.15, 0, true);
  addWindow(-7.2, 2.38, -6.7, 1.9, 2.15, 0, false);
  addWindow(-2.25, 2.42, -9.6, 2.0, 2.15, 0, true);
  addWindow(2.25, 2.42, -9.6, 2.0, 2.15, 0, true);
  addWindow(-14.7, 2.38, 1.8, 2.0, 2.15, Math.PI / 2, true);

  /* ---- 3. THREE GRAND ARCHITECTURAL ARCHWAYS WITH CURVED MOULDINGS & SCONCES ---- */
  const buildZoneArch = (
    x: number,
    z: number,
    rotY: number,
    kicker: string,
    title: string,
    accentHex: string,
    accentMat: THREE.Material,
    neonHex: string
  ) => {
    const arch = new THREE.Group();
    arch.position.set(x, 0, z);
    arch.rotation.y = rotY;

    const neonMat = makeMat({
      color: neonHex,
      emissive: neonHex,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    });
    archNeonMats.push(neonMat);

    [-2.05, 2.05].forEach((px) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.48), walnutMat);
      plinth.position.set(px, 0.19, 0);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.3, 14), walnutMat);
      col.position.set(px, 2.0, 0);
      col.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.48), brassMat);
      cap.position.set(px, 3.68, 0);
      const neonColStrip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.1, 0.045), neonMat);
      neonColStrip.position.set(px > 0 ? px - 0.19 : px + 0.19, 1.98, 0.18);
      const sc = buildWallSconce(brassMat);
      sc.position.set(px, 2.35, 0.2);
      arch.add(plinth, col, cap, neonColStrip, sc);
    });

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.36, 0.44), accentMat);
    lintel.position.set(0, 3.88, 0);
    lintel.castShadow = true;
    const brassStrip = new THREE.Mesh(new THREE.BoxGeometry(4.78, 0.06, 0.48), brassMat);
    brassStrip.position.set(0, 3.7, 0);
    const neonTopStrip = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.045, 0.05), neonMat);
    neonTopStrip.position.set(0, 4.08, 0.21);
    arch.add(lintel, brassStrip, neonTopStrip);

    const plaqueTex = createPlaqueTexture(renderer, {
      bg: accentHex,
      border: '#ffd66b',
      kicker,
      title,
      width: 560,
      height: 132,
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.84, 0.12), [
      brassMat,
      brassMat,
      brassMat,
      brassMat,
      makeMat({ map: plaqueTex, roughness: 0.32 }),
      makeMat({ map: plaqueTex, roughness: 0.32 }),
    ]);
    sign.position.set(0, 3.92, 0.25);
    arch.add(sign);
    root.add(arch);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    [-2.05, 2.05].forEach((px) => {
      const wx = x + px * cos;
      const wz = z - px * sin;
      addCollider(wx, wz, 0.56, 0.56);
    });
  };

  buildZoneArch(-4.75, 2.2, Math.PI / 2, 'ПРОФ-ТРЕК 01 · БИД', 'БИБЛИОТЕКА', '#135c75', tealMat, '#38bdf8');
  buildZoneArch(0, -1.65, 0, 'ПРОФ-ТРЕК 02 · ИЗДАТЕЛЬСТВО', 'РЕДАКЦИЯ', '#c41e2e', crimsonMat, '#d946ef');
  buildZoneArch(4.75, 2.2, -Math.PI / 2, 'ПРОФ-ТРЕК 03 · КРЕАТИВ', 'БИБЛИОНОЧЬ', '#13294b', navyMat, '#34d399');

  /* ---- CRISP HIGH-RES BRANDED MASCOT STICKER DISPLAYS (WALL LIGHTBOXES & FLOOR STANDEES!) ---- */
  const loadSharpStickerMat = (stickerUrl: string) => {
    const tex = texLoader.load(stickerUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return makeMat({
      map: tex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.38,
      metalness: 0.02,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: tex,
      emissiveIntensity: 0.14,
      side: THREE.DoubleSide,
    });
  };

  /** Illuminated gallery wall display for crisp die-cut mascot stickers */
  const addStickerWallDisplay = (
    x: number,
    y: number,
    z: number,
    rotY: number,
    pw: number,
    ph: number,
    stickerUrl: string,
    accentHex: string
  ) => {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    pg.rotation.y = rotY;
    const outerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(pw + 0.16, ph + 0.16, 0.07),
      makeMat({ color: accentHex, roughness: 0.42, metalness: 0.12 })
    );
    outerFrame.castShadow = true;
    const brassTrim = new THREE.Mesh(
      new THREE.BoxGeometry(pw + 0.06, ph + 0.06, 0.078),
      brassMat
    );
    const backing = new THREE.Mesh(
      new THREE.PlaneGeometry(pw, ph),
      makeMat({ color: '#fdfbf7', roughness: 0.65 })
    );
    backing.position.z = 0.042;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.08, ph - 0.08), loadSharpStickerMat(stickerUrl));
    art.position.z = 0.048;
    pg.add(outerFrame, brassTrim, backing, art);
    root.add(pg);
  };

  /** Free-standing architectural museum standee for die-cut transparent mascots */
  const addMascotStandee = (
    x: number,
    z: number,
    rotY: number,
    w: number,
    h: number,
    stickerUrl: string,
    withCol = true
  ) => {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.44, w * 0.48, 0.12, 20), walnutMat);
    plinth.position.y = 0.06;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    const brassRim = new THREE.Mesh(new THREE.TorusGeometry(w * 0.44, 0.018, 8, 22), brassMat);
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.y = 0.12;

    const cutout = new THREE.Mesh(new THREE.PlaneGeometry(w, h), loadSharpStickerMat(stickerUrl));
    cutout.position.set(0, 0.12 + h / 2, 0);
    sg.add(plinth, brassRim, cutout);
    root.add(sg);
    if (withCol) addCollider(x, z, w * 0.72, 0.55);
  };

  // Grand Atrium Wide Department Banner floating cleanly atop the Central Archway!
  const grandBannerGroup = new THREE.Group();
  grandBannerGroup.position.set(0, 4.78, -1.42);
  const grandBannerMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.9),
    loadSharpStickerMat(STICKERS.bannerBid)
  );
  grandBannerGroup.add(grandBannerMesh);
  root.add(grandBannerGroup);

  // Atrium Mascot Standees greeting visitors cleanly on the front corners (clear of desk & arches!)
  addMascotStandee(-4.05, 5.65, 0.42, 1.24, 1.24, STICKERS.heroBid, true);
  addMascotStandee(3.85, 6.45, -0.45, 1.38, 1.05, STICKERS.teamIdea, true);

  // Hall 1 (Библиотека) — 3 crisp high-res mascot gallery displays (flush with walls, clear of shelves)
  addStickerWallDisplay(-6.35, 2.55, -6.62, 0, 1.22, 1.22, STICKERS.inResource, '#135c75');
  addStickerWallDisplay(-14.62, 2.55, 4.4, Math.PI / 2, 1.22, 1.22, STICKERS.systematize, '#135c75');
  addStickerWallDisplay(-14.62, 2.55, -2.5, Math.PI / 2, 1.2, 1.2, STICKERS.gost, '#0f766e');

  // Hall 2 (Редакция) — 3 crisp high-res mascot gallery displays (clear of center artwork & desks)
  addStickerWallDisplay(-4.42, 2.48, -7.65, Math.PI / 2, 1.18, 1.18, STICKERS.sourceCheck, '#c41e2e');
  addStickerWallDisplay(4.42, 2.48, -7.65, -Math.PI / 2, 1.18, 1.18, STICKERS.noFormat, '#c41e2e');
  addStickerWallDisplay(-2.65, 2.48, -9.52, 0, 1.12, 1.12, STICKERS.editing, '#13294b');

  // Hall 3 (Библионочь) — 3 crisp high-res mascot gallery displays
  addStickerWallDisplay(12.2, 2.65, -6.62, 0, 1.2, 1.32, STICKERS.ideasFull, '#c41e2e');
  addStickerWallDisplay(14.62, 2.55, 3.6, -Math.PI / 2, 1.24, 1.24, STICKERS.content, '#0284c7');
  addStickerWallDisplay(14.62, 2.55, -0.35, -Math.PI / 2, 1.38, 1.04, STICKERS.vibe, '#13294b');

  /* ---- 4. CENTRAL ATRIUM (GRAND FOYER WITH VELVET BENCH, SCULPTURAL TREE & RECEPTION) ---- */
  // Circular velvet-cushioned oak lounge bench with brass trim & glowing under-strip
  const benchBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 0.34, 28), walnutMat);
  benchBase.position.set(0, 0.17, 2.1);
  benchBase.castShadow = true;
  benchBase.receiveShadow = true;
  const benchCushion = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.24, 12, 28),
    makeMat({ color: '#1b4965', roughness: 0.84 })
  );
  benchCushion.rotation.x = Math.PI / 2;
  benchCushion.scale.set(1, 1, 0.45);
  benchCushion.position.set(0, 0.39, 2.1);
  const benchRingBrass = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.025, 8, 28), brassMat);
  benchRingBrass.rotation.x = Math.PI / 2;
  benchRingBrass.position.set(0, 0.04, 2.1);
  root.add(benchBase, benchCushion, benchRingBrass);

  const centerTree = buildIndoorPlant(1.42, '#13294b', true);
  centerTree.position.set(0, 0.38, 2.1);
  root.add(centerTree);
  addCollider(0, 2.1, 2.4, 2.4);

  // Neon synchronization: concentric cyan & violet floor rings + rotating holographic 3D book
  const atriumNeonCyan = new THREE.Mesh(
    new THREE.TorusGeometry(1.56, 0.028, 10, 48),
    makeMat({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.4, roughness: 0.2 })
  );
  atriumNeonCyan.rotation.x = Math.PI / 2;
  atriumNeonCyan.position.set(0, 0.032, 2.1);
  const atriumNeonViolet = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.022, 10, 48),
    makeMat({ color: '#a855f7', emissive: '#a855f7', emissiveIntensity: 1.25, roughness: 0.2 })
  );
  atriumNeonViolet.rotation.x = Math.PI / 2;
  atriumNeonViolet.position.set(0, 0.028, 2.1);
  root.add(atriumNeonCyan, atriumNeonViolet);

  const holoBookGroup = new THREE.Group();
  holoBookGroup.position.set(0, 3.55, 2.1);
  const holoPageMat = makeMat({
    color: '#38bdf8',
    emissive: '#38bdf8',
    emissiveIntensity: 1.15,
    transparent: true,
    opacity: 0.72,
    roughness: 0.15,
    side: THREE.DoubleSide,
  });
  const holoLeftPage = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.56), holoPageMat);
  holoLeftPage.position.set(-0.2, 0.05, 0);
  holoLeftPage.rotation.z = -0.34;
  const holoRightPage = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.56), holoPageMat);
  holoRightPage.position.set(0.2, 0.05, 0);
  holoRightPage.rotation.z = 0.34;
  const holoSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.04, 0.58),
    makeMat({ color: '#d946ef', emissive: '#d946ef', emissiveIntensity: 1.3 })
  );
  const holoRingMat = makeMat({
    color: '#7dd3fc',
    emissive: '#38bdf8',
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const holoOrbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.016, 8, 36), holoRingMat);
  holoOrbitRing.rotation.x = Math.PI / 2.3;
  holoBookGroup.add(holoLeftPage, holoRightPage, holoSpine, holoOrbitRing);
  root.add(holoBookGroup);

  // Interactive 3D BIDik Guide Stand in the Central Foyer (cleanly spaced right of center bench)
  const bidikGuideGroup = new THREE.Group();
  bidikGuideGroup.position.set(2.05, 0, 2.65);
  bidikGuideGroup.rotation.y = -0.35;
  const bidikBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.64, 0.16, 28),
    makeMat({ color: '#101b45', roughness: 0.35, metalness: 0.35 })
  );
  bidikBase.position.y = 0.08;
  bidikBase.castShadow = true;
  const bidikRingMat = makeMat({
    color: '#38bdf8',
    emissive: '#38bdf8',
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const bidikNeonRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.028, 10, 36), bidikRingMat);
  bidikNeonRing.rotation.x = Math.PI / 2;
  bidikNeonRing.position.y = 0.04;
  const bidikFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 1.54, 0.06),
    makeMat({ color: '#18245c', emissive: '#4f46e5', emissiveIntensity: 0.35, roughness: 0.3 })
  );
  bidikFrame.position.y = 0.94;
  bidikFrame.castShadow = true;
  const bidikTex = texLoader.load(mascotImage);
  bidikTex.colorSpace = THREE.SRGBColorSpace;
  bidikTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const bidikCard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 1.44),
    makeMat({
      map: bidikTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: bidikTex,
      emissiveIntensity: 0.22,
      roughness: 0.35,
    })
  );
  bidikCard.position.set(0, 0.94, 0.036);
  const bidikHeader = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.26, 0.08),
    makeMat({
      map: createPlaqueTexture(renderer, {
        bg: '#101b45',
        border: '#38bdf8',
        kicker: 'НАЖМИ НА МЕНЯ',
        title: 'ГИД БИДИК',
        width: 320,
        height: 84,
      }),
      roughness: 0.28,
    })
  );
  bidikHeader.position.set(0, 1.88, 0.02);
  const bidikHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 2.05, 0.7),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  bidikHitbox.position.y = 1.02;
  bidikHitbox.userData.isBidikGuide = true;
  bidikGuideGroup.add(bidikBase, bidikNeonRing, bidikFrame, bidikCard, bidikHeader, bidikHitbox);
  root.add(bidikGuideGroup);
  guideClickables.push(bidikHitbox);
  addCollider(2.05, 2.65, 0.9, 0.65);

  // Architectural Reception Desk with marble countertop & slatted wood apron
  const welcomeDesk = new THREE.Group();
  welcomeDesk.position.set(-2.45, 0, 5.4);
  welcomeDesk.rotation.y = 0.28;
  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.84, 0.78), walnutMat);
  deskBody.position.y = 0.42;
  deskBody.castShadow = true;
  deskBody.receiveShadow = true;
  const deskCounter = new THREE.Mesh(
    new THREE.BoxGeometry(2.12, 0.08, 0.88),
    makeMat({ color: '#dfc8a8', roughness: 0.52 })
  );
  deskCounter.position.y = 0.86;
  deskCounter.castShadow = true;
  welcomeDesk.add(deskBody, deskCounter);
  // Decorative vertical brass slats across reception front
  for (let s = -4; s <= 4; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.74, 0.03), brassMat);
    slat.position.set(s * 0.21, 0.42, 0.4);
    welcomeDesk.add(slat);
  }
  root.add(welcomeDesk);
  addCollider(-2.45, 5.4, 2.15, 0.98);

  const welcomePlaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 0.45, 0.06),
    makeMat({
      map: createPlaqueTexture(renderer, {
        bg: '#13294b',
        border: '#ffd66b',
        kicker: 'БГИИК · КАФЕДРА БИД',
        title: 'ИНФОПОЛИС БИД',
        width: 440,
        height: 120,
      }),
      roughness: 0.32,
    })
  );
  welcomePlaque.position.set(-2.36, 0.56, 5.82);
  welcomePlaque.rotation.y = 0.28;
  root.add(welcomePlaque);

  // Friendly Atrium Mentor NPC waving warmly near welcome desk
  const mentorAtrium = buildCharacter({
    jacketHex: '#135c75',
    pantsHex: '#1e293b',
    hairHex: '#4a2c18',
    accentHex: '#ffd66b',
    hairStyle: 'bob',
    glasses: true,
    scarf: true,
    smile: 'happy',
    scale: 1.03,
  });
  mentorAtrium.root.position.set(-2.15, 0, 4.42);
  mentorAtrium.root.rotation.y = 0.28;
  root.add(mentorAtrium.root);
  npcs.push({
    root: mentorAtrium.root,
    leftArm: mentorAtrium.leftArm,
    rightArm: mentorAtrium.rightArm,
    head: mentorAtrium.headGroup,
    phase: 0,
    mode: 'work',
  });

  // Cozy Atrium Reading Corner (sculpted armchair + marble side table, well clear of arch & Bidik)
  const atriumChair = buildCozyArmchair('#1b6d8a', oakMat);
  atriumChair.position.set(2.45, 0, 5.45);
  atriumChair.rotation.y = -0.58;
  root.add(atriumChair);
  addCollider(2.45, 5.45, 1.0, 1.0);

  const sideTable = new THREE.Group();
  sideTable.position.set(3.35, 0, 5.55);
  const stTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 18), marbleMat);
  stTop.position.y = 0.52;
  const stLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.5, 10), brassMat);
  stLeg.position.y = 0.25;
  const stBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 14), brassMat);
  stBase.position.y = 0.015;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.09, 10), crimsonMat);
  cup.position.set(0.1, 0.59, 0.05);
  sideTable.add(stTop, stLeg, stBase, cup);
  root.add(sideTable);

  // Hanging warm pendant chandelier lamps across Atrium & Wings (raised so they don't block archway signs)
  [
    [0, 4.55, 2.45, '#13294b'],
    [-9.5, 4.25, -1.5, '#135c75'],
    [-9.5, 4.25, 3.0, '#135c75'],
    [0, 4.25, -5.6, '#c41e2e'],
    [9.6, 4.25, 2.5, '#d97706'],
  ].forEach(([lx, ly, lz, col]) => {
    const p = buildPendantLamp(brassMat, col as string);
    p.position.set(lx as number, ly as number, lz as number);
    root.add(p);
  });

  /* ---- Helper to register one of the 12 interactive stations ---- */
  const registerStation = (opts: {
    workshop: WorkshopId;
    taskIdx: number;
    pos: THREE.Vector3;
    standPos: THREE.Vector3;
    hitSize: [number, number, number];
    labelY: number;
    ringRadius?: number;
  }) => {
    const ws = WORKSHOPS[opts.workshop - 1];
    const task = ws.tasks[opts.taskIdx];
    const roomName =
      opts.workshop === 1 ? 'Библиотека' : opts.workshop === 2 ? 'Редакция' : 'Библионочь';
    const accentHex =
      opts.workshop === 1 ? '#135c75' : opts.workshop === 2 ? '#c41e2e' : '#d97706';

    const ringMat = makeMat({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.15,
      transparent: true,
      opacity: 0.44,
    });
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry((opts.ringRadius ?? 0.62) - 0.075, opts.ringRadius ?? 0.62, 32),
      ringMat
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(opts.standPos.x, 0.045, opts.standPos.z);
    root.add(ringMesh);

    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(opts.pos.x, opts.labelY - 0.55, opts.pos.z);
    beaconGroup.visible = false;
    const beaconMat = makeMat({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.3,
    });
    const beaconCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), beaconMat);
    beaconGroup.add(beaconCore);
    root.add(beaconGroup);

    const done =
      (opts.workshop === 1 ? save.w1 : opts.workshop === 2 ? save.w2 : save.w3)[opts.taskIdx]
        ?.completed ?? false;

    const labelSprite = createFloatingLabelSprite(
      opts.taskIdx + 1,
      task.title,
      accentHex,
      done
    );
    labelSprite.position.set(opts.pos.x, opts.labelY + 0.15, opts.pos.z);
    labelSprite.visible = false;
    root.add(labelSprite);

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(opts.hitSize[0], opts.hitSize[1], opts.hitSize[2]),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(opts.pos.x, opts.hitSize[1] / 2, opts.pos.z);
    const stId = `w${opts.workshop}-${opts.taskIdx}`;
    hitMesh.userData = { stationId: stId };
    root.add(hitMesh);
    stationClickables.push(hitMesh);

    stations.push({
      id: stId,
      workshop: opts.workshop,
      taskIdx: opts.taskIdx,
      title: task.title,
      subtitle: task.shortDesc,
      roomName,
      accentHex,
      pos: opts.pos.clone(),
      standPos: opts.standPos.clone(),
      interactRadius: 2.35,
      ringMesh,
      ringMat,
      beaconGroup,
      beaconCore,
      beaconMat,
      labelSprite,
      labelBaseY: opts.labelY,
      hitMesh,
    });
  };

  /* =========================================================================
   * ZONE 1 (WEST WING): БИБЛИОТЕКА И ИНФОРМАЦИОННЫЙ ЦЕНТР
   * ========================================================================= */
  const libWallCase1 = buildFullBookcase(2.8, 2.95, walnutMat, brassMat, 11, true);
  libWallCase1.position.set(-14.4, 0, -4.4);
  libWallCase1.rotation.y = Math.PI / 2;
  root.add(libWallCase1);
  addCollider(-14.4, -4.4, 0.72, 2.9);

  const libWallCase2 = buildFullBookcase(2.8, 2.95, walnutMat, brassMat, 23, false);
  libWallCase2.position.set(-14.4, 0, -1.2);
  libWallCase2.rotation.y = Math.PI / 2;
  root.add(libWallCase2);
  addCollider(-14.4, -1.2, 0.72, 2.9);

  // Woven geometric Library reading rug
  const libRugTex = createRugTexture(renderer, '#195d75', '#d4a345', '#7dd3fc');
  const libRug = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.025, 4.4),
    makeMat({ map: libRugTex, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  libRug.position.set(-9.8, 0.025, 0.8);
  libRug.receiveShadow = true;
  root.add(libRug);
  floorClickables.push(libRug);

  // Cozy reading lounge in South-West corner (armchair + floor lamp + coffee table)
  const libChair1 = buildCozyArmchair('#c9722c', oakMat);
  libChair1.position.set(-13.35, 0, 4.55);
  libChair1.rotation.y = 0.72;
  root.add(libChair1);
  addCollider(-13.35, 4.55, 1.0, 1.0);

  const libLamp = buildFloorLamp(brassMat, '#135c75');
  libLamp.position.set(-14.0, 0, 3.6);
  libLamp.rotation.y = 0.9;
  root.add(libLamp);

  const libCoffeeTbl = new THREE.Group();
  libCoffeeTbl.position.set(-12.2, 0, 4.75);
  const lcTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 20), marbleMat);
  lcTop.position.y = 0.44;
  lcTop.castShadow = true;
  const lcLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.42, 12), walnutMat);
  lcLeg.position.y = 0.21;
  const lcBook = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.34), crimsonMat);
  lcBook.position.set(-0.08, 0.485, 0.04);
  lcBook.rotation.y = 0.3;
  libCoffeeTbl.add(lcTop, lcLeg, lcBook);
  root.add(libCoffeeTbl);
  addCollider(-12.2, 4.75, 0.95, 0.95);

  const libPlant = buildIndoorPlant(1.18, '#135c75', true);
  libPlant.position.set(-5.65, 0, -5.85);
  root.add(libPlant);
  addCollider(-5.65, -5.85, 0.9, 0.9);

  // Library Mentor NPC (stylish bun + glasses + warm teal cardigan)
  const npcLib = buildCharacter({
    jacketHex: '#0f766e',
    pantsHex: '#334155',
    hairHex: '#7c4418',
    accentHex: '#7dd3fc',
    hairStyle: 'bun',
    glasses: true,
    smile: 'gentle',
  });
  npcLib.root.position.set(-6.3, 0, -0.3);
  npcLib.root.rotation.y = -Math.PI / 2;
  root.add(npcLib.root);
  npcs.push({ root: npcLib.root, rightArm: npcLib.rightArm, head: npcLib.headGroup, phase: 1.5 });

  // Station W1-0: Electronic Catalog Terminal
  const w1Desk0 = new THREE.Group();
  w1Desk0.position.set(-8.0, 0, 3.8);
  w1Desk0.add(buildDesk(2.15, 1.05, 0.82, oakMat, darkMetalMat, brassMat));
  const w1CatTex = createScreenCanvasTexture(renderer, 'catalog');
  const w1Mon = buildMonitor(w1CatTex, darkMetalMat);
  w1Mon.position.set(-0.22, 0.82, -0.18);
  w1Desk0.add(w1Mon);
  const w1Stack1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.42), tealMat);
  w1Stack1.position.set(0.65, 0.855, 0.05);
  const w1Stack2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.38), crimsonMat);
  w1Stack2.position.set(0.66, 0.92, 0.04);
  w1Stack2.rotation.y = 0.18;
  const w1Chair = buildStudioChair('#135c75', darkMetalMat);
  w1Chair.position.set(-0.15, 0, 0.72);
  w1Chair.rotation.y = Math.PI;
  w1Desk0.add(w1Stack1, w1Stack2, w1Chair);
  root.add(w1Desk0);
  addCollider(-8.0, 3.8, 2.25, 1.25);

  registerStation({
    workshop: 1,
    taskIdx: 0,
    pos: new THREE.Vector3(-8.0, 0, 3.8),
    standPos: new THREE.Vector3(-8.0, 0, 2.3),
    hitSize: [2.3, 1.8, 1.4],
    labelY: 2.35,
  });

  // Station W1-1: Systematic BBK Bookshelf Aisle with rolling brass ladder
  const bbkShelf = buildFullBookcase(2.85, 2.7, walnutMat, brassMat, 42, true);
  bbkShelf.position.set(-12.2, 0, -5.65);
  const bbkHeader = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.35, 0.08),
    makeMat({
      map: createPlaqueTexture(renderer, {
        bg: '#13294b',
        border: '#7dd3fc',
        title: 'ББК 85.15 · 26.8',
        width: 400,
        height: 84,
      }),
      roughness: 0.32,
    })
  );
  bbkHeader.position.set(0, 2.94, 0.2);
  bbkShelf.add(bbkHeader);
  root.add(bbkShelf);
  addCollider(-12.2, -5.65, 2.95, 0.85);

  registerStation({
    workshop: 1,
    taskIdx: 1,
    pos: new THREE.Vector3(-12.2, 0, -5.65),
    standPos: new THREE.Vector3(-12.2, 0, -4.15),
    hitSize: [3.0, 2.95, 1.15],
    labelY: 3.45,
  });

  // Station W1-2: Cataloger Verification Desk (banker green lamp + wooden card drawers + open folio)
  const w1CatDesk = new THREE.Group();
  w1CatDesk.position.set(-12.2, 0, 1.3);
  w1CatDesk.rotation.y = Math.PI / 2;
  w1CatDesk.add(buildDesk(2.05, 1.0, 0.82, oakMat, walnutMat, brassMat));
  const openLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.44), paperMat);
  openLeft.position.set(-0.18, 0.85, 0.06);
  openLeft.rotation.z = 0.08;
  const openRight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.44), paperMat);
  openRight.position.set(0.16, 0.85, 0.06);
  openRight.rotation.z = -0.08;
  const cardCab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.34), walnutMat);
  cardCab.position.set(0.64, 0.98, -0.08);
  // Brass card drawer handles
  [-0.1, 0.1].forEach((dx) => {
    [-0.07, 0.07].forEach((dy) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.02), brassMat);
      handle.position.set(0.64 + dx, 0.98 + dy, 0.1);
      w1CatDesk.add(handle);
    });
  });
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.16, 16),
    makeMat({ color: '#157a4f', emissive: '#157a4f', emissiveIntensity: 0.45, roughness: 0.22 })
  );
  lampShade.position.set(-0.62, 1.24, -0.2);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.42, 8), brassMat);
  lampStem.position.set(-0.62, 1.03, -0.2);
  w1CatDesk.add(openLeft, openRight, cardCab, lampStem, lampShade);
  root.add(w1CatDesk);
  addCollider(-12.2, 1.3, 1.25, 2.15);

  registerStation({
    workshop: 1,
    taskIdx: 2,
    pos: new THREE.Vector3(-12.2, 0, 1.3),
    standPos: new THREE.Vector3(-10.7, 0, 1.3),
    hitSize: [1.4, 1.7, 2.2],
    labelY: 2.35,
  });

  // Station W1-3: Illuminated Ocean Virtual Exhibition Pavilion (glass display plinth + mini bathyscaphe!)
  const w1Exh = new THREE.Group();
  w1Exh.position.set(-7.6, 0, -5.2);
  const exhPed = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.88, 1.1), navyMat);
  exhPed.position.y = 0.44;
  exhPed.castShadow = true;
  const exhTrim = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.06, 1.16), brassMat);
  exhTrim.position.y = 0.88;
  w1Exh.add(exhPed, exhTrim);

  const exhPanel = buildFramedArtwork(
    texLoader,
    renderer,
    MEDIA.oceanLife,
    2.4,
    1.45,
    brassMat,
    '#0e3a59'
  );
  exhPanel.position.set(0, 1.66, -0.24);
  exhPanel.rotation.x = -0.08;
  w1Exh.add(exhPanel);

  // Miniature museum bathyscaphe sculpture inside glowing glass dome on exhibition counter
  const subHull = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11, 0.22, 8, 12),
    makeMat({ color: '#eab308', roughness: 0.3, metalness: 0.35 })
  );
  subHull.rotation.z = Math.PI / 2;
  subHull.position.set(-0.75, 1.08, 0.22);
  const subPort = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    makeMat({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.8, roughness: 0.15 })
  );
  subPort.position.set(-0.75, 1.09, 0.31);
  const glassDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.38, 18),
    makeMat({ color: '#bae6fd', transparent: true, opacity: 0.24, roughness: 0.1, depthWrite: false })
  );
  glassDome.position.set(-0.75, 1.1, 0.22);
  w1Exh.add(subHull, subPort, glassDome);

  const w1ExhLight = new THREE.PointLight('#38bdf8', 0.95, 6.0, 2);
  w1ExhLight.position.set(0, 2.45, 0.85);
  w1Exh.add(w1ExhLight);
  root.add(w1Exh);
  addCollider(-7.6, -5.2, 2.95, 1.25);

  registerStation({
    workshop: 1,
    taskIdx: 3,
    pos: new THREE.Vector3(-7.6, 0, -5.2),
    standPos: new THREE.Vector3(-7.6, 0, -3.65),
    hitSize: [3.0, 2.5, 1.4],
    labelY: 3.15,
  });

  /* =========================================================================
   * ZONE 2 (NORTH WING): ИЗДАТЕЛЬСТВО И РЕДАКЦИЯ ЖУРНАЛА «КУЛЬТУРА»
   * ========================================================================= */
  // Editorial Pin-Up Moodboard with oak slats + magazine spread artwork
  const slatPanel = new THREE.Group();
  slatPanel.position.set(0, 1.85, -9.6);
  for (let i = -7; i <= 7; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.4, 0.04), oakMat);
    slat.position.set(i * 0.16, 0, 0);
    slatPanel.add(slat);
  }
  root.add(slatPanel);

  const editArt1 = buildFramedArtwork(
    texLoader,
    renderer,
    MEDIA.studioPrint,
    1.85,
    1.28,
    crimsonMat,
    '#c41e2e'
  );
  editArt1.position.set(0, 1.98, -9.53);
  root.add(editArt1);

  // Editorial woven runner rug in warm cream & crimson
  const editRugTex = createRugTexture(renderer, '#e8dfd1', '#c41e2e', '#13294b');
  const editRug = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.024, 5.4),
    makeMat({ map: editRugTex, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  editRug.position.set(0, 0.028, -5.3);
  editRug.receiveShadow = true;
  root.add(editRug);
  floorClickables.push(editRug);

  const editPlant = buildIndoorPlant(1.12, '#c41e2e', true);
  editPlant.position.set(-3.9, 0, -9.0);
  root.add(editPlant);
  addCollider(-3.9, -9.0, 0.9, 0.9);

  const editPlant2 = buildIndoorPlant(1.04, '#13294b', false);
  editPlant2.position.set(3.9, 0, -9.0);
  root.add(editPlant2);
  addCollider(3.9, -9.0, 0.9, 0.9);

  // Editorial Chief Mentor NPC (stylish burgundy blazer, wavy hair, glasses)
  const npcEdit = buildCharacter({
    jacketHex: '#b91c2c',
    pantsHex: '#1e293b',
    hairHex: '#27201c',
    accentHex: '#ffd66b',
    hairStyle: 'wavy',
    glasses: true,
    scarf: true,
    smile: 'happy',
  });
  npcEdit.root.position.set(0, 0, -8.35);
  root.add(npcEdit.root);
  npcs.push({ root: npcEdit.root, rightArm: npcEdit.rightArm, head: npcEdit.headGroup, phase: 2.9 });

  // Station W2-0: Editorial Pitch & Planning Conference Table
  const w2Plan = new THREE.Group();
  w2Plan.position.set(-2.9, 0, -3.7);
  w2Plan.add(buildDesk(2.1, 1.18, 0.82, whiteStudioMat, darkMetalMat, brassMat));
  ['#c41e2e', '#135c75', '#d97706', '#475569'].forEach((col, i) => {
    const folder = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.42), makeMat({ color: col, roughness: 0.55 }));
    folder.position.set(-0.56 + i * 0.36, 0.84, 0.05);
    folder.rotation.y = (i - 1.5) * 0.14;
    w2Plan.add(folder);
  });
  // Coffee mug + studio notebook on planning table
  const planMug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.095, 10), navyMat);
  planMug.position.set(0.75, 0.87, -0.32);
  const planChair = buildStudioChair('#c41e2e', darkMetalMat);
  planChair.position.set(-0.5, 0, -0.82);
  w2Plan.add(planMug, planChair);
  root.add(w2Plan);
  addCollider(-2.9, -3.7, 2.25, 1.3);

  registerStation({
    workshop: 2,
    taskIdx: 0,
    pos: new THREE.Vector3(-2.9, 0, -3.7),
    standPos: new THREE.Vector3(-1.1, 0, -3.7),
    hitSize: [2.25, 1.6, 1.3],
    labelY: 2.2,
  });

  // Station W2-1: Modular Grid Page Layout Light Table (UPDATED TO MATCH NEW TASK 2!)
  const w2Edit = new THREE.Group();
  w2Edit.position.set(-2.8, 0, -6.9);
  w2Edit.add(buildDesk(2.1, 1.08, 0.82, whiteStudioMat, darkMetalMat, brassMat));
  // Illuminated architectural slanted light-table displaying 4x5 modular grid layout!
  const lightBoxFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.78), darkMetalMat);
  lightBoxFrame.position.set(-0.18, 0.88, 0.02);
  lightBoxFrame.rotation.x = 0.14;
  const gridTex = createScreenCanvasTexture(renderer, 'layout');
  const lightBoxScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.68),
    makeMat({
      map: gridTex,
      emissiveMap: gridTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.45,
      roughness: 0.2,
    })
  );
  lightBoxScreen.position.set(-0.18, 0.922, 0.026);
  lightBoxScreen.rotation.x = -Math.PI / 2 + 0.14;
  // Brass T-square ruler + color Pantone blocks next to light table
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.62), brassMat);
  ruler.position.set(0.62, 0.835, 0.04);
  ruler.rotation.y = 0.12;
  const swatch1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.26), crimsonMat);
  swatch1.position.set(0.76, 0.84, -0.24);
  swatch1.rotation.y = -0.25;
  const swatch2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.26), tealMat);
  swatch2.position.set(0.78, 0.88, -0.22);
  swatch2.rotation.y = 0.1;
  w2Edit.add(lightBoxFrame, lightBoxScreen, ruler, swatch1, swatch2);
  root.add(w2Edit);
  addCollider(-2.8, -6.9, 2.25, 1.2);

  registerStation({
    workshop: 2,
    taskIdx: 1,
    pos: new THREE.Vector3(-2.8, 0, -6.9),
    standPos: new THREE.Vector3(-1.1, 0, -6.9),
    hitSize: [2.2, 1.75, 1.2],
    labelY: 2.35,
  });

  // Station W2-2: Cover Design Studio Desk (Wide Display + Graphics Tablet)
  const w2Layout = new THREE.Group();
  w2Layout.position.set(2.8, 0, -6.9);
  w2Layout.add(buildDesk(2.15, 1.08, 0.82, whiteStudioMat, darkMetalMat, brassMat));
  const layoutMagTex = createScreenCanvasTexture(renderer, 'magazine', save.magazineHeadline);
  const layoutMon = buildMonitor(layoutMagTex, darkMetalMat);
  layoutMon.position.set(-0.1, 0.82, -0.15);
  layoutMon.rotation.y = -0.28;
  const drawTab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.28), darkMetalMat);
  drawTab.position.set(0.56, 0.835, 0.16);
  drawTab.rotation.y = -0.2;
  w2Layout.add(layoutMon, drawTab);
  root.add(w2Layout);
  addCollider(2.8, -6.9, 2.25, 1.2);

  registerStation({
    workshop: 2,
    taskIdx: 2,
    pos: new THREE.Vector3(2.8, 0, -6.9),
    standPos: new THREE.Vector3(1.1, 0, -6.9),
    hitSize: [2.25, 1.85, 1.25],
    labelY: 2.45,
  });

  // Station W2-3: Pre-Print Proofing & Animated Offset Magazine Printing Press
  const w2Press = new THREE.Group();
  w2Press.position.set(2.9, 0, -3.7);
  w2Press.add(buildDesk(2.25, 1.18, 0.82, oakMat, darkMetalMat, brassMat));
  const pressBody = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.5, 0.74), darkMetalMat);
  pressBody.position.set(0.45, 1.07, -0.06);
  pressBody.castShadow = true;
  const pressHood = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.58), crimsonMat);
  pressHood.position.set(0.45, 1.38, -0.08);
  const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.72, 18), brassMat);
  roller.rotation.z = Math.PI / 2;
  roller.position.set(0.45, 1.24, 0.17);
  const roller2 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.72, 14), brassMat);
  roller2.rotation.z = Math.PI / 2;
  roller2.position.set(0.05, 1.06, 0.17);

  const conveyorTray = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.66), walnutMat);
  conveyorTray.position.set(-0.22, 0.84, 0.06);
  const w2PressLedMat = makeMat({
    color: '#4ade80',
    emissive: '#22c55e',
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const pressLed = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 12), w2PressLedMat);
  pressLed.position.set(0.84, 1.4, 0.22);
  w2Press.add(pressBody, pressHood, roller, roller2, conveyorTray, pressLed);

  const magTex = createScreenCanvasTexture(renderer, 'magazine', save.magazineHeadline);
  const magCoverMat = makeMat({ map: magTex, roughness: 0.34 });

  const w2PrintingSheets: THREE.Mesh[] = [];
  for (let s = 0; s < 2; s++) {
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.016, 0.56),
      [paperMat, paperMat, magCoverMat, paperMat, paperMat, paperMat]
    );
    sheet.position.set(0.28 - s * 0.35, 1.02, 0.08);
    sheet.castShadow = true;
    w2Press.add(sheet);
    w2PrintingSheets.push(sheet);
  }

  const w2MagStack = new THREE.Group();
  w2MagStack.position.set(-0.56, 0.85, 0.08);
  for (let m = 0; m < 6; m++) {
    const issue = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.04, 0.62),
      m === 5
        ? [paperMat, paperMat, magCoverMat, paperMat, paperMat, paperMat]
        : paperMat
    );
    issue.position.set(0, 0.02 + m * 0.042, 0);
    issue.rotation.y = (m % 2 === 0 ? 1 : -1) * 0.05;
    issue.castShadow = true;
    w2MagStack.add(issue);
  }
  w2Press.add(w2MagStack);
  root.add(w2Press);
  addCollider(2.9, -3.7, 2.3, 1.25);

  // Active charming co-workers across the 3 halls (each with distinct hairstyle & accessories!)
  const workerLayout = buildCharacter({
    jacketHex: '#1e3a5f',
    pantsHex: '#334155',
    hairHex: '#5c3a21',
    accentHex: '#ffd66b',
    hairStyle: 'ponytail',
    glasses: true,
    smile: 'focused',
    scale: 0.98,
  });
  workerLayout.root.position.set(2.85, 0, -7.78);
  workerLayout.root.rotation.y = 0;
  root.add(workerLayout.root);
  npcs.push({
    root: workerLayout.root,
    leftArm: workerLayout.leftArm,
    rightArm: workerLayout.rightArm,
    head: workerLayout.headGroup,
    phase: 0.8,
    mode: 'work',
  });

  const workerPress = buildCharacter({
    jacketHex: '#991b1b',
    pantsHex: '#1e293b',
    hairHex: '#27272a',
    accentHex: '#ffd66b',
    hairStyle: 'quiff',
    smile: 'focused',
    scale: 0.98,
  });
  workerPress.root.position.set(3.4, 0, -4.65);
  workerPress.root.rotation.y = -0.25;
  root.add(workerPress.root);
  npcs.push({
    root: workerPress.root,
    leftArm: workerPress.leftArm,
    rightArm: workerPress.rightArm,
    head: workerPress.headGroup,
    phase: 2.1,
    mode: 'work',
  });

  const workerCatalog = buildCharacter({
    jacketHex: '#135c75',
    pantsHex: '#1e293b',
    hairHex: '#3b2416',
    accentHex: '#38bdf8',
    hairStyle: 'bob',
    glasses: true,
    smile: 'gentle',
    scale: 0.98,
  });
  workerCatalog.root.position.set(-13.1, 0, 1.3);
  workerCatalog.root.rotation.y = Math.PI / 2;
  root.add(workerCatalog.root);
  npcs.push({
    root: workerCatalog.root,
    leftArm: workerCatalog.leftArm,
    rightArm: workerCatalog.rightArm,
    head: workerCatalog.headGroup,
    phase: 3.4,
    mode: 'work',
  });

  const workerSmm = buildCharacter({
    jacketHex: '#4f46e5',
    pantsHex: '#1e293b',
    hairHex: '#8a5022',
    accentHex: '#f43f5e',
    hairStyle: 'ponytail',
    headphones: true,
    smile: 'happy',
    scale: 0.98,
  });
  workerSmm.root.position.set(8.2, 0, 5.02);
  workerSmm.root.rotation.y = Math.PI;
  root.add(workerSmm.root);
  npcs.push({
    root: workerSmm.root,
    leftArm: workerSmm.leftArm,
    rightArm: workerSmm.rightArm,
    head: workerSmm.headGroup,
    phase: 4.8,
    mode: 'work',
  });

  registerStation({
    workshop: 2,
    taskIdx: 3,
    pos: new THREE.Vector3(2.9, 0, -3.7),
    standPos: new THREE.Vector3(1.1, 0, -3.7),
    hitSize: [2.25, 1.75, 1.3],
    labelY: 2.35,
  });

  /* =========================================================================
   * ZONE 3 (EAST WING): ЗАЛ «БИБЛИОНОЧИ» И КРЕАТИВНЫЙ МЕНЕДЖМЕНТ
   * ========================================================================= */
  // Rich woven festival loft carpet in deep crimson & gold
  const hallRugTex = createRugTexture(renderer, '#3b1d36', '#ffd66b', '#f43f5e');
  const hallRug = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.024, 4.6),
    makeMat({ map: hallRugTex, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  hallRug.position.set(10.8, 0.025, 0.6);
  hallRug.receiveShadow = true;
  root.add(hallRug);
  floorClickables.push(hallRug);

  // Draped overhead Edison festoon string lights (3 graceful catenary lines!)
  const w3FairyMats: THREE.MeshStandardMaterial[] = [];
  [-3.2, -0.3, 2.5].forEach((zLine, row) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(5.2, 3.92, zLine),
      new THREE.Vector3(9.8, 3.36, zLine),
      new THREE.Vector3(14.4, 3.92, zLine),
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.016, 6, false), darkMetalMat);
    root.add(cable);
    for (let i = 1; i <= 7; i++) {
      const pt = curve.getPoint(i / 8);
      const bMat = makeMat({
        color: '#fff6d6',
        emissive: (i + row) % 2 === 0 ? '#ffd66b' : '#f43f5e',
        emissiveIntensity: 1.05,
        roughness: 0.18,
      });
      w3FairyMats.push(bMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), bMat);
      bulb.position.copy(pt);
      bulb.position.y -= 0.09;
      root.add(bulb);
    }
  });

  // Glowing Illuminated Neon Photozone Arch + Bookcrossing Kiosk on East wall
  const photoArch = new THREE.Group();
  photoArch.position.set(14.1, 0, 1.4);
  photoArch.rotation.y = -Math.PI / 2;
  const archTop = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.09, 12, 24, Math.PI),
    crimsonMat
  );
  archTop.position.y = 1.15;
  const neonTube = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.028, 10, 24, Math.PI),
    makeMat({ color: '#fffbeb', emissive: '#ffd66b', emissiveIntensity: 1.45, roughness: 0.15 })
  );
  neonTube.position.set(0, 1.15, 0.04);
  [-0.95, 0.95].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.15, 12), crimsonMat);
    leg.position.set(px, 0.575, 0);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 12), brassMat);
    foot.position.set(px, 0.04, 0);
    photoArch.add(leg, foot);
  });
  photoArch.add(archTop, neonTube);
  root.add(photoArch);
  addCollider(14.1, 1.4, 0.75, 2.15);

  const hallArt = buildFramedArtwork(
    texLoader,
    renderer,
    MEDIA.sceneSmmFestival,
    2.2,
    1.5,
    brassMat,
    '#13294b'
  );
  hallArt.position.set(14.68, 2.38, -2.5);
  hallArt.rotation.y = -Math.PI / 2;
  root.add(hallArt);

  // Creative Manager Mentor NPC (stylish mustard blazer, headphones, warm smile)
  const npcFest = buildCharacter({
    jacketHex: '#d97706',
    pantsHex: '#13294b',
    hairHex: '#27272a',
    accentHex: '#f43f5e',
    hairStyle: 'quiff',
    headphones: true,
    smile: 'happy',
  });
  npcFest.root.position.set(6.5, 0, -0.4);
  npcFest.root.rotation.y = Math.PI / 2;
  root.add(npcFest.root);
  npcs.push({ root: npcFest.root, rightArm: npcFest.rightArm, head: npcFest.headGroup, phase: 4.1 });

  // Station W3-0: Festival Poster Lightbox & Concept Board
  const w3Poster = new THREE.Group();
  w3Poster.position.set(7.2, 0, -5.3);
  const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.36, 0.78), navyMat);
  pBase.position.y = 0.18;
  const pTrim = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.05, 0.84), brassMat);
  pTrim.position.y = 0.36;
  const pFrame = buildFramedArtwork(
    texLoader,
    renderer,
    MEDIA.sceneFestivalStage,
    1.58,
    1.98,
    brassMat,
    '#13294b'
  );
  pFrame.position.set(0, 1.48, 0);
  w3Poster.add(pBase, pTrim, pFrame);
  root.add(w3Poster);
  addCollider(7.2, -5.3, 1.9, 0.92);

  registerStation({
    workshop: 3,
    taskIdx: 0,
    pos: new THREE.Vector3(7.2, 0, -5.3),
    standPos: new THREE.Vector3(7.2, 0, -3.75),
    hitSize: [2.0, 2.6, 1.1],
    labelY: 3.1,
  });

  // Station W3-1: Main Biblionight Stage (Stepped deck + velvet drapes + truss + mic stand + speakers)
  const w3Stage = new THREE.Group();
  w3Stage.position.set(11.6, 0, -4.9);
  const sDeck = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.42, 2.35), walnutMat);
  sDeck.position.y = 0.21;
  sDeck.castShadow = true;
  sDeck.receiveShadow = true;
  const sStep = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 0.36), oakMat);
  sStep.position.set(0, 0.1, 1.32);
  const sEdgeLight = new THREE.Mesh(
    new THREE.BoxGeometry(4.32, 0.04, 0.04),
    makeMat({ color: '#ffd66b', emissive: '#ffd66b', emissiveIntensity: 1.2 })
  );
  sEdgeLight.position.set(0, 0.41, 1.18);
  w3Stage.add(sDeck, sStep, sEdgeLight);

  // Velvet burgundy side curtains framing the stage LED screen
  const curtainMat = makeMat({ color: '#881337', roughness: 0.86 });
  [-1.95, 1.95].forEach((cx) => {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.25, 12), curtainMat);
    drape.position.set(cx, 1.54, -0.92);
    w3Stage.add(drape);
  });

  const sBannerTex = createScreenCanvasTexture(renderer, 'festival', save.festivalName);
  const sBanner = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.65, 0.12), [
    brassMat,
    brassMat,
    brassMat,
    brassMat,
    makeMat({
      map: sBannerTex,
      emissiveMap: sBannerTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.44,
      roughness: 0.28,
    }),
    navyMat,
  ]);
  sBanner.position.set(0, 1.44, -0.96);
  w3Stage.add(sBanner);

  const podium = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.96, 0.44), navyMat);
  podium.position.set(-0.35, 0.9, 0.25);
  podium.castShadow = true;
  const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.26, 8), brassMat);
  micPole.position.set(-0.35, 1.48, 0.32);
  const micCap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), darkMetalMat);
  micCap.position.set(-0.35, 1.62, 0.34);
  w3Stage.add(podium, micPole, micCap);

  [-1.72, 1.72].forEach((sx) => {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.88, 0.42), darkMetalMat);
    spk.position.set(sx, 0.86, -0.42);
    const woofer = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.02, 8, 16),
      brassMat
    );
    woofer.position.set(sx, 0.72, -0.2);
    w3Stage.add(spk, woofer);
  });

  const w3StageLight = new THREE.PointLight('#ffd66b', 1.2, 8.0, 2);
  w3StageLight.position.set(0, 2.65, 0.75);
  w3Stage.add(w3StageLight);
  root.add(w3Stage);
  addCollider(11.6, -4.9, 4.35, 2.5);

  registerStation({
    workshop: 3,
    taskIdx: 1,
    pos: new THREE.Vector3(11.6, 0, -4.9),
    standPos: new THREE.Vector3(11.6, 0, -2.85),
    hitSize: [4.3, 2.5, 2.4],
    labelY: 3.15,
  });

  // Station W3-2: SMM Media Studio Desk + Glowing Ring Light + Softbox + Clapperboard
  const w3Smm = new THREE.Group();
  w3Smm.position.set(8.2, 0, 4.1);
  w3Smm.add(buildDesk(1.95, 1.0, 0.82, whiteStudioMat, darkMetalMat, brassMat));
  const smmScreenTex = createScreenCanvasTexture(renderer, 'smm');
  const smmMon = buildMonitor(smmScreenTex, darkMetalMat);
  smmMon.position.set(-0.22, 0.82, -0.14);
  const smmKbGroup = new THREE.Group();
  smmKbGroup.position.set(-0.22, 0.82, 0.14);
  const smmKbBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.02, 0.16),
    makeMat({ color: '#13294b', roughness: 0.45 })
  );
  smmKbBody.position.y = 0.01;
  const smmKbKeys = new THREE.Mesh(
    new THREE.BoxGeometry(0.41, 0.01, 0.12),
    makeMat({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.4, roughness: 0.4 })
  );
  smmKbKeys.position.y = 0.022;
  const smmPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.008, 0.18),
    makeMat({ color: '#0f172a', roughness: 0.7 })
  );
  smmPad.position.set(0.38, 0.004, 0.01);
  const smmMouse = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.028, 0.035, 6, 8),
    makeMat({ color: '#c41e2e', roughness: 0.35 })
  );
  smmMouse.rotation.x = Math.PI / 2;
  smmMouse.scale.set(1, 1, 0.65);
  smmMouse.position.set(0.38, 0.02, 0.01);
  smmKbGroup.add(smmKbBody, smmKbKeys, smmPad, smmMouse);
  const clapper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.03), darkMetalMat);
  clapper.position.set(0.55, 0.93, 0.16);
  clapper.rotation.y = -0.35;
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 1.55, 8), darkMetalMat);
  tripod.position.set(0.88, 0.78, 0.12);
  const smmRingMat = makeMat({
    color: '#ffffff',
    emissive: '#ffd66b',
    emissiveIntensity: 0.6,
    roughness: 0.18,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.034, 12, 26), smmRingMat);
  ring.position.set(0.88, 1.72, 0.12);
  w3Smm.add(smmMon, smmKbGroup, clapper, tripod, ring);
  root.add(w3Smm);
  addCollider(8.2, 4.1, 2.25, 1.2);

  registerStation({
    workshop: 3,
    taskIdx: 2,
    pos: new THREE.Vector3(8.2, 0, 4.1),
    standPos: new THREE.Vector3(8.2, 0, 2.55),
    hitSize: [2.4, 2.1, 1.3],
    labelY: 2.55,
  });

  // Station W3-3: Community Quiz Lounge Table + Cozy Velvet Armchair + Colorful Pouf
  const w3Lounge = new THREE.Group();
  w3Lounge.position.set(12.3, 0, 3.6);
  const rTop = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.075, 26), oakMat);
  rTop.position.y = 0.76;
  rTop.castShadow = true;
  const rTrim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.02, 8, 26), brassMat);
  rTrim.rotation.x = Math.PI / 2;
  rTrim.position.y = 0.76;
  const rLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.74, 14), darkMetalMat);
  rLeg.position.y = 0.37;
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.04), darkMetalMat);
  tablet.position.set(0, 0.94, 0);
  tablet.rotation.x = -0.25;
  const tScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.22),
    makeMat({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.7, roughness: 0.18 })
  );
  tScreen.position.set(0, 0.94, 0.025);
  tScreen.rotation.x = -0.25;
  // Soft round velvet floor pouf on opposite side of quiz table
  const pouf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.36, 0.36, 18),
    makeMat({ color: '#c41e2e', roughness: 0.88 })
  );
  pouf.position.set(-0.2, 0.18, 1.12);
  pouf.castShadow = true;
  w3Lounge.add(rTop, rTrim, rLeg, tablet, tScreen, pouf);

  const lChair = buildCozyArmchair('#d97706', oakMat);
  lChair.position.set(1.2, 0, 0.2);
  lChair.rotation.y = -Math.PI / 2;
  w3Lounge.add(lChair);
  root.add(w3Lounge);
  addCollider(12.3, 3.6, 2.35, 1.95);

  registerStation({
    workshop: 3,
    taskIdx: 3,
    pos: new THREE.Vector3(12.3, 0, 3.6),
    standPos: new THREE.Vector3(10.85, 0, 2.55),
    hitSize: [2.2, 1.6, 2.0],
    labelY: 2.25,
  });

  /* ---- 4B. EXTRA ARCHITECTURAL & ATMOSPHERIC DECOR (GLOBE, FLOOR LAMP, MOODBOARD, LANTERNS, SUNBEAMS) ---- */
  // 1) Vintage Library Globe on turned oak stand in Library front-left corner
  const globeGroup = new THREE.Group();
  globeGroup.position.set(-13.8, 0, 5.2);
  const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16), oakMat);
  gBase.position.y = 0.04;
  const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.72, 12), oakMat);
  gStem.position.y = 0.42;
  const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 10, 28), brassMat);
  gRing.position.y = 1.02;
  gRing.rotation.z = 0.35;
  const gSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 20, 16),
    makeMat({ color: '#0284c7', roughness: 0.32, metalness: 0.12 })
  );
  gSphere.position.y = 1.02;
  gSphere.castShadow = true;
  // Stylized continent patches on the globe
  const landMat = makeMat({ color: '#34d399', roughness: 0.65 });
  [
    [0.14, 0.08, 0.25],
    [-0.18, 0.12, 0.21],
    [0.05, -0.14, -0.26],
  ].forEach(([lx, ly, lz]) => {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), landMat);
    patch.scale.set(1.2, 0.8, 0.5);
    patch.position.set(lx, 1.02 + ly, lz);
    globeGroup.add(patch);
  });
  globeGroup.add(gBase, gStem, gRing, gSphere);
  root.add(globeGroup);

  // 2) Warm Brass Floor Lamp + Book Stack in Atrium front-left corner
  const floorLamp = new THREE.Group();
  floorLamp.position.set(-3.8, 0, 5.2);
  const flBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.06, 18), brassMat);
  flBase.position.y = 0.03;
  const flPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 2.05, 10), brassMat);
  flPole.position.y = 1.06;
  const flShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.36, 0.36, 20, 1, true),
    makeMat({
      color: '#fef3c7',
      emissive: '#fbbf24',
      emissiveIntensity: 0.72,
      roughness: 0.4,
      side: THREE.DoubleSide,
    })
  );
  flShade.position.y = 2.08;
  const flTopCap = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), brassMat);
  flTopCap.rotation.x = -Math.PI / 2;
  flTopCap.position.y = 2.26;
  floorLamp.add(flBase, flPole, flShade, flTopCap);
  // Decorative book stack beside the lamp
  [
    { y: 0.06, col: '#0ea5e9', rot: 0.12 },
    { y: 0.15, col: '#f472b6', rot: -0.18 },
    { y: 0.24, col: '#fbbf24', rot: 0.05 },
  ].forEach((b) => {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.085, 0.24),
      makeMat({ color: b.col, roughness: 0.6 })
    );
    bk.position.set(0.38, b.y, 0.12);
    bk.rotation.y = b.rot;
    bk.castShadow = true;
    floorLamp.add(bk);
  });
  root.add(floorLamp);

  // 3) Editorial Moodboard Easel in Workshop 2 back-right corner
  const easelGroup = new THREE.Group();
  easelGroup.position.set(4.05, 0, -6.25);
  easelGroup.rotation.y = -0.52;
  [
    [-0.28, 1.0, 0.18, 0.14, 0.12],
    [0.28, 1.0, 0.18, 0.14, -0.12],
    [0, 1.0, -0.26, -0.22, 0],
  ].forEach(([lx, ly, lz, rx, rz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.08, 8), oakMat);
    leg.position.set(lx, ly, lz);
    leg.rotation.set(rx, 0, rz);
    easelGroup.add(leg);
  });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.05), oakMat);
  board.position.set(0, 1.45, 0.05);
  board.rotation.x = -0.1;
  const cork = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 0.74),
    makeMat({ color: '#e2e8f0', roughness: 0.8 })
  );
  cork.position.set(0, 0, 0.028);
  board.add(cork);
  [
    [-0.26, 0.16, '#38bdf8'],
    [0.24, 0.16, '#f472b6'],
    [-0.26, -0.16, '#a78bfa'],
    [0.24, -0.16, '#34d399'],
  ].forEach(([cx, cy, col], idx) => {
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.38, 0.24),
      makeMat({ color: col as string, emissive: col as string, emissiveIntensity: 0.18, roughness: 0.45 })
    );
    card.position.set(cx as number, cy as number, 0.032);
    card.rotation.z = idx % 2 === 0 ? 0.04 : -0.05;
    board.add(card);
  });
  easelGroup.add(board);
  root.add(easelGroup);

  // 4) Floating Glowing Festival Lanterns in Biblionoch Hall (Workshop 3)
  [
    [8.2, 3.85, -2.6, '#38bdf8'],
    [10.8, 4.05, -0.8, '#f472b6'],
    [12.8, 3.75, -2.2, '#a78bfa'],
    [9.4, 3.95, 1.6, '#fbbf24'],
    [12.2, 3.9, 1.8, '#34d399'],
  ].forEach(([lx, ly, lz, col]) => {
    const lantern = new THREE.Group();
    lantern.position.set(lx as number, ly as number, lz as number);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6), darkMetalMat);
    cord.position.y = 0.5;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 12),
      makeMat({
        color: col as string,
        emissive: col as string,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.88,
        roughness: 0.2,
      })
    );
    lantern.add(cord, orb);
    root.add(lantern);
  });

  // 5) Soft Volumetric Sunbeams filtering from high atrium windows
  const hallBeamMat = new THREE.MeshBasicMaterial({
    color: '#fff7ed',
    transparent: true,
    opacity: 0.038,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  [
    [-10.2, 2.7, -1.0, 0.18],
    [0.0, 2.7, 0.5, -0.14],
    [10.2, 2.7, -0.5, 0.16],
  ].forEach(([bx, by, bz, rotZ]) => {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.2, 5.6, 18, 1, true), hallBeamMat);
    beam.position.set(bx, by, bz);
    beam.rotation.z = rotZ;
    root.add(beam);
  });

  /* ---- 5. GLOWING GOLDEN GUIDE DOTS ON FLOOR ---- */
  const guideDots: THREE.Mesh[] = [];
  const dotGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16);
  const dotMat = makeMat({
    color: '#ffd66b',
    emissive: '#ffb703',
    emissiveIntensity: 0.95,
    roughness: 0.25,
    transparent: true,
    opacity: 0.92,
  });
  for (let i = 0; i < 10; i++) {
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.set(0, 0.04, 0);
    dot.visible = false;
    root.add(dot);
    guideDots.push(dot);
  }

  /* ---- 6. PLAYABLE 3D STUDENT AVATAR (Customizable jacket, backpack, hair & accessories!) ---- */
  const makePlayerMesh = (cfg: PlayerAvatarConfig) => createPlayerAvatarMesh(cfg);
  const player = makePlayerMesh(save.avatar ?? DEFAULT_AVATAR);
  player.root.position.set(0, 0, 5.4);
  player.root.rotation.y = Math.PI;
  root.add(player.root);

  const setPlayerAvatar = (cfg: PlayerAvatarConfig) => {
    const prevPos = player.root.position.clone();
    const prevRotY = player.root.rotation.y;
    root.remove(player.root);
    const next = makePlayerMesh(cfg);
    next.root.position.copy(prevPos);
    next.root.rotation.y = prevRotY;
    root.add(next.root);
    player.root = next.root;
    player.bodyGroup = next.bodyGroup;
    player.leftLeg = next.leftLeg;
    player.rightLeg = next.rightLeg;
    player.leftArm = next.leftArm;
    player.rightArm = next.rightArm;
    player.headGroup = next.headGroup;
  };

  /* ---- 7. LIVE DIORAMA EVENT 3D PROPS, ACTORS & CELEBRATION PARTICLES ---- */
  const eventClickables: THREE.Object3D[] = [];
  const eventRings = {} as Record<DioramaEventId, THREE.MeshStandardMaterial>;

  // 7A. Lost Reader NPC + Flying Book near BBK Shelf
  const readerNpc = buildCharacter({
    jacketHex: '#0284c7',
    pantsHex: '#1e293b',
    hairHex: '#6b4226',
    accentHex: '#ffd66b',
    hairStyle: 'ponytail',
    hasBackpack: true,
    smile: 'gentle',
    scale: 0.96,
  });
  readerNpc.root.position.set(-11.15, 0, -4.35);
  readerNpc.root.rotation.y = Math.PI * 0.88;
  root.add(readerNpc.root);

  const flyingBook = new THREE.Group();
  const flyCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.34, 0.07),
    makeMat({ color: '#c41e2e', emissive: '#c41e2e', emissiveIntensity: 0.4, roughness: 0.42 })
  );
  const flySpine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.076), brassMat);
  flySpine.position.x = -0.11;
  const flyPages = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.31, 0.058), paperMat);
  flyPages.position.x = 0.025;
  flyingBook.add(flyCover, flySpine, flyPages);
  flyingBook.position.set(-11.75, 1.65, -5.28);
  root.add(flyingBook);

  // Stylish Dark-Slate Laptop for Atrium Mentor on Reception Desk (facing the mentor!)
  const receptionLaptop = new THREE.Group();
  receptionLaptop.position.set(0.08, 0.01, -0.06);
  receptionLaptop.rotation.y = Math.PI;
  const lapBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.024, 0.32),
    makeMat({ color: '#334155', roughness: 0.35, metalness: 0.65 })
  );
  lapBase.position.y = 0.012;
  const lapKeys = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.008, 0.2),
    makeMat({ color: '#0f172a', roughness: 0.5 })
  );
  lapKeys.position.set(0, 0.026, 0.03);
  const lapLid = new THREE.Group();
  lapLid.position.set(0, 0.024, -0.15);
  lapLid.rotation.x = -0.24;
  const lapBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.28, 0.018),
    makeMat({ color: '#1e293b', roughness: 0.32, metalness: 0.68 })
  );
  lapBack.position.set(0, 0.14, 0);
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.24),
    makeMat({
      color: '#0ea5e9',
      emissive: '#38bdf8',
      emissiveIntensity: 0.9,
      roughness: 0.2,
    })
  );
  lapScreen.position.set(0, 0.14, 0.011);
  lapLid.add(lapBack, lapScreen);
  receptionLaptop.add(lapBase, lapKeys, lapLid);

  // 7B. Rare 1898 Antique Folio on right side of Reception Desk (no white box!)
  const rarePedestalGroup = new THREE.Group();
  rarePedestalGroup.position.set(-2.35, 0.9, 5.4);
  rarePedestalGroup.rotation.y = 0.28;
  rarePedestalGroup.add(receptionLaptop);

  const rareArchivalBoxLid = new THREE.Group();

  const rareFolioMesh = new THREE.Group();
  const rareBookBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.065, 0.36),
    makeMat({ color: '#5c2c16', roughness: 0.58, metalness: 0.08 })
  );
  const rareClasp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.05), brassMat);
  rareClasp.position.set(0, 0.01, 0.02);
  rareFolioMesh.add(rareBookBody, rareClasp);
  rareFolioMesh.position.set(-0.55, 0.035, 0.12);
  rareFolioMesh.rotation.y = 0.16;

  const rareSpotLight = new THREE.PointLight('#ffd66b', 0.35, 4.2, 2);
  rareSpotLight.position.set(0.25, 0.95, 0.25);

  rarePedestalGroup.add(rareFolioMesh, rareSpotLight);
  root.add(rarePedestalGroup);

  // 7C. Crooked Jammed Magazine Sheet on Printing Press
  const pressJammedSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.02, 0.58),
    makeMat({ color: '#fff7ed', emissive: '#ef4444', emissiveIntensity: 0.35, roughness: 0.5 })
  );
  pressJammedSheet.position.set(3.22, 1.34, -3.54);
  pressJammedSheet.rotation.set(0.35, 0.22, -0.38);
  root.add(pressJammedSheet);

  // 7D. Biblionight Overhead Stage Spotlight Rig + Light Beam + 3 Charming Festival Guests
  const stageRig = new THREE.Group();
  stageRig.position.set(11.6, 3.4, -3.85);
  const rigBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.3, 10), darkMetalMat);
  rigBar.rotation.z = Math.PI / 2;
  stageRig.add(rigBar);
  const stageLampMat = makeMat({
    color: '#ffd66b',
    emissive: '#ef4444',
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  [-0.95, 0, 0.95].forEach((lx) => {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.28, 12), darkMetalMat);
    can.position.set(lx, -0.14, 0);
    can.rotation.x = 0.32;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), stageLampMat);
    lens.position.set(lx, -0.27, 0.06);
    lens.rotation.x = Math.PI / 2 + 0.32;
    stageRig.add(can, lens);
  });
  const stageBeamMat = new THREE.MeshBasicMaterial({
    color: '#ffd66b',
    transparent: true,
    opacity: 0.04,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const stageBeam = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.1, 20, 1, true), stageBeamMat);
  stageBeam.position.set(0, -1.65, -0.55);
  stageBeam.rotation.x = -0.22;
  stageBeam.renderOrder = 3;
  stageRig.add(stageBeam);
  root.add(stageRig);

  const stageGuests: PlayerAvatarHandle[] = [];
  const guestSpecs: { x: number; z: number; jacket: string; hair: string; style: HairStyle; rotY: number }[] = [
    { x: 10.35, z: -2.15, jacket: '#e11d48', hair: '#27272a', style: 'bob', rotY: Math.PI * 0.92 },
    { x: 11.65, z: -1.85, jacket: '#0284c7', hair: '#713f12', style: 'quiff', rotY: Math.PI },
    { x: 12.85, z: -2.25, jacket: '#7c3aed', hair: '#3b2416', style: 'bun', rotY: -Math.PI * 0.92 },
  ];
  guestSpecs.forEach((gs) => {
    const g = buildCharacter({
      jacketHex: gs.jacket,
      pantsHex: '#1e293b',
      hairHex: gs.hair,
      accentHex: '#ffd66b',
      hairStyle: gs.style,
      smile: 'happy',
      scale: 0.92,
    });
    g.root.position.set(gs.x, 0, gs.z);
    g.root.rotation.y = gs.rotY;
    root.add(g.root);
    stageGuests.push(g);
  });

  // 7E. Floating SMM Reaction Stars above SMM Desk
  const smmStars: THREE.Mesh[] = [];
  const starGeo = new THREE.OctahedronGeometry(0.11, 0);
  const starColors = ['#f43f5e', '#ffd66b', '#38bdf8', '#a855f7', '#fb7185', '#4ade80'];
  for (let i = 0; i < 6; i++) {
    const sm = new THREE.Mesh(
      starGeo,
      makeMat({
        color: starColors[i],
        emissive: starColors[i],
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    );
    sm.position.set(8.2 + (i - 2.5) * 0.26, 1.5, 4.1);
    sm.visible = false;
    root.add(sm);
    smmStars.push(sm);
  }

  // 7F. Floating Glowing Ocean Bubbles above Exhibition Pavilion
  const oceanBubbles: THREE.Mesh[] = [];
  const bubbleGeo = new THREE.SphereGeometry(0.08, 12, 12);
  const bubbleMat = makeMat({
    color: '#7dd3fc',
    emissive: '#38bdf8',
    emissiveIntensity: 0.95,
    transparent: true,
    opacity: 0.72,
    roughness: 0.15,
  });
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    b.position.set(-7.6 + (i - 3.5) * 0.3, 1.1, -5.0);
    b.visible = false;
    root.add(b);
    oceanBubbles.push(b);
  }

  // 7G. Event rings handles (kept hidden in unified 12-station diorama)
  const eventRingGeo = new THREE.RingGeometry(0.46, 0.62, 28);
  for (const ev of DIORAMA_EVENTS) {
    const rMat = makeMat({
      color: ev.accentHex,
      emissive: ev.accentHex,
      emissiveIntensity: 0.85,
      side: THREE.DoubleSide,
      roughness: 0.35,
    });
    const rMesh = new THREE.Mesh(eventRingGeo, rMat);
    rMesh.rotation.x = -Math.PI / 2;
    rMesh.position.set(ev.effectPos[0], 0.055, ev.effectPos[2]);
    rMesh.visible = false;
    root.add(rMesh);
    eventRings[ev.id] = rMat;
  }

  // 7H. Reusable Celebration Burst Particle Pool
  const burstParticles: THREE.Mesh[] = [];
  const burstGeo = new THREE.OctahedronGeometry(0.095, 0);
  const burstColors = ['#ffd66b', '#38bdf8', '#4ade80', '#f43f5e'];
  for (let i = 0; i < 24; i++) {
    const pm = new THREE.Mesh(
      burstGeo,
      makeMat({
        color: burstColors[i % burstColors.length],
        emissive: burstColors[i % burstColors.length],
        emissiveIntensity: 1.0,
        roughness: 0.25,
      })
    );
    pm.visible = false;
    root.add(pm);
    burstParticles.push(pm);
  }

  // 7I. Ambient Floating Neon Dust / Sparkle Particles across all 3 halls
  const dustCount = 54;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);
  const dustPalette = [new THREE.Color('#38bdf8'), new THREE.Color('#d946ef'), new THREE.Color('#ffd66b')];
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 26.0;
    dustPositions[i * 3 + 1] = 0.65 + Math.random() * 3.6;
    dustPositions[i * 3 + 2] = -7.8 + Math.random() * 13.0;
    const c = dustPalette[i % dustPalette.length];
    dustPositions[i * 3 + 1] += 0;
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
  const dustCanvas = document.createElement('canvas');
  dustCanvas.width = 64;
  dustCanvas.height = 64;
  const dCtx = dustCanvas.getContext('2d')!;
  const grad = dCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.65)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  dCtx.fillStyle = grad;
  dCtx.fillRect(0, 0, 64, 64);
  const dustTex = new THREE.CanvasTexture(dustCanvas);
  const ambientDust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.22,
      map: dustTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  root.add(ambientDust);

  // 7J. Live Animated Screen Ticker Updater (lightweight, throttled by caller)
  const liveScreens = [
    { tex: w1CatTex, accent: '#38bdf8', label: 'КАТАЛОГ ONLINE' },
    { tex: layoutMagTex, accent: '#d946ef', label: 'ВЁРСТКА LIVE' },
    { tex: smmScreenTex, accent: '#34d399', label: 'SMM СТУДИЯ' },
  ];
  const updateLiveScreens = (elapsed: number) => {
    const pulse = 0.55 + 0.45 * Math.sin(elapsed * 4.5);
    const barShift = ((elapsed * 0.45) % 1) * 140;
    for (const scr of liveScreens) {
      const canvas = scr.tex.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      // Compact live status bar along the bottom edge of the 512x340 monitor
      ctx.fillStyle = '#0b122e';
      ctx.fillRect(0, 314, 512, 26);
      ctx.fillStyle = scr.accent;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(18, 327, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 13px Manrope, sans-serif';
      ctx.fillText(scr.label, 30, 331);
      // Animated activity progress bar
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(340, 322, 150, 9);
      ctx.fillStyle = scr.accent;
      ctx.fillRect(340 + (barShift % 100), 322, 50, 9);
      scr.tex.needsUpdate = true;
    }
  };

  /* ---- 8. ALL-12-COMPLETED 3D CELEBRATION CONFETTI & FIREWORKS ---- */
  const celebrationGroup = new THREE.Group();
  celebrationGroup.visible = false;
  const confettiPalette = ['#38bdf8', '#ffd66b', '#f43f5e', '#a855f7', '#4ade80', '#fb923c'];
  const confettiGeo = new THREE.PlaneGeometry(0.16, 0.09);
  const confettiItems: {
    mesh: THREE.Mesh;
    baseX: number;
    baseZ: number;
    phase: number;
    speed: number;
  }[] = [];
  for (let i = 0; i < 96; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: confettiPalette[i % confettiPalette.length],
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });
    const m = new THREE.Mesh(confettiGeo, mat);
    const bx = (((i * 73) % 240) / 240 - 0.5) * 23;
    const bz = (((i * 41) % 140) / 140 - 0.5) * 12;
    m.position.set(bx, 1.5 + (i % 9) * 0.55, bz);
    celebrationGroup.add(m);
    confettiItems.push({
      mesh: m,
      baseX: bx,
      baseZ: bz,
      phase: i * 0.47,
      speed: 0.55 + (i % 5) * 0.14,
    });
  }
  root.add(celebrationGroup);

  const updateCelebration = (elapsed: number, active: boolean) => {
    celebrationGroup.visible = active;
    if (!active) return;
    for (let i = 0; i < confettiItems.length; i++) {
      const c = confettiItems[i];
      const cycle = ((elapsed * c.speed + c.phase) % 5.6) / 5.6;
      c.mesh.position.y = 6.2 - cycle * 5.2;
      c.mesh.position.x = c.baseX + Math.sin(elapsed * 2.1 + c.phase) * 0.35;
      c.mesh.position.z = c.baseZ + Math.cos(elapsed * 1.7 + c.phase) * 0.25;
      c.mesh.rotation.x = elapsed * 3.2 + c.phase;
      c.mesh.rotation.y = elapsed * 2.6 + c.phase * 0.7;
    }
  };

  return {
    root,
    floorClickables,
    stationClickables,
    eventClickables,
    guideClickables,
    stations,
    colliders,
    player,
    setPlayerAvatar,
    npcs,
    guideDots,
    worldBounds: { minX: -14.3, maxX: 14.3, minZ: -9.2, maxZ: 8.4 },
    roomWaypoints: {
      lobby: new THREE.Vector3(0, 0, 4.8),
      w1: new THREE.Vector3(-8.4, 0, 0.5),
      w2: new THREE.Vector3(0, 0, -4.8),
      w3: new THREE.Vector3(8.6, 0, 0.5),
    },
    decor: {
      w1ExhLight,
      w2MagStack,
      w2PressRoller: roller,
      w2PrintingSheets,
      w2PressLedMat,
      w3StageLight,
      w3FairyMats,
    },
    liveEvents: {
      readerNpc,
      flyingBook,
      rareArchivalBoxLid,
      rareFolioMesh,
      rareSpotLight,
      pressJammedSheet,
      stageBeamMat,
      stageLampMat,
      stageGuests,
      smmRingMat,
      smmStars,
      oceanBubbles,
      burstParticles,
      eventRings,
    },
    ambientEnhancements: {
      ambientDust,
      holoBookGroup,
      holoRingMat,
      bidikGuideGroup,
      bidikRingMat,
      archNeonMats,
      updateLiveScreens,
      updateCelebration,
    },
  };
}
