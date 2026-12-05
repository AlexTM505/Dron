import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { SampledCodeFlightFrame } from '../../sim/droneCodeEngine';
import {
  createCarbonBladeTexture,
  createDjiShellTexture,
  createGroundShadowTexture,
  createLandingPadTexture,
  createRoomEnvTexture,
  detectSoftwareWebGL,
  scheduleAfterDraw,
} from './webglUtils';

export type CodeSimCameraView = 'orbit' | 'chase' | 'fpv' | 'overhead';

interface DroneCodeSimCanvasProps {
  frame: SampledCodeFlightFrame;
  plannedPath?: [number, number, number][];
  showPlannedPath?: boolean;
  showGrid?: boolean;
  isPlaying: boolean;
  cameraView: CodeSimCameraView;
  targetPoint?: { x: number; y: number; z: number; label: string };
}

const _camPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _wpMat = new THREE.Matrix4();
const _wpScale = new THREE.Vector3(1, 1, 1);
const _wpQuat = new THREE.Quaternion();
const _wpPos = new THREE.Vector3();

function createCompassRingTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 230, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const labels: { txt: string; x: number; y: number; color: string }[] = [
      { txt: 'D (-Z)', x: cx, y: 36, color: '#047857' },
      { txt: 'G (+Z)', x: cx, y: size - 36, color: '#475569' },
      { txt: 'GD (+X)', x: size - 54, y: cy, color: '#0284c7' },
      { txt: 'GB (-X)', x: 54, y: cy, color: '#475569' },
    ];
    for (const lb of labels) {
      ctx.fillStyle = lb.color;
      ctx.fillText(lb.txt, lb.x, lb.y);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function DroneCodeSimCanvas({
  frame,
  plannedPath = [],
  showPlannedPath = true,
  showGrid = true,
  isPlaying,
  cameraView,
  targetPoint,
}: DroneCodeSimCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<SampledCodeFlightFrame>(frame);
  const plannedPathRef = useRef<[number, number, number][]>(plannedPath);
  const showPlannedPathRef = useRef<boolean>(showPlannedPath);
  const showGridRef = useRef<boolean>(showGrid);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const cameraViewRef = useRef<CodeSimCameraView>(cameraView);
  const targetPointRef = useRef(targetPoint);
  const wakeRef = useRef<() => void>(() => {});

  frameRef.current = frame;
  plannedPathRef.current = plannedPath;
  showPlannedPathRef.current = showPlannedPath;
  showGridRef.current = showGrid;
  isPlayingRef.current = isPlaying;
  cameraViewRef.current = cameraView;
  targetPointRef.current = targetPoint;

  useEffect(() => {
    wakeRef.current();
  }, [frame, plannedPath, showPlannedPath, showGrid, isPlaying, cameraView, targetPoint]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.Fog(0xdbeafe, 48, 135);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 220);
    camera.position.set(17, 13, 19);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const envTex = createRoomEnvTexture(renderer);
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 4;
    controls.maxDistance = 72;
    controls.target.set(3.5, 2.8, -5.5);
    controls.update();

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.85);
    sun.position.set(22, 34, 18);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 95;
    sun.shadow.camera.left = -35;
    sun.shadow.camera.right = 35;
    sun.shadow.camera.top = 35;
    sun.shadow.camera.bottom = -35;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const disposables: { dispose: () => void }[] = [envTex];
    const padTex = createLandingPadTexture(renderer);
    const compassTex = createCompassRingTexture(renderer);
    const shadowTex = createGroundShadowTexture();
    const carbonTex = createCarbonBladeTexture(renderer);
    const shellTex = createDjiShellTexture(renderer);
    disposables.push(padTex, compassTex, shadowTex, carbonTex, shellTex);

    // Training Arena Ground & Coordinate Grid
    const groundGeo = new THREE.PlaneGeometry(180, 180);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.92,
      metalness: 0.04,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(90, 45, 0x059669, 0x94a3b8);
    grid.position.y = 0.015;
    scene.add(grid);

    // Compass Orientation Disc around Helipad
    const compassGeo = new THREE.PlaneGeometry(11.5, 11.5);
    const compassMat = new THREE.MeshBasicMaterial({
      map: compassTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const compassMesh = new THREE.Mesh(compassGeo, compassMat);
    compassMesh.rotation.x = -Math.PI / 2;
    compassMesh.position.set(0, 0.024, 0);
    scene.add(compassMesh);

    // Landing Pad 'H' at origin (0,0)
    const padGeo = new THREE.CylinderGeometry(2.6, 2.75, 0.08, 36);
    const padMat = new THREE.MeshStandardMaterial({
      map: padTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const padMesh = new THREE.Mesh(padGeo, padMat);
    padMesh.position.set(0, 0.04, 0);
    padMesh.receiveShadow = true;
    scene.add(padMesh);

    // Perimeter White-Marble Landmark Towers + Calibration Pylons
    const bldgGeo = new THREE.BoxGeometry(8, 14, 8);
    const bldgMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.55,
      metalness: 0.08,
    });
    const accentGeo = new THREE.BoxGeometry(8.2, 0.6, 8.2);
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x047857,
      roughness: 0.45,
      metalness: 0.25,
    });
    for (const [bx, bz, bh] of [
      [-32, -34, 16],
      [34, -36, 20],
      [-38, 28, 12],
      [36, 30, 14],
    ]) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(bldgGeo, bldgMat);
      body.scale.y = bh / 14;
      body.position.y = bh / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      const cap = new THREE.Mesh(accentGeo, accentMat);
      cap.position.y = bh + 0.3;
      g.add(body, cap);
      g.position.set(bx, 0, bz);
      scene.add(g);
    }

    // Distance Calibration Pylons at 10m and 20m North/East
    const pylonGeo = new THREE.CylinderGeometry(0.1, 0.14, 2.4, 10);
    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.45,
      metalness: 0.15,
    });
    for (const [px, pz] of [
      [0, -10],
      [10, 0],
      [0, -20],
      [-10, 0],
    ]) {
      const p = new THREE.Mesh(pylonGeo, pylonMat);
      p.position.set(px, 1.2, pz);
      p.castShadow = true;
      scene.add(p);
    }

    // Target Beacon Group (for waypoint/scan challenges)
    const beaconGroup = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(1.15, 0.08, 12, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.6,
    });
    const beaconRing = new THREE.Mesh(ringGeo, ringMat);
    const poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 10);
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x047857,
      transparent: true,
      opacity: 0.45,
    });
    const beaconPole = new THREE.Mesh(poleGeo, poleMat);
    beaconGroup.add(beaconRing, beaconPole);
    beaconGroup.visible = false;
    scene.add(beaconGroup);

    // Planned Trajectory Preview Line + Waypoint Node Spheres
    const maxPlannedPts = 128;
    const plannedPositions = new Float32Array(maxPlannedPts * 3);
    const plannedGeo = new THREE.BufferGeometry();
    plannedGeo.setAttribute('position', new THREE.BufferAttribute(plannedPositions, 3));
    plannedGeo.setDrawRange(0, 0);
    const plannedMat = new THREE.LineDashedMaterial({
      color: 0x0284c7,
      dashSize: 0.65,
      gapSize: 0.35,
      transparent: true,
      opacity: 0.72,
    });
    const plannedLine = new THREE.Line(plannedGeo, plannedMat);
    plannedLine.frustumCulled = false;
    scene.add(plannedLine);

    const wpGeo = new THREE.SphereGeometry(0.18, 12, 10);
    const wpMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    const wpInstances = new THREE.InstancedMesh(wpGeo, wpMat, maxPlannedPts);
    wpInstances.count = 0;
    wpInstances.frustumCulled = false;
    scene.add(wpInstances);

    // Completed Scan Zone Ground Markers (pool of up to 16 rings)
    const maxScans = 16;
    const scanRingGeo = new THREE.RingGeometry(1.1, 1.55, 28);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    const scanDiscGeo = new THREE.CircleGeometry(1.1, 24);
    const scanDiscMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const scanMarkerMeshes: THREE.Group[] = [];
    for (let i = 0; i < maxScans; i++) {
      const mg = new THREE.Group();
      const ring = new THREE.Mesh(scanRingGeo, scanRingMat);
      ring.rotation.x = -Math.PI / 2;
      const disc = new THREE.Mesh(scanDiscGeo, scanDiscMat);
      disc.rotation.x = -Math.PI / 2;
      mg.add(ring, disc);
      mg.visible = false;
      scene.add(mg);
      scanMarkerMeshes.push(mg);
    }

    // Composite Procedural Quadcopter Actor (3-12 part hierarchy)
    const droneGroup = new THREE.Group();
    scene.add(droneGroup);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      map: shellTex,
      roughness: 0.42,
      metalness: 0.25,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.65,
      metalness: 0.15,
    });
    const alumMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.25,
      metalness: 0.88,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.3,
      metalness: 0.88,
    });
    const propMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      map: carbonTex,
      roughness: 0.45,
      metalness: 0.15,
    });
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.35,
    });
    const emeraldLedMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.5,
    });

    const hullGeo = new THREE.BoxGeometry(0.32, 0.14, 0.62);
    const hull = new THREE.Mesh(hullGeo, bodyMat);
    hull.castShadow = true;
    droneGroup.add(hull);

    const canopyGeo = new THREE.BoxGeometry(0.22, 0.06, 0.38);
    const canopy = new THREE.Mesh(canopyGeo, emeraldLedMat);
    canopy.position.set(0, 0.09, 0.02);
    droneGroup.add(canopy);

    // Articulated Gimbal Camera Pivot
    const gimbalPivot = new THREE.Group();
    gimbalPivot.position.set(0, -0.06, -0.34);
    const camGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.11, 14);
    const cam = new THREE.Mesh(camGeo, darkMat);
    cam.rotation.x = Math.PI / 2;
    const lensGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.02, 12);
    const lensMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.7 });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = -0.055;
    gimbalPivot.add(cam, lens);
    droneGroup.add(gimbalPivot);

    const rotorGroups: THREE.Group[] = [];
    const armGeo = new THREE.BoxGeometry(0.06, 0.035, 0.68);
    const motorGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14);
    const bladeGeo = new THREE.BoxGeometry(0.54, 0.01, 0.048);
    const tipGeo = new THREE.BoxGeometry(0.08, 0.012, 0.048);

    const armCoords: [number, number, number][] = [
      [-0.48, 0.03, -0.44],
      [0.48, 0.03, -0.44],
      [-0.44, 0.02, 0.42],
      [0.44, 0.02, 0.42],
    ];
    for (let i = 0; i < armCoords.length; i++) {
      const [mx, my, mz] = armCoords[i];
      const arm = new THREE.Mesh(armGeo, bodyMat);
      arm.position.set(mx * 0.5, 0, mz * 0.5);
      arm.lookAt(mx, my, mz);
      arm.castShadow = true;
      droneGroup.add(arm);

      const motor = new THREE.Mesh(motorGeo, alumMat);
      motor.position.set(mx, my, mz);
      droneGroup.add(motor);

      const stator = new THREE.Mesh(motorGeo, copperMat);
      stator.scale.set(0.86, 0.6, 0.86);
      stator.position.set(mx, my - 0.015, mz);
      droneGroup.add(stator);

      const rg = new THREE.Group();
      rg.position.set(mx, my + 0.04, mz);
      const blade = new THREE.Mesh(bladeGeo, propMat);
      const tipL = new THREE.Mesh(tipGeo, orangeMat);
      tipL.position.x = -0.28;
      const tipR = new THREE.Mesh(tipGeo, orangeMat);
      tipR.position.x = 0.28;
      rg.add(blade, tipL, tipR);
      droneGroup.add(rg);
      rotorGroups.push(rg);
    }

    // Translucent cyan LiDAR/Camera Scan Cone beneath drone
    const scanGeo = new THREE.ConeGeometry(2.2, 5.5, 24, 1, true);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const scanCone = new THREE.Mesh(scanGeo, scanMat);
    scanCone.position.set(0, -2.8, 0);
    scanCone.visible = false;
    droneGroup.add(scanCone);

    // Ground Contact Shadow under drone
    const shadowPlaneGeo = new THREE.PlaneGeometry(1.4, 1.4);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.03;
    scene.add(shadowPlane);

    // Dynamic Flight Trail Line (flown path)
    const maxTrailPts = 320;
    const trailPositions = new Float32Array(maxTrailPts * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    trailGeo.setDrawRange(0, 0);
    const trailMat = new THREE.LineBasicMaterial({ color: 0x059669 });
    const trailLine = new THREE.Line(trailGeo, trailMat);
    trailLine.frustumCulled = false;
    scene.add(trailLine);

    disposables.push(
      groundGeo,
      groundMat,
      compassGeo,
      compassMat,
      padGeo,
      padMat,
      bldgGeo,
      bldgMat,
      accentGeo,
      accentMat,
      pylonGeo,
      pylonMat,
      ringGeo,
      ringMat,
      poleGeo,
      poleMat,
      plannedGeo,
      plannedMat,
      wpGeo,
      wpMat,
      scanRingGeo,
      scanRingMat,
      scanDiscGeo,
      scanDiscMat,
      bodyMat,
      darkMat,
      alumMat,
      copperMat,
      propMat,
      orangeMat,
      emeraldLedMat,
      hullGeo,
      canopyGeo,
      camGeo,
      lensGeo,
      lensMat,
      armGeo,
      motorGeo,
      bladeGeo,
      tipGeo,
      scanGeo,
      scanMat,
      shadowPlaneGeo,
      shadowPlaneMat,
      trailGeo,
      trailMat
    );

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(260, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      wakeRef.current();
    });
    resizeObserver.observe(container);

    const onControlChange = () => wakeRef.current();
    controls.addEventListener('change', onControlChange);

    let disposed = false;
    let frameHandle = 0;
    let running = false;
    let pulsePhase = 0;
    let lastTs = performance.now();

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const f = frameRef.current;
      const tp = targetPointRef.current;
      const pp = plannedPathRef.current;

      grid.visible = showGridRef.current;
      compassMesh.visible = showGridRef.current;

      droneGroup.position.set(f.x, f.y, f.z);
      droneGroup.rotation.set(f.pitch, f.yaw, f.roll, 'YXZ');
      gimbalPivot.rotation.x = THREE.MathUtils.degToRad(f.gimbalPitchDeg);

      shadowPlane.position.set(f.x, 0.03, f.z);
      const altScale = Math.max(0.45, 1 - f.y * 0.04);
      shadowPlane.scale.setScalar(altScale);

      for (let i = 0; i < rotorGroups.length; i++) {
        const dir = i === 0 || i === 3 ? 1 : -1;
        rotorGroups[i].rotation.y = f.rotorPhase * dir;
      }

      if (f.scanActive) {
        pulsePhase += dt * 7;
        scanCone.visible = true;
        const coneH = Math.max(1.2, f.y);
        scanCone.scale.set(
          1 + Math.sin(pulsePhase) * 0.12,
          coneH / 5.5,
          1 + Math.sin(pulsePhase) * 0.12
        );
        scanCone.position.y = -coneH * 0.5;
      } else {
        scanCone.visible = false;
      }

      if (tp) {
        beaconGroup.visible = true;
        beaconRing.position.set(tp.x, tp.y, tp.z);
        beaconRing.rotation.y += dt * 1.4;
        beaconPole.scale.y = Math.max(1, tp.y);
        beaconPole.position.set(tp.x, tp.y * 0.5, tp.z);
      } else {
        beaconGroup.visible = false;
      }

      // Planned path preview + waypoint markers
      const showPlan = showPlannedPathRef.current && pp.length >= 2;
      plannedLine.visible = showPlan;
      wpInstances.visible = showPlan;
      if (showPlan) {
        const pCount = Math.min(maxPlannedPts, pp.length);
        for (let i = 0; i < pCount; i++) {
          plannedPositions[i * 3] = pp[i][0];
          plannedPositions[i * 3 + 1] = pp[i][1];
          plannedPositions[i * 3 + 2] = pp[i][2];
          _wpPos.set(pp[i][0], pp[i][1], pp[i][2]);
          _wpMat.compose(_wpPos, _wpQuat, _wpScale);
          wpInstances.setMatrixAt(i, _wpMat);
        }
        plannedGeo.attributes.position.needsUpdate = true;
        plannedGeo.setDrawRange(0, pCount);
        plannedLine.computeLineDistances();
        wpInstances.count = pCount;
        wpInstances.instanceMatrix.needsUpdate = true;
      }

      // Completed scan ground rings
      for (let i = 0; i < maxScans; i++) {
        const sc = f.completedScans[i];
        if (sc) {
          scanMarkerMeshes[i].visible = true;
          scanMarkerMeshes[i].position.set(sc.x, 0.032, sc.z);
        } else {
          scanMarkerMeshes[i].visible = false;
        }
      }

      // Update live flown trail
      const ptsCount = Math.min(maxTrailPts, f.trail.length);
      for (let i = 0; i < ptsCount; i++) {
        trailPositions[i * 3] = f.trail[i][0];
        trailPositions[i * 3 + 1] = f.trail[i][1];
        trailPositions[i * 3 + 2] = f.trail[i][2];
      }
      trailGeo.attributes.position.needsUpdate = true;
      trailGeo.setDrawRange(0, ptsCount);

      // Camera View
      const view = cameraViewRef.current;
      if (view === 'fpv') {
        controls.enabled = false;
        const fwdX = -Math.sin(f.yaw);
        const fwdZ = -Math.cos(f.yaw);
        const pitchDrop = Math.tan(THREE.MathUtils.degToRad(Math.max(-75, f.gimbalPitchDeg))) * 10;
        _camPos.set(f.x + fwdX * 0.45, f.y - 0.04, f.z + fwdZ * 0.45);
        _lookTarget.set(f.x + fwdX * 12, Math.max(-4, f.y + pitchDrop), f.z + fwdZ * 12);
        camera.position.copy(_camPos);
        camera.lookAt(_lookTarget);
      } else if (view === 'chase') {
        controls.enabled = false;
        const fwdX = -Math.sin(f.yaw);
        const fwdZ = -Math.cos(f.yaw);
        _camPos.set(f.x - fwdX * 5.2, f.y + 2.4, f.z - fwdZ * 5.2);
        _lookTarget.set(f.x + fwdX * 4, f.y + 0.3, f.z + fwdZ * 4);
        const dampAlpha = 1 - Math.exp(-8 * dt);
        camera.position.lerp(_camPos, dampAlpha);
        camera.lookAt(_lookTarget);
      } else if (view === 'overhead') {
        controls.enabled = true;
        _camPos.set(f.x, Math.max(28, f.y + 22), f.z + 0.01);
        _lookTarget.set(f.x, 0.5, f.z);
        camera.position.lerp(_camPos, 0.14);
        controls.target.lerp(_lookTarget, 0.14);
        controls.update();
      } else {
        controls.enabled = true;
        if (isPlayingRef.current) {
          _lookTarget.set(f.x, f.y * 0.65, f.z);
          controls.target.lerp(_lookTarget, 0.12);
        }
        if (controls.enableDamping) {
          controls.update();
        }
      }

      renderer.render(scene, camera);

      const keepLooping = isPlayingRef.current || f.scanActive || Boolean(tp);
      if (keepLooping) {
        if (isSoftwareGl) {
          scheduleAfterDraw(renderer, tick, (hid) => {
            frameHandle = hid;
          });
        } else {
          frameHandle = requestAnimationFrame(tick);
        }
      } else {
        running = false;
      }
    };

    function wake() {
      if (disposed || running) return;
      running = true;
      lastTs = performance.now();
      frameHandle = requestAnimationFrame(tick);
    }
    wakeRef.current = wake;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    wake();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameHandle);
      clearTimeout(frameHandle);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full relative" />;
}
