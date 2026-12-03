import type {
  DroneState,
  EnvironmentPreset,
  MissionConfig,
  SimControlInput,
  SimSettings,
} from '../types/uav';

export interface ObstacleBox {
  id: string;
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  kind: 'building' | 'tower' | 'tree' | 'rock' | 'gate';
}

export const DEFAULT_DRONE_RADIUS = 0.65;
export const LANDING_PAD_POS = { x: 0, z: 0, radius: 3.2 };

export function createInitialDroneState(): DroneState {
  return {
    x: 0,
    y: 0.42,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    pitch: 0,
    roll: 0,
    yaw: 0,
    throttle: 0,
    battery: 100,
    voltage: 25.2,
    flightTimeSec: 0,
    distanceFlownM: 0,
    maxAltitudeM: 0,
    maxSpeedMs: 0,
    crashed: false,
    landed: true,
    completedWaypoints: [],
    missionCompleted: false,
    rotorPhase: 0,
  };
}

export function groundHeightAt(x: number, z: number, env: EnvironmentPreset): number {
  const distFromPad = Math.hypot(x - LANDING_PAD_POS.x, z - LANDING_PAD_POS.z);
  if (distFromPad < 7.5) {
    return 0;
  }
  const padBlend = Math.min(1, Math.max(0, (distFromPad - 7.5) / 10));

  if (env === 'training-field') {
    const gentle = Math.sin(x * 0.045) * Math.cos(z * 0.045) * 0.8;
    return Math.max(0, gentle * padBlend);
  }
  if (env === 'mountain-valley') {
    const valley =
      Math.sin(x * 0.06) * 2.2 +
      Math.cos(z * 0.05) * 2.4 +
      Math.max(0, (Math.abs(x) - 28) * 0.35);
    return Math.max(0, valley * padBlend);
  }
  // urban-inspection: mostly flat asphalt plaza
  return 0;
}

export function getEnvironmentObstacles(env: EnvironmentPreset): ObstacleBox[] {
  if (env === 'training-field') {
    return [
      { id: 'tf-tower-1', x: 18, y: 0, z: -22, width: 3.2, height: 12, depth: 3.2, kind: 'tower' },
      { id: 'tf-tower-2', x: -20, y: 0, z: -32, width: 3.2, height: 14, depth: 3.2, kind: 'tower' },
      { id: 'tf-hangar', x: -16, y: 0, z: 12, width: 10, height: 5.5, depth: 8, kind: 'building' },
      { id: 'tf-tree-1', x: 14, y: 0, z: 10, width: 2.8, height: 6.5, depth: 2.8, kind: 'tree' },
      { id: 'tf-tree-2', x: 24, y: 0, z: -6, width: 3.0, height: 7.2, depth: 3.0, kind: 'tree' },
      { id: 'tf-tree-3', x: -25, y: 0, z: -12, width: 2.8, height: 6.8, depth: 2.8, kind: 'tree' },
    ];
  }
  if (env === 'mountain-valley') {
    return [
      { id: 'mv-rock-1', x: 16, y: 0, z: -18, width: 6.5, height: 9.5, depth: 6.5, kind: 'rock' },
      { id: 'mv-rock-2', x: -18, y: 0, z: -26, width: 7.0, height: 11.5, depth: 7.0, kind: 'rock' },
      { id: 'mv-tower-1', x: 0, y: 0, z: -42, width: 2.6, height: 15, depth: 2.6, kind: 'tower' },
      { id: 'mv-tree-1', x: 12, y: 0, z: 14, width: 3.2, height: 7.5, depth: 3.2, kind: 'tree' },
      { id: 'mv-tree-2', x: -14, y: 0, z: 8, width: 3.0, height: 7.0, depth: 3.0, kind: 'tree' },
    ];
  }
  // urban-inspection: Full 3D City Map aligned to 160x160 street grid
  return [
    // Inner city district skyscrapers & mid-rise buildings
    { id: 'ub-bld-1', x: -22, y: 0, z: -18, width: 9, height: 18, depth: 9, kind: 'building' },
    { id: 'ub-bld-2', x: 22, y: 0, z: -19, width: 10, height: 24, depth: 9, kind: 'building' },
    { id: 'ub-bld-3', x: 0, y: 0, z: -56, width: 14, height: 22, depth: 10, kind: 'building' },
    { id: 'ub-bld-4', x: -21, y: 0, z: 17, width: 10, height: 12, depth: 10, kind: 'building' },
    { id: 'ub-bld-5', x: 22, y: 0, z: 18, width: 10, height: 15, depth: 10, kind: 'building' },
    // Outer avenue skyscrapers framing the skyline
    { id: 'ub-bld-6', x: -48, y: 0, z: -20, width: 12, height: 26, depth: 12, kind: 'building' },
    { id: 'ub-bld-7', x: 48, y: 0, z: -22, width: 12, height: 28, depth: 12, kind: 'building' },
    { id: 'ub-bld-8', x: -22, y: 0, z: -49, width: 11, height: 20, depth: 11, kind: 'building' },
    { id: 'ub-bld-9', x: 22, y: 0, z: -49, width: 11, height: 21, depth: 11, kind: 'building' },
    { id: 'ub-bld-10', x: -48, y: 0, z: 20, width: 12, height: 16, depth: 12, kind: 'building' },
    { id: 'ub-bld-11', x: 48, y: 0, z: 22, width: 12, height: 19, depth: 12, kind: 'building' },
    { id: 'ub-bld-12', x: -20, y: 0, z: 49, width: 12, height: 15, depth: 10, kind: 'building' },
    { id: 'ub-bld-13', x: 20, y: 0, z: 49, width: 12, height: 17, depth: 10, kind: 'building' },
    // City telecom spire
    { id: 'ub-tower', x: 12.0, y: 0, z: -13.5, width: 2.2, height: 15, depth: 2.2, kind: 'tower' },
    // City park trees along green medians
    { id: 'ub-tree-1', x: -19, y: 0, z: -5.5, width: 2.6, height: 6.2, depth: 2.6, kind: 'tree' },
    { id: 'ub-tree-2', x: -26, y: 0, z: -5.5, width: 2.8, height: 6.8, depth: 2.8, kind: 'tree' },
    { id: 'ub-tree-3', x: 19, y: 0, z: -5.5, width: 2.6, height: 6.4, depth: 2.6, kind: 'tree' },
    { id: 'ub-tree-4', x: 26, y: 0, z: -5.5, width: 2.8, height: 7.0, depth: 2.8, kind: 'tree' },
    { id: 'ub-tree-5', x: -21, y: 0, z: -30.5, width: 2.8, height: 6.5, depth: 2.8, kind: 'tree' },
    { id: 'ub-tree-6', x: 21, y: 0, z: -30.5, width: 2.8, height: 6.5, depth: 2.8, kind: 'tree' },
  ];
}

export function checkObstacleCollision(
  x: number,
  y: number,
  z: number,
  obstacles: ObstacleBox[],
  env: EnvironmentPreset,
  radius = DEFAULT_DRONE_RADIUS,
  groundSampler?: (x: number, z: number) => number
): ObstacleBox | null {
  for (const obs of obstacles) {
    const baseY =
      obs.y !== 0
        ? obs.y
        : groundSampler
        ? groundSampler(obs.x, obs.z)
        : groundHeightAt(obs.x, obs.z, env);
    const halfW = obs.width / 2 + radius;
    const halfD = obs.depth / 2 + radius;
    const topY = baseY + obs.height + radius * 0.4;
    if (
      x >= obs.x - halfW &&
      x <= obs.x + halfW &&
      z >= obs.z - halfD &&
      z <= obs.z + halfD &&
      y >= baseY &&
      y <= topY
    ) {
      return obs;
    }
  }
  return null;
}

export function checkSegmentObstacleCollision(
  fromX: number,
  fromY: number,
  fromZ: number,
  toX: number,
  toY: number,
  toZ: number,
  obstacles: ObstacleBox[],
  env: EnvironmentPreset,
  radius = DEFAULT_DRONE_RADIUS,
  groundSampler?: (x: number, z: number) => number
): { obstacle: ObstacleBox; safeX: number; safeY: number; safeZ: number } | null {
  if (obstacles.length === 0) return null;
  const moveDist = Math.hypot(toX - fromX, toY - fromY, toZ - fromZ);
  const steps = Math.max(1, Math.min(24, Math.ceil(moveDist / Math.max(0.25, radius * 0.45))));
  let prevSafeX = fromX;
  let prevSafeY = fromY;
  let prevSafeZ = fromZ;

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const sx = fromX + (toX - fromX) * t;
    const sy = fromY + (toY - fromY) * t;
    const sz = fromZ + (toZ - fromZ) * t;
    const hit = checkObstacleCollision(sx, sy, sz, obstacles, env, radius, groundSampler);
    if (hit) {
      return { obstacle: hit, safeX: prevSafeX, safeY: prevSafeY, safeZ: prevSafeZ };
    }
    prevSafeX = sx;
    prevSafeY = sy;
    prevSafeZ = sz;
  }
  return null;
}

export function normalizeGamepadInput(gp: Gamepad | null): SimControlInput | null {
  if (!gp || !gp.connected) return null;
  const deadzone = (v: number) => (Math.abs(v) < 0.12 ? 0 : v);
  const axes = gp.axes;
  // Standard Mode 2 RC mapping:
  // Left stick: axis 0 = yaw, axis 1 = throttle (-up / +down)
  // Right stick: axis 2 = roll, axis 3 = pitch (-up / +down)
  const yawInput = deadzone(axes[0] ?? 0);
  const throttleInput = -deadzone(axes[1] ?? 0);
  const rollInput = deadzone(axes[2] ?? 0);
  const pitchInput = -deadzone(axes[3] ?? 0);
  return { pitchInput, rollInput, yawInput, throttleInput };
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

export function stepDronePhysics(
  prev: DroneState,
  input: SimControlInput,
  settings: SimSettings,
  obstacles: ObstacleBox[],
  mission: MissionConfig | null,
  rawDt: number,
  groundSampler?: (x: number, z: number) => number,
  padPos = LANDING_PAD_POS,
  customMeshSweep?: CustomMeshSweepFn
): DroneState {
  if (prev.crashed) {
    return prev;
  }

  const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
  const next: DroneState = {
    ...prev,
    completedWaypoints: [...prev.completedWaypoints],
  };

  // Battery depletion check
  if (next.battery <= 0) {
    next.battery = 0;
    next.throttle = 0;
  }

  const sens = Math.min(1.8, Math.max(0.4, settings.sensitivity));
  const maxTiltRad = settings.assistMode === 'acro' ? 0.65 : settings.assistMode === 'stabilized' ? 0.45 : 0.34;
  const tiltSmooth = settings.assistMode === 'training' ? 8.5 : 11.0;

  // Target pitch & roll from user input
  const targetPitch = input.pitchInput * maxTiltRad * sens;
  const targetRoll = -input.rollInput * maxTiltRad * sens;
  const yawRate = 2.1 * sens;

  const alpha = 1 - Math.exp(-tiltSmooth * dt);
  next.pitch = prev.pitch + (targetPitch - prev.pitch) * alpha;
  next.roll = prev.roll + (targetRoll - prev.roll) * alpha;
  next.yaw = prev.yaw - input.yawInput * yawRate * dt;

  // Throttle & vertical acceleration
  // Hover baseline is 0.55; training mode provides gentle auto-hover stabilization when throttleInput === 0
  const hasPower = next.battery > 0;
  let verticalForce = 0;
  if (hasPower) {
    if (settings.assistMode === 'training' && Math.abs(input.throttleInput) < 0.05 && !prev.landed) {
      // Auto-hover damper
      next.throttle = 0.55;
      verticalForce = -prev.vy * 4.5;
    } else if (input.throttleInput > 0) {
      next.throttle = Math.min(1, 0.55 + input.throttleInput * 0.45);
      verticalForce = input.throttleInput * 17.0;
    } else if (input.throttleInput < 0) {
      next.throttle = Math.max(0.1, 0.55 + input.throttleInput * 0.45);
      verticalForce = input.throttleInput * 11.0;
    } else {
      next.throttle = prev.landed ? 0.12 : 0.52;
      verticalForce = prev.landed ? 0 : -1.2;
    }
  } else {
    verticalForce = -9.81;
  }

  // Forward/right horizontal thrust rotated by yaw
  const isFpvHunt = settings.assistMode === 'acro' || settings.gameMode === 'target-hunt';
  const thrustScale = isFpvHunt ? 38.0 : 26.0;
  const forwardThrust = hasPower ? Math.sin(next.pitch) * thrustScale : 0;
  const strafeThrust = hasPower ? -Math.sin(next.roll) * thrustScale : 0;

  const sinY = Math.sin(next.yaw);
  const cosY = Math.cos(next.yaw);

  // In Three.js: yaw = 0 faces -Z, so forward is (-sin(yaw), -cos(yaw)), right is (cos(yaw), -sin(yaw))
  const ax = -sinY * forwardThrust + cosY * strafeThrust;
  const az = -cosY * forwardThrust - sinY * strafeThrust;

  // Wind drift (in m/s)
  const effectiveWind =
    settings.weather === 'windy'
      ? Math.max(settings.windSpeed, 6.5)
      : settings.windSpeed;
  const windRad = (settings.windDirectionDeg * Math.PI) / 180;
  const windVx = Math.cos(windRad) * effectiveWind * 0.38;
  const windVz = Math.sin(windRad) * effectiveWind * 0.38;

  // Aerodynamic drag
  const drag = settings.assistMode === 'training' ? 2.6 : isFpvHunt ? 1.45 : 1.75;
  const windFactor = prev.landed ? 0 : 1;

  next.vx = prev.vx + (ax - (prev.vx - windVx * windFactor) * drag) * dt;
  next.vz = prev.vz + (az - (prev.vz - windVz * windFactor) * drag) * dt;
  next.vy = prev.vy + (verticalForce - prev.vy * 1.9) * dt;

  // Integrate position
  next.x = prev.x + next.vx * dt;
  next.z = prev.z + next.vz * dt;
  next.y = prev.y + next.vy * dt;

  // World soft boundary (radius 115m)
  const radialDist = Math.hypot(next.x, next.z);
  if (radialDist > 115) {
    const scale = 115 / radialDist;
    next.x *= scale;
    next.z *= scale;
    next.vx *= -0.2;
    next.vz *= -0.2;
  }

  // Ground collision / landing check
  const terrainY = groundSampler
    ? groundSampler(next.x, next.z)
    : groundHeightAt(next.x, next.z, settings.environment);
  const minDroneCenterY = terrainY + 0.42;

  if (next.y <= minDroneCenterY) {
    const impactSpeed = Math.abs(prev.vy);
    const horizontalSpeed = Math.hypot(prev.vx, prev.vz);
    if (impactSpeed > 7.8 || (horizontalSpeed > 9.5 && !prev.landed)) {
      next.y = minDroneCenterY;
      next.vx = 0;
      next.vy = 0;
      next.vz = 0;
      next.crashed = true;
      next.crashReason = 'Ýere aşa gaty uruldy (aşaky tizlik ýokary)';
      return next;
    } else {
      next.y = minDroneCenterY;
      next.vy = Math.max(0, next.vy);
      next.vx *= 0.8;
      next.vz *= 0.8;
      next.landed = input.throttleInput <= 0.05;
    }
  } else {
    next.landed = false;
  }

  // Max ceiling (85m)
  if (next.y > 85) {
    next.y = 85;
    next.vy = Math.min(0, next.vy);
  }

  // Swept obstacle collision (AABB grid obstacles + optional real 3D mesh raycast)
  const hitSegment = checkSegmentObstacleCollision(
    prev.x,
    prev.y,
    prev.z,
    next.x,
    next.y,
    next.z,
    obstacles,
    settings.environment,
    DEFAULT_DRONE_RADIUS,
    groundSampler
  );
  if (hitSegment) {
    next.x = hitSegment.safeX;
    next.y = hitSegment.safeY;
    next.z = hitSegment.safeZ;
    next.crashed = true;
    next.vx = 0;
    next.vy = 0;
    next.vz = 0;
    next.crashReason = `Päsgelçilige uruldy (${hitSegment.obstacle.kind})`;
    return next;
  }

  if (
    customMeshSweep &&
    customMeshSweep(prev.x, prev.y, prev.z, next.x, next.y, next.z, DEFAULT_DRONE_RADIUS)
  ) {
    next.x = prev.x;
    next.y = prev.y;
    next.z = prev.z;
    next.crashed = true;
    next.vx = 0;
    next.vy = 0;
    next.vz = 0;
    next.crashReason = 'Binanyň diwaryna ýa-da päsgelçilige uruldy (building)';
    return next;
  }

  // Telemetry stats
  const stepDist = Math.hypot(next.x - prev.x, next.y - prev.y, next.z - prev.z);
  const speed = Math.hypot(next.vx, next.vy, next.vz);
  const altitudeAgl = Math.max(0, next.y - terrainY - 0.42);

  next.flightTimeSec = prev.flightTimeSec + dt;
  next.distanceFlownM = prev.distanceFlownM + stepDist;
  next.maxAltitudeM = Math.max(prev.maxAltitudeM, altitudeAgl);
  next.maxSpeedMs = Math.max(prev.maxSpeedMs, speed);

  // Battery simulation (6S LiPo 25.2V -> 21.0V)
  const loadFactor = next.landed ? 0.15 : 0.7 + next.throttle * 0.9;
  const drain = dt * 0.42 * loadFactor * settings.batteryDrainRate;
  next.battery = Math.max(0, prev.battery - drain);
  next.voltage = Number((21.0 + (next.battery / 100) * 4.2).toFixed(2));

  // Rotor animation phase
  const rpmFactor = next.landed && input.throttleInput <= 0 ? 4 : 18 + next.throttle * 28;
  next.rotorPhase = (prev.rotorPhase + rpmFactor * dt) % (Math.PI * 2);

  // Mission waypoint check
  if (mission && !next.missionCompleted) {
    for (const wp of mission.waypoints) {
      if (!next.completedWaypoints.includes(wp.id)) {
        const d = Math.hypot(next.x - wp.x, next.y - wp.y, next.z - wp.z);
        if (d <= wp.radius) {
          next.completedWaypoints.push(wp.id);
        }
      }
    }
    const allWaypointsHit = mission.waypoints.every((wp) =>
      next.completedWaypoints.includes(wp.id)
    );
    if (allWaypointsHit) {
      if (mission.requireLandingAtEnd) {
        const onPad =
          Math.hypot(next.x - padPos.x, next.z - padPos.z) <=
            padPos.radius &&
          next.landed &&
          altitudeAgl < 0.25;
        if (onPad) {
          next.missionCompleted = true;
        }
      } else {
        next.missionCompleted = true;
      }
    }
  }

  return next;
}

export interface FlightTelemetryExtras {
  lat: number;
  lon: number;
  latFormatted: string;
  lonFormatted: string;
  headingDeg: number;
  cardinal: string;
  homeDistanceM: number;
  altitudeAglM: number;
  altitudeAslM: number;
  groundSpeedMs: number;
  groundSpeedKmh: number;
  remainingFlightMin: number;
}

const ENV_GPS_ORIGINS: Record<
  EnvironmentPreset,
  { lat0: number; lon0: number; baseAsl: number }
> = {
  'urban-inspection': { lat0: 37.9601, lon0: 58.3261, baseAsl: 215 },
  'training-field': { lat0: 37.9345, lon0: 58.2884, baseAsl: 242 },
  'mountain-valley': { lat0: 37.8612, lon0: 58.0954, baseAsl: 680 },
};

const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export function computeFlightTelemetryExtras(
  state: DroneState,
  env: EnvironmentPreset,
  groundSampler?: (x: number, z: number) => number,
  padPos = LANDING_PAD_POS
): FlightTelemetryExtras {
  const origin = ENV_GPS_ORIGINS[env];
  const dNorthM = -state.z;
  const dEastM = state.x;

  const lat = origin.lat0 + dNorthM / 111320;
  const lon =
    origin.lon0 + dEastM / (111320 * Math.cos((origin.lat0 * Math.PI) / 180));

  const latFormatted = `${Math.abs(lat).toFixed(5)}° ${lat >= 0 ? 'N' : 'S'}`;
  const lonFormatted = `${Math.abs(lon).toFixed(5)}° ${lon >= 0 ? 'E' : 'W'}`;

  const rawDeg = ((-state.yaw * 180) / Math.PI) % 360;
  const normalizedDeg = (rawDeg + 360) % 360;
  const headingDeg = Math.round(normalizedDeg) % 360;
  const cardinal = CARDINALS[Math.round(normalizedDeg / 45) % 8];

  const terrainY = groundSampler
    ? groundSampler(state.x, state.z)
    : groundHeightAt(state.x, state.z, env);
  const altitudeAglM = Math.max(0, state.y - terrainY - 0.42);
  const altitudeAslM = origin.baseAsl + terrainY + altitudeAglM;
  const homeDistanceM = Math.hypot(
    state.x - padPos.x,
    state.z - padPos.z
  );
  const groundSpeedMs = Math.hypot(state.vx, state.vz);
  const groundSpeedKmh = groundSpeedMs * 3.6;
  const remainingFlightMin = Math.max(0, (state.battery / 100) * 38);

  return {
    lat,
    lon,
    latFormatted,
    lonFormatted,
    headingDeg,
    cardinal,
    homeDistanceM,
    altitudeAglM,
    altitudeAslM,
    groundSpeedMs,
    groundSpeedKmh,
    remainingFlightMin,
  };
}

