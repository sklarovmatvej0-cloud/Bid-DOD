import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Coffee,
  Footprints,
  Gift,
  Glasses,
  GraduationCap,
  Headphones,
  Info,
  Laptop,
  Maximize2,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import { AvatarPreview3D } from './AvatarPreview3D';
import { STICKERS } from '../game/assets';
import { AVATAR_PRESETS, DEFAULT_AVATAR, WORKSHOPS } from '../game/knigogradData';
import {
  AvatarHairStyle,
  KnigogradSave,
  PlayerAvatarConfig,
  ScreenRoute,
  WorkshopId,
} from '../game/knigogradTypes';
import { soundEngine } from '../game/sound';
import {
  AABB,
  buildKnigogradWorld,
  KnigogradWorldHandles,
  WorldStation,
} from '../three/knigogradWorld';
import {
  createStudioRenderer,
  disposeObjectTree,
  isWebGLAvailable,
  scheduleAfterDraw,
} from '../three/webglUtils';
import { BiblikCoin } from './TopBar';

export type CameraMode = 'walk' | 'overview' | 'w1' | 'w2' | 'w3';

interface KnigogradExplorer3DProps {
  save: KnigogradSave;
  totalBibliks: number;
  completedTasks: number;
  initialStationId?: string | null;
  onNavigate: (route: ScreenRoute) => void;
  onOpenResults?: () => void;
  onUpdateAvatar?: (avatar: PlayerAvatarConfig) => void;
  onSwitchTo2D: () => void;
}

interface StationMeta {
  id: string;
  workshop: WorkshopId;
  taskIdx: number;
  globalStep: number;
  title: string;
  shortDesc: string;
  roomName: string;
  accentHex: string;
  dioramaEffect: string;
}

const HALL_PRESETS: Record<
  Exclude<CameraMode, 'walk'>,
  { target: [number, number, number]; dist: number; yaw: number; pitch: number; label: string }
> = {
  overview: {
    target: [0, 0.7, -0.8],
    dist: 22.8,
    yaw: 0.14,
    pitch: 0.58,
    label: 'Обзор сверху',
  },
  w1: {
    target: [-9.6, 0.9, -1.2],
    dist: 11.4,
    yaw: 0.28,
    pitch: 0.55,
    label: 'Библиотека',
  },
  w2: {
    target: [0, 0.9, -5.2],
    dist: 10.2,
    yaw: 0.04,
    pitch: 0.54,
    label: 'Редакция',
  },
  w3: {
    target: [9.6, 0.9, -1.1],
    dist: 11.4,
    yaw: -0.28,
    pitch: 0.55,
    label: 'Библионочь',
  },
};

const STATION_DIORAMA_EFFECTS: Record<string, string> = {
  'w1-0': 'Фолиант 1898 года бережно уложится в архивный футляр «Фонд редких книг» в холле.',
  'w1-1': 'Посетитель у стеллажа ББК получит нужную книгу и с радостью заберёт её в зал.',
  'w1-2': 'Стойка электронного каталога отметится сверкой записи по стандарту ГОСТ.',
  'w1-3': 'Выставка «Тайны океана» засияет глубоким морским светом и оживёт пузырьками.',
  'w2-0': 'Редакционный стол планёрки отметит утверждённый план свежего номера журнала.',
  'w2-1': 'На рабочем столе появится готовый макет полосы, скомпонованной по модульной сетке.',
  'w2-2': 'Печатный станок выйдет из затора, загорится зелёный сигнал и пойдут листы.',
  'w2-3': 'На выдаче типографии вырастет стопка свежего тиража вашего журнала.',
  'w3-0': 'Гирлянды под потолком зала «Библионочи» зажгутся тёплым праздничным светом.',
  'w3-1': 'На главной сцене вспыхнет золотой софит — площадки фестиваля готовы.',
  'w3-2': 'В медиастудии включится кольцевая лампа, а над столом SMM полетят реакции.',
  'w3-3': 'Перед сценой соберутся гости «Библионочи» — весь Инфополис оживёт праздником!',
};

const STATION_STICKERS: Record<string, string> = {
  'w1-0': STICKERS.sourceCheck,
  'w1-1': STICKERS.systematize,
  'w1-2': STICKERS.gost,
  'w1-3': STICKERS.inResource,
  'w2-0': STICKERS.sourceCheck,
  'w2-1': STICKERS.noFormat,
  'w2-2': STICKERS.editing,
  'w2-3': STICKERS.gost,
  'w3-0': STICKERS.ideasFull,
  'w3-1': STICKERS.teamIdea,
  'w3-2': STICKERS.content,
  'w3-3': STICKERS.vibe,
};

// Pre-allocated math helpers (zero GC inside animation loop)
const _mouseNdc = new THREE.Vector2();
const _moveVec = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _tempColor = new THREE.Color();

function createGridPathfinder(colliders: AABB[], bounds: AABB) {
  const step = 0.45;
  const cols = Math.ceil((bounds.maxX - bounds.minX) / step) + 1;
  const rows = Math.ceil((bounds.maxZ - bounds.minZ) / step) + 1;
  const blocked = new Uint8Array(cols * rows);
  const pad = 0.28;

  const isWorldBlocked = (wx: number, wz: number) => {
    if (wx < bounds.minX || wx > bounds.maxX || wz < bounds.minZ || wz > bounds.maxZ) return true;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (wx > c.minX - pad && wx < c.maxX + pad && wz > c.minZ - pad && wz < c.maxZ + pad) {
        return true;
      }
    }
    return false;
  };

  for (let r = 0; r < rows; r++) {
    const wz = bounds.minZ + r * step;
    for (let c = 0; c < cols; c++) {
      const wx = bounds.minX + c * step;
      if (isWorldBlocked(wx, wz)) blocked[r * cols + c] = 1;
    }
  }

  const toCell = (wx: number, wz: number): [number, number] => [
    THREE.MathUtils.clamp(Math.round((wx - bounds.minX) / step), 0, cols - 1),
    THREE.MathUtils.clamp(Math.round((wz - bounds.minZ) / step), 0, rows - 1),
  ];

  const findNearestFree = (sc: number, sr: number): [number, number] => {
    if (!blocked[sr * cols + sc]) return [sc, sr];
    for (let rad = 1; rad <= 4; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const nc = sc + dc;
          const nr = sr + dr;
          if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && !blocked[nr * cols + nc]) {
            return [nc, nr];
          }
        }
      }
    }
    return [sc, sr];
  };

  const hasLineOfSight = (x0: number, z0: number, x1: number, z1: number) => {
    const dist = Math.hypot(x1 - x0, z1 - z0);
    const samples = Math.max(2, Math.ceil(dist / 0.22));
    for (let s = 1; s < samples; s++) {
      const t = s / samples;
      if (isWorldBlocked(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false;
    }
    return true;
  };

  return (fromX: number, fromZ: number, toX: number, toZ: number): THREE.Vector3[] => {
    if (hasLineOfSight(fromX, fromZ, toX, toZ)) {
      return [new THREE.Vector3(toX, 0, toZ)];
    }

    const [sc0, sr0] = toCell(fromX, fromZ);
    const [ec0, er0] = toCell(toX, toZ);
    const [sc, sr] = findNearestFree(sc0, sr0);
    const [ec, er] = findNearestFree(ec0, er0);

    const total = cols * rows;
    const visited = new Uint8Array(total);
    const parent = new Int32Array(total).fill(-1);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    const startIdx = sr * cols + sc;
    const endIdx = er * cols + ec;
    visited[startIdx] = 1;
    queue[tail++] = startIdx;

    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [1, -1], [-1, 1], [-1, -1],
    ];
    let found = false;
    while (head < tail) {
      const cur = queue[head++];
      if (cur === endIdx) {
        found = true;
        break;
      }
      const cc = cur % cols;
      const cr = (cur / cols) | 0;
      for (let d = 0; d < dirs.length; d++) {
        const nc = cc + dirs[d][0];
        const nr = cr + dirs[d][1];
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const nIdx = nr * cols + nc;
        if (visited[nIdx] || blocked[nIdx]) continue;
        // Prevent corner-cutting diagonally through blocked cells
        if (dirs[d][0] !== 0 && dirs[d][1] !== 0) {
          if (blocked[cr * cols + nc] || blocked[nr * cols + cc]) continue;
        }
        visited[nIdx] = 1;
        parent[nIdx] = cur;
        queue[tail++] = nIdx;
      }
    }

    if (!found) {
      return [new THREE.Vector3(toX, 0, toZ)];
    }

    const raw: THREE.Vector3[] = [];
    let cur = endIdx;
    while (cur !== -1 && cur !== startIdx) {
      const cc = cur % cols;
      const cr = (cur / cols) | 0;
      raw.push(new THREE.Vector3(bounds.minX + cc * step, 0, bounds.minZ + cr * step));
      cur = parent[cur];
    }
    raw.reverse();
    if (raw.length > 0) {
      raw[raw.length - 1].set(toX, 0, toZ);
    } else {
      raw.push(new THREE.Vector3(toX, 0, toZ));
    }

    // String-pulling: keep only farthest visible waypoints for smooth natural walking
    const smoothed: THREE.Vector3[] = [];
    let anchorX = fromX;
    let anchorZ = fromZ;
    let idx = 0;
    while (idx < raw.length) {
      let farthest = idx;
      for (let probe = raw.length - 1; probe > idx; probe--) {
        if (hasLineOfSight(anchorX, anchorZ, raw[probe].x, raw[probe].z)) {
          farthest = probe;
          break;
        }
      }
      const chosen = raw[farthest];
      smoothed.push(chosen);
      anchorX = chosen.x;
      anchorZ = chosen.z;
      idx = farthest + 1;
    }
    return smoothed;
  };
}

function resolveCollision(
  x: number,
  z: number,
  radius: number,
  colliders: AABB[],
  bounds: AABB
): { x: number; z: number } {
  let nx = THREE.MathUtils.clamp(x, bounds.minX, bounds.maxX);
  let nz = THREE.MathUtils.clamp(z, bounds.minZ, bounds.maxZ);

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const minX = c.minX - radius;
      const maxX = c.maxX + radius;
      const minZ = c.minZ - radius;
      const maxZ = c.maxZ + radius;

      if (nx > minX && nx < maxX && nz > minZ && nz < maxZ) {
        const penLeft = nx - minX;
        const penRight = maxX - nx;
        const penTop = nz - minZ;
        const penBottom = maxZ - nz;
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);
        if (minPen === penLeft) nx = minX;
        else if (minPen === penRight) nx = maxX;
        else if (minPen === penTop) nz = minZ;
        else nz = maxZ;
      }
    }
  }

  return { x: nx, z: nz };
}

function createStudioSkyDome(): THREE.Mesh {
  const geo = new THREE.SphereGeometry(72, 24, 16);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const topColor = new THREE.Color('#0c192f');
  const horizonColor = new THREE.Color('#1d3559');
  const bottomColor = new THREE.Color('#0a1324');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 72;
    if (y >= 0) {
      tmp.copy(horizonColor).lerp(topColor, Math.pow(y, 0.65));
    } else {
      tmp.copy(horizonColor).lerp(bottomColor, Math.pow(-y, 0.75));
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
}

export const KnigogradExplorer3D: React.FC<KnigogradExplorer3DProps> = ({
  save,
  totalBibliks,
  completedTasks,
  initialStationId,
  onNavigate,
  onOpenResults,
  onUpdateAvatar,
  onSwitchTo2D,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pinDomRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stationPositionsRef = useRef<Record<string, [number, number, number]>>({});

  const [webglError, setWebglError] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraMode>('walk');
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const allStationsMeta = useMemo<StationMeta[]>(() => {
    const list: StationMeta[] = [];
    let globalStep = 1;
    for (const ws of WORKSHOPS) {
      const roomName =
        ws.id === 1 ? 'Библиотека' : ws.id === 2 ? 'Редакция' : 'Библионочь';
      const accentHex = ws.id === 1 ? '#135c75' : ws.id === 2 ? '#c41e2e' : '#d97706';
      for (let idx = 0; idx < ws.tasks.length; idx++) {
        const id = `w${ws.id}-${idx}`;
        list.push({
          id,
          workshop: ws.id,
          taskIdx: idx,
          globalStep: globalStep++,
          title: ws.tasks[idx].title,
          shortDesc: ws.tasks[idx].shortDesc,
          roomName,
          accentHex,
          dioramaEffect:
            STATION_DIORAMA_EFFECTS[id] ?? 'Рабочее место отметится выполненным в 3D-зале.',
        });
      }
    }
    return list;
  }, []);

  const getProgressArr = useCallback(
    (wId: WorkshopId) => (wId === 1 ? save.w1 : wId === 2 ? save.w2 : save.w3),
    [save.w1, save.w2, save.w3]
  );

  const isStationDone = useCallback(
    (wId: WorkshopId, taskIdx: number) => Boolean(getProgressArr(wId)[taskIdx]?.completed),
    [getProgressArr]
  );

  const nextObjective = useMemo(() => {
    for (const st of allStationsMeta) {
      const arr = st.workshop === 1 ? save.w1 : st.workshop === 2 ? save.w2 : save.w3;
      if (!arr[st.taskIdx]?.completed) return st;
    }
    return allStationsMeta[0];
  }, [allStationsMeta, save.w1, save.w2, save.w3]);

  const [selectedStationId, setSelectedStationId] = useState<string>(() => nextObjective.id);
  const [bidikOpen, setBidikOpen] = useState(false);
  const [hoveredBidik, setHoveredBidik] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState<boolean>(() => !save.avatarChosen);
  const [draftAvatar, setDraftAvatar] = useState<PlayerAvatarConfig>(
    () => save.avatar ?? DEFAULT_AVATAR
  );
  const bidikPinRef = useRef<HTMLButtonElement | null>(null);

  const selectedStation = useMemo(
    () => allStationsMeta.find((s) => s.id === selectedStationId) ?? nextObjective,
    [allStationsMeta, selectedStationId, nextObjective]
  );

  const saveRef = useRef(save);
  saveRef.current = save;
  const completedTasksRef = useRef(completedTasks);
  completedTasksRef.current = completedTasks;
  const cameraModeRef = useRef<CameraMode>(cameraMode);
  cameraModeRef.current = cameraMode;
  const selectedIdRef = useRef<string>(selectedStation.id);
  selectedIdRef.current = selectedStation.id;
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;
  const rotHoldStartRef = useRef(0);

  const controllerRef = useRef<{
    setCameraMode: (mode: CameraMode) => void;
    walkToStation: (stationId: string) => void;
    setRotateKey: (dir: 'left' | 'right', pressed: boolean) => void;
    setMoveKey: (dir: 'up' | 'down' | 'left' | 'right', pressed: boolean) => void;
    nudgeCameraYaw: (deltaRad: number) => void;
    setPlayerAvatar: (cfg: PlayerAvatarConfig) => void;
  } | null>(null);

  const handleOpenWorkshop = useCallback((workshop: WorkshopId, taskIdx: number) => {
    soundEngine.playSelectTick();
    onNavigateRef.current({ view: 'workshop', workshop, task: taskIdx });
  }, []);

  const handleStepDelta = useCallback(
    (delta: -1 | 1) => {
      const curIdx = allStationsMeta.findIndex((s) => s.id === selectedStation.id);
      const nextIdx = (curIdx + delta + allStationsMeta.length) % allStationsMeta.length;
      const target = allStationsMeta[nextIdx];
      if (target) {
        controllerRef.current?.walkToStation(target.id);
      }
    },
    [allStationsMeta, selectedStation.id]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    if (!isWebGLAvailable()) {
      setWebglError(true);
      return;
    }

    let disposed = false;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#132642');
    scene.fog = new THREE.Fog('#132642', 38, 86);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(width < height ? 52 : 42, width / height, 0.2, 120);

    let bundle: ReturnType<typeof createStudioRenderer>;
    try {
      bundle = createStudioRenderer(container, scene);
    } catch {
      setWebglError(true);
      return;
    }
    const { renderer, isSoftwareGl, envTexture } = bundle;
    renderer.toneMappingExposure = 1.06;
    scene.environmentIntensity = 0.52;

    scene.add(createStudioSkyDome());

    const hemi = new THREE.HemisphereLight('#d9e8ff', '#2a364d', 0.62);
    hemi.position.set(0, 22, 0);
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight('#ffefd6', 1.38);
    sunKey.position.set(12, 20, 14);
    if (!isSoftwareGl) {
      sunKey.castShadow = true;
      sunKey.shadow.mapSize.set(2048, 2048);
      sunKey.shadow.camera.near = 2;
      sunKey.shadow.camera.far = 56;
      const d = 19;
      sunKey.shadow.camera.left = -d;
      sunKey.shadow.camera.right = d;
      sunKey.shadow.camera.top = d;
      sunKey.shadow.camera.bottom = -d;
      sunKey.shadow.bias = -0.0005;
      sunKey.shadow.normalBias = 0.025;
    }
    scene.add(sunKey);

    const coolRim = new THREE.DirectionalLight('#7dd3fc', 0.56);
    coolRim.position.set(-16, 11, -12);
    scene.add(coolRim);

    const libPool = new THREE.PointLight('#ffe8c4', 1.4, 15, 1.5);
    libPool.position.set(-9.5, 3.4, -0.5);
    scene.add(libPool);

    const editPool = new THREE.PointLight('#fff1db', 1.45, 14, 1.5);
    editPool.position.set(0, 3.4, -5.0);
    scene.add(editPool);

    const atriumPool = new THREE.PointLight('#ffe2b5', 1.35, 13, 1.5);
    atriumPool.position.set(0, 3.6, 2.8);
    scene.add(atriumPool);

    const festPool = new THREE.PointLight('#ffd28c', 1.25, 14, 1.5);
    festPool.position.set(10.0, 3.5, 0.2);
    scene.add(festPool);

    const world: KnigogradWorldHandles = buildKnigogradWorld(renderer, saveRef.current);
    const buildWalkPath = createGridPathfinder(world.colliders, world.worldBounds);
    // Spawn 3D student character either at the last visited station or in the Central Atrium
    const spawnSt = initialStationId
      ? world.stations.find((s) => s.id === initialStationId)
      : undefined;
    const spawnX = spawnSt ? spawnSt.standPos.x : 0;
    const spawnZ = spawnSt ? spawnSt.standPos.z : 4.7;
    world.player.root.visible = true;
    world.player.root.position.set(spawnX, 0, spawnZ);
    world.player.root.rotation.y = spawnSt
      ? Math.atan2(spawnSt.pos.x - spawnX, spawnSt.pos.z - spawnZ)
      : Math.PI;
    for (const dot of world.guideDots) {
      dot.visible = false;
    }
    scene.add(world.root);

    // Subtle floor destination & click feedback rings
    const destRing = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.36, 24),
      new THREE.MeshBasicMaterial({
        color: '#ffd66b',
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      })
    );
    destRing.rotation.x = -Math.PI / 2;
    destRing.position.y = 0.05;
    destRing.visible = false;
    scene.add(destRing);

    const hoverRing = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.28, 24),
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.58,
        side: THREE.DoubleSide,
      })
    );
    hoverRing.rotation.x = -Math.PI / 2;
    hoverRing.position.y = 0.048;
    hoverRing.visible = false;
    scene.add(hoverRing);

    const clickRippleMat = new THREE.MeshBasicMaterial({
      color: '#ffd66b',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const clickRipple = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 28), clickRippleMat);
    clickRipple.rotation.x = -Math.PI / 2;
    clickRipple.position.y = 0.052;
    clickRipple.visible = false;
    scene.add(clickRipple);
    let rippleProgress = 1;

    const posMap: Record<string, [number, number, number]> = {};
    for (const st of world.stations) {
      posMap[st.id] = [st.pos.x, st.labelBaseY - 0.08, st.pos.z];
    }
    stationPositionsRef.current = posMap;

    let motePoints: THREE.Points | null = null;
    if (!isSoftwareGl) {
      const moteCount = 56;
      const motePositions = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i++) {
        motePositions[i * 3] = (Math.random() - 0.5) * 30;
        motePositions[i * 3 + 1] = 0.9 + Math.random() * 4.2;
        motePositions[i * 3 + 2] = -9 + Math.random() * 16;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
      const moteMat = new THREE.PointsMaterial({
        color: '#ffe9b8',
        size: 0.07,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      motePoints = new THREE.Points(moteGeo, moteMat);
      scene.add(motePoints);
    }

    // Camera state (starts in Walk mode following the character cleanly!)
    let camYaw = 0.08;
    let targetCamYaw = 0.08;
    let camPitch = 0.62;
    let targetCamPitch = 0.62;
    let camDist = 10.6;
    let targetCamDist = 10.6;
    const targetOrbitCenter = new THREE.Vector3(spawnX, 1.0, spawnZ);
    const currentOrbitCenter = new THREE.Vector3(spawnX, 1.0, spawnZ);

    const initHoriz = Math.cos(camPitch) * camDist;
    const initHeight = currentOrbitCenter.y + Math.sin(camPitch) * camDist;
    camera.position.set(
      currentOrbitCenter.x + Math.sin(camYaw) * initHoriz,
      initHeight,
      currentOrbitCenter.z + Math.cos(camYaw) * initHoriz
    );
    _currentLook.copy(currentOrbitCenter);
    camera.lookAt(_currentLook);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth 3D evolution trackers driven by the 12 core specialist tasks
    const sInit = saveRef.current;
    let rareArchiveProgress = sInit.w1[0]?.completed ? 1 : 0;
    let readerBookProgress = sInit.w1[1]?.completed ? 1 : 0;
    let guestScale = sInit.w3[3]?.completed ? 0.92 : 0.001;

    // Movement & interaction state
    const keys: Record<string, boolean> = {};
    let walkQueue: THREE.Vector3[] = [];
    let faceTargetOnArrive: THREE.Vector3 | null = null;
    let hoveredStationId: string | null = null;
    let activeNearId: string | null = null;
    const rotKeys = { left: false, right: false };

    const syncStationVisuals = () => {
      const s = saveRef.current;
      const selId = selectedIdRef.current;
      for (const st of world.stations) {
        const arr = st.workshop === 1 ? s.w1 : st.workshop === 2 ? s.w2 : s.w3;
        const done = Boolean(arr[st.taskIdx]?.completed);
        const isSel = st.id === selId;
        const isHovered = st.id === hoveredStationId;

        const ringColor = isHovered || isSel ? '#ffd66b' : done ? '#22c55e' : st.accentHex;
        st.ringMat.color.set(ringColor);
        st.ringMat.emissive.set(ringColor);
        st.ringMat.emissiveIntensity = isHovered || isSel ? 1.15 : done ? 0.45 : 0.3;
        st.ringMat.opacity = isHovered || isSel ? 0.85 : done ? 0.42 : 0.28;
        st.ringMesh.scale.setScalar(isHovered || isSel ? 1.15 : 0.95);
      }

      const w2Done = s.w2.filter((t) => t.completed).length;
      world.decor.w2MagStack.scale.y = 0.25 + w2Done * 0.26;
    };
    syncStationVisuals();

    const switchCameraMode = (mode: CameraMode) => {
      cameraModeRef.current = mode;
      setCameraMode(mode);
      if (mode === 'walk') {
        targetCamDist = 10.6;
        targetCamPitch = 0.62;
      } else {
        const p = HALL_PRESETS[mode];
        targetOrbitCenter.set(p.target[0], p.target[1], p.target[2]);
        targetCamDist = p.dist;
        targetCamYaw = p.yaw;
        targetCamPitch = p.pitch;
      }
    };

    const walkCharacterToStation = (st: WorldStation) => {
      selectedIdRef.current = st.id;
      setSelectedStationId(st.id);
      syncStationVisuals();

      // Switch to walk mode so camera follows the student walking to the workstation!
      cameraModeRef.current = 'walk';
      setCameraMode('walk');
      targetCamDist = 9.4;
      targetCamPitch = 0.58;

      const p = world.player.root.position;
      walkQueue = buildWalkPath(p.x, p.z, st.standPos.x, st.standPos.z);
      faceTargetOnArrive = st.pos;
      destRing.position.set(st.standPos.x, 0.05, st.standPos.z);
      destRing.visible = true;
    };

    controllerRef.current = {
      setCameraMode: (mode) => {
        soundEngine.playSelectTick();
        switchCameraMode(mode);
      },
      walkToStation: (stationId) => {
        const st = world.stations.find((item) => item.id === stationId);
        if (st) {
          soundEngine.playSelectTick();
          walkCharacterToStation(st);
        }
      },
      setRotateKey: (dir, pressed) => {
        rotKeys[dir] = pressed;
      },
      setMoveKey: (dir, pressed) => {
        const keyMap = {
          up: 'ArrowUp',
          down: 'ArrowDown',
          left: 'ArrowLeft',
          right: 'ArrowRight',
        } as const;
        keys[keyMap[dir]] = pressed;
        if (pressed && cameraModeRef.current !== 'walk') {
          cameraModeRef.current = 'walk';
          setCameraMode('walk');
          targetCamDist = 10.6;
          targetCamPitch = 0.62;
        }
      },
      nudgeCameraYaw: (deltaRad) => {
        targetCamYaw += deltaRad;
      },
      setPlayerAvatar: (cfg) => {
        world.setPlayerAvatar(cfg);
      },
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD'
      ) {
        e.preventDefault();
        if (cameraModeRef.current !== 'walk') {
          cameraModeRef.current = 'walk';
          setCameraMode('walk');
          targetCamDist = 10.6;
          targetCamPitch = 0.62;
        }
      }
      keys[e.code] = true;
      if (e.code === 'KeyQ') rotKeys.left = true;
      else if (e.code === 'KeyR') rotKeys.right = true;
      else if (e.code === 'KeyE' || e.code === 'Enter') {
        const curSt = world.stations.find((s) => s.id === selectedIdRef.current);
        if (curSt && activeNearId === curSt.id) {
          e.preventDefault();
          soundEngine.playSelectTick();
          onNavigateRef.current({
            view: 'workshop',
            workshop: curSt.workshop,
            task: curSt.taskIdx,
          });
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
      if (e.code === 'KeyQ') rotKeys.left = false;
      if (e.code === 'KeyR') rotKeys.right = false;
    };
    const onWindowBlur = () => {
      Object.keys(keys).forEach((k) => {
        keys[k] = false;
      });
      rotKeys.left = false;
      rotKeys.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    const raycaster = new THREE.Raycaster();
    const activeTouches = new Map<number, { x: number; y: number }>();
    let lastPinchDist = 0;
    let isPointerDown = false;
    let isDragging = false;
    let activeButton = 0;
    let lastDragX = 0;
    let lastDragY = 0;
    let lastHoverCheck = 0;
    let downPos = { x: 0, y: 0 };

    const getPinchDist = () => {
      const pts = Array.from(activeTouches.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size === 2) {
          lastPinchDist = getPinchDist();
          isDragging = true;
          hoverRing.visible = false;
          return;
        }
      }
      isPointerDown = true;
      isDragging = e.button === 2 || e.button === 1;
      activeButton = e.button;
      downPos = { x: e.clientX, y: e.clientY };
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      if (isDragging) {
        hoverRing.visible = false;
        renderer.domElement.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && activeTouches.has(e.pointerId)) {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size === 2) {
          const dist = getPinchDist();
          if (lastPinchDist > 0 && dist > 0) {
            const delta = dist - lastPinchDist;
            targetCamDist = THREE.MathUtils.clamp(targetCamDist - delta * 0.032, 6.2, 22.0);
          }
          lastPinchDist = dist;
          return;
        }
      }
      if (isPointerDown) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;

        if (!isDragging) {
          const totalMoved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
          if (totalMoved > 5) {
            isDragging = true;
            hoverRing.visible = false;
            renderer.domElement.style.cursor = 'grabbing';
          }
        }

        if (isDragging) {
          targetCamYaw -= dx * 0.0068;
          targetCamPitch = THREE.MathUtils.clamp(targetCamPitch + dy * 0.005, 0.34, 1.24);
          return;
        }
      }

      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      const rect = renderer.domElement.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        hoverRing.visible = false;
        return;
      }

      _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_mouseNdc, camera);

      const guideHover = raycaster.intersectObjects(world.guideClickables, false);
      if (guideHover.length > 0) {
        if (hoveredStationId !== null) {
          hoveredStationId = null;
          syncStationVisuals();
        }
        setHoveredBidik(true);
        setHoveredLabel(null);
        renderer.domElement.style.cursor = 'pointer';
        hoverRing.visible = false;
        return;
      }
      setHoveredBidik(false);

      const stationHover = raycaster.intersectObjects(world.stationClickables, false);
      if (stationHover.length > 0) {
        const stId = (stationHover[0].object.userData?.stationId as string | undefined) ?? null;
        if (stId !== hoveredStationId) {
          hoveredStationId = stId;
          syncStationVisuals();
          const stObj = stId ? world.stations.find((s) => s.id === stId) : null;
          setHoveredLabel(stObj ? `${stObj.roomName} · ${stObj.title}` : null);
        }
        renderer.domElement.style.cursor = 'pointer';
        hoverRing.visible = false;
        return;
      }

      if (hoveredStationId !== null) {
        hoveredStationId = null;
        syncStationVisuals();
        setHoveredLabel(null);
      }

      const floorHits = raycaster.intersectObjects(world.floorClickables, false);
      if (floorHits.length > 0) {
        hoverRing.position.set(floorHits[0].point.x, 0.048, floorHits[0].point.z);
        hoverRing.visible = true;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoverRing.visible = false;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        activeTouches.delete(e.pointerId);
        if (activeTouches.size < 2) {
          lastPinchDist = 0;
        }
        if (activeTouches.size > 0) {
          return;
        }
      }
      if (!isPointerDown) return;
      const wasDragging = isDragging;
      const btn = activeButton;
      isPointerDown = false;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';

      if (wasDragging || btn !== 0) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moved > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }

      _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_mouseNdc, camera);

      // 0. Click БИДик guide → walk near him & open guide greeting!
      const guideHits = raycaster.intersectObjects(world.guideClickables, false);
      if (guideHits.length > 0) {
        soundEngine.playSelectTick();
        const p = world.player.root.position;
        walkQueue = buildWalkPath(p.x, p.z, 1.15, 4.35);
        faceTargetOnArrive = new THREE.Vector3(1.65, 0, 3.65);
        setBidikOpen(true);
        return;
      }

      // 1. Click a station → walk student straight there!
      const stationHits = raycaster.intersectObjects(world.stationClickables, false);
      if (stationHits.length > 0) {
        const stId = stationHits[0].object.userData?.stationId as string | undefined;
        if (stId) {
          const stObj = world.stations.find((s) => s.id === stId);
          if (stObj) {
            soundEngine.playSelectTick();
            walkCharacterToStation(stObj);
          }
          return;
        }
      }

      // 2. Click anywhere on the floor → walk student right to that point!
      const floorHits = raycaster.intersectObjects(world.floorClickables, false);
      if (floorHits.length > 0) {
        const pt = floorHits[0].point;
        const safe = resolveCollision(pt.x, pt.z, 0.28, world.colliders, world.worldBounds);
        const p = world.player.root.position;
        walkQueue = buildWalkPath(p.x, p.z, safe.x, safe.z);
        faceTargetOnArrive = null;
        destRing.position.set(safe.x, 0.05, safe.z);
        destRing.visible = true;
        clickRipple.position.set(safe.x, 0.052, safe.z);
        clickRipple.scale.setScalar(0.8);
        clickRipple.visible = true;
        rippleProgress = 0;

        if (cameraModeRef.current !== 'walk') {
          cameraModeRef.current = 'walk';
          setCameraMode('walk');
          targetCamDist = 10.6;
          targetCamPitch = 0.62;
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetCamDist = THREE.MathUtils.clamp(targetCamDist + e.deltaY * 0.011, 6.2, 28.0);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => setWebglError(false);

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.addEventListener('contextmenu', onContextMenu);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.fov = w < h ? 52 : 42;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let frameId = 0;
    let timeoutId = 0;
    let lastNow = performance.now();
    let walkPhase = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastNow) / 1000, 0.08);
      lastNow = now;
      const elapsed = now * 0.001;

      const sNow = saveRef.current;
      const w1T0 = Boolean(sNow.w1[0]?.completed);
      const w1T1 = Boolean(sNow.w1[1]?.completed);
      const w1T3 = Boolean(sNow.w1[3]?.completed);
      const w2T2 = Boolean(sNow.w2[2]?.completed);
      const w3T0 = Boolean(sNow.w3[0]?.completed);
      const w3T1 = Boolean(sNow.w3[1]?.completed);
      const w3T2 = Boolean(sNow.w3[2]?.completed);
      const w3T3 = Boolean(sNow.w3[3]?.completed);

      if (rotKeys.left) targetCamYaw += 1.75 * dt;
      if (rotKeys.right) targetCamYaw -= 1.75 * dt;

      const orbitLambda = isSoftwareGl ? 14 : 8.5;
      camYaw = THREE.MathUtils.damp(camYaw, targetCamYaw, orbitLambda, dt);
      camPitch = THREE.MathUtils.damp(camPitch, targetCamPitch, orbitLambda, dt);
      camDist = THREE.MathUtils.damp(camDist, targetCamDist, orbitLambda, dt);

      // Character movement (WASD / Arrows OR Click-to-Walk pathfinding)
      const fwd =
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
      const strafe =
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

      let isMoving = false;
      const speed = 5.4;
      const pPos = world.player.root.position;

      if (fwd !== 0 || strafe !== 0) {
        walkQueue = [];
        faceTargetOnArrive = null;
        destRing.visible = false;

        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        const mx = -sinY * fwd + cosY * strafe;
        const mz = -cosY * fwd - sinY * strafe;
        _moveVec.set(mx, 0, mz).normalize();

        const next = resolveCollision(
          pPos.x + _moveVec.x * speed * dt,
          pPos.z + _moveVec.z * speed * dt,
          0.28,
          world.colliders,
          world.worldBounds
        );
        pPos.x = next.x;
        pPos.z = next.z;
        isMoving = true;

        const targetAngle = Math.atan2(_moveVec.x, _moveVec.z);
        let diff = targetAngle - world.player.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        world.player.root.rotation.y += diff * Math.min(1, dt * 12);
      } else if (walkQueue.length > 0) {
        const target = walkQueue[0];
        const dx = target.x - pPos.x;
        const dz = target.z - pPos.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.24) {
          walkQueue.shift();
          if (walkQueue.length === 0) {
            destRing.visible = false;
          }
        } else {
          const step = Math.min(dist, speed * 1.15 * dt);
          const nx = pPos.x + (dx / dist) * step;
          const nz = pPos.z + (dz / dist) * step;
          const safe = resolveCollision(nx, nz, 0.28, world.colliders, world.worldBounds);
          const moved = Math.hypot(safe.x - pPos.x, safe.z - pPos.z);
          pPos.x = safe.x;
          pPos.z = safe.z;
          if (moved < step * 0.15) {
            // Blocked by obstacle: advance to next waypoint or stop cleanly instead of running in place
            walkQueue.shift();
            if (walkQueue.length === 0) {
              destRing.visible = false;
            }
          } else {
            isMoving = true;
          }

          const targetAngle = Math.atan2(dx, dz);
          let diff = targetAngle - world.player.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          world.player.root.rotation.y += diff * Math.min(1, dt * 12);
        }
      } else if (faceTargetOnArrive) {
        const dx = faceTargetOnArrive.x - pPos.x;
        const dz = faceTargetOnArrive.z - pPos.z;
        const targetAngle = Math.atan2(dx, dz);
        let diff = targetAngle - world.player.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        world.player.root.rotation.y += diff * Math.min(1, dt * 8);
      }

      // Character walking / breathing animation
      if (isMoving) {
        walkPhase += dt * 11.5;
        const swing = Math.sin(walkPhase) * 0.62;
        world.player.leftLeg.rotation.x = swing;
        world.player.rightLeg.rotation.x = -swing;
        world.player.leftArm.rotation.x = -swing * 0.7;
        world.player.rightArm.rotation.x = swing * 0.7;
        world.player.bodyGroup.position.y = Math.abs(Math.sin(walkPhase)) * 0.06;
      } else {
        world.player.leftLeg.rotation.x = THREE.MathUtils.damp(world.player.leftLeg.rotation.x, 0, 10, dt);
        world.player.rightLeg.rotation.x = THREE.MathUtils.damp(world.player.rightLeg.rotation.x, 0, 10, dt);
        world.player.leftArm.rotation.x = THREE.MathUtils.damp(world.player.leftArm.rotation.x, 0, 10, dt);
        world.player.rightArm.rotation.x = THREE.MathUtils.damp(world.player.rightArm.rotation.x, 0, 10, dt);
        world.player.bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.015;
      }

      // Auto-select station in right sidebar when walking up close to it!
      let closest: WorldStation | null = null;
      let closestDist = Infinity;
      for (let i = 0; i < world.stations.length; i++) {
        const st = world.stations[i];
        const d = Math.hypot(pPos.x - st.standPos.x, pPos.z - st.standPos.z);
        if (d < st.interactRadius && d < closestDist) {
          closestDist = d;
          closest = st;
        }
      }
      const nextNear = closest ? closest.id : null;
      if (nextNear !== activeNearId) {
        activeNearId = nextNear;
        if (nextNear && nextNear !== selectedIdRef.current) {
          selectedIdRef.current = nextNear;
          setSelectedStationId(nextNear);
          syncStationVisuals();
        }
      }

      // Gentle ambient NPC animations
      for (let i = 0; i < world.npcs.length; i++) {
        const npc = world.npcs[i];
        if (npc.mode === 'work') {
          npc.rightArm.rotation.x = -0.68 + Math.sin(elapsed * 7.2 + npc.phase) * 0.13;
          npc.rightArm.rotation.z = -0.08 + Math.cos(elapsed * 4.8 + npc.phase) * 0.06;
          if (npc.leftArm) {
            npc.leftArm.rotation.x = -0.64 + Math.cos(elapsed * 7.0 + npc.phase) * 0.13;
            npc.leftArm.rotation.z = 0.08;
          }
          npc.head.rotation.y = Math.sin(elapsed * 1.5 + npc.phase) * 0.16;
          npc.head.rotation.x = 0.12 + Math.sin(elapsed * 2.2 + npc.phase) * 0.04;
        } else {
          npc.rightArm.rotation.z = 0.25 + Math.sin(elapsed * 2.8 + npc.phase) * 0.2;
          npc.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 2.0 + npc.phase) * 0.14;
          npc.head.rotation.y = Math.sin(elapsed * 1.1 + npc.phase) * 0.22;
        }
      }

      /* ========== LIVING 3D HALL TRANSFORMATIONS DRIVEN BY THE 12 TASKS ========== */
      const le = world.liveEvents;

      // W1-0: Rare 1898 folio glides into «Фонд редких книг» archival box & lid closes
      rareArchiveProgress = THREE.MathUtils.damp(rareArchiveProgress, w1T0 ? 1 : 0, 3.2, dt);
      const moveT = Math.min(1, rareArchiveProgress * 1.6);
      const lidT = Math.max(0, (rareArchiveProgress - 0.55) / 0.45);
      le.rareFolioMesh.position.set(
        THREE.MathUtils.lerp(-0.34, 0.32, moveT),
        0.04 + Math.sin(moveT * Math.PI) * 0.24 + moveT * 0.04,
        THREE.MathUtils.lerp(0.04, 0, moveT)
      );
      le.rareFolioMesh.rotation.y = THREE.MathUtils.lerp(0.16, 0, moveT);
      le.rareArchivalBoxLid.rotation.x = THREE.MathUtils.lerp(-1.95, 0, lidT);
      le.rareSpotLight.intensity = THREE.MathUtils.damp(
        le.rareSpotLight.intensity,
        w1T0 ? 2.2 : 0.35,
        5,
        dt
      );

      // W1-1: BBK book glides smoothly to waiting reader
      readerBookProgress = THREE.MathUtils.damp(readerBookProgress, w1T1 ? 1 : 0, 3.8, dt);
      const bookArcY = Math.sin(readerBookProgress * Math.PI) * 0.85;
      le.flyingBook.position.set(
        THREE.MathUtils.lerp(-11.75, -11.15, readerBookProgress),
        THREE.MathUtils.lerp(1.65, 1.02, readerBookProgress) +
          bookArcY +
          (w1T1 ? 0 : Math.sin(elapsed * 3.0) * 0.05),
        THREE.MathUtils.lerp(-5.28, -4.62, readerBookProgress)
      );
      le.flyingBook.rotation.y = w1T1 ? Math.PI * 0.85 : elapsed * 1.2;
      le.flyingBook.rotation.z = w1T1 ? 0.18 : Math.sin(elapsed * 2.2) * 0.12;
      if (w1T1) {
        le.readerNpc.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 4.6)) * 0.06;
        le.readerNpc.leftArm.rotation.x = -0.85;
        le.readerNpc.rightArm.rotation.x = -0.85;
        le.readerNpc.headGroup.rotation.y = Math.sin(elapsed * 2.2) * 0.12;
      } else {
        le.readerNpc.bodyGroup.position.y = Math.sin(elapsed * 2.0) * 0.015;
        le.readerNpc.headGroup.rotation.y = Math.sin(elapsed * 2.4) * 0.45;
        le.readerNpc.rightArm.rotation.x = -1.1 + Math.sin(elapsed * 3.5) * 0.1;
        le.readerNpc.leftArm.rotation.x = -0.15;
      }

      // W1-3: Ocean exhibition glows rich cyan + rising bubbles
      const w1Done = sNow.w1.filter((t) => t.completed).length;
      _tempColor.set(w1T3 ? '#38bdf8' : '#94a3b8');
      world.decor.w1ExhLight.color.lerp(_tempColor, Math.min(1, dt * 6));
      world.decor.w1ExhLight.intensity = THREE.MathUtils.damp(
        world.decor.w1ExhLight.intensity,
        w1T3 ? 2.6 + w1Done * 0.2 : 0.65 + w1Done * 0.2,
        6,
        dt
      );
      for (let i = 0; i < le.oceanBubbles.length; i++) {
        const b = le.oceanBubbles[i];
        const showIdle = !w1T3 && i < 4;
        if (w1T3 || showIdle) {
          b.visible = true;
          const speed = w1T3 ? 0.34 : 0.18;
          const cyc = (elapsed * speed + i * 0.13) % 1;
          b.position.x = -7.6 + Math.sin(elapsed * 1.4 + i * 0.9) * 1.05;
          b.position.y = 0.95 + cyc * 1.85;
          b.position.z = -4.95 + Math.cos(elapsed * 1.2 + i) * 0.38;
          b.scale.setScalar((w1T3 ? 0.6 : 0.38) + Math.sin(cyc * Math.PI) * (w1T3 ? 0.7 : 0.4));
        } else {
          b.visible = false;
        }
      }

      // W2-2 & W2-3: Editorial printing press runs smoothly once layout is completed
      if (w2T2) {
        le.pressJammedSheet.visible = false;
        world.decor.w2PressLedMat.color.set('#4ade80');
        world.decor.w2PressLedMat.emissive.set('#22c55e');
        world.decor.w2PressLedMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 5.0) * 0.4;
        world.decor.w2PressRoller.rotation.x = elapsed * 5.2;
        for (let sIdx = 0; sIdx < world.decor.w2PrintingSheets.length; sIdx++) {
          const sheet = world.decor.w2PrintingSheets[sIdx];
          const cycle = (elapsed * 0.65 + sIdx * 0.5) % 1;
          sheet.position.x = THREE.MathUtils.lerp(0.36, -0.48, cycle);
          sheet.position.y = 1.05 - cycle * 0.14 + Math.sin(cycle * Math.PI) * 0.03;
          sheet.rotation.z = 0;
        }
      } else {
        le.pressJammedSheet.visible = true;
        le.pressJammedSheet.rotation.z = -0.36 + Math.sin(elapsed * 7.0) * 0.03;
        world.decor.w2PressLedMat.color.set('#f59e0b');
        world.decor.w2PressLedMat.emissive.set('#f59e0b');
        world.decor.w2PressLedMat.emissiveIntensity = 0.6 + Math.abs(Math.sin(elapsed * 4.0)) * 0.7;
        world.decor.w2PressRoller.rotation.x = Math.sin(elapsed * 6.0) * 0.05;
      }

      // W3-0: Festival fairy lights brighten warmly
      for (let f = 0; f < world.decor.w3FairyMats.length; f++) {
        const fMat = world.decor.w3FairyMats[f];
        const base = w3T0 ? 1.4 : 0.48;
        fMat.emissiveIntensity = base + Math.sin(elapsed * 3.0 + f * 0.9) * 0.35;
      }

      // W3-1: Golden stage spotlight illuminates the festival hall
      const w3Done = sNow.w3.filter((t) => t.completed).length;
      if (w3T1) {
        _tempColor.set('#ffd66b');
        world.decor.w3StageLight.color.lerp(_tempColor, Math.min(1, dt * 6));
        world.decor.w3StageLight.intensity = THREE.MathUtils.damp(
          world.decor.w3StageLight.intensity,
          2.8 + w3Done * 0.25,
          6,
          dt
        );
        le.stageLampMat.emissive.set('#ffd66b');
        le.stageLampMat.emissiveIntensity = 1.9;
        le.stageBeamMat.color.set('#ffd66b');
        le.stageBeamMat.opacity = 0.17 + Math.sin(elapsed * 2.2) * 0.03;
      } else {
        _tempColor.set('#94a3b8');
        world.decor.w3StageLight.color.lerp(_tempColor, Math.min(1, dt * 6));
        world.decor.w3StageLight.intensity = THREE.MathUtils.damp(
          world.decor.w3StageLight.intensity,
          0.6,
          6,
          dt
        );
        le.stageLampMat.emissive.set('#7dd3fc');
        le.stageLampMat.emissiveIntensity = 0.55 + Math.sin(elapsed * 2.5) * 0.15;
        le.stageBeamMat.color.set('#38bdf8');
        le.stageBeamMat.opacity = 0.065 + Math.sin(elapsed * 2.0) * 0.02;
      }

      // W3-2: SMM studio ring light shines crisp white + floating 3D reaction stars
      if (w3T2) {
        le.smmRingMat.emissive.set('#ffffff');
        le.smmRingMat.emissiveIntensity = 1.9 + Math.sin(elapsed * 4.0) * 0.2;
        for (let i = 0; i < le.smmStars.length; i++) {
          const st = le.smmStars[i];
          st.visible = true;
          const cyc = (elapsed * 0.45 + i * 0.17) % 1;
          st.position.x = 8.2 + Math.cos(elapsed * 1.8 + i * 1.2) * 0.52;
          st.position.y = 1.25 + cyc * 1.45;
          st.position.z = 4.1 + Math.sin(elapsed * 1.8 + i * 1.2) * 0.42;
          st.rotation.y = elapsed * 2.6 + i;
          st.scale.setScalar(Math.sin(cyc * Math.PI) * 1.05);
        }
      } else {
        le.smmRingMat.emissive.set('#f59e0b');
        le.smmRingMat.emissiveIntensity = 0.45;
        for (let i = 0; i < le.smmStars.length; i++) {
          le.smmStars[i].visible = false;
        }
      }

      // W3-3: Cheerful 3D festival guests appear around the stage
      guestScale = THREE.MathUtils.damp(guestScale, w3T3 ? 0.92 : 0.001, 5.0, dt);
      for (let gIdx = 0; gIdx < le.stageGuests.length; gIdx++) {
        const guest = le.stageGuests[gIdx];
        guest.root.visible = guestScale > 0.02;
        guest.root.scale.setScalar(guestScale);
        if (guest.root.visible) {
          guest.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 4.4 + gIdx * 1.2)) * 0.08;
          guest.rightArm.rotation.x = -1.6 + Math.sin(elapsed * 6.0 + gIdx) * 0.35;
          guest.leftArm.rotation.x = -1.4 + Math.cos(elapsed * 5.6 + gIdx) * 0.3;
        }
      }

      // Ambient Neon Enhancements: Holo book, БИДик guide pulse, archway neon, floating dust & live screens
      const ae = world.ambientEnhancements;
      ae.holoBookGroup.rotation.y = elapsed * 0.72;
      ae.holoBookGroup.position.y = 3.55 + Math.sin(elapsed * 2.1) * 0.09;
      ae.holoRingMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 3.0) * 0.3;
      ae.bidikGuideGroup.position.y = Math.sin(elapsed * 2.3) * 0.035;
      ae.bidikRingMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 3.5) * 0.4;
      ae.ambientDust.rotation.y = Math.sin(elapsed * 0.08) * 0.04;
      ae.ambientDust.position.y = Math.sin(elapsed * 0.7) * 0.12;
      for (let aIdx = 0; aIdx < ae.archNeonMats.length; aIdx++) {
        ae.archNeonMats[aIdx].emissiveIntensity = 1.15 + Math.sin(elapsed * 2.4 + aIdx * 1.1) * 0.28;
      }
      if (Math.floor(elapsed * 5) !== Math.floor((elapsed - dt) * 5)) {
        ae.updateLiveScreens(elapsed);
      }
      ae.updateCelebration(elapsed, completedTasksRef.current >= 12);

      // Camera Tracking: Smoothly follow walking character OR frame selected Hall/Overview
      if (cameraModeRef.current === 'walk') {
        targetOrbitCenter.set(pPos.x, 1.05, pPos.z);
      }

      currentOrbitCenter.x = THREE.MathUtils.damp(currentOrbitCenter.x, targetOrbitCenter.x, orbitLambda, dt);
      currentOrbitCenter.y = THREE.MathUtils.damp(currentOrbitCenter.y, targetOrbitCenter.y, orbitLambda, dt);
      currentOrbitCenter.z = THREE.MathUtils.damp(currentOrbitCenter.z, targetOrbitCenter.z, orbitLambda, dt);

      const horizDist = Math.cos(camPitch) * camDist;
      const camHeight = currentOrbitCenter.y + Math.sin(camPitch) * camDist;
      _desiredCamPos.set(
        currentOrbitCenter.x + Math.sin(camYaw) * horizDist,
        camHeight,
        currentOrbitCenter.z + Math.cos(camYaw) * horizDist
      );
      _desiredLook.copy(currentOrbitCenter);

      const camLambda = isSoftwareGl ? 13 : 8.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, camLambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, camLambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, camLambda, dt);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _desiredLook.x, camLambda, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _desiredLook.y, camLambda, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _desiredLook.z, camLambda, dt);
      camera.lookAt(_currentLook);

      // Project minimalist circular numbered pins over all 12 workstations
      const viewW = container.clientWidth;
      const viewH = container.clientHeight;
      const modeNow = cameraModeRef.current;
      for (let i = 0; i < world.stations.length; i++) {
        const st = world.stations[i];
        const el = pinDomRefs.current[st.id];
        if (!el) continue;

        const stHall = st.workshop === 1 ? 'w1' : st.workshop === 2 ? 'w2' : 'w3';
        const visibleInMode = modeNow === 'walk' || modeNow === 'overview' || modeNow === stHall;

        if (!visibleInMode) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const anchor = stationPositionsRef.current[st.id];
        if (!anchor) continue;
        _projVec.set(anchor[0], anchor[1], anchor[2]);
        _projVec.project(camera);

        const inFront = _projVec.z > -1 && _projVec.z < 1;
        const sx = ((_projVec.x + 1) * 0.5) * viewW;
        const sy = ((-_projVec.y + 1) * 0.5) * viewH;
        const insideBounds = sx > 28 && sx < viewW - 28 && sy > 56 && sy < viewH - 56;

        if (inFront && insideBounds) {
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }

      // Project floating Bidik Guide badge right above the 3D Bidik stand
      const bidikEl = bidikPinRef.current;
      if (bidikEl) {
        const bp = ae.bidikGuideGroup.position;
        _projVec.set(bp.x, bp.y + 2.12, bp.z);
        _projVec.project(camera);
        const inFront = _projVec.z > -1 && _projVec.z < 1;
        const bx = ((_projVec.x + 1) * 0.5) * viewW;
        const by = ((-_projVec.y + 1) * 0.5) * viewH;
        const inside = bx > 32 && bx < viewW - 32 && by > 24 && by < viewH - 24;
        if (inFront && inside) {
          bidikEl.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) translate(-50%, -100%)`;
          bidikEl.style.opacity = '1';
          bidikEl.style.pointerEvents = 'auto';
        } else {
          bidikEl.style.opacity = '0';
          bidikEl.style.pointerEvents = 'none';
        }
      }

      if (destRing.visible) destRing.rotation.z = elapsed * 2.2;
      if (clickRipple.visible) {
        rippleProgress += dt * 2.4;
        if (rippleProgress >= 1) {
          clickRipple.visible = false;
        } else {
          clickRipple.scale.setScalar(0.8 + rippleProgress * 2.0);
          clickRippleMat.opacity = (1 - rippleProgress) * 0.72;
        }
      }

      if (motePoints) {
        motePoints.rotation.y = Math.sin(elapsed * 0.08) * 0.04;
        motePoints.position.y = Math.sin(elapsed * 0.55) * 0.1;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timeoutId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      if (timeoutId) window.clearTimeout(timeoutId);
      controllerRef.current = null;
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObjectTree(scene);
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="h-full flex items-center justify-center p-6 bg-[#132642]">
        <div className="max-w-md bg-white rounded-2xl p-6 shadow-xl border border-[#13294b]/12 text-center space-y-4">
          <h2 className="font-display font-extrabold text-xl text-[#13294b]">
            3D-макет недоступен на этом устройстве
          </h2>
          <p className="text-sm text-[#13294b]/75 leading-relaxed">
            Все 3 мастерские и 12 заданий полностью работают в режиме списка треков.
          </p>
          <button
            type="button"
            onClick={onSwitchTo2D}
            className="min-h-[44px] px-5 rounded-xl bg-[#13294b] text-white font-display font-bold text-sm"
          >
            Открыть список заданий
          </button>
        </div>
      </div>
    );
  }

  const selectedDone = isStationDone(selectedStation.workshop, selectedStation.taskIdx);
  const prizePct = Math.min(100, Math.round((totalBibliks / 30) * 100));
  const unlockedPrizeLabel =
    totalBibliks >= 30
      ? 'Золотой приз открыт!'
      : totalBibliks >= 20
        ? 'Серебряный приз открыт'
        : totalBibliks >= 10
          ? 'Бронзовый приз открыт'
          : `До первого приза: ${10 - totalBibliks} Б`;

  return (
    <div className="h-full w-full flex flex-col lg:flex-row overflow-hidden bg-[#132642] select-none">
      {/* ============ LEFT: WALKABLE + INTERACTIVE 3D ARCHITECTURAL DIORAMA ============ */}
      <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
        <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

        {/* Minimalist Circular Numbered Hotspot Pins + Floating Bidik Badge */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <button
            ref={bidikPinRef}
            type="button"
            onClick={() => setBidikOpen(true)}
            onMouseEnter={() => setHoveredBidik(true)}
            onMouseLeave={() => setHoveredBidik(false)}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
            className={`absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold border shadow-lg transition-[background-color,box-shadow,border-color] duration-150 cursor-pointer ${
              hoveredBidik
                ? 'bg-[#0ea5e9] text-white border-white shadow-[0_0_20px_rgba(56,189,248,0.85)]'
                : 'bg-[#0b182d]/90 text-cyan-200 border-cyan-300/60 shadow-[0_4px_14px_rgba(0,0,0,0.45)]'
            }`}
          >
            <Sparkles className="w-3 h-3 text-[#ffd66b] shrink-0" />
            <span className="whitespace-nowrap">
              {hoveredBidik ? 'Гид БИДик · Открыть' : 'Гид БИДик · Нажми на меня'}
            </span>
          </button>
          {allStationsMeta.map((st) => {
            const done = isStationDone(st.workshop, st.taskIdx);
            const isSelected = selectedStation.id === st.id;
            return (
              <button
                key={st.id}
                ref={(el) => {
                  pinDomRefs.current[st.id] = el;
                }}
                type="button"
                title={`${st.roomName} · ${st.title} (нажми, чтобы открыть задание)`}
                onMouseEnter={() => setHoveredLabel(`${st.roomName} · ${st.title} — нажми для старта`)}
                onMouseLeave={() => setHoveredLabel(null)}
                onClick={() => handleOpenWorkshop(st.workshop, st.taskIdx)}
                style={{ opacity: 0, willChange: 'transform, opacity' }}
                className={`absolute top-0 left-0 flex items-center justify-center rounded-full font-mono-tabular font-extrabold transition-[background-color,box-shadow,border-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-[#ffd66b] ${
                  isSelected
                    ? 'w-8 h-8 text-xs z-30 bg-[#ffd66b] text-[#13294b] border-2 border-white shadow-[0_0_0_4px_rgba(255,214,107,0.32)]'
                    : done
                      ? 'w-7 h-7 text-[11px] z-10 bg-[#15803d] text-white border-2 border-white/90 shadow-md'
                      : 'w-7 h-7 text-[11px] z-20 bg-[#13294b] text-white border-2 border-white/85 shadow-md hover:bg-[#c41e2e]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : st.globalStep}
              </button>
            );
          })}
        </div>

        {/* Clean Top-Left Mode & Hall Switcher (Single-row scrollable on mobile) */}
        <div className="pointer-events-none absolute top-2.5 sm:top-3.5 left-2.5 sm:left-3.5 right-2.5 sm:right-3.5 z-20 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-2">
          <div className="pointer-events-auto max-w-full overflow-x-auto inline-flex flex-nowrap items-center gap-1 rounded-xl bg-[#0b182d]/94 p-1 sm:p-1.5 border border-white/15 shadow-lg">
            <button
              type="button"
              title="Свободно ходить по залам — камера следует за вашим персонажем"
              onClick={() => controllerRef.current?.setCameraMode('walk')}
              className={`min-h-[32px] px-2.5 sm:px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                cameraMode === 'walk'
                  ? 'bg-[#ffd66b] text-[#13294b] shadow-xs'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              }`}
            >
              <Footprints className="w-3.5 h-3.5 shrink-0" />
              <span>Исследовать залы</span>
            </button>
            <button
              type="button"
              title="Посмотреть все три зала сверху одновременно"
              onClick={() => controllerRef.current?.setCameraMode('overview')}
              className={`min-h-[32px] px-2.5 sm:px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                cameraMode === 'overview'
                  ? 'bg-[#ffd66b] text-[#13294b] shadow-xs'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              <span>Обзор сверху</span>
            </button>
            <span className="w-px h-4 bg-white/20 mx-1" aria-hidden="true" />
            <span className="hidden md:inline text-[10px] font-extrabold uppercase tracking-wider text-[#7dd3fc] px-1">
              Зал:
            </span>
            {(['w1', 'w2', 'w3'] as const).map((hallKey) => {
              const active = cameraMode === hallKey;
              return (
                <button
                  key={hallKey}
                  type="button"
                  title={`Навести камеру на зал «${HALL_PRESETS[hallKey].label}»`}
                  onClick={() => controllerRef.current?.setCameraMode(hallKey)}
                  className={`min-h-[32px] px-2.5 sm:px-3 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#ffd66b] text-[#13294b] shadow-xs'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {HALL_PRESETS[hallKey].label}
                </button>
              );
            })}
          </div>

          {hoveredLabel && (
            <div className="rounded-lg bg-[#0b182d]/94 text-[#ffd66b] px-3 py-1.5 text-xs font-bold border border-[#ffd66b]/35 shadow-lg truncate max-w-[260px]">
              {hoveredLabel}
            </div>
          )}
        </div>

        {/* Discrete Bottom-Left Camera Controls */}
        <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-xl bg-[#0b182d]/90 p-1 border border-white/15 shadow-lg">
            <button
              type="button"
              aria-label="Повернуть влево"
              title="Повернуть влево (Q)"
              onPointerDown={(e) => {
                e.preventDefault();
                rotHoldStartRef.current = performance.now();
                controllerRef.current?.setRotateKey('left', true);
              }}
              onPointerUp={() => {
                controllerRef.current?.setRotateKey('left', false);
                if (performance.now() - rotHoldStartRef.current < 200) {
                  controllerRef.current?.nudgeCameraYaw(0.45);
                }
              }}
              onPointerLeave={() => controllerRef.current?.setRotateKey('left', false)}
              onPointerCancel={() => controllerRef.current?.setRotateKey('left', false)}
              className="w-8 h-8 rounded-lg text-white/85 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Повернуть вправо"
              title="Повернуть вправо (R)"
              onPointerDown={(e) => {
                e.preventDefault();
                rotHoldStartRef.current = performance.now();
                controllerRef.current?.setRotateKey('right', true);
              }}
              onPointerUp={() => {
                controllerRef.current?.setRotateKey('right', false);
                if (performance.now() - rotHoldStartRef.current < 200) {
                  controllerRef.current?.nudgeCameraYaw(-0.45);
                }
              }}
              onPointerLeave={() => controllerRef.current?.setRotateKey('right', false)}
              onPointerCancel={() => controllerRef.current?.setRotateKey('right', false)}
              className="w-8 h-8 rounded-lg text-white/85 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <span className="w-px h-4 bg-white/15 mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={() => controllerRef.current?.setCameraMode('walk')}
              className="h-8 px-2.5 rounded-lg text-white/85 hover:text-white hover:bg-white/15 text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Footprints className="w-3.5 h-3.5 text-[#ffd66b]" />
              <span>К персонажу</span>
            </button>
            <button
              type="button"
              title="Выбрать образ будущего специалиста"
              onClick={() => setAvatarModalOpen(true)}
              className="h-8 px-2.5 rounded-lg text-white/85 hover:text-white hover:bg-white/15 text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#7dd3fc]" />
              <span>Образ</span>
            </button>
          </div>

          <div className="hidden sm:block text-[11px] font-semibold text-white/70 bg-[#0b182d]/82 px-3 py-1.5 rounded-lg border border-white/10">
            Клик по полу или WASD — ходить · Мышь — вращать · Колёсико — масштаб
          </div>

          {/* Mobile Touch D-Pad (shown only on < lg) */}
          <div
            className="pointer-events-auto lg:hidden grid grid-cols-3 gap-1 rounded-2xl bg-[#0b182d]/82 p-1.5 border border-white/15 shadow-lg"
            aria-label="Управление персонажем"
          >
            <span />
            <button
              type="button"
              aria-label="Идти вперёд"
              onPointerDown={(e) => {
                e.preventDefault();
                controllerRef.current?.setMoveKey('up', true);
              }}
              onPointerUp={() => controllerRef.current?.setMoveKey('up', false)}
              onPointerLeave={() => controllerRef.current?.setMoveKey('up', false)}
              onPointerCancel={() => controllerRef.current?.setMoveKey('up', false)}
              className="w-9 h-9 rounded-xl bg-white/12 active:bg-[#ffd66b] active:text-[#13294b] text-white flex items-center justify-center touch-none"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <span />
            <button
              type="button"
              aria-label="Идти влево"
              onPointerDown={(e) => {
                e.preventDefault();
                controllerRef.current?.setMoveKey('left', true);
              }}
              onPointerUp={() => controllerRef.current?.setMoveKey('left', false)}
              onPointerLeave={() => controllerRef.current?.setMoveKey('left', false)}
              onPointerCancel={() => controllerRef.current?.setMoveKey('left', false)}
              className="w-9 h-9 rounded-xl bg-white/12 active:bg-[#ffd66b] active:text-[#13294b] text-white flex items-center justify-center touch-none"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Идти назад"
              onPointerDown={(e) => {
                e.preventDefault();
                controllerRef.current?.setMoveKey('down', true);
              }}
              onPointerUp={() => controllerRef.current?.setMoveKey('down', false)}
              onPointerLeave={() => controllerRef.current?.setMoveKey('down', false)}
              onPointerCancel={() => controllerRef.current?.setMoveKey('down', false)}
              className="w-9 h-9 rounded-xl bg-white/12 active:bg-[#ffd66b] active:text-[#13294b] text-white flex items-center justify-center touch-none"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Идти вправо"
              onPointerDown={(e) => {
                e.preventDefault();
                controllerRef.current?.setMoveKey('right', true);
              }}
              onPointerUp={() => controllerRef.current?.setMoveKey('right', false)}
              onPointerLeave={() => controllerRef.current?.setMoveKey('right', false)}
              onPointerCancel={() => controllerRef.current?.setMoveKey('right', false)}
              className="w-9 h-9 rounded-xl bg-white/12 active:bg-[#ffd66b] active:text-[#13294b] text-white flex items-center justify-center touch-none"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive БИДик 3D Guide Dialog */}
        {bidikOpen && (
          <div className="absolute bottom-16 left-3.5 right-3.5 sm:left-auto sm:right-4 sm:w-[340px] z-30 rounded-2xl border border-cyan-300/45 bg-[#0e1542]/94 text-white p-4 shadow-[0_0_32px_rgba(56,189,248,0.35)] backdrop-blur-md space-y-3 animate-card-in">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 font-display text-xs font-black text-white">
                  Б
                </span>
                <div>
                  <div className="font-display text-xs font-extrabold text-cyan-300">
                    Гид БИДик · Инфополис
                  </div>
                  <div className="text-[11px] text-indigo-200/80">
                    Выполнено {completedTasks} из 12 · {totalBibliks} библиков
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBidikOpen(false)}
                className="text-xs text-white/60 hover:text-white px-1.5 py-0.5 rounded"
                aria-label="Закрыть подсказку гида"
              >
                ✕
              </button>
            </div>
            <p className="text-xs leading-relaxed text-indigo-100/95">
              {completedTasks >= 12
                ? 'Поздравляю! Все 12 заданий Инфополиса пройдены! Можешь обменять библики на призы на площадке кафедры БИД.'
                : completedTasks === 0
                  ? `Привет! Я БИДик. Предлагаю начать с направления «Библиотечно-информационная деятельность» — задание «${nextObjective.title}». Отвести тебя туда?`
                  : `Привет! Я БИДик. Предлагаю продолжить в зале «${nextObjective.roomName}» — задание «${nextObjective.title}». Отвести тебя туда?`}
            </p>
            <div className="flex items-center gap-2">
              {completedTasks >= 12 && onOpenResults ? (
                <button
                  type="button"
                  onClick={() => {
                    setBidikOpen(false);
                    onOpenResults();
                  }}
                  className="flex-1 min-h-[36px] px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-xs font-extrabold text-[#13294b] inline-flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Итоги и приз</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    controllerRef.current?.walkToStation(nextObjective.id);
                    setBidikOpen(false);
                  }}
                  className="flex-1 min-h-[36px] px-3 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-500 hover:brightness-110 text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span>Отвести к заданию</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setBidikOpen(false)}
                className="min-h-[36px] px-3 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-bold text-white/85"
              >
                Понятно
              </button>
            </div>
          </div>
        )}

        {/* All-12 Celebration Banner in 3D Hall */}
        {completedTasks >= 12 && !bidikOpen && !avatarModalOpen && (
          <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 rounded-2xl border border-amber-300/60 bg-[#0b182d]/92 text-white px-4 py-2.5 shadow-[0_0_28px_rgba(251,191,36,0.38)] backdrop-blur-md flex flex-wrap items-center justify-center gap-3 animate-card-in">
            <span className="text-xs font-extrabold text-[#ffd66b] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Все 12 заданий Инфополиса пройдены! ({totalBibliks}/36 Б)
            </span>
            {onOpenResults && (
              <button
                type="button"
                onClick={onOpenResults}
                className="min-h-[32px] px-3.5 rounded-xl bg-gradient-to-r from-[#ffd66b] to-[#f59e0b] text-[#13294b] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm hover:brightness-105 cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Открыть итоги и приз</span>
              </button>
            )}
          </div>
        )}

        {/* Future Specialist Character Customization Modal */}
        {avatarModalOpen && (
          <div className="absolute inset-0 z-30 bg-[#070f24]/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4">
            <div className="w-full max-w-3xl rounded-3xl border border-cyan-300/40 bg-[#0b133b]/97 text-white p-4 sm:p-6 shadow-[0_0_48px_rgba(56,189,248,0.32)] space-y-4 animate-card-in max-h-[94%] overflow-y-auto">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold leading-tight">
                    Выбери образ будущего специалиста
                  </h3>
                  <p className="text-xs sm:text-sm text-indigo-100/80 mt-0.5">
                    Выбор займёт пару секунд — образ задаёт стиль героя и аксессуары.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAvatar?.(draftAvatar);
                    setAvatarModalOpen(false);
                  }}
                  className="text-sm font-bold text-white/70 hover:text-white px-2.5 py-1 rounded-lg cursor-pointer"
                  aria-label="Закрыть выбор персонажа"
                >
                  ✕
                </button>
              </div>

              {/* Gender Tabs: Парень / Девушка */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/8 border border-white/12">
                {(
                  [
                    ['male', 'Парень'],
                    ['female', 'Девушка'],
                  ] as const
                ).map(([g, label]) => {
                  const activeGender = (draftAvatar.gender ?? 'male') === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        const firstPreset = AVATAR_PRESETS.find((p) => p.gender === g) ?? AVATAR_PRESETS[0];
                        const next: PlayerAvatarConfig = {
                          presetId: firstPreset.presetId,
                          gender: g,
                          jacketHex: firstPreset.jacketHex,
                          accentHex: firstPreset.accentHex,
                          hairHex: firstPreset.hairHex,
                          hairStyle: firstPreset.hairStyle,
                          glasses: firstPreset.glasses,
                          headphones: firstPreset.headphones,
                          scarf: firstPreset.scarf,
                          hasBook: firstPreset.hasBook,
                          hasLaptop: firstPreset.hasLaptop,
                          hasCamera: firstPreset.hasCamera,
                          hasCoffee: firstPreset.hasCoffee,
                        };
                        setDraftAvatar(next);
                        controllerRef.current?.setPlayerAvatar(next);
                      }}
                      className={`min-h-[40px] rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                        activeGender
                          ? 'bg-gradient-to-r from-[#38bdf8] to-[#6366f1] text-white shadow-sm'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Two-column layout: 3D Preview on left, Track & Accessories on right */}
              <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-4 items-start">
                <div className="space-y-3">
                  <AvatarPreview3D avatar={draftAvatar} />

                  {/* Compact Hair & Colors */}
                  <div className="rounded-2xl bg-white/6 border border-white/12 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] font-bold text-indigo-100/90">Причёска:</span>
                      <div className="flex flex-wrap gap-1">
                        {(
                          (draftAvatar.gender ?? 'male') === 'male'
                            ? ([
                                ['quiff', 'Кроп'],
                                ['short', 'Полубокс'],
                                ['long_m', 'Удлинённые'],
                              ] as [AvatarHairStyle, string][])
                            : ([
                                ['bob', 'Каре'],
                                ['ponytail', 'Хвост'],
                                ['bun', 'Пучок'],
                                ['wavy', 'Локоны'],
                              ] as [AvatarHairStyle, string][])
                        ).map(([st, label]) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              const next = { ...draftAvatar, presetId: 'custom', hairStyle: st };
                              setDraftAvatar(next);
                              controllerRef.current?.setPlayerAvatar(next);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                              draftAvatar.hairStyle === st
                                ? 'bg-cyan-400 text-[#0e1542]'
                                : 'bg-white/10 text-white/85 hover:bg-white/20'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-indigo-100/90">Куртка:</span>
                      <div className="flex items-center gap-1.5">
                        {['#0f4c5c', '#13294b', '#312e81', '#115e59', '#9f1239', '#1e3a8a'].map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => {
                              const next = { ...draftAvatar, presetId: 'custom', jacketHex: hex };
                              setDraftAvatar(next);
                              controllerRef.current?.setPlayerAvatar(next);
                            }}
                            className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                              draftAvatar.jacketHex === hex ? 'border-white scale-110' : 'border-white/35'
                            }`}
                            style={{ backgroundColor: hex }}
                            aria-label={`Цвет куртки ${hex}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-indigo-100/90">Рюкзак и кеды:</span>
                      <div className="flex items-center gap-1.5">
                        {['#d97706', '#c41e2e', '#38bdf8', '#ffd66b', '#f59e0b', '#2dd4bf'].map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => {
                              const next = { ...draftAvatar, presetId: 'custom', accentHex: hex };
                              setDraftAvatar(next);
                              controllerRef.current?.setPlayerAvatar(next);
                            }}
                            className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                              draftAvatar.accentHex === hex ? 'border-white scale-110' : 'border-white/35'
                            }`}
                            style={{ backgroundColor: hex }}
                            aria-label={`Цвет рюкзака и кед ${hex}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right column: Track Presets + Accessories */}
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-100/90 mb-2">
                      Выбери трек
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {AVATAR_PRESETS.filter((p) => p.gender === (draftAvatar.gender ?? 'male')).map((preset) => {
                        const active = draftAvatar.presetId === preset.presetId;
                        return (
                          <button
                            key={preset.presetId}
                            type="button"
                            onClick={() => {
                              const next: PlayerAvatarConfig = {
                                presetId: preset.presetId,
                                gender: preset.gender,
                                jacketHex: preset.jacketHex,
                                accentHex: preset.accentHex,
                                hairHex: preset.hairHex,
                                hairStyle: preset.hairStyle,
                                glasses: preset.glasses,
                                headphones: preset.headphones,
                                scarf: preset.scarf,
                                hasBook: preset.hasBook,
                                hasLaptop: preset.hasLaptop,
                                hasCamera: preset.hasCamera,
                                hasCoffee: preset.hasCoffee,
                              };
                              setDraftAvatar(next);
                              controllerRef.current?.setPlayerAvatar(next);
                            }}
                            className={`flex items-center justify-between gap-3 text-left rounded-2xl p-2.5 sm:p-3 border transition-all cursor-pointer ${
                              active
                                ? 'bg-cyan-400/18 border-cyan-300 shadow-[0_0_16px_rgba(56,189,248,0.28)]'
                                : 'bg-white/6 border-white/12 hover:bg-white/12'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {/* Track mini badge */}
                              <div
                                className="w-11 h-11 rounded-xl border border-white/25 shrink-0 flex items-center justify-center shadow-inner relative overflow-hidden"
                                style={{
                                  background: `linear-gradient(135deg, ${preset.jacketHex}, ${preset.accentHex}55)`,
                                }}
                              >
                                <User className="w-5 h-5 text-white drop-shadow" />
                                <span
                                  className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-white/80"
                                  style={{ backgroundColor: preset.accentHex }}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-extrabold text-white truncate">
                                  {preset.label}
                                </div>
                                <div className="text-xs text-indigo-100/80 truncate">
                                  {preset.tagline}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                                active
                                  ? 'bg-cyan-400 border-cyan-300 text-[#0e1542]'
                                  : 'border-white/30 bg-white/5 text-transparent'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Accessories Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-100/90">
                        Аксессуары и предметы
                      </span>
                      <span className="text-[11px] text-indigo-200/75">можно выбрать несколько</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { field: 'hasBook', label: 'Книга', Icon: BookOpen },
                          { field: 'hasLaptop', label: 'Ноутбук', Icon: Laptop },
                          { field: 'headphones', label: 'Наушники', Icon: Headphones },
                          { field: 'glasses', label: 'Очки', Icon: Glasses },
                          { field: 'scarf', label: 'Шарф', Icon: Sparkles },
                          { field: 'hasCamera', label: 'Камера', Icon: Camera },
                          { field: 'hasCoffee', label: 'Кофе', Icon: Coffee },
                        ] as const
                      ).map(({ field, label, Icon }) => {
                        const active = Boolean(draftAvatar[field]);
                        return (
                          <button
                            key={field}
                            type="button"
                            onClick={() => {
                              const next = {
                                ...draftAvatar,
                                presetId: 'custom',
                                [field]: !draftAvatar[field],
                              };
                              setDraftAvatar(next);
                              controllerRef.current?.setPlayerAvatar(next);
                            }}
                            className={`relative flex flex-col items-center justify-center gap-1.5 rounded-2xl py-2.5 px-2 border transition-all cursor-pointer ${
                              active
                                ? 'bg-cyan-400/20 border-cyan-300 text-white shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                                : 'bg-white/6 border-white/15 text-white/80 hover:bg-white/12'
                            }`}
                          >
                            {active && (
                              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-cyan-400 text-[#0e1542] flex items-center justify-center">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                            <Icon className={`w-5 h-5 ${active ? 'text-cyan-300' : 'text-indigo-200/80'}`} />
                            <span className="text-xs font-bold leading-none">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-indigo-200/80 pt-0.5">
                    <Info className="w-4 h-4 text-cyan-300 shrink-0" />
                    <span>Одежда и стиль подбираются автоматически под выбранный трек.</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onUpdateAvatar?.(draftAvatar);
                  setAvatarModalOpen(false);
                }}
                className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#e11d48] to-[#f43f5e] hover:brightness-110 text-base font-display font-extrabold text-white shadow-lg cursor-pointer transition-all"
              >
                Войти в Инфополис →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ============ RIGHT: PERSISTENT EDITORIAL ARCHITECTURAL INSPECTOR PANEL (COLLAPSIBLE ON MOBILE) ============ */}
      <aside
        className={`w-full lg:w-[364px] xl:w-[384px] shrink-0 lg:h-full bg-[#f8f9fc] text-[#13294b] border-t lg:border-t-0 lg:border-l border-[#13294b]/15 flex flex-col overflow-hidden z-20 transition-[height] duration-200 ${
          mobileSheetOpen ? 'h-[58%]' : 'h-auto'
        }`}
      >
        {/* Mobile Compact Bar (always visible on < lg; click to expand full list) */}
        <div className="lg:hidden px-3.5 py-2.5 bg-white border-b border-[#13294b]/10 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold text-white shrink-0"
                style={{ backgroundColor: selectedStation.accentHex }}
              >
                {selectedStation.globalStep}/12
              </span>
              <span className="font-display font-extrabold text-xs text-[#13294b] truncate">
                {selectedStation.title}
              </span>
            </div>
            <div className="text-[11px] text-[#13294b]/65 truncate mt-0.5">
              {selectedStation.roomName} · {completedTasks}/12 пройдено
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              handleOpenWorkshop(selectedStation.workshop, selectedStation.taskIdx)
            }
            className={`min-h-[36px] px-3 rounded-xl font-display font-extrabold text-xs inline-flex items-center gap-1 shadow-xs shrink-0 ${
              selectedDone
                ? 'bg-[#157a4f] text-white'
                : 'bg-[#c41e2e] text-white'
            }`}
          >
            <span>{selectedDone ? 'Ещё раз' : 'Открыть'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileSheetOpen((v) => !v)}
            className="min-h-[36px] px-2.5 rounded-xl bg-[#eef2f8] text-[#13294b] text-xs font-bold inline-flex items-center gap-1 shrink-0"
            aria-label={mobileSheetOpen ? 'Свернуть панель заданий' : 'Развернуть список заданий'}
          >
            <span>{mobileSheetOpen ? 'Скрыть' : 'Задания'}</span>
            {mobileSheetOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* 1. Active Workstation Spotlight Card (hidden on mobile when collapsed, always visible on lg) */}
        <div
          className={`${
            mobileSheetOpen ? 'block' : 'hidden lg:block'
          } p-4 bg-white border-b border-[#13294b]/10 space-y-3 shrink-0`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-extrabold text-white"
              style={{ backgroundColor: selectedStation.accentHex }}
            >
              <span>Шаг {selectedStation.globalStep} из 12</span>
              <span>·</span>
              <span>{selectedStation.roomName}</span>
            </span>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStepDelta(-1)}
                aria-label="Предыдущий шаг"
                className="w-7 h-7 rounded-lg bg-[#eef2f8] hover:bg-[#dfe7f4] text-[#13294b] flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStepDelta(1)}
                aria-label="Следующий шаг"
                className="w-7 h-7 rounded-lg bg-[#eef2f8] hover:bg-[#dfe7f4] text-[#13294b] flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="font-display font-extrabold text-base text-[#13294b] leading-snug">
                {selectedStation.title}
              </h2>
              <p className="text-xs text-[#13294b]/75 leading-relaxed mt-1">
                {selectedStation.shortDesc}
              </p>
            </div>
            <img
              src={STATION_STICKERS[selectedStation.id] ?? STICKERS.heroBid}
              alt={selectedStation.title}
              className="w-16 h-16 shrink-0 object-contain drop-shadow-sm"
            />
          </div>

          <div className="rounded-xl bg-[#f0f7ff] border border-[#0284c7]/20 px-3 py-2 flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#0284c7] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#13294b]/85 leading-snug">
              <strong className="text-[#0369a1]">В 3D-зале:</strong> {selectedStation.dioramaEffect}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              handleOpenWorkshop(selectedStation.workshop, selectedStation.taskIdx)
            }
            className={`w-full min-h-[44px] px-4 rounded-xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap ${
              selectedDone
                ? 'bg-[#157a4f] hover:bg-[#116440] text-white'
                : 'bg-[#c41e2e] hover:bg-[#d92638] text-white'
            }`}
          >
            {selectedDone ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Пройдено · Открыть ещё раз</span>
              </>
            ) : (
              <>
                <span>Выполнить задание (+3 Б)</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* 2. Clean 3-Hall Interactive Route Checklist (Click any step → character walks right there!) */}
        <div
          className={`${
            mobileSheetOpen ? 'flex-1' : 'hidden lg:block lg:flex-1'
          } overflow-y-auto desk-scroll p-3.5 space-y-3`}
        >
          {WORKSHOPS.map((ws) => {
            const prog = getProgressArr(ws.id);
            const doneCount = prog.filter((t) => t.completed).length;
            const hallKey: CameraMode = ws.id === 1 ? 'w1' : ws.id === 2 ? 'w2' : 'w3';
            const roomLabel =
              ws.id === 1 ? '1. Библиотека' : ws.id === 2 ? '2. Редакция' : '3. Библионочь';

            return (
              <div
                key={ws.id}
                className="rounded-2xl bg-white border border-[#13294b]/10 overflow-hidden shadow-2xs"
              >
                <div className="px-3 py-2 bg-[#f3f6fb] border-b border-[#13294b]/8 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => controllerRef.current?.setCameraMode(hallKey)}
                    className="text-xs font-extrabold text-[#13294b] hover:text-[#c41e2e] transition-colors text-left"
                  >
                    {roomLabel}
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-[11px] font-extrabold text-[#135c75]">
                      {doneCount}/4
                    </span>
                    {doneCount === 4 && (
                      <button
                        type="button"
                        onClick={() => onNavigate({ view: 'showcase', workshop: ws.id })}
                        className="text-[10px] font-extrabold text-[#157a4f] hover:underline whitespace-nowrap"
                      >
                        Витрина →
                      </button>
                    )}
                  </div>
                </div>

                <div className="divide-y divide-[#13294b]/6">
                  {ws.tasks.map((task, idx) => {
                    const stId = `w${ws.id}-${idx}`;
                    const done = Boolean(prog[idx]?.completed);
                    const isSel = selectedStation.id === stId;
                    const stepNum = (ws.id - 1) * 4 + idx + 1;
                    return (
                      <button
                        key={stId}
                        type="button"
                        onClick={() => controllerRef.current?.walkToStation(stId)}
                        className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                          isSel
                            ? 'bg-[#fffbeb] text-[#13294b]'
                            : 'hover:bg-[#f6f8fc] text-[#13294b]/85'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono-tabular font-extrabold shrink-0 ${
                              done
                                ? 'bg-[#15803d] text-white'
                                : isSel
                                  ? 'bg-[#c41e2e] text-white'
                                  : 'bg-[#e6ebf4] text-[#13294b]/75'
                            }`}
                          >
                            {done ? <Check className="w-3 h-3" /> : stepNum}
                          </span>
                          <span
                            className={`text-xs truncate ${
                              isSel ? 'font-extrabold text-[#13294b]' : 'font-semibold'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>
                        <span className="font-mono-tabular text-[11px] font-bold shrink-0 text-[#135c75]">
                          {done ? `+${prog[idx].bibliks} Б` : '→'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Overall Progress Footer */}
        <div
          className={`${
            mobileSheetOpen ? 'block' : 'hidden lg:block'
          } p-3.5 bg-[#13294b] text-white border-t border-white/10 space-y-2.5 shrink-0`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <BiblikCoin size="sm" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-white truncate">
                  Твой прогресс в Инфополисе
                </div>
                <div className="text-[10px] text-white/70 font-mono-tabular">
                  {completedTasks} из 12 заданий · {totalBibliks} из 36 библиков
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-500"
                style={{ width: `${(completedTasks / 12) * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onSwitchTo2D}
            className="w-full min-h-[32px] rounded-lg bg-white/8 hover:bg-white/15 text-white/85 hover:text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <GraduationCap className="w-3.5 h-3.5 text-[#7dd3fc]" />
            <span>О кафедре БИД и программах поступления</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
