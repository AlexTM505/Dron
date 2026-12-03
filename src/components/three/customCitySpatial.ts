import * as THREE from 'three';
import type { ObstacleBox } from '../../sim/physics';
import {
  isSegmentClearOfObstacles,
  type CustomPointBlockedFn,
  type SimTarget,
  type TargetWaypoint,
} from '../../sim/targets';

export interface ParkedSpot {
  x: number;
  y: number;
  z: number;
  rotY: number;
}

export type CustomMeshSweepFn = (
  fromX: number,
  fromY: number,
  fromZ: number,
  toX: number,
  toY: number,
  toZ: number,
  radius: number
) => boolean;

export interface CustomCitySpatialData {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  gridSize: number;
  cellW: number;
  cellD: number;
  groundGrid: Float32Array;
  passableGrid: Uint8Array; // 0 = blocked/obstacle, 1 = tight open ground, 2 = buffered corridor
  hasGroundMesh: boolean;
  padPos: { x: number; y: number; z: number; radius: number };
  obstacles: ObstacleBox[];
  parkedSpots: ParkedSpot[];
  openRoadSpots: { x: number; y: number; z: number }[];
  isPositionBlockedByMesh?: CustomPointBlockedFn;
  checkDroneMeshSweep?: CustomMeshSweepFn;
}

const DEFAULT_GRID_SIZE = 56;
const OBSTACLE_HEIGHT_THRESHOLD_M = 1.4;

export function sampleCustomCityGroundY(
  spatial: Pick<
    CustomCitySpatialData,
    'minX' | 'maxX' | 'minZ' | 'maxZ' | 'gridSize' | 'groundGrid' | 'hasGroundMesh'
  > | null | undefined,
  x: number,
  z: number
): number {
  if (!spatial || !spatial.hasGroundMesh) return 0;
  const spanX = Math.max(0.001, spatial.maxX - spatial.minX);
  const spanZ = Math.max(0.001, spatial.maxZ - spatial.minZ);
  const u = THREE.MathUtils.clamp((x - spatial.minX) / spanX, 0, 1);
  const v = THREE.MathUtils.clamp((z - spatial.minZ) / spanZ, 0, 1);
  const ix = Math.min(spatial.gridSize - 1, Math.round(u * (spatial.gridSize - 1)));
  const iz = Math.min(spatial.gridSize - 1, Math.round(v * (spatial.gridSize - 1)));
  const val = spatial.groundGrid[iz * spatial.gridSize + ix];
  return Number.isFinite(val) ? val : 0;
}

function isPointClearOfObstacles(
  x: number,
  z: number,
  obstacles: ObstacleBox[],
  clearanceM: number
): boolean {
  for (const obs of obstacles) {
    const hw = obs.width * 0.5 + clearanceM;
    const hd = obs.depth * 0.5 + clearanceM;
    if (x >= obs.x - hw && x <= obs.x + hw && z >= obs.z - hd && z <= obs.z + hd) {
      return false;
    }
  }
  return true;
}

/**
 * Finds true street/ground elevation from downward ray hits using 0.5m histogram bins,
 * choosing the lowest bin with meaningful support (>=3% of samples) so dense downtowns
 * where >82% of rays hit rooftops still anchor street level accurately.
 */
function findStreetLevelFromHits(hits: number[]): number {
  if (hits.length === 0) return 0;
  const binSize = 0.5;
  const bins = new Map<number, number[]>();
  for (const y of hits) {
    const key = Math.round(y / binSize);
    const arr = bins.get(key);
    if (arr) arr.push(y);
    else bins.set(key, [y]);
  }
  const minSupport = Math.max(3, Math.floor(hits.length * 0.03));
  const sortedBins = [...bins.entries()].sort((a, b) => a[0] - b[0]);
  for (const [, vals] of sortedBins) {
    if (vals.length >= minSupport) {
      vals.sort((a, b) => a - b);
      return vals[Math.floor(vals.length * 0.5)];
    }
  }
  const sorted = [...hits].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length * 0.1)] ?? 0;
}

interface MeshCollisionEntry {
  mesh: THREE.Mesh;
  box: THREE.Box3;
}

function createMeshCollisionCheckers(
  cityRoot: THREE.Group,
  spatialHeader: Pick<
    CustomCitySpatialData,
    'minX' | 'maxX' | 'minZ' | 'maxZ' | 'gridSize' | 'groundGrid' | 'hasGroundMesh'
  >
): {
  isPositionBlockedByMesh: CustomPointBlockedFn;
  checkDroneMeshSweep: CustomMeshSweepFn;
} {
  cityRoot.updateMatrixWorld(true);
  const meshEntries: MeshCollisionEntry[] = [];
  cityRoot.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.visible) {
      const box = new THREE.Box3().setFromObject(obj);
      if (!box.isEmpty() && Number.isFinite(box.min.x) && Number.isFinite(box.max.y)) {
        meshEntries.push({ mesh: obj, box });
      }
    }
  });

  const raycaster = new THREE.Raycaster();
  const origin = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();
  const worldNormal = new THREE.Vector3();
  const cardinalDirs = [
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(0, 0, -1),
  ];

  const isWallOrStructureHit = (hit: THREE.Intersection, localGroundY: number): boolean => {
    if (hit.face) {
      normalMat.getNormalMatrix(hit.object.matrixWorld);
      worldNormal.copy(hit.face.normal).applyMatrix3(normalMat).normalize();
      if (Math.abs(worldNormal.y) < 0.72) {
        return true; // Steep wall / building facade
      }
    }
    return hit.point.y > localGroundY + 1.1;
  };

  const getOverlappingMeshes = (
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number
  ): THREE.Object3D[] => {
    const res: THREE.Object3D[] = [];
    for (const entry of meshEntries) {
      const b = entry.box;
      if (
        maxX >= b.min.x &&
        minX <= b.max.x &&
        maxY >= b.min.y &&
        minY <= b.max.y &&
        maxZ >= b.min.z &&
        minZ <= b.max.z
      ) {
        res.push(entry.mesh);
      }
    }
    return res;
  };

  const isPositionBlockedByMesh: CustomPointBlockedFn = (x, y, z, radius) => {
    if (meshEntries.length === 0) return false;
    const probeY = y + 0.9;
    const candidates = getOverlappingMeshes(
      x - radius - 0.25,
      probeY - 0.8,
      z - radius - 0.25,
      x + radius + 0.25,
      probeY + 1.2,
      z + radius + 0.25
    );
    if (candidates.length === 0) return false;

    const localGroundY = sampleCustomCityGroundY(spatialHeader, x, z);
    raycaster.near = 0.01;
    raycaster.far = radius;

    for (const d of cardinalDirs) {
      // Outward probe from center
      origin.set(x, probeY, z);
      raycaster.set(origin, d);
      const outHits = raycaster.intersectObjects(candidates, false);
      for (const h of outHits) {
        if (isWallOrStructureHit(h, localGroundY)) {
          return true;
        }
      }
      // Inward probe from perimeter (catches FrontSide meshes if slightly overlapping)
      origin.set(x + d.x * radius, probeY, z + d.z * radius);
      dir.set(-d.x, 0, -d.z);
      raycaster.set(origin, dir);
      const inHits = raycaster.intersectObjects(candidates, false);
      for (const h of inHits) {
        if (isWallOrStructureHit(h, localGroundY)) {
          return true;
        }
      }
    }
    return false;
  };

  const checkDroneMeshSweep: CustomMeshSweepFn = (
    fromX,
    fromY,
    fromZ,
    toX,
    toY,
    toZ,
    radius
  ) => {
    if (meshEntries.length === 0) return false;
    const pad = radius + 0.2;
    const minX = Math.min(fromX, toX) - pad;
    const maxX = Math.max(fromX, toX) + pad;
    const minY = Math.min(fromY, toY) - pad;
    const maxY = Math.max(fromY, toY) + pad;
    const minZ = Math.min(fromZ, toZ) - pad;
    const maxZ = Math.max(fromZ, toZ) + pad;

    const candidates = getOverlappingMeshes(minX, minY, minZ, maxX, maxY, maxZ);
    if (candidates.length === 0) return false;

    const localGroundY = sampleCustomCityGroundY(spatialHeader, toX, toZ);
    const moveDist = Math.hypot(toX - fromX, toY - fromY, toZ - fromZ);

    // 1. Forward swept ray along drone trajectory
    if (moveDist > 0.01) {
      origin.set(fromX, fromY, fromZ);
      dir.set((toX - fromX) / moveDist, (toY - fromY) / moveDist, (toZ - fromZ) / moveDist);
      raycaster.set(origin, dir);
      raycaster.near = 0.01;
      raycaster.far = moveDist + radius * 0.85;
      const sweepHits = raycaster.intersectObjects(candidates, false);
      for (const h of sweepHits) {
        if (isWallOrStructureHit(h, localGroundY)) {
          return true;
        }
      }
    }

    // 2. Horizontal wall proximity feelers at destination (outward + inward)
    const feelerLen = radius * 0.85;
    raycaster.near = 0.01;
    raycaster.far = feelerLen;
    for (const d of cardinalDirs) {
      origin.set(toX, toY, toZ);
      raycaster.set(origin, d);
      const sideHits = raycaster.intersectObjects(candidates, false);
      for (const h of sideHits) {
        if (isWallOrStructureHit(h, localGroundY)) {
          return true;
        }
      }
      origin.set(toX + d.x * feelerLen, toY, toZ + d.z * feelerLen);
      dir.set(-d.x, 0, -d.z);
      raycaster.set(origin, dir);
      const inHits = raycaster.intersectObjects(candidates, false);
      for (const h of inHits) {
        if (isWallOrStructureHit(h, localGroundY)) {
          return true;
        }
      }
    }

    return false;
  };

  return { isPositionBlockedByMesh, checkDroneMeshSweep };
}

/**
 * Analyzes an uploaded city GLB using downward vertical raycasts:
 * 1) Finds the street/ground level using a height histogram and shifts `cityRoot.position.y`
 *    so the street surface sits cleanly at `y = 0` (even if the GLB has underground plinths or dense rooftops).
 * 2) Detects building volumes at 56x56 resolution as collision/minimap `ObstacleBox`es and builds real mesh sweep checkers.
 * 3) Computes unobstructed landing pad placement, parked car bays, and connected road corridors.
 */
export function analyzeAndGroundCustomCity(cityRoot: THREE.Group): CustomCitySpatialData {
  cityRoot.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(cityRoot);
  const size = new THREE.Vector3();
  rawBox.getSize(size);

  const minX = Number.isFinite(rawBox.min.x) ? rawBox.min.x : -70;
  const maxX = Number.isFinite(rawBox.max.x) ? rawBox.max.x : 70;
  const minZ = Number.isFinite(rawBox.min.z) ? rawBox.min.z : -70;
  const maxZ = Number.isFinite(rawBox.max.z) ? rawBox.max.z : 70;
  const minY = Number.isFinite(rawBox.min.y) ? rawBox.min.y : 0;
  const maxY = Number.isFinite(rawBox.max.y) ? rawBox.max.y : 20;

  const gridSize = DEFAULT_GRID_SIZE;
  const marginX = Math.max(1.5, (maxX - minX) * 0.03);
  const marginZ = Math.max(1.5, (maxZ - minZ) * 0.03);
  const sampleMinX = minX + marginX;
  const sampleMaxX = Math.max(sampleMinX + 1, maxX - marginX);
  const sampleMinZ = minZ + marginZ;
  const sampleMaxZ = Math.max(sampleMinZ + 1, maxZ - marginZ);
  const cellW = (sampleMaxX - sampleMinX) / gridSize;
  const cellD = (sampleMaxZ - sampleMinZ) / gridSize;

  const raycaster = new THREE.Raycaster();
  const origin = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);
  const rayTop = maxY + 40;
  raycaster.near = 0.01;
  raycaster.far = maxY - minY + 80;

  const rawTopHits = new Float32Array(gridSize * gridSize);
  rawTopHits.fill(NaN);
  const allTops: number[] = [];

  for (let iz = 0; iz < gridSize; iz++) {
    const z = sampleMinZ + (iz + 0.5) * cellD;
    for (let ix = 0; ix < gridSize; ix++) {
      const x = sampleMinX + (ix + 0.5) * cellW;
      origin.set(x, rayTop, z);
      raycaster.set(origin, down);
      const hits = raycaster.intersectObject(cityRoot, true);
      if (hits.length > 0) {
        const hitY = hits[0].point.y;
        rawTopHits[iz * gridSize + ix] = hitY;
        allTops.push(hitY);
      }
    }
  }

  const streetLevelY = findStreetLevelFromHits(allTops);

  // Shift city root vertically so its street surface aligns at y = 0
  cityRoot.position.y -= streetLevelY;
  cityRoot.updateMatrixWorld(true);

  const groundGrid = new Float32Array(gridSize * gridSize);
  groundGrid.fill(0);
  const isObstacleCell = new Uint8Array(gridSize * gridSize);
  const obstacleTopGrid = new Float32Array(gridSize * gridSize);

  let hitCellCount = 0;
  let groundCellCount = 0;

  for (let i = 0; i < gridSize * gridSize; i++) {
    const rawY = rawTopHits[i];
    if (!Number.isFinite(rawY)) {
      groundGrid[i] = 0;
      continue;
    }
    hitCellCount++;
    const normY = rawY - streetLevelY;
    if (normY > OBSTACLE_HEIGHT_THRESHOLD_M) {
      isObstacleCell[i] = 1;
      obstacleTopGrid[i] = normY;
      groundGrid[i] = 0;
    } else {
      groundCellCount++;
      groundGrid[i] = Math.max(-2.5, normY);
    }
  }

  const hasGroundMesh = hitCellCount >= Math.floor(gridSize * gridSize * 0.2) && groundCellCount > 0;

  // Coalesce contiguous obstacle cells per Z row into clean ObstacleBox entries
  const obstacles: ObstacleBox[] = [];
  for (let iz = 0; iz < gridSize; iz++) {
    const z = sampleMinZ + (iz + 0.5) * cellD;
    let ix = 0;
    while (ix < gridSize) {
      const idx = iz * gridSize + ix;
      if (!isObstacleCell[idx]) {
        ix++;
        continue;
      }
      const startIx = ix;
      let maxH = obstacleTopGrid[idx];
      while (ix + 1 < gridSize && isObstacleCell[iz * gridSize + ix + 1]) {
        ix++;
        maxH = Math.max(maxH, obstacleTopGrid[iz * gridSize + ix]);
      }
      const endIx = ix;
      const runCells = endIx - startIx + 1;
      const runWidth = runCells * cellW;
      const centerX = sampleMinX + ((startIx + endIx) * 0.5 + 0.5) * cellW;
      obstacles.push({
        id: `custom-bld-${iz}-${startIx}`,
        x: centerX,
        y: 0,
        z,
        width: runWidth,
        height: maxH,
        depth: cellD,
        kind: 'building',
      });
      ix++;
    }
  }

  // Build passableGrid: 0 = obstacle/void, 1 = passable ground, 2 = buffered road corridor (>=1 cell from obstacles)
  const passableGrid = new Uint8Array(gridSize * gridSize);
  for (let iz = 0; iz < gridSize; iz++) {
    for (let ix = 0; ix < gridSize; ix++) {
      const idx = iz * gridSize + ix;
      if (isObstacleCell[idx]) continue;
      if (hasGroundMesh && !Number.isFinite(rawTopHits[idx])) continue;
      let hasAdjacentObstacle = false;
      for (let dz = -1; dz <= 1 && !hasAdjacentObstacle; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = ix + dx;
          const nz = iz + dz;
          if (nx < 0 || nx >= gridSize || nz < 0 || nz >= gridSize) {
            hasAdjacentObstacle = true;
            break;
          }
          if (isObstacleCell[nz * gridSize + nx]) {
            hasAdjacentObstacle = true;
            break;
          }
        }
      }
      passableGrid[idx] = hasAdjacentObstacle ? 1 : 2;
    }
  }

  // Collect open road/ground cells sorted by proximity to (0, 0)
  const openCells: { x: number; y: number; z: number; dist0: number; level: number }[] = [];
  for (let iz = 0; iz < gridSize; iz++) {
    const z = sampleMinZ + (iz + 0.5) * cellD;
    for (let ix = 0; ix < gridSize; ix++) {
      const idx = iz * gridSize + ix;
      const level = passableGrid[idx];
      if (level === 0) continue;
      const x = sampleMinX + (ix + 0.5) * cellW;
      const y = groundGrid[idx];
      if (isPointClearOfObstacles(x, z, obstacles, 1.8)) {
        openCells.push({ x, y, z, dist0: Math.hypot(x, z), level });
      }
    }
  }
  openCells.sort((a, b) => a.dist0 - b.dist0);

  // Place Landing Pad at (0,0) if unobstructed, otherwise nearest open plaza/corridor spot
  let padPos = { x: 0, y: 0, z: 0, radius: 3.2 };
  if (isPointClearOfObstacles(0, 0, obstacles, 3.8)) {
    const y0 = sampleCustomCityGroundY(
      { minX: sampleMinX, maxX: sampleMaxX, minZ: sampleMinZ, maxZ: sampleMaxZ, gridSize, groundGrid, hasGroundMesh },
      0,
      0
    );
    padPos = { x: 0, y: y0, z: 0, radius: 3.2 };
  } else if (openCells.length > 0) {
    const best =
      openCells.find((c) => isPointClearOfObstacles(c.x, c.z, obstacles, 3.6)) ??
      openCells.find((c) => c.level === 2) ??
      openCells[0];
    padPos = { x: best.x, y: best.y, z: best.z, radius: 3.2 };
  }

  // Pick up to 3 well-spaced open spots for parked cars near the pad
  const parkedSpots: ParkedSpot[] = [];
  const preferredCandidates = [
    { x: padPos.x - 6.4, z: padPos.z - 18, rotY: Math.PI },
    { x: padPos.x + 6.4, z: padPos.z - 20, rotY: 0 },
    { x: padPos.x - 6.4, z: padPos.z + 18, rotY: Math.PI },
  ];

  const spatialHeader = {
    minX: sampleMinX,
    maxX: sampleMaxX,
    minZ: sampleMinZ,
    maxZ: sampleMaxZ,
    gridSize,
    groundGrid,
    hasGroundMesh,
  };

  for (const cand of preferredCandidates) {
    if (
      cand.x >= sampleMinX &&
      cand.x <= sampleMaxX &&
      cand.z >= sampleMinZ &&
      cand.z <= sampleMaxZ &&
      isPointClearOfObstacles(cand.x, cand.z, obstacles, 2.3) &&
      Math.hypot(cand.x - padPos.x, cand.z - padPos.z) > 6.5
    ) {
      parkedSpots.push({
        x: cand.x,
        y: sampleCustomCityGroundY(spatialHeader, cand.x, cand.z),
        z: cand.z,
        rotY: cand.rotY,
      });
    }
  }

  if (parkedSpots.length < 3) {
    for (const c of openCells) {
      if (parkedSpots.length >= 3) break;
      const dPad = Math.hypot(c.x - padPos.x, c.z - padPos.z);
      if (dPad < 8 || dPad > 44) continue;
      if (parkedSpots.some((p) => Math.hypot(p.x - c.x, p.z - c.z) < 7)) continue;
      const angleToPad = Math.atan2(padPos.x - c.x, padPos.z - c.z);
      parkedSpots.push({ x: c.x, y: c.y, z: c.z, rotY: angleToPad });
    }
  }

  // Stratified selection of open road spots across the whole city (not clumped near origin)
  const distantOpen = openCells.filter(
    (c) => Math.hypot(c.x - padPos.x, c.z - padPos.z) >= 11
  );
  const corridorOpen = distantOpen.filter((c) => c.level === 2);
  const sourcePool = corridorOpen.length >= 16 ? corridorOpen : distantOpen;
  const stride = Math.max(1, Math.floor(sourcePool.length / 96));
  const openRoadSpots: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < sourcePool.length && openRoadSpots.length < 96; i += stride) {
    const c = sourcePool[i];
    openRoadSpots.push({ x: c.x, y: c.y, z: c.z });
  }

  const { isPositionBlockedByMesh, checkDroneMeshSweep } = createMeshCollisionCheckers(
    cityRoot,
    spatialHeader
  );

  return {
    minX: sampleMinX,
    maxX: sampleMaxX,
    minZ: sampleMinZ,
    maxZ: sampleMaxZ,
    gridSize,
    cellW,
    cellD,
    groundGrid,
    passableGrid,
    hasGroundMesh,
    padPos,
    obstacles,
    parkedSpots,
    openRoadSpots,
    isPositionBlockedByMesh,
    checkDroneMeshSweep,
  };
}

function worldToGridCell(
  x: number,
  z: number,
  spatial: Pick<
    CustomCitySpatialData,
    'minX' | 'maxX' | 'minZ' | 'maxZ' | 'gridSize'
  >
): { ix: number; iz: number } {
  const spanX = Math.max(0.001, spatial.maxX - spatial.minX);
  const spanZ = Math.max(0.001, spatial.maxZ - spatial.minZ);
  const u = THREE.MathUtils.clamp((x - spatial.minX) / spanX, 0, 1);
  const v = THREE.MathUtils.clamp((z - spatial.minZ) / spanZ, 0, 1);
  return {
    ix: Math.min(spatial.gridSize - 1, Math.max(0, Math.floor(u * (spatial.gridSize - 1e-4)))),
    iz: Math.min(spatial.gridSize - 1, Math.max(0, Math.floor(v * (spatial.gridSize - 1e-4)))),
  };
}

function gridCellToWorld(
  ix: number,
  iz: number,
  spatial: Pick<CustomCitySpatialData, 'minX' | 'minZ' | 'cellW' | 'cellD'>
): TargetWaypoint {
  return {
    x: spatial.minX + (ix + 0.5) * spatial.cellW,
    z: spatial.minZ + (iz + 0.5) * spatial.cellD,
  };
}

function findNearestPassableCell(
  startIx: number,
  startIz: number,
  spatial: CustomCitySpatialData
): { ix: number; iz: number } | null {
  const n = spatial.gridSize;
  const clampX = Math.min(n - 1, Math.max(0, startIx));
  const clampZ = Math.min(n - 1, Math.max(0, startIz));
  if (spatial.passableGrid[clampZ * n + clampX] >= 1) {
    return { ix: clampX, iz: clampZ };
  }

  let bestCell: { ix: number; iz: number } | null = null;
  let bestDist = Infinity;
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      const level = spatial.passableGrid[iz * n + ix];
      if (level === 0) continue;
      const d = Math.hypot(ix - clampX, iz - clampZ) - (level === 2 ? 0.5 : 0);
      if (d < bestDist) {
        bestDist = d;
        bestCell = { ix, iz };
      }
    }
  }
  return bestCell;
}

/**
 * 4-connected BFS pathfinding on passable street cells so vehicles route cleanly
 * around city buildings instead of cutting across blocks.
 */
function findGridStreetPath(
  from: { ix: number; iz: number },
  to: { ix: number; iz: number },
  spatial: CustomCitySpatialData,
  minLevel: 1 | 2
): TargetWaypoint[] | null {
  const n = spatial.gridSize;
  const startIdx = from.iz * n + from.ix;
  const goalIdx = to.iz * n + to.ix;
  if (startIdx === goalIdx) {
    return [gridCellToWorld(from.ix, from.iz, spatial)];
  }
  if (spatial.passableGrid[startIdx] < minLevel || spatial.passableGrid[goalIdx] < minLevel) {
    return null;
  }

  const parent = new Int32Array(n * n);
  parent.fill(-1);
  const visited = new Uint8Array(n * n);
  const queue = new Int32Array(n * n);
  let head = 0;
  let tail = 0;

  queue[tail++] = startIdx;
  visited[startIdx] = 1;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let found = false;
  while (head < tail) {
    const cur = queue[head++];
    if (cur === goalIdx) {
      found = true;
      break;
    }
    const cx = cur % n;
    const cz = (cur - cx) / n;
    for (const [dx, dz] of dirs) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (nx < 0 || nx >= n || nz < 0 || nz >= n) continue;
      const nIdx = nz * n + nx;
      if (visited[nIdx] || spatial.passableGrid[nIdx] < minLevel) continue;
      visited[nIdx] = 1;
      parent[nIdx] = cur;
      queue[tail++] = nIdx;
    }
  }

  if (!found) return null;

  const rawPoints: TargetWaypoint[] = [];
  let trace = goalIdx;
  while (trace !== -1) {
    const tx = trace % n;
    const tz = (trace - tx) / n;
    rawPoints.push(gridCellToWorld(tx, tz, spatial));
    if (trace === startIdx) break;
    trace = parent[trace];
  }
  rawPoints.reverse();

  // Line-of-sight simplification that strictly preserves obstacle clearance
  const simplified: TargetWaypoint[] = [rawPoints[0]];
  let anchor = 0;
  while (anchor < rawPoints.length - 1) {
    let furthest = anchor + 1;
    for (let probe = rawPoints.length - 1; probe > anchor + 1; probe--) {
      if (
        isSegmentClearOfObstacles(
          rawPoints[anchor].x,
          rawPoints[anchor].z,
          rawPoints[probe].x,
          rawPoints[probe].z,
          spatial.obstacles,
          2.0
        )
      ) {
        furthest = probe;
        break;
      }
    }
    simplified.push(rawPoints[furthest]);
    anchor = furthest;
  }

  return simplified;
}

/**
 * Re-anchors moving armored targets cleanly onto the custom city's open corridors & ground elevation
 * using BFS road-corridor pathfinding so tanks/vehicles drive along streets and NEVER cut through buildings.
 */
export function adaptTargetsToCustomCity(
  targets: SimTarget[],
  spatial: CustomCitySpatialData
): SimTarget[] {
  const spots = spatial.openRoadSpots;

  return targets.map((t, idx) => {
    const startClear = isPointClearOfObstacles(t.x, t.z, spatial.obstacles, 2.2);
    let routeClear = startClear && t.route.length >= 2;
    if (routeClear) {
      for (let i = 0; i < t.route.length; i++) {
        const a = t.route[i];
        const b = t.route[(i + 1) % t.route.length];
        if (
          !isPointClearOfObstacles(a.x, a.z, spatial.obstacles, 2.0) ||
          !isSegmentClearOfObstacles(a.x, a.z, b.x, b.z, spatial.obstacles, 2.0)
        ) {
          routeClear = false;
          break;
        }
      }
    }

    let nextRoute: TargetWaypoint[] = t.route;

    if (!routeClear && spots.length >= 2) {
      // Pick 3-4 well-spaced road anchors from different parts of the city
      const anchorCells: { ix: number; iz: number }[] = [];
      const count = Math.min(4, spots.length);
      const stride = Math.max(1, Math.floor(spots.length / (targets.length * 3)));
      for (let k = 0; k < spots.length && anchorCells.length < count; k++) {
        const cand = spots[(idx * 7 + k * stride) % spots.length];
        if (
          anchorCells.some((c) => {
            const w = gridCellToWorld(c.ix, c.iz, spatial);
            return Math.hypot(w.x - cand.x, w.z - cand.z) < 12;
          })
        ) {
          continue;
        }
        const cell = findNearestPassableCell(
          worldToGridCell(cand.x, cand.z, spatial).ix,
          worldToGridCell(cand.x, cand.z, spatial).iz,
          spatial
        );
        if (cell) anchorCells.push(cell);
      }

      if (anchorCells.length >= 2) {
        const routedLoop: TargetWaypoint[] = [];
        for (let k = 0; k < anchorCells.length; k++) {
          const fromCell = anchorCells[k];
          const toCell = anchorCells[(k + 1) % anchorCells.length];
          const seg =
            findGridStreetPath(fromCell, toCell, spatial, 2) ??
            findGridStreetPath(fromCell, toCell, spatial, 1);

          if (seg && seg.length > 0) {
            const startSlice = k === 0 ? 0 : 1;
            for (let s = startSlice; s < seg.length; s++) {
              // Avoid duplicating closing vertex if identical to origin
              if (k === anchorCells.length - 1 && s === seg.length - 1) continue;
              routedLoop.push(seg[s]);
            }
          }
        }
        if (routedLoop.length >= 2) {
          nextRoute = routedLoop;
        } else {
          // Fallback: ping-pong along a verified unobstructed two-point road segment
          const p0 = gridCellToWorld(anchorCells[0].ix, anchorCells[0].iz, spatial);
          const p1 = gridCellToWorld(anchorCells[1].ix, anchorCells[1].iz, spatial);
          const directSeg =
            findGridStreetPath(anchorCells[0], anchorCells[1], spatial, 1) ?? [p0, p1];
          nextRoute =
            directSeg.length >= 2
              ? [...directSeg, ...directSeg.slice(1, -1).reverse()]
              : [p0, p1];
        }
      }
    }

    const start = nextRoute[0] ?? { x: t.x, z: t.z };
    const next = nextRoute[1] ?? start;
    const yaw = Math.atan2(next.x - start.x, next.z - start.z);
    const y = sampleCustomCityGroundY(spatial, start.x, start.z);

    return {
      ...t,
      x: start.x,
      y,
      z: start.z,
      yaw,
      route: nextRoute,
      routeIndex: 1 % nextRoute.length,
    };
  });
}
