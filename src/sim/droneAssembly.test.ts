import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSEMBLY_PARTS,
  canInstallPart,
  computeAssemblyTelemetry,
  installPartSafe,
  REAL_DRONE_GALLERY,
  removePartWithDependents,
} from './droneAssembly';

test('droneAssembly enforces structural and electrical dependencies', () => {
  assert.equal(canInstallPart('frame', []), true);
  assert.equal(canInstallPart('pdb', []), false);
  assert.equal(canInstallPart('fc', ['frame', 'pdb']), false);

  const resBlocked = installPartSafe('esc', ['frame']);
  assert.equal(resBlocked.added, false);
  assert.deepEqual(resBlocked.missing, ['pdb']);

  let stack = installPartSafe('frame', []).installed;
  stack = installPartSafe('pdb', stack).installed;
  stack = installPartSafe('esc', stack).installed;
  assert.equal(canInstallPart('fc', stack), true);
});

test('removePartWithDependents cascades cleanly when parent component is removed', () => {
  const full = ASSEMBLY_PARTS.map((p) => p.id);
  const remaining = removePartWithDependents('pdb', full);
  assert.deepEqual(remaining, ['frame']);
});

test('computeAssemblyTelemetry marks flight readiness and realistic T:W ratio', () => {
  const partial = computeAssemblyTelemetry(['frame', 'pdb', 'esc']);
  assert.equal(partial.isFlightReady, false);
  assert.equal(partial.totalThrustG, 0);

  const full = computeAssemblyTelemetry(ASSEMBLY_PARTS.map((p) => p.id));
  assert.equal(full.isFlightReady, true);
  assert.equal(full.hasNavigationReady, true);
  assert.equal(full.completionPct, 100);
  assert.ok(full.totalMassG > 750 && full.totalMassG < 900);
  assert.ok(full.thrustToWeight > 2.5, `Expected T:W > 2.5, got ${full.thrustToWeight}`);
  assert.ok(full.estimatedFlightMin > 15);
});

test('real drone gallery and hardware part photo paths are valid local assets', () => {
  assert.ok(REAL_DRONE_GALLERY.length >= 4);
  for (const photo of REAL_DRONE_GALLERY) {
    assert.ok(photo.imageUrl.startsWith('/src/assets/images/'));
  }
  const partsWithPhotos = ASSEMBLY_PARTS.filter((p) => Boolean(p.imageUrl));
  assert.ok(partsWithPhotos.length >= 7);
});
