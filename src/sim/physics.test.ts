import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkObstacleCollision,
  computeFlightTelemetryExtras,
  createInitialDroneState,
  getEnvironmentObstacles,
  stepDronePhysics,
} from './physics';
import type { MissionConfig, SimSettings } from '../types/uav';

const defaultSettings: SimSettings = {
  windSpeed: 0,
  windDirectionDeg: 0,
  weather: 'clear',
  environment: 'training-field',
  assistMode: 'training',
  sensitivity: 1.0,
  batteryDrainRate: 1.0,
};

test('drone survives initial seconds without input and remains stable on landing pad', () => {
  let state = createInitialDroneState();
  const obstacles = getEnvironmentObstacles('training-field');
  for (let i = 0; i < 60; i++) {
    state = stepDronePhysics(
      state,
      { pitchInput: 0, rollInput: 0, yawInput: 0, throttleInput: 0 },
      defaultSettings,
      obstacles,
      null,
      1 / 60
    );
  }
  assert.equal(state.crashed, false);
  assert.equal(state.landed, true);
  assert.ok(state.y >= 0.4);
});

test('throttle up lifts drone into the air and drains battery', () => {
  let state = createInitialDroneState();
  const obstacles = getEnvironmentObstacles('training-field');
  for (let i = 0; i < 90; i++) {
    state = stepDronePhysics(
      state,
      { pitchInput: 0, rollInput: 0, yawInput: 0, throttleInput: 1 },
      defaultSettings,
      obstacles,
      null,
      1 / 60
    );
  }
  assert.equal(state.landed, false);
  assert.ok(state.y > 2.5, `Expected altitude > 2.5m, got ${state.y}`);
  assert.ok(state.battery < 100, 'Expected battery to drain during flight');
});

test('obstacle collision triggers crash state with reason', () => {
  const obstacles = getEnvironmentObstacles('training-field');
  const firstObstacle = obstacles[0];
  const hit = checkObstacleCollision(
    firstObstacle.x,
    firstObstacle.height / 2,
    firstObstacle.z,
    obstacles,
    'training-field'
  );
  assert.ok(hit !== null);
  assert.equal(hit?.id, firstObstacle.id);
});

test('mission waypoint completion marks missionCompleted when all waypoints reached', () => {
  let state = createInitialDroneState();
  state.x = 0;
  state.y = 5;
  state.z = 0;
  state.landed = false;

  const mission: MissionConfig = {
    id: 'test-mission',
    title: 'Test',
    category: 'Esasy',
    difficulty: 'Ýeňil',
    description: 'Test mission',
    objectiveSummary: 'Reach WP1',
    environment: 'training-field',
    weather: 'clear',
    windSpeed: 0,
    assistMode: 'training',
    waypoints: [{ id: 'wp1', x: 0, y: 5, z: 0, radius: 2.5, label: 'WP1' }],
  };

  state = stepDronePhysics(
    state,
    { pitchInput: 0, rollInput: 0, yawInput: 0, throttleInput: 0 },
    defaultSettings,
    [],
    mission,
    1 / 60
  );

  assert.deepEqual(state.completedWaypoints, ['wp1']);
  assert.equal(state.missionCompleted, true);
});

test('urban-inspection city map keeps landing pad and default city waypoints unobstructed', () => {
  const obstacles = getEnvironmentObstacles('urban-inspection');
  assert.ok(obstacles.length >= 14, 'Expected rich city map with buildings and park trees');

  // Landing pad at (0, 0.42, 0) must be clear
  assert.equal(checkObstacleCollision(0, 0.42, 0, obstacles, 'urban-inspection'), null);

  // Default city mission waypoints must be clear
  const waypoints = [
    { x: 0, y: 6, z: -12 },
    { x: 14, y: 8, z: -20 },
    { x: 0, y: 6, z: -28 },
    { x: -10, y: 12, z: -26 },
    { x: 10, y: 14, z: -30 },
  ];
  for (const wp of waypoints) {
    assert.equal(
      checkObstacleCollision(wp.x, wp.y, wp.z, obstacles, 'urban-inspection'),
      null,
      `Expected city waypoint (${wp.x}, ${wp.y}, ${wp.z}) to be clear`
    );
  }
});

test('computeFlightTelemetryExtras maps North (-Z), East (+X), and yaw heading accurately', () => {
  const originState = createInitialDroneState();
  const originTelemetry = computeFlightTelemetryExtras(originState, 'urban-inspection');
  assert.equal(originTelemetry.headingDeg, 0);
  assert.equal(originTelemetry.cardinal, 'N');
  assert.equal(originTelemetry.homeDistanceM, 0);
  assert.equal(originTelemetry.altitudeAglM, 0);
  assert.equal(originTelemetry.remainingFlightMin, 38);

  const movedState = createInitialDroneState();
  movedState.x = 30; // East (+X)
  movedState.z = -40; // North (-Z)
  movedState.y = 12.42; // 12m AGL
  movedState.vx = 6;
  movedState.vz = 8; // 10 m/s = 36 km/h
  movedState.yaw = -Math.PI / 2; // Turned 90° clockwise -> East

  const movedTelemetry = computeFlightTelemetryExtras(movedState, 'urban-inspection');
  assert.ok(movedTelemetry.lat > originTelemetry.lat, 'Moving -Z must increase latitude (North)');
  assert.ok(movedTelemetry.lon > originTelemetry.lon, 'Moving +X must increase longitude (East)');
  assert.equal(movedTelemetry.headingDeg, 90);
  assert.equal(movedTelemetry.cardinal, 'E');
  assert.ok(Math.abs(movedTelemetry.homeDistanceM - 50) < 0.01);
  assert.ok(Math.abs(movedTelemetry.altitudeAglM - 12) < 0.01);
  assert.ok(Math.abs(movedTelemetry.groundSpeedKmh - 36) < 0.01);
});

test('high-speed drone swept collision stops outside thin building wall without tunneling through', () => {
  const thinWall = {
    id: 'thin-wall',
    x: 0,
    y: 0,
    z: -10,
    width: 20,
    height: 15,
    depth: 0.6,
    kind: 'building' as const,
  };
  let state = createInitialDroneState();
  state.x = 0;
  state.y = 4;
  state.z = -8.9;
  state.vz = -45; // Fast enough to jump across 0.6m wall in 1 step if unswept
  state.landed = false;

  const after = stepDronePhysics(
    state,
    { pitchInput: 1, rollInput: 0, yawInput: 0, throttleInput: 0 },
    { ...defaultSettings, environment: 'urban-inspection', assistMode: 'acro' },
    [thinWall],
    null,
    0.05
  );

  assert.equal(after.crashed, true);
  assert.ok(after.z > -9.7, `Drone tunneled past thin wall to z=${after.z}`);
});

