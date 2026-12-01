import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Polyfill FileReader for Node.js GLTFExporter binary output
if (typeof globalThis.FileReader === 'undefined') {
  class NodeFileReader {
    result: ArrayBuffer | string | null = null;
    onloadend: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;
    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          this.onloadend?.();
        })
        .catch((err) => {
          this.onerror?.(err);
        });
    }
    readAsDataURL(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64');
          this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
          this.onloadend?.();
        })
        .catch((err) => {
          this.onerror?.(err);
        });
    }
  }
  (globalThis as unknown as { FileReader: typeof NodeFileReader }).FileReader = NodeFileReader;
}

function buildCadetFpvTrainerScene(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'CadetFpvTrainer';

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.25,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.32,
    metalness: 0.82,
  });
  const accentBlueMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.3,
    metalness: 0.65,
  });
  const batteryMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.58,
    metalness: 0.15,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.28,
    metalness: 0.88,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x0c4a6e,
    roughness: 0.08,
    metalness: 0.4,
  });
  const propMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.42,
    metalness: 0.2,
  });
  const orangeTipMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.32,
    metalness: 0.15,
  });
  const tealLedMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x14b8a6,
    emissiveIntensity: 1.3,
  });

  // 1. Carbon-Fiber Top & Bottom Frame Plates
  const bottomPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.56), carbonMat);
  bottomPlate.position.set(0, -0.028, 0);
  root.add(bottomPlate);

  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.012, 0.48), carbonMat);
  topPlate.position.set(0, 0.042, 0.02);
  root.add(topPlate);

  // Flight Stack (FC + 4-in-1 ESC + VTX) inside frame
  const fcStack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.16), accentBlueMat);
  fcStack.position.set(0, 0.008, 0.02);
  root.add(fcStack);

  // 6 CNC Aluminum Standoffs
  const standoffGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.068, 8);
  const standoffCoords: [number, number][] = [
    [-0.062, -0.18],
    [0.062, -0.18],
    [-0.062, 0.02],
    [0.062, 0.02],
    [-0.062, 0.22],
    [0.062, 0.22],
  ];
  for (const [sx, sz] of standoffCoords) {
    const st = new THREE.Mesh(standoffGeo, titaniumMat);
    st.position.set(sx, 0.007, sz);
    root.add(st);
  }

  // 2. Top 6S LiPo Training Battery Pack & Velcro Strap
  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.072, 0.24), batteryMat);
  battery.position.set(0, 0.085, 0.02);
  root.add(battery);

  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.126, 0.078, 0.036), accentBlueMat);
  strap.position.set(0, 0.085, 0.02);
  root.add(strap);

  // 3. Underslung Unarmed Telemetry & Optical Calibration Sensor Pod (Educational Training Payload)
  const podGroup = new THREE.Group();
  podGroup.position.set(0, -0.085, -0.02);
  const podBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.24, 16), batteryMat);
  podBody.rotation.x = Math.PI / 2;
  podGroup.add(podBody);
  const podCapFront = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), accentBlueMat);
  podCapFront.position.set(0, 0, -0.12);
  podGroup.add(podCapFront);
  const podSensorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.054, 0.007, 8, 20),
    tealLedMat
  );
  podSensorRing.position.set(0, 0, -0.05);
  podGroup.add(podSensorRing);
  root.add(podGroup);

  // 4. Front 25° Tilted FPV HD Camera Cage + Optical Lens
  const camCage = new THREE.Group();
  camCage.position.set(0, 0.015, -0.255);
  camCage.rotation.x = 0.25;
  const camSideGeo = new THREE.BoxGeometry(0.014, 0.072, 0.068);
  const leftSide = new THREE.Mesh(camSideGeo, titaniumMat);
  leftSide.position.set(-0.044, 0, 0);
  const rightSide = new THREE.Mesh(camSideGeo, titaniumMat);
  rightSide.position.set(0.044, 0, 0);
  const camCore = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.064, 0.064), carbonMat);
  const camLensBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.026, 0.038, 16),
    titaniumMat
  );
  camLensBarrel.rotation.x = Math.PI / 2;
  camLensBarrel.position.set(0, 0, -0.042);
  const camGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.01, 16),
    lensMat
  );
  camGlass.rotation.x = Math.PI / 2;
  camGlass.position.set(0, 0, -0.062);
  camCage.add(leftSide, rightSide, camCore, camLensBarrel, camGlass);
  root.add(camCage);

  // 5. Rear GPS/Compass Mast + Dual VTX Antennas + Front ELRS T-Antenna
  const gpsStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 8), carbonMat);
  gpsStem.position.set(0, 0.1, 0.22);
  const gpsPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.022, 16), batteryMat);
  gpsPuck.position.set(0, 0.16, 0.22);
  root.add(gpsStem, gpsPuck);

  [-0.038, 0.038].forEach((ax, i) => {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.13, 8), carbonMat);
    ant.position.set(ax, 0.095, 0.26);
    ant.rotation.x = -0.35;
    ant.rotation.z = i === 0 ? 0.22 : -0.22;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), orangeTipMat);
    tip.position.set(ax * 1.4, 0.155, 0.285);
    root.add(ant, tip);
  });

  // Front ELRS T-antenna bar
  const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.04, 6), carbonMat);
  tStem.position.set(0, -0.03, -0.29);
  tStem.rotation.x = Math.PI / 2;
  const tBar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.18, 8), carbonMat);
  tBar.position.set(0, -0.03, -0.31);
  tBar.rotation.z = Math.PI / 2;
  root.add(tStem, tBar);

  // 6. Four Carbon X-Frame Arms, Brushless Motors & Named Tri-Blade Rotors (Rotor_0..Rotor_3)
  const motors: [number, number, boolean][] = [
    [-0.44, -0.39, true],
    [0.44, -0.39, true],
    [-0.43, 0.41, false],
    [0.43, 0.41, false],
  ];

  const bladeGeo = new THREE.BoxGeometry(0.24, 0.006, 0.034);
  const tipGeo = new THREE.BoxGeometry(0.036, 0.008, 0.036);

  motors.forEach(([mx, mz, isFront], idx) => {
    const start = new THREE.Vector3(mx > 0 ? 0.065 : -0.065, -0.02, mz > 0 ? 0.14 : -0.14);
    const end = new THREE.Vector3(mx, -0.01, mz);
    const armVec = end.clone().sub(start);
    const armLen = armVec.length();
    const mid = start.clone().addScaledVector(armVec, 0.5);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.016, armLen), carbonMat);
    arm.position.copy(mid);
    arm.lookAt(end);
    root.add(arm);

    // Skid pad beneath motor
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.032, 10), batteryMat);
    skid.position.set(mx, -0.035, mz);
    root.add(skid);

    // Orientation LED
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 8, 8),
      isFront ? orangeTipMat : tealLedMat
    );
    led.position.set(mx, -0.05, mz);
    root.add(led);

    // Brushless Motor Stator + Titanium Bell
    const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.024, 16), copperMat);
    stator.position.set(mx, 0.008, mz);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.024, 16), titaniumMat);
    bell.position.set(mx, 0.026, mz);
    root.add(stator, bell);

    // Named Rotor Hub & 3-Blade FPV Propeller (animated by GLB loader component!)
    const rotorGroup = new THREE.Group();
    rotorGroup.name = `Rotor_${idx}`;
    rotorGroup.position.set(mx, 0.052, mz);

    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.024, 10), titaniumMat);
    rotorGroup.add(nut);

    for (let b = 0; b < 3; b++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.y = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(bladeGeo, propMat);
      blade.position.set(0.13, 0, 0);
      blade.rotation.x = 0.14;
      const tip = new THREE.Mesh(tipGeo, orangeTipMat);
      tip.position.set(0.245, 0, 0);
      tip.rotation.x = 0.14;
      bladeWrap.add(blade, tip);
      rotorGroup.add(bladeWrap);
    }

    root.add(rotorGroup);
  });

  return root;
}

async function main() {
  const scene = new THREE.Scene();
  const drone = buildCadetFpvTrainerScene();
  scene.add(drone);

  const exporter = new GLTFExporter();
  const glb = (await exporter.parseAsync(scene, { binary: true })) as ArrayBuffer;

  const outDir = path.resolve(process.cwd(), 'public', 'models');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'cadet-fpv-trainer.glb');
  fs.writeFileSync(outPath, Buffer.from(glb));
  console.log(`Generated ${outPath} (${glb.byteLength} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
