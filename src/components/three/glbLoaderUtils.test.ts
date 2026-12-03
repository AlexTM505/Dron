import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  cloneGlbForTargetInstance,
  createConfiguredGltfLoader,
  filterSafeDroneAnimationClip,
  sanitizeAndNormalizeGlb,
} from './glbLoaderUtils';

test('sanitizeAndNormalizeGlb strips embedded lights/cameras and tempers pure-white materials with part contrast', () => {
  const scene = new THREE.Group();
  const brightLight = new THREE.PointLight(0xffffff, 1000);
  const embeddedCam = new THREE.PerspectiveCamera();
  scene.add(brightLight, embeddedCam);

  const sharedClay = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 3.0,
    vertexColors: true,
  });

  const rotorMesh = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 0.3), sharedClay);
  rotorMesh.name = 'rotor_1';

  const skidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 2), sharedClay);
  skidMesh.name = 'landing_skid';

  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 2), new THREE.MeshBasicMaterial({ color: 0xdddddd }));
  bodyMesh.name = 'fuselage_body';

  scene.add(rotorMesh, skidMesh, bodyMesh);

  const { root, rotors } = sanitizeAndNormalizeGlb(scene, 1.05, 'center');

  let lightCount = 0;
  let camCount = 0;
  root.traverse((obj) => {
    if (obj instanceof THREE.Light) lightCount++;
    if (obj instanceof THREE.Camera) camCount++;
  });
  assert.equal(lightCount, 0);
  assert.equal(camCount, 0);
  assert.equal(rotors.length, 1);

  assert.ok(bodyMesh.material instanceof THREE.MeshStandardMaterial);
  const bodyMat = bodyMesh.material as THREE.MeshStandardMaterial;
  const rotorMat = rotorMesh.material as THREE.MeshStandardMaterial;
  const skidMat = skidMesh.material as THREE.MeshStandardMaterial;

  assert.notEqual(rotorMat, skidMat);
  assert.ok(rotorMat.color.r < skidMat.color.r);
  assert.ok(skidMat.color.r < bodyMat.color.r);
  assert.ok(bodyMat.color.r < 0.4); // never clips flat white under scene lights
  assert.ok(bodyMat.envMapIntensity <= 0.35);
  assert.equal(skidMat.vertexColors, false);
  assert.ok(skidMat.emissiveIntensity <= 0.12);
  assert.equal(skidMat.side, THREE.DoubleSide);
  assert.equal(skidMesh.frustumCulled, false);
});

test('createConfiguredGltfLoader restores KHR_materials_pbrSpecularGlossiness colors instead of defaulting white', async () => {
  const binBuf = Buffer.from(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer);
  const gltfJson = {
    asset: { version: '2.0' },
    extensionsUsed: ['KHR_materials_pbrSpecularGlossiness'],
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    materials: [
      {
        name: 'LegacyOlive',
        extensions: {
          KHR_materials_pbrSpecularGlossiness: {
            diffuseFactor: [0.12, 0.28, 0.14, 1],
            glossinessFactor: 0.4,
          },
        },
      },
    ],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, mode: 4, material: 0 }] }],
    buffers: [{ byteLength: binBuf.length }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: binBuf.length }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 3,
        type: 'VEC3',
        min: [0, 0, 0],
        max: [1, 1, 0],
      },
    ],
  };

  const jsonText = JSON.stringify(gltfJson);
  const jsonPad = (4 - (Buffer.byteLength(jsonText) % 4)) % 4;
  const jsonBuf = Buffer.concat([Buffer.from(jsonText), Buffer.alloc(jsonPad, 0x20)]);
  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const glb = Buffer.alloc(totalLen);
  glb.writeUInt32LE(0x46546c67, 0);
  glb.writeUInt32LE(2, 4);
  glb.writeUInt32LE(totalLen, 8);
  glb.writeUInt32LE(jsonBuf.length, 12);
  glb.writeUInt32LE(0x4e4f534a, 16);
  jsonBuf.copy(glb, 20);
  const binOff = 20 + jsonBuf.length;
  glb.writeUInt32LE(binBuf.length, binOff);
  glb.writeUInt32LE(0x004e4942, binOff + 4);
  binBuf.copy(glb, binOff + 8);
  const arrayBuffer = glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength);

  const fakeRenderer = {} as THREE.WebGLRenderer;
  const loader = createConfiguredGltfLoader(fakeRenderer);
  const parsed = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
    loader.parse(arrayBuffer, '', resolve, reject);
  });

  let meshMat: THREE.MeshStandardMaterial | null = null;
  parsed.scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshMat = obj.material as THREE.MeshStandardMaterial;
    }
  });
  assert.ok(meshMat !== null);
  assert.ok((meshMat as THREE.MeshStandardMaterial).color.g > (meshMat as THREE.MeshStandardMaterial).color.r * 1.5);
  assert.ok((meshMat as THREE.MeshStandardMaterial).metalness < 0.5);
});

test('sanitizeAndNormalizeGlb rescues 0-opacity materials and ignores giant studio backdrop outliers', () => {
  const scene = new THREE.Group();
  const zeroAlphaMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 0.3, 1.2), zeroAlphaMat);
  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.1), new THREE.MeshStandardMaterial());
  const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.1), new THREE.MeshStandardMaterial());
  const giantStudioPlane = new THREE.Mesh(
    new THREE.BoxGeometry(300, 0.1, 300),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  scene.add(body, arm1, arm2, giantStudioPlane);

  sanitizeAndNormalizeGlb(scene, 1.1, 'center');

  assert.equal(zeroAlphaMat.transparent, false);
  assert.equal(zeroAlphaMat.opacity, 1);
  assert.equal(giantStudioPlane.visible, false);

  const bodyBox = new THREE.Box3().setFromObject(body);
  const bodySize = new THREE.Vector3();
  bodyBox.getSize(bodySize);
  assert.ok(bodySize.z > 0.7 && bodySize.z < 1.3);
});

test('sanitizeAndNormalizeGlb centers and grounds bottom-center models even with non-zero offsets', () => {
  const scene = new THREE.Group();
  scene.position.set(15, 22, -8);

  const tankBody = new THREE.Mesh(
    new THREE.BoxGeometry(4, 2, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b4d34 })
  );
  tankBody.position.set(2, 5, -3);
  scene.add(tankBody);

  const { root } = sanitizeAndNormalizeGlb(scene, 4.25, 'bottom-center');
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  assert.ok(Math.abs(Math.max(size.x, size.z) - 4.25) < 0.01);
  assert.ok(Math.abs(box.min.y) < 0.01);
  assert.ok(Math.abs(center.x) < 0.01);
  assert.ok(Math.abs(center.z) < 0.01);
});

test('filterSafeDroneAnimationClip removes root position/scale tracks while preserving rotor spin', () => {
  const rootMove = new THREE.VectorKeyframeTrack('Sketchfab_model.position', [0, 1], [0, 0, 0, 0, 50, 0]);
  const rootScale = new THREE.VectorKeyframeTrack('Prop.scale', [0, 1], [1, 1, 1, 0, 0, 0]);
  const propSpin = new THREE.QuaternionKeyframeTrack('Prop.quaternion', [0, 1], [0, 0, 0, 1, 0, 1, 0, 0]);
  const clip = new THREE.AnimationClip('Fly', 1, [rootMove, rootScale, propSpin]);

  const filtered = filterSafeDroneAnimationClip(clip, new Set(['Sketchfab_model']));
  assert.ok(filtered !== null);
  assert.equal(filtered.tracks.length, 1);
  assert.equal(filtered.tracks[0].name, 'Prop.quaternion');
});

test('cloneGlbForTargetInstance creates independent tank/vehicle clones and darkens destroyed clones', () => {
  const scene = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(2, 1, 4),
    new THREE.MeshStandardMaterial({ color: 0x6b8e23 })
  );
  scene.add(hull);
  const { root } = sanitizeAndNormalizeGlb(scene, 4.25, 'bottom-center');

  const intact = cloneGlbForTargetInstance(root, false);
  const wrecked = cloneGlbForTargetInstance(root, true);

  let intactR = 0;
  let wreckedR = 0;
  intact.traverse((o) => {
    if (o instanceof THREE.Mesh) intactR = (o.material as THREE.MeshStandardMaterial).color.r;
  });
  wrecked.traverse((o) => {
    if (o instanceof THREE.Mesh) wreckedR = (o.material as THREE.MeshStandardMaterial).color.r;
  });

  assert.ok(wreckedR < intactR * 0.4);
});

test('sanitizeAndNormalizeGlb preserves large city ground meshes when ignoreOutliers is false', () => {
  const cityScene = new THREE.Group();
  const streetGround = new THREE.Mesh(
    new THREE.BoxGeometry(200, 0.2, 200),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  const lamp1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 4, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xfef08a })
  );
  lamp1.position.set(-10, 2, -10);
  const lamp2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 4, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xfef08a })
  );
  lamp2.position.set(10, 2, 10);
  cityScene.add(streetGround, lamp1, lamp2);

  const { root } = sanitizeAndNormalizeGlb(cityScene, 140, 'bottom-center', {
    ignoreOutliers: false,
  });

  assert.equal(streetGround.visible, true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  assert.ok(Math.abs(Math.max(size.x, size.z) - 140) < 0.05);
  assert.ok(Math.abs(box.min.y) < 0.05);
  assert.ok(Math.abs(center.x) < 0.05);
  assert.ok(Math.abs(center.z) < 0.05);
});

test('sanitizeAndNormalizeGlb preserves distinct hues on bright colored untextured GLB materials', () => {
  const scene = new THREE.Group();
  const terracotta = new THREE.MeshStandardMaterial();
  terracotta.color.setRGB(0.76, 0.36, 0.22);
  const teal = new THREE.MeshStandardMaterial();
  teal.color.setRGB(0.12, 0.48, 0.52);

  const towerA = new THREE.Mesh(new THREE.BoxGeometry(8, 18, 8), terracotta);
  const towerB = new THREE.Mesh(new THREE.BoxGeometry(8, 22, 8), teal);
  towerB.position.set(16, 0, 0);
  scene.add(towerA, towerB);

  sanitizeAndNormalizeGlb(scene, 40, 'bottom-center');

  const matA = towerA.material as THREE.MeshStandardMaterial;
  const matB = towerB.material as THREE.MeshStandardMaterial;
  assert.ok(matA.color.r > matA.color.b * 2);
  assert.ok(matB.color.b > matB.color.r * 2);
});
