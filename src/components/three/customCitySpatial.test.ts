import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createTargetWave } from '../../sim/targets';
import {
  adaptTargetsToCustomCity,
  analyzeAndGroundCustomCity,
  sampleCustomCityGroundY,
} from './customCitySpatial';

test('analyzeAndGroundCustomCity shifts street level to y=0 even when GLB has deep underground plinth', () => {
  const city = new THREE.Group();
  // Street slab sits from y=-2.5 up to y=1.8 (top of road at 1.8)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(140, 4.3, 140),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  plinth.position.set(0, -0.35, 0);

  // Two skyscrapers on the sides
  const towerL = new THREE.Mesh(
    new THREE.BoxGeometry(12, 24, 12),
    new THREE.MeshStandardMaterial({ color: 0x64748b })
  );
  towerL.position.set(-22, 1.8 + 12, -18);

  const towerR = new THREE.Mesh(
    new THREE.BoxGeometry(12, 20, 12),
    new THREE.MeshStandardMaterial({ color: 0x64748b })
  );
  towerR.position.set(22, 1.8 + 10, -18);

  city.add(plinth, towerL, towerR);

  const spatial = analyzeAndGroundCustomCity(city);

  assert.equal(spatial.hasGroundMesh, true);
  assert.ok(Math.abs(sampleCustomCityGroundY(spatial, 0, 0)) < 0.1);
  assert.ok(Math.abs(spatial.padPos.x) < 1 && Math.abs(spatial.padPos.z) < 1);
  assert.ok(spatial.obstacles.length >= 2);
  assert.ok(spatial.parkedSpots.length >= 2);
});

test('analyzeAndGroundCustomCity moves landing pad and targets out of central building when (0,0) is blocked', () => {
  const city = new THREE.Group();
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(140, 0.2, 140),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  // Central skyscraper right at (0,0) covering pad and initial target spawn
  const centerTower = new THREE.Mesh(
    new THREE.BoxGeometry(16, 30, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7 })
  );
  centerTower.position.set(0, 15, 0);

  // Another building covering default target 1 start at (0, -16)
  const northTower = new THREE.Mesh(
    new THREE.BoxGeometry(12, 22, 12),
    new THREE.MeshStandardMaterial({ color: 0x0284c7 })
  );
  northTower.position.set(0, 11, -16);

  city.add(road, centerTower, northTower);

  const spatial = analyzeAndGroundCustomCity(city);

  // Pad must relocate outside the central 16x16 skyscraper
  assert.ok(Math.hypot(spatial.padPos.x, spatial.padPos.z) >= 8);

  const targets = createTargetWave('urban-inspection', 1);
  const adapted = adaptTargetsToCustomCity(targets, spatial);

  // Every adapted target should start clear of the central and north towers
  for (const tgt of adapted) {
    const insideCenter = Math.abs(tgt.x) < 8 && Math.abs(tgt.z) < 8;
    const insideNorth = Math.abs(tgt.x) < 6 && Math.abs(tgt.z + 16) < 6;
    assert.equal(insideCenter, false);
    assert.equal(insideNorth, false);
  }
});

test('analyzeAndGroundCustomCity finds true street level in dense downtown (>85% rooftops) and routes vehicles around blocks', () => {
  const city = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(140, 0.2, 140),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  ground.position.set(0, 1.0, 0); // Elevated road at y=1.1 top
  city.add(ground);

  // Fill >85% of the city with tall blocks, leaving narrow N-S and E-W streets (width 12m)
  const blockCoords = [
    [-40, -40, 56, 56],
    [40, -40, 56, 56],
    [-40, 40, 56, 56],
    [40, 40, 56, 56],
  ];
  for (const [bx, bz, bw, bd] of blockCoords) {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(bw, 22, bd),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
    );
    b.position.set(bx, 1.1 + 11, bz);
    city.add(b);
  }

  const spatial = analyzeAndGroundCustomCity(city);
  assert.ok(Math.abs(sampleCustomCityGroundY(spatial, 0, 0)) < 0.15, 'Street should align to y=0 even when rooftops dominate');
  assert.ok(spatial.obstacles.length >= 4, 'All 4 dense downtown quadrants must register as obstacles');

  // Verify real mesh sweep detects wall of NW block while allowing open street flight
  assert.equal(spatial.checkDroneMeshSweep?.(0, 3, 0, 0, 3, -10, 0.65), false);
  assert.equal(spatial.checkDroneMeshSweep?.(-8, 3, -20, -16, 3, -20, 0.65), true);
  assert.equal(spatial.isPositionBlockedByMesh?.(0, 0, 0, 1.6), false);
  assert.equal(spatial.isPositionBlockedByMesh?.(-13, 0, -20, 1.6), true);

  // Verify adapted targets steer along open streets and never cross through building blocks
  const targets = createTargetWave('urban-inspection', 1);
  const adapted = adaptTargetsToCustomCity(targets, spatial);
  for (const tgt of adapted) {
    for (let i = 0; i < tgt.route.length; i++) {
      const a = tgt.route[i];
      const b = tgt.route[(i + 1) % tgt.route.length];
      for (let s = 0; s <= 12; s++) {
        const px = a.x + (b.x - a.x) * (s / 12);
        const pz = a.z + (b.z - a.z) * (s / 12);
        const insideAnyBlock =
          Math.abs(px) > 13.0 && Math.abs(pz) > 13.0 && Math.abs(px) < 67 && Math.abs(pz) < 67;
        assert.equal(insideAnyBlock, false, `Target route segment crossed into building at (${px.toFixed(1)}, ${pz.toFixed(1)})`);
      }
    }
  }
});
