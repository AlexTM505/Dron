import type { DroneState, EnvironmentPreset, SimControlInput } from '../types/uav';
import { groundHeightAt, type ObstacleBox } from './physics';

export type TargetKind = 'tank' | 'vehicle';

export interface TargetWaypoint {
  x: number;
  z: number;
}

export interface SimTarget {
  id: string;
  label: string;
  kind: TargetKind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  speed: number;
  hitRadius: number;
  points: number;
  destroyed: boolean;
  destroyedAtSec: number | null;
  route: TargetWaypoint[];
  routeIndex: number;
}

export interface ExplosionEvent {
  id: string;
  x: number;
  y: number;
  z: number;
  startedAtSec: number;
  kind: TargetKind;
  points: number;
}

export interface TargetGameState {
  wave: number;
  score: number;
  hits: number;
  dronesUsed: number;
  targets: SimTarget[];
  explosions: ExplosionEvent[];
  lockedTargetId: string | null;
  lastHitLabel: string | null;
  lastHitPoints: number;
  respawnTimerSec: number; // > 0 while watching explosion before next kamikaze drone launches
  waveCleared: boolean;
}

function makeTarget(
  id: string,
  label: string,
  kind: TargetKind,
  route: TargetWaypoint[],
  speed: number,
  env: EnvironmentPreset
): SimTarget {
  const start = route[0];
  const next = route[1] ?? route[0];
  const dx = next.x - start.x;
  const dz = next.z - start.z;
  const yaw = Math.atan2(dx, dz);
  const y = groundHeightAt(start.x, start.z, env);
  return {
    id,
    label,
    kind,
    x: start.x,
    y,
    z: start.z,
    vx: 0,
    vz: 0,
    yaw,
    speed,
    hitRadius: kind === 'tank' ? 2.55 : 2.15,
    points: kind === 'tank' ? 150 : 100,
    destroyed: false,
    destroyedAtSec: null,
    route,
    routeIndex: 1 % route.length,
  };
}

export function createTargetWave(env: EnvironmentPreset, wave = 1): SimTarget[] {
  const speedBoost = Math.min(2.2, (wave - 1) * 0.45);

  if (env === 'urban-inspection') {
    return [
      makeTarget(
        'tgt-tank-1',
        'Tank T-72 (Nyşan)',
        'tank',
        [
          { x: 0, z: -16 },
          { x: 0, z: -36 },
          { x: 36, z: -36 },
          { x: 36, z: 0 },
          { x: 10, z: 0 },
          { x: 36, z: 0 },
          { x: 36, z: -36 },
          { x: 0, z: -36 },
        ],
        4.4 + speedBoost,
        env
      ),
      makeTarget(
        'tgt-veh-1',
        'Brone-awto (Merkezi şaýol)',
        'vehicle',
        [
          { x: -36, z: -36 },
          { x: 36, z: -36 },
          { x: 36, z: 36 },
          { x: -36, z: 36 },
        ],
        7.2 + speedBoost,
        env
      ),
      makeTarget(
        'tgt-tank-2',
        'Tank #2 (Gündogar zolak)',
        'tank',
        [
          { x: 36, z: 24 },
          { x: 36, z: -36 },
          { x: -36, z: -36 },
          { x: -36, z: 24 },
        ],
        4.8 + speedBoost,
        env
      ),
      makeTarget(
        'tgt-veh-2',
        'Patrul Maşyn #2',
        'vehicle',
        [
          { x: -36, z: 36 },
          { x: -36, z: -36 },
          { x: 0, z: -36 },
          { x: 0, z: -14 },
          { x: 0, z: -36 },
          { x: -36, z: -36 },
        ],
        6.6 + speedBoost,
        env
      ),
      makeTarget(
        'tgt-tank-3',
        'Tank #3 (Demirgazyk)',
        'tank',
        [
          { x: -16, z: -36 },
          { x: 18, z: -36 },
          { x: 18, z: -34 },
          { x: -16, z: -34 },
        ],
        4.2 + speedBoost,
        env
      ),
    ];
  }

  if (env === 'mountain-valley') {
    return [
      makeTarget(
        'tgt-tank-1',
        'Dag Tanky #1',
        'tank',
        [
          { x: -10, z: -18 },
          { x: 10, z: -32 },
          { x: -8, z: -48 },
          { x: -16, z: -30 },
        ],
        4.2 + speedBoost,
        env
      ),
      makeTarget(
        'tgt-veh-1',
        'Brone-ulag #1',
        'vehicle',
        [
          { x: 14, z: -14 },
          { x: -14, z: -24 },
          { x: 12, z: -42 },
          { x: 20, z: -26 },
        ],
        6.4 + speedBoost,
        env
      ),
      makeTarget(
        'tgt-tank-2',
        'Dag Tanky #2',
        'tank',
        [
          { x: 4, z: -26 },
          { x: 22, z: -38 },
          { x: 0, z: -56 },
          { x: -18, z: -40 },
        ],
        4.6 + speedBoost,
        env
      ),
      makeTarget(
        'tgt-veh-2',
        'Razwedka Maşyny #2',
        'vehicle',
        [
          { x: -20, z: -16 },
          { x: 18, z: -16 },
          { x: 18, z: -36 },
          { x: -20, z: -36 },
        ],
        6.8 + speedBoost,
        env
      ),
    ];
  }

  // training-field (Open armored range)
  return [
    makeTarget(
      'tgt-tank-1',
      'Tank T-72 #1',
      'tank',
      [
        { x: -16, z: -20 },
        { x: 16, z: -20 },
        { x: 16, z: -42 },
        { x: -16, z: -42 },
      ],
      4.5 + speedBoost,
      env
    ),
    makeTarget(
      'tgt-veh-1',
      'Harby Maşyn #1',
      'vehicle',
      [
        { x: 20, z: -14 },
        { x: -20, z: -34 },
        { x: 20, z: -50 },
        { x: 28, z: -28 },
      ],
      7.4 + speedBoost,
      env
    ),
    makeTarget(
      'tgt-tank-2',
      'Tank #2 (Orta poligon)',
      'tank',
      [
        { x: 0, z: -26 },
        { x: -24, z: -26 },
        { x: -24, z: -48 },
        { x: 0, z: -48 },
      ],
      4.9 + speedBoost,
      env
    ),
    makeTarget(
      'tgt-veh-2',
      'Taktiki Pikap #2',
      'vehicle',
      [
        { x: -28, z: -12 },
        { x: 26, z: -12 },
        { x: 26, z: -32 },
        { x: -28, z: -32 },
      ],
      6.9 + speedBoost,
      env
    ),
    makeTarget(
      'tgt-tank-3',
      'Tank #3 (Uzak zolak)',
      'tank',
      [
        { x: 10, z: -36 },
        { x: 30, z: -36 },
        { x: 30, z: -56 },
        { x: 10, z: -56 },
      ],
      4.4 + speedBoost,
      env
    ),
  ];
}

export function createInitialTargetGameState(
  env: EnvironmentPreset,
  wave = 1,
  carryScore = 0,
  carryDrones = 1
): TargetGameState {
  const targets = createTargetWave(env, wave);
  return {
    wave,
    score: carryScore,
    hits: 0,
    dronesUsed: carryDrones,
    targets,
    explosions: [],
    lockedTargetId: targets[0]?.id ?? null,
    lastHitLabel: null,
    lastHitPoints: 0,
    respawnTimerSec: 0,
    waveCleared: false,
  };
}

export type CustomPointBlockedFn = (
  x: number,
  y: number,
  z: number,
  radius: number
) => boolean;

export function isPointBlockedByObstacles(
  x: number,
  y: number,
  z: number,
  radius: number,
  obstacles: ObstacleBox[],
  env: EnvironmentPreset,
  groundSampler?: (x: number, z: number) => number
): boolean {
  for (const obs of obstacles) {
    const baseY =
      obs.y !== 0
        ? obs.y
        : groundSampler
        ? groundSampler(obs.x, obs.z)
        : groundHeightAt(obs.x, obs.z, env);
    const topY = baseY + obs.height;
    // Ignore overhead bridges high above target hull (> 2.6m clearance)
    if (baseY > y + 2.6 || topY < y + 0.1) continue;
    const hw = obs.width * 0.5 + radius;
    const hd = obs.depth * 0.5 + radius;
    if (x >= obs.x - hw && x <= obs.x + hw && z >= obs.z - hd && z <= obs.z + hd) {
      return true;
    }
  }
  return false;
}

export function isSegmentClearOfObstacles(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  obstacles: ObstacleBox[],
  clearanceM = 2.0
): boolean {
  if (obstacles.length === 0) return true;
  const dist = Math.hypot(bx - ax, bz - az);
  const steps = Math.max(2, Math.ceil(dist / 1.25));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const px = ax + (bx - ax) * u;
    const pz = az + (bz - az) * u;
    for (const obs of obstacles) {
      const hw = obs.width * 0.5 + clearanceM;
      const hd = obs.depth * 0.5 + clearanceM;
      if (px >= obs.x - hw && px <= obs.x + hw && pz >= obs.z - hd && pz <= obs.z + hd) {
        return false;
      }
    }
  }
  return true;
}

export function stepTargets(
  targets: SimTarget[],
  env: EnvironmentPreset,
  dt: number,
  groundSampler?: (x: number, z: number) => number,
  obstacles: ObstacleBox[] = [],
  customBlockedChecker?: CustomPointBlockedFn
): SimTarget[] {
  const sampleGround = (x: number, z: number) =>
    groundSampler ? groundSampler(x, z) : groundHeightAt(x, z, env);

  return targets.map((t) => {
    if (t.destroyed || t.route.length === 0) {
      return { ...t, vx: 0, vz: 0 };
    }
    const wp = t.route[t.routeIndex];
    const dx = wp.x - t.x;
    const dz = wp.z - t.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 1.2) {
      const nextIdx = (t.routeIndex + 1) % t.route.length;
      const nextWp = t.route[nextIdx];
      const ndx = nextWp.x - t.x;
      const ndz = nextWp.z - t.z;
      return {
        ...t,
        routeIndex: nextIdx,
        yaw: Math.atan2(ndx, ndz),
      };
    }

    const radius = t.kind === 'tank' ? 1.85 : 1.55;
    const isBlocked = (cx: number, cy: number, cz: number): boolean =>
      (obstacles.length > 0 &&
        isPointBlockedByObstacles(cx, cy, cz, radius, obstacles, env, groundSampler)) ||
      Boolean(customBlockedChecker?.(cx, cy, cz, radius));

    const step = Math.min(dist, t.speed * dt);
    const dirX = dx / dist;
    const dirZ = dz / dist;
    const nx = t.x + dirX * step;
    const nz = t.z + dirZ * step;
    const ny = sampleGround(nx, nz);

    if (!isBlocked(nx, ny, nz)) {
      return {
        ...t,
        x: nx,
        y: ny,
        z: nz,
        vx: dirX * t.speed,
        vz: dirZ * t.speed,
        yaw: Math.atan2(dirX, dirZ),
      };
    }

    // Try axis-aligned or perpendicular slide along building facade so target never enters wall
    const candidates: Array<{ cx: number; cz: number }> = [
      { cx: nx, cz: t.z },
      { cx: t.x, cz: nz },
      { cx: t.x - dirZ * step, cz: t.z + dirX * step },
      { cx: t.x + dirZ * step, cz: t.z - dirX * step },
    ];

    for (const cand of candidates) {
      const moveLen = Math.hypot(cand.cx - t.x, cand.cz - t.z);
      if (moveLen < 0.005) continue;
      const cy = sampleGround(cand.cx, cand.cz);
      if (!isBlocked(cand.cx, cy, cand.cz)) {
        const vx = ((cand.cx - t.x) / moveLen) * t.speed;
        const vz = ((cand.cz - t.z) / moveLen) * t.speed;
        return {
          ...t,
          x: cand.cx,
          y: cy,
          z: cand.cz,
          vx,
          vz,
          yaw: Math.atan2(cand.cx - t.x, cand.cz - t.z),
        };
      }
    }

    // Cornered against building: advance toward next waypoint instead of driving into the wall
    const nextIdx = (t.routeIndex + 1) % t.route.length;
    const nextWp = t.route[nextIdx];
    return {
      ...t,
      routeIndex: nextIdx,
      vx: 0,
      vz: 0,
      yaw: Math.atan2(nextWp.x - t.x, nextWp.z - t.z),
    };
  });
}

export function findNearestActiveTarget(
  drone: Pick<DroneState, 'x' | 'y' | 'z'>,
  targets: SimTarget[]
): SimTarget | null {
  let best: SimTarget | null = null;
  let bestDist = Infinity;
  for (const t of targets) {
    if (t.destroyed) continue;
    const d = Math.hypot(t.x - drone.x, t.y + 1.0 - drone.y, t.z - drone.z);
    if (d < bestDist) {
      bestDist = d;
      best = t;
    }
  }
  return best;
}

export function checkTargetStrike(
  drone: Pick<DroneState, 'x' | 'y' | 'z'>,
  targets: SimTarget[]
): SimTarget | null {
  for (const t of targets) {
    if (t.destroyed) continue;
    const horiz = Math.hypot(drone.x - t.x, drone.z - t.z);
    const dy = drone.y - t.y;
    // Tank/vehicle hull spans roughly y..y+2.4m
    if (horiz <= t.hitRadius && dy >= -0.3 && dy <= 2.65) {
      return t;
    }
  }
  return null;
}

/**
 * Computes FPV kamikaze guidance control inputs toward a moving target.
 * Predicts slightly ahead along target velocity so the drone smoothly catches up and dives in.
 */
export function computeChaseInput(
  drone: Pick<DroneState, 'x' | 'y' | 'z' | 'yaw'>,
  target: SimTarget,
  obstacles: ObstacleBox[] = [],
  env: EnvironmentPreset = 'urban-inspection',
  groundSampler?: (x: number, z: number) => number
): SimControlInput {
  const distHoriz = Math.hypot(target.x - drone.x, target.z - drone.z);
  const leadSec = Math.min(0.6, distHoriz / 26);
  const aimX = target.x + target.vx * leadSec;
  const aimZ = target.z + target.vz * leadSec;
  // Smooth proportional terminal dive: cruise ~3.2m high when far, ramp smoothly down to 0.95m hull center as distHoriz closes
  const heightOffset = Math.min(3.2, Math.max(0.95, 0.95 + (distHoriz - 6) * 0.25));
  let aimY = target.y + heightOffset;

  // Obstacle-aware FPV city routing: sample flight corridor against exact building AABBs & climb cleanly above
  let climbBrake = false;
  if (obstacles.length > 0 && distHoriz > 3.5) {
    const segX = aimX - drone.x;
    const segZ = aimZ - drone.z;
    const segSamples = Math.max(8, Math.min(24, Math.ceil(distHoriz / 3.0)));

    let highestBlockingTopY = 0;
    let nearestBlockingDist = Infinity;

    for (const obs of obstacles) {
      const obsBaseY =
        obs.y !== 0
          ? obs.y
          : groundSampler
          ? groundSampler(obs.x, obs.z)
          : groundHeightAt(obs.x, obs.z, env);
      const obsTopY = obsBaseY + obs.height + 2.8;
      if (drone.y >= obsTopY) continue;

      const hw = obs.width * 0.5 + 2.0;
      const hd = obs.depth * 0.5 + 2.0;
      let hitsObs = false;
      let hitDist = Infinity;

      for (let s = 0; s <= segSamples; s++) {
        const u = s / segSamples;
        const sx = drone.x + segX * u;
        const sz = drone.z + segZ * u;
        if (sx >= obs.x - hw && sx <= obs.x + hw && sz >= obs.z - hd && sz <= obs.z + hd) {
          hitsObs = true;
          hitDist = Math.hypot(sx - drone.x, sz - drone.z);
          break;
        }
      }

      if (hitsObs) {
        highestBlockingTopY = Math.max(highestBlockingTopY, obsTopY);
        if (hitDist < nearestBlockingDist) {
          nearestBlockingDist = hitDist;
        }
      }
    }

    if (highestBlockingTopY > 0) {
      aimY = Math.max(aimY, highestBlockingTopY + 1.4);
      if (nearestBlockingDist < 12.0 && drone.y < highestBlockingTopY - 0.8) {
        climbBrake = true;
      }
    }
  }

  const dx = aimX - drone.x;
  const dz = aimZ - drone.z;
  // In physics.ts: forward direction is (-sin(yaw), -cos(yaw))
  // Solve -sin(yaw) = dx/len, -cos(yaw) = dz/len => desiredYaw = atan2(-dx, -dz)
  const desiredYaw = Math.atan2(-dx, -dz);
  let yawDiff = desiredYaw - drone.yaw;
  while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
  while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;

  // yawInput > 0 decreases yaw (turns clockwise/right), yawInput < 0 increases yaw (turns left)
  const yawInput = Math.max(-1, Math.min(1, -yawDiff * 2.8));

  // Climb briskly if lifting off or clearing a tall city building before full forward pitch
  const alignFactor = Math.max(0.35, Math.cos(yawDiff));
  const liftoffFactor = climbBrake ? 0.35 : drone.y < 1.1 ? 0.55 : 1.0;
  const pitchInput = distHoriz > 0.8 ? alignFactor * liftoffFactor : 0.45;

  const dy = aimY - drone.y;
  const minDiveThrottle = distHoriz > 5.5 ? -0.42 : -0.85;
  const throttleInput = Math.max(minDiveThrottle, Math.min(1, dy * 0.78));

  return {
    pitchInput,
    rollInput: 0,
    yawInput,
    throttleInput,
  };
}
