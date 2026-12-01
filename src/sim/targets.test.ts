import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialDroneState, getEnvironmentObstacles, stepDronePhysics } from './physics';
import {
  checkTargetStrike,
  computeChaseInput,
  createInitialTargetGameState,
  findNearestActiveTarget,
  stepTargets,
} from './targets';

test('createInitialTargetGameState spawns both tanks and armored vehicles cleanly', () => {
  const game = createInitialTargetGameState('urban-inspection');
  assert.ok(game.targets.length >= 4);
  assert.ok(game.targets.some((t) => t.kind === 'tank'));
  assert.ok(game.targets.some((t) => t.kind === 'vehicle'));
  assert.equal(game.score, 0);
  assert.equal(game.waveCleared, false);
});

test('stepTargets moves patrol targets along waypoints over time', () => {
  const game = createInitialTargetGameState('training-field');
  const t0 = game.targets[0];
  const updated = stepTargets(game.targets, 'training-field', 1.0);
  const t1 = updated[0];
  const movedDist = Math.hypot(t1.x - t0.x, t1.z - t0.z);
  assert.ok(movedDist > 2.0, `Expected target to move >2m in 1s, moved ${movedDist}`);
});

test('checkTargetStrike triggers when drone intercepts target hull and ignores destroyed targets', () => {
  const game = createInitialTargetGameState('training-field');
  const tank = game.targets[0];

  const droneNear = { ...createInitialDroneState(), x: tank.x + 0.5, y: tank.y + 1.1, z: tank.z };
  const hit = checkTargetStrike(droneNear, game.targets);
  assert.equal(hit?.id, tank.id);

  const destroyedList = game.targets.map((t) =>
    t.id === tank.id ? { ...t, destroyed: true } : t
  );
  const noHit = checkTargetStrike(droneNear, destroyedList);
  assert.equal(noHit, null);
});

test('computeChaseInput steers drone forward and upward toward distant moving target', () => {
  const game = createInitialTargetGameState('training-field');
  const tank = game.targets[0];
  const drone = createInitialDroneState();

  const nearest = findNearestActiveTarget(drone, game.targets);
  assert.ok(nearest !== null);

  const chase = computeChaseInput(drone, tank);
  assert.ok(chase.pitchInput > 0.2, 'Expected positive forward pitch to chase target');
  assert.ok(chase.throttleInput > 0, 'Expected climb throttle when drone starts on ground');
});

test('closed-loop kamikaze auto-chase intercepts and strikes moving tank', () => {
  const settings = {
    windSpeed: 0,
    windDirectionDeg: 0,
    weather: 'clear' as const,
    environment: 'urban-inspection' as const,
    assistMode: 'acro' as const,
    sensitivity: 1.25,
    batteryDrainRate: 1.0,
    gameMode: 'target-hunt' as const,
  };
  let drone = createInitialDroneState();
  let targets = createInitialTargetGameState('urban-inspection').targets;
  const targetId = targets[0].id;

  let hitTarget = null;
  for (let i = 0; i < 240; i++) {
    targets = stepTargets(targets, 'urban-inspection', 1 / 60);
    const active = targets.find((t) => t.id === targetId)!;
    const input = computeChaseInput(drone, active);
    const res = stepDronePhysics(drone, input, settings, [], null, 1 / 60);
    drone = res;
    hitTarget = checkTargetStrike(drone, targets);
    if (hitTarget) break;
  }
  assert.ok(hitTarget !== null, 'Expected drone to catch and hit moving tank within 4 seconds');
  assert.equal(hitTarget?.id, targetId);
});

test('obstacle-aware auto-chase skirts city buildings and strikes distant target without crashing', () => {
  const settings = {
    windSpeed: 0,
    windDirectionDeg: 0,
    weather: 'clear' as const,
    environment: 'urban-inspection' as const,
    assistMode: 'acro' as const,
    sensitivity: 1.25,
    batteryDrainRate: 1.0,
    gameMode: 'target-hunt' as const,
  };
  const obstacles = getEnvironmentObstacles('urban-inspection');
  let drone = { ...createInitialDroneState(), y: 3.8, z: 2, landed: false };
  let targets = createInitialTargetGameState('urban-inspection').targets;
  const vehId = 'tgt-veh-1';

  let hitTarget = null;
  for (let i = 0; i < 480; i++) {
    targets = stepTargets(targets, 'urban-inspection', 1 / 60);
    const active = targets.find((t) => t.id === vehId)!;
    const input = computeChaseInput(drone, active, obstacles, 'urban-inspection');
    drone = stepDronePhysics(drone, input, settings, obstacles, null, 1 / 60);
    assert.equal(drone.crashed, false, `Drone crashed into ${drone.crashReason}`);
    hitTarget = checkTargetStrike(drone, targets);
    if (hitTarget) break;
  }
  assert.ok(hitTarget !== null, 'Expected drone to avoid city towers/buildings and strike target');
});
