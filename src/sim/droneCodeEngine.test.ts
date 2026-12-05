import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compileDroneProgram,
  DRONE_CODE_CHALLENGES,
  sampleCodeFlightState,
} from './droneCodeEngine';

test('compileDroneProgram expands for-range loops and closes square patrol near origin', () => {
  const challenge = DRONE_CODE_CHALLENGES.find((c) => c.id === 'code-square-patrol')!;
  const prog = compileDroneProgram(challenge.solutionCode);
  assert.equal(prog.ok, true);
  assert.equal(prog.errors.length, 0);
  assert.ok(prog.plannedPath.length >= 6);

  const check = challenge.check(prog);
  assert.equal(check.passed, true);

  const mid = sampleCodeFlightState(prog, prog.totalDurationSec * 0.5);
  assert.ok(mid.y > 4);
  assert.ok(mid.trail.length >= 2);
  assert.ok(mid.voltageV >= 21.0 && mid.voltageV <= 25.2);
});

test('compileDroneProgram reports clear line-numbered error when taking off without arm, disarming airborne, or syntax error', () => {
  const badSyntax = compileDroneProgram(`
arm()
takeoff(5)
unknownFn(12)
`);
  assert.equal(badSyntax.ok, false);
  assert.ok(badSyntax.errors.some((e) => e.line === 4));

  const moveOnGround = compileDroneProgram(`
arm()
forward(10)
`);
  assert.equal(moveOnGround.ok, false);
  assert.equal(moveOnGround.errors[0].line, 3);

  const disarmInAir = compileDroneProgram(`
arm()
takeoff(5)
disarm()
`);
  assert.equal(disarmInAir.ok, false);
  assert.equal(disarmInAir.errors[0].line, 4);
});

test('compileDroneProgram supports if/else, range(start, stop, step), math functions, circle, gimbal, and vertical commands', () => {
  const prog = compileDroneProgram(`
alt = 6
arm()
takeoff(alt)
set_speed(8)
set_gimbal(-45)
ascend(2)
descend(1)
for k in range(0, 4, 1):
  if k % 2 == 0:
    scan("Even")
  else:
    log("Skip")
  angle = k * 90 * pi / 180
  tx = round(cos(angle) * 6)
  tz = round(sin(angle) * 6)
  goto(tx, 7, tz)
circle(5, 180, 5)
rth()
land()
disarm()
`);
  assert.equal(prog.ok, true, `Unexpected errors: ${JSON.stringify(prog.errors)}`);
  assert.equal(prog.scanEvents.length, 2);
  assert.equal(prog.finalDisarmed, true);
  assert.equal(prog.defaultSpeedMs, 8);
  assert.ok(prog.steps.some((s) => s.type === 'circle'));
  assert.ok(prog.steps.some((s) => s.type === 'gimbal' && s.toGimbalDeg === -45));

  const midCircleStep = prog.steps.find((s) => s.type === 'circle')!;
  const midCircleFrame = sampleCodeFlightState(
    prog,
    (midCircleStep.startSec + midCircleStep.endSec) * 0.5
  );
  assert.equal(midCircleFrame.gimbalPitchDeg, -45);
  assert.ok(midCircleFrame.groundSpeedMs > 0);
});

test('all 7 DRONE_CODE_CHALLENGES pass with their reference solutionCode', () => {
  assert.equal(DRONE_CODE_CHALLENGES.length, 7);
  for (const ch of DRONE_CODE_CHALLENGES) {
    const compiled = compileDroneProgram(ch.solutionCode);
    assert.equal(compiled.ok, true, `Failed compile for ${ch.id}: ${JSON.stringify(compiled.errors)}`);
    const result = ch.check(compiled);
    assert.equal(result.passed, true, `Failed check for ${ch.id}: ${JSON.stringify(result.items)}`);
  }
});
