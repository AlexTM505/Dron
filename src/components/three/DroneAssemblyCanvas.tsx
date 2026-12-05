import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ASSEMBLY_PARTS,
  type AssemblyPartId,
} from '../../sim/droneAssembly';
import {
  createCarbonBladeTexture,
  createDjiShellTexture,
  createGroundShadowTexture,
  createRoomEnvTexture,
  detectSoftwareWebGL,
  scheduleAfterDraw,
} from './webglUtils';
import realQuadPhotoUrl from '../../assets/images/drone_assembly_real_quad_1796456504231.jpg';
import realFcPhotoUrl from '../../assets/images/tech_flight_controller_1796015922874.jpg';
import realPdbEscPhotoUrl from '../../assets/images/drone_part_pdb_esc_1796456503050.jpg';

export type AssemblyCameraPreset = 'iso' | 'top' | 'stack' | 'front';

interface DroneAssemblyCanvasProps {
  installedParts: AssemblyPartId[];
  selectedPartId: AssemblyPartId;
  explodedAmount: number; // 0..1
  spinMotors: boolean;
  cameraPreset: AssemblyCameraPreset;
  cameraPresetTrigger: number;
  onSelectPart: (partId: AssemblyPartId) => void;
}

const CAMERA_PRESETS: Record<
  AssemblyCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: { pos: [1.85, 1.35, 1.98], target: [0, 0.14, 0] },
  top: { pos: [0.01, 2.25, 0.18], target: [0, 0.04, 0] },
  stack: { pos: [0.95, 0.48, 1.02], target: [0, 0.08, 0] },
  front: { pos: [0.0, 0.36, -1.92], target: [0, 0.06, -0.08] },
};

const ARM_ENDPOINTS: { mx: number; mz: number; isFront: boolean; cw: boolean }[] = [
  { mx: -0.48, mz: -0.42, isFront: true, cw: true },
  { mx: 0.48, mz: -0.42, isFront: true, cw: false },
  { mx: -0.44, mz: 0.42, isFront: false, cw: false },
  { mx: 0.44, mz: 0.42, isFront: false, cw: true },
];

export function DroneAssemblyCanvas({
  installedParts,
  selectedPartId,
  explodedAmount,
  spinMotors,
  cameraPreset,
  cameraPresetTrigger,
  onSelectPart,
}: DroneAssemblyCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const installedRef = useRef<AssemblyPartId[]>(installedParts);
  const selectedRef = useRef<AssemblyPartId>(selectedPartId);
  const explodedRef = useRef<number>(explodedAmount);
  const spinMotorsRef = useRef<boolean>(spinMotors);
  const onSelectPartRef = useRef(onSelectPart);
  const camGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.iso.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.iso.target),
  });
  const requestWakeRef = useRef<() => void>(() => {});

  installedRef.current = installedParts;
  selectedRef.current = selectedPartId;
  explodedRef.current = explodedAmount;
  spinMotorsRef.current = spinMotors;
  onSelectPartRef.current = onSelectPart;

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset];
    camGoalRef.current.pos.set(...preset.pos);
    camGoalRef.current.target.set(...preset.target);
    camGoalRef.current.active = true;
    requestWakeRef.current();
  }, [cameraPreset, cameraPresetTrigger]);

  useEffect(() => {
    requestWakeRef.current();
  }, [installedParts, selectedPartId, explodedAmount, spinMotors]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.Fog(0x0f172a, 7.5, 19);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.08, 60);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const envTex = createRoomEnvTexture(renderer);
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.8;
    controls.maxDistance = 4.2;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.update();

    // Lighting rig: warm key + cool hemisphere fill + rim highlight
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.9);
    keyLight.position.set(2.4, 3.6, 2.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 10;
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 1.6;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-2.5, 1.8, -2.2);
    scene.add(rimLight);

    // Textures & Shared Materials
    const carbonTex = createCarbonBladeTexture(renderer);
    const shellTex = createDjiShellTexture(renderer);
    const shadowTex = createGroundShadowTexture();

    const disposables: { dispose: () => void }[] = [envTex, carbonTex, shellTex, shadowTex];

    // Architectural Turntable Workbench
    const benchGroup = new THREE.Group();
    benchGroup.position.set(0, -0.44, 0);
    scene.add(benchGroup);

    const floorGeo = new THREE.CircleGeometry(9, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.9,
      metalness: 0.08,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.08;
    floorMesh.receiveShadow = true;
    benchGroup.add(floorMesh);

    const plinthGeo = new THREE.CylinderGeometry(0.95, 1.02, 0.06, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.35,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.03;
    plinth.receiveShadow = true;
    benchGroup.add(plinth);

    const ringGeo = new THREE.RingGeometry(0.88, 0.91, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.003;
    benchGroup.add(ringMesh);

    const gridHelper = new THREE.GridHelper(3.4, 16, 0x059669, 0x1e293b);
    gridHelper.position.y = -0.075;
    benchGroup.add(gridHelper);

    const contactShadowGeo = new THREE.PlaneGeometry(1.5, 1.5);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.006;
    benchGroup.add(contactShadow);

    disposables.push(
      floorGeo,
      floorMat,
      plinthGeo,
      plinthMat,
      ringGeo,
      ringMat,
      contactShadowGeo,
      contactShadowMat
    );

    // Load real hardware & assembled drone photographs onto 3D surfaces
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const texLoader = new THREE.TextureLoader();

    const realQuadTex = texLoader.load(realQuadPhotoUrl, () => requestWake());
    realQuadTex.colorSpace = THREE.SRGBColorSpace;
    realQuadTex.anisotropy = maxAniso;

    const realFcTex = texLoader.load(realFcPhotoUrl, () => requestWake());
    realFcTex.colorSpace = THREE.SRGBColorSpace;
    realFcTex.anisotropy = maxAniso;

    const realPdbTex = texLoader.load(realPdbEscPhotoUrl, () => requestWake());
    realPdbTex.colorSpace = THREE.SRGBColorSpace;
    realPdbTex.anisotropy = maxAniso;
    realPdbTex.repeat.set(0.45, 0.68);
    realPdbTex.offset.set(0.05, 0.16);

    const realEscTex = texLoader.load(realPdbEscPhotoUrl, () => requestWake());
    realEscTex.colorSpace = THREE.SRGBColorSpace;
    realEscTex.anisotropy = maxAniso;
    realEscTex.repeat.set(0.45, 0.72);
    realEscTex.offset.set(0.51, 0.14);

    disposables.push(realQuadTex, realFcTex, realPdbTex, realEscTex);

    // Grounded workshop studio reference easel off to rear-left corner
    const easelGroup = new THREE.Group();
    easelGroup.position.set(-1.18, 0.0, -1.06);
    easelGroup.rotation.y = Math.PI / 4.4;
    benchGroup.add(easelGroup);

    const easelFrameGeo = new THREE.BoxGeometry(0.92, 0.54, 0.035);
    const easelFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.42,
      metalness: 0.55,
    });
    const easelFrame = new THREE.Mesh(easelFrameGeo, easelFrameMat);
    easelFrame.position.set(0, 0.31, 0);
    easelFrame.rotation.x = -0.14;
    easelFrame.castShadow = true;
    easelGroup.add(easelFrame);

    const easelPhotoGeo = new THREE.PlaneGeometry(0.86, 0.484);
    const easelPhotoMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: realQuadTex,
      roughness: 0.52,
      metalness: 0.04,
    });
    const easelPhoto = new THREE.Mesh(easelPhotoGeo, easelPhotoMat);
    easelPhoto.position.set(0, 0.31, 0.019);
    easelPhoto.rotation.x = -0.14;
    easelGroup.add(easelPhoto);

    const easelFootGeo = new THREE.BoxGeometry(0.46, 0.04, 0.18);
    const easelFoot = new THREE.Mesh(easelFootGeo, easelFrameMat);
    easelFoot.position.set(0, -0.02, 0.01);
    easelGroup.add(easelFoot);

    disposables.push(easelFrameGeo, easelFrameMat, easelPhotoGeo, easelPhotoMat, easelFootGeo);

    // Shared PBR materials for drone assembly parts
    const matCarbon = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      map: carbonTex,
      roughness: 0.55,
      metalness: 0.16,
    });
    const matBrass = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.24,
      metalness: 0.9,
    });
    const matAluminum = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.25,
      metalness: 0.88,
    });
    const matCopper = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.28,
      metalness: 0.88,
    });
    const matPcbEmerald = new THREE.MeshStandardMaterial({
      color: 0x047857,
      roughness: 0.42,
      metalness: 0.22,
    });
    const matPcbNavy = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.46,
      metalness: 0.2,
    });
    const matHeatsink = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.34,
      metalness: 0.78,
    });
    const matSiliconChip = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.25,
      metalness: 0.45,
    });
    const matBatteryShell = new THREE.MeshStandardMaterial({
      color: 0x475569,
      map: shellTex,
      roughness: 0.44,
      metalness: 0.24,
    });
    const matCeramic = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.38,
      metalness: 0.08,
    });
    const matLens = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.08,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const matPropTip = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.38,
      metalness: 0.12,
    });
    const matLedGreen = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const matFcPhoto = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: realFcTex,
      roughness: 0.38,
      metalness: 0.2,
    });
    const matPdbPhoto = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: realPdbTex,
      roughness: 0.4,
      metalness: 0.2,
    });
    const matEscPhoto = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: realEscTex,
      roughness: 0.36,
      metalness: 0.35,
    });
    const matGhost = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const matGhostHighlight = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });

    disposables.push(
      matCarbon,
      matBrass,
      matAluminum,
      matCopper,
      matPcbEmerald,
      matPcbNavy,
      matHeatsink,
      matSiliconChip,
      matBatteryShell,
      matCeramic,
      matLens,
      matPropTip,
      matLedGreen,
      matFcPhoto,
      matPdbPhoto,
      matEscPhoto,
      matGhost,
      matGhostHighlight
    );

    const droneRoot = new THREE.Group();
    droneRoot.position.set(0, 0.02, 0);
    scene.add(droneRoot);

    interface PartRuntime {
      spec: (typeof ASSEMBLY_PARTS)[number];
      solidGroup: THREE.Group;
      ghostGroup: THREE.Group;
      currentOffset: THREE.Vector3;
      currentOpacityScale: number;
      rotorGroups: THREE.Group[];
      solidMaterials: THREE.MeshStandardMaterial[];
    }

    const partRuntimes = new Map<AssemblyPartId, PartRuntime>();
    const clickableTargets: THREE.Object3D[] = [];

    const registerPartMesh = (
      partId: AssemblyPartId,
      mesh: THREE.Mesh,
      runtimeList: THREE.MeshStandardMaterial[],
      forGhostGroup: THREE.Group,
      ghostOffset?: [number, number, number]
    ) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.partId = partId;
      mesh.layers.enable(1);
      clickableTargets.push(mesh);

      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        if (!runtimeList.includes(mesh.material)) {
          runtimeList.push(mesh.material);
        }
      }

      // Create matching ghost wireframe proxy
      const ghostMesh = new THREE.Mesh(mesh.geometry, matGhost);
      ghostMesh.position.copy(mesh.position);
      if (ghostOffset) {
        ghostMesh.position.x += ghostOffset[0];
        ghostMesh.position.y += ghostOffset[1];
        ghostMesh.position.z += ghostOffset[2];
      }
      ghostMesh.rotation.copy(mesh.rotation);
      ghostMesh.scale.copy(mesh.scale);
      ghostMesh.userData.partId = partId;
      ghostMesh.layers.enable(1);
      forGhostGroup.add(ghostMesh);
      clickableTargets.push(ghostMesh);
    };

    // Helper to build extruded plate
    const buildPlateGeo = (w: number, d: number, h: number) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      disposables.push(geo);
      return geo;
    };

    // Build all 8 hardware sub-assemblies
    for (const spec of ASSEMBLY_PARTS) {
      const solidGroup = new THREE.Group();
      const ghostGroup = new THREE.Group();
      const rotorGroups: THREE.Group[] = [];
      const solidMaterials: THREE.MeshStandardMaterial[] = [];

      const matClone = (base: THREE.MeshStandardMaterial) => {
        const cloned = base.clone();
        disposables.push(cloned);
        return cloned;
      };

      const mCarbon = matClone(matCarbon);
      const mBrass = matClone(matBrass);
      const mAlum = matClone(matAluminum);
      const mCopper = matClone(matCopper);
      const mEmerald = matClone(matPcbEmerald);
      const mNavy = matClone(matPcbNavy);
      const mHeatsink = matClone(matHeatsink);
      const mChip = matClone(matSiliconChip);
      const mShell = matClone(matBatteryShell);
      const mCeramic = matClone(matCeramic);
      const mLens = matClone(matLens);
      const mOrange = matClone(matPropTip);
      const mLed = matClone(matLedGreen);

      if (spec.id === 'frame') {
        // Bottom carbon plate + top plate + 4 arms + 4 brass standoffs
        const bottomPlate = new THREE.Mesh(buildPlateGeo(0.28, 0.56, 0.018), mCarbon);
        bottomPlate.position.set(0, -0.075, 0);
        solidGroup.add(bottomPlate);
        registerPartMesh(spec.id, bottomPlate, solidMaterials, ghostGroup);

        const topPlate = new THREE.Mesh(buildPlateGeo(0.22, 0.44, 0.014), mCarbon);
        topPlate.position.set(0, 0.068, 0.02);
        solidGroup.add(topPlate);
        registerPartMesh(spec.id, topPlate, solidMaterials, ghostGroup);

        const standoffGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.145, 10);
        disposables.push(standoffGeo);
        for (const [sx, sz] of [
          [-0.08, -0.15],
          [0.08, -0.15],
          [-0.08, 0.19],
          [0.08, 0.19],
        ]) {
          const st = new THREE.Mesh(standoffGeo, mBrass);
          st.position.set(sx, -0.002, sz);
          solidGroup.add(st);
          registerPartMesh(spec.id, st, solidMaterials, ghostGroup);
        }

        // 4 carbon swept arms
        for (const ep of ARM_ENDPOINTS) {
          const start = new THREE.Vector3(ep.mx * 0.25, -0.065, ep.mz * 0.3);
          const end = new THREE.Vector3(ep.mx, -0.055, ep.mz);
          const mid = start.clone().add(end).multiplyScalar(0.5);
          const dir = end.clone().sub(start);
          const armGeo = new THREE.BoxGeometry(0.052, 0.018, dir.length());
          disposables.push(armGeo);
          const armMesh = new THREE.Mesh(armGeo, mCarbon);
          armMesh.position.copy(mid);
          armMesh.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 0, 1),
            dir.clone().normalize()
          );
          solidGroup.add(armMesh);
          registerPartMesh(spec.id, armMesh, solidMaterials, ghostGroup);

          // Motor mount pad + landing skid tip
          const padGeo = new THREE.CylinderGeometry(0.054, 0.054, 0.016, 16);
          const skidGeo = new THREE.CylinderGeometry(0.016, 0.014, 0.09, 10);
          disposables.push(padGeo, skidGeo);
          const pad = new THREE.Mesh(padGeo, mCarbon);
          pad.position.set(ep.mx, -0.055, ep.mz);
          solidGroup.add(pad);
          registerPartMesh(spec.id, pad, solidMaterials, ghostGroup);

          const skid = new THREE.Mesh(skidGeo, mAlum);
          skid.position.set(ep.mx, -0.105, ep.mz);
          solidGroup.add(skid);
          registerPartMesh(spec.id, skid, solidMaterials, ghostGroup);
        }
      } else if (spec.id === 'pdb') {
        const mPdbFace = matClone(matPdbPhoto);
        const pcb = new THREE.Mesh(buildPlateGeo(0.16, 0.16, 0.014), mPdbFace);
        pcb.position.set(0, -0.05, 0);
        solidGroup.add(pcb);
        registerPartMesh(spec.id, pcb, solidMaterials, ghostGroup);

        // XT60 yellow/gold power socket at rear + filter capacitor
        const xtBody = new THREE.Mesh(buildPlateGeo(0.036, 0.055, 0.028), mBrass);
        xtBody.position.set(0, -0.044, 0.105);
        solidGroup.add(xtBody);
        registerPartMesh(spec.id, xtBody, solidMaterials, ghostGroup);

        const capGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.044, 14);
        disposables.push(capGeo);
        const cap = new THREE.Mesh(capGeo, mChip);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(0.045, -0.042, 0.085);
        solidGroup.add(cap);
        registerPartMesh(spec.id, cap, solidMaterials, ghostGroup);
      } else if (spec.id === 'esc') {
        const mEscFace = matClone(matEscPhoto);
        const escBoard = new THREE.Mesh(buildPlateGeo(0.165, 0.165, 0.015), mEscFace);
        escBoard.position.set(0, -0.016, 0);
        solidGroup.add(escBoard);
        registerPartMesh(spec.id, escBoard, solidMaterials, ghostGroup);

        const heatsink = new THREE.Mesh(buildPlateGeo(0.13, 0.13, 0.012), mHeatsink);
        heatsink.position.set(0, -0.004, 0);
        solidGroup.add(heatsink);
        registerPartMesh(spec.id, heatsink, solidMaterials, ghostGroup);

        // 12 MOSFET chips around perimeter
        const fetGeo = buildPlateGeo(0.022, 0.022, 0.008);
        for (const [fx, fz] of [
          [-0.056, -0.056],
          [0.056, -0.056],
          [-0.056, 0.056],
          [0.056, 0.056],
        ]) {
          const fet = new THREE.Mesh(fetGeo, mChip);
          fet.position.set(fx, -0.002, fz);
          solidGroup.add(fet);
          registerPartMesh(spec.id, fet, solidMaterials, ghostGroup);
        }
      } else if (spec.id === 'fc') {
        const mFcFace = matClone(matFcPhoto);
        const fcBoard = new THREE.Mesh(buildPlateGeo(0.155, 0.155, 0.012), mFcFace);
        fcBoard.position.set(0, 0.028, 0);
        solidGroup.add(fcBoard);
        registerPartMesh(spec.id, fcBoard, solidMaterials, ghostGroup);

        // STM32F7 processor + gold IMU gyro + USB-C port + LED
        const mcu = new THREE.Mesh(buildPlateGeo(0.044, 0.044, 0.01), mChip);
        mcu.position.set(0, 0.038, 0);
        solidGroup.add(mcu);
        registerPartMesh(spec.id, mcu, solidMaterials, ghostGroup);

        const usbc = new THREE.Mesh(buildPlateGeo(0.028, 0.022, 0.014), mAlum);
        usbc.position.set(-0.068, 0.034, 0.01);
        solidGroup.add(usbc);
        registerPartMesh(spec.id, usbc, solidMaterials, ghostGroup);

        const led = new THREE.Mesh(buildPlateGeo(0.018, 0.018, 0.008), mLed);
        led.position.set(0.045, 0.038, -0.042);
        solidGroup.add(led);
        registerPartMesh(spec.id, led, solidMaterials, ghostGroup);
      } else if (spec.id === 'motors') {
        const statorGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.022, 16);
        const bellGeo = new THREE.CylinderGeometry(0.054, 0.056, 0.034, 20);
        const shaftGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.036, 12);
        disposables.push(statorGeo, bellGeo, shaftGeo);

        for (const ep of ARM_ENDPOINTS) {
          const stator = new THREE.Mesh(statorGeo, mCopper);
          stator.position.set(ep.mx, -0.028, ep.mz);
          solidGroup.add(stator);
          registerPartMesh(spec.id, stator, solidMaterials, ghostGroup);

          const bell = new THREE.Mesh(bellGeo, mAlum);
          bell.position.set(ep.mx, -0.014, ep.mz);
          solidGroup.add(bell);
          registerPartMesh(spec.id, bell, solidMaterials, ghostGroup);

          const shaft = new THREE.Mesh(shaftGeo, mBrass);
          shaft.position.set(ep.mx, 0.015, ep.mz);
          solidGroup.add(shaft);
          registerPartMesh(spec.id, shaft, solidMaterials, ghostGroup);
        }
      } else if (spec.id === 'gps') {
        const mastGeo = new THREE.CylinderGeometry(0.009, 0.011, 0.17, 10);
        const puckGeo = new THREE.CylinderGeometry(0.072, 0.076, 0.024, 24);
        const patchGeo = new THREE.BoxGeometry(0.052, 0.008, 0.052);
        disposables.push(mastGeo, puckGeo, patchGeo);

        const mast = new THREE.Mesh(mastGeo, mCarbon);
        mast.position.set(0, 0.145, 0.18);
        solidGroup.add(mast);
        registerPartMesh(spec.id, mast, solidMaterials, ghostGroup);

        const puck = new THREE.Mesh(puckGeo, mNavy);
        puck.position.set(0, 0.23, 0.18);
        solidGroup.add(puck);
        registerPartMesh(spec.id, puck, solidMaterials, ghostGroup);

        const patch = new THREE.Mesh(patchGeo, mCeramic);
        patch.position.set(0, 0.244, 0.18);
        solidGroup.add(patch);
        registerPartMesh(spec.id, patch, solidMaterials, ghostGroup);
      } else if (spec.id === 'camera') {
        const bracket = new THREE.Mesh(buildPlateGeo(0.09, 0.06, 0.02), mHeatsink);
        bracket.position.set(0, -0.05, -0.27);
        solidGroup.add(bracket);
        registerPartMesh(spec.id, bracket, solidMaterials, ghostGroup);

        const camBody = new THREE.Mesh(buildPlateGeo(0.095, 0.085, 0.078), mNavy);
        camBody.position.set(0, -0.092, -0.3);
        solidGroup.add(camBody);
        registerPartMesh(spec.id, camBody, solidMaterials, ghostGroup);

        const barrelGeo = new THREE.CylinderGeometry(0.034, 0.036, 0.032, 20);
        const ringGoldGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.007, 20);
        const glassGeo = new THREE.CylinderGeometry(0.027, 0.027, 0.008, 20);
        disposables.push(barrelGeo, ringGoldGeo, glassGeo);

        const barrel = new THREE.Mesh(barrelGeo, mHeatsink);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, -0.092, -0.348);
        solidGroup.add(barrel);
        registerPartMesh(spec.id, barrel, solidMaterials, ghostGroup);

        const goldRing = new THREE.Mesh(ringGoldGeo, mBrass);
        goldRing.rotation.x = Math.PI / 2;
        goldRing.position.set(0, -0.092, -0.362);
        solidGroup.add(goldRing);
        registerPartMesh(spec.id, goldRing, solidMaterials, ghostGroup);

        const glass = new THREE.Mesh(glassGeo, mLens);
        glass.rotation.x = Math.PI / 2;
        glass.position.set(0, -0.092, -0.366);
        solidGroup.add(glass);
        registerPartMesh(spec.id, glass, solidMaterials, ghostGroup);
      } else if (spec.id === 'battery-props') {
        const batteryPack = new THREE.Mesh(buildPlateGeo(0.145, 0.29, 0.072), mShell);
        batteryPack.position.set(0, 0.115, 0.0);
        solidGroup.add(batteryPack);
        registerPartMesh(spec.id, batteryPack, solidMaterials, ghostGroup);

        for (let b = 0; b < 4; b++) {
          const led = new THREE.Mesh(buildPlateGeo(0.012, 0.018, 0.006), mLed);
          led.position.set(-0.027 + b * 0.018, 0.153, 0.04);
          solidGroup.add(led);
          registerPartMesh(spec.id, led, solidMaterials, ghostGroup);
        }

        const hubGeo = new THREE.CylinderGeometry(0.02, 0.025, 0.022, 12);
        const bladeGeo = buildPlateGeo(0.46, 0.042, 0.007);
        const tipGeo = buildPlateGeo(0.065, 0.038, 0.008);
        disposables.push(hubGeo, bladeGeo, tipGeo);

        for (const ep of ARM_ENDPOINTS) {
          const rotorOffset: [number, number, number] = [ep.mx, 0.03, ep.mz];
          const rotorGroup = new THREE.Group();
          rotorGroup.position.set(...rotorOffset);
          rotorGroup.userData.cw = ep.cw;
          solidGroup.add(rotorGroup);
          rotorGroups.push(rotorGroup);

          const hub = new THREE.Mesh(hubGeo, mAlum);
          rotorGroup.add(hub);
          registerPartMesh(spec.id, hub, solidMaterials, ghostGroup, rotorOffset);

          const blade = new THREE.Mesh(bladeGeo, mCarbon);
          blade.rotation.x = ep.cw ? 0.07 : -0.07;
          rotorGroup.add(blade);
          registerPartMesh(spec.id, blade, solidMaterials, ghostGroup, rotorOffset);

          const tipL = new THREE.Mesh(tipGeo, mOrange);
          tipL.position.set(-0.25, 0, 0);
          rotorGroup.add(tipL);
          registerPartMesh(spec.id, tipL, solidMaterials, ghostGroup, rotorOffset);

          const tipR = new THREE.Mesh(tipGeo, mOrange);
          tipR.position.set(0.25, 0, 0);
          rotorGroup.add(tipR);
          registerPartMesh(spec.id, tipR, solidMaterials, ghostGroup, rotorOffset);
        }
      }

      droneRoot.add(solidGroup);
      droneRoot.add(ghostGroup);

      partRuntimes.set(spec.id, {
        spec,
        solidGroup,
        ghostGroup,
        currentOffset: new THREE.Vector3(...spec.explodedOffset),
        currentOpacityScale: 0,
        rotorGroups,
        solidMaterials,
      });
    }

    // Raycasting on click (without hijacking Orbit drag)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableTargets, false);
      const visibleHit = hits.find((h) => {
        let obj: THREE.Object3D | null = h.object;
        while (obj) {
          if (!obj.visible) return false;
          obj = obj.parent;
        }
        return true;
      });
      if (visibleHit && typeof visibleHit.object.userData.partId === 'string') {
        onSelectPartRef.current(visibleHit.object.userData.partId as AssemblyPartId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Cancel camera preset damping when user starts orbiting manually
    const onControlStart = () => {
      camGoalRef.current.active = false;
    };
    const onControlChange = () => {
      requestWake();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Responsive resize
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(260, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestWake();
    });
    resizeObserver.observe(container);

    // Render loop with damped transitions + software WebGL pacing
    let disposed = false;
    let frameHandle = 0;
    let loopRunning = false;
    let lastTime = performance.now();
    let rotorAngle = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let needsMoreFrames = false;

      // Smooth camera preset damping
      if (camGoalRef.current.active) {
        const lambda = 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalRef.current.pos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalRef.current.pos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalRef.current.pos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalRef.current.target.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalRef.current.target.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalRef.current.target.z, lambda, dt);
        if (camera.position.distanceTo(camGoalRef.current.pos) < 0.01) {
          camGoalRef.current.active = false;
        } else {
          needsMoreFrames = true;
        }
      }

      if (controls.enableDamping) {
        controls.update();
      }

      const installedSet = new Set(installedRef.current);
      const selectedId = selectedRef.current;
      const exp = explodedRef.current;
      const spin = spinMotorsRef.current;

      if (spin) {
        rotorAngle = (rotorAngle + dt * 26) % (Math.PI * 2);
        needsMoreFrames = true;
      }

      for (const [id, rt] of partRuntimes.entries()) {
        const isInstalled = installedSet.has(id);
        const isSelected = id === selectedId;

        rt.solidGroup.visible = isInstalled;
        rt.ghostGroup.visible = !isInstalled;

        if (!isInstalled) {
          rt.ghostGroup.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.material = isSelected ? matGhostHighlight : matGhost;
            }
          });
        }

        const goalX = isInstalled ? rt.spec.explodedOffset[0] * exp : rt.spec.explodedOffset[0] * 1.15;
        const goalY = isInstalled ? rt.spec.explodedOffset[1] * exp : rt.spec.explodedOffset[1] * 1.15;
        const goalZ = isInstalled ? rt.spec.explodedOffset[2] * exp : rt.spec.explodedOffset[2] * 1.15;

        const dampLambda = 9.0;
        rt.currentOffset.x = THREE.MathUtils.damp(rt.currentOffset.x, goalX, dampLambda, dt);
        rt.currentOffset.y = THREE.MathUtils.damp(rt.currentOffset.y, goalY, dampLambda, dt);
        rt.currentOffset.z = THREE.MathUtils.damp(rt.currentOffset.z, goalZ, dampLambda, dt);
        rt.solidGroup.position.copy(rt.currentOffset);

        if (
          Math.abs(rt.currentOffset.x - goalX) > 0.002 ||
          Math.abs(rt.currentOffset.y - goalY) > 0.002 ||
          Math.abs(rt.currentOffset.z - goalZ) > 0.002
        ) {
          needsMoreFrames = true;
        }

        // Subtle selection highlight tint on installed part materials
        for (const m of rt.solidMaterials) {
          if (id === 'fc' && m.emissiveIntensity > 1) continue;
          if (isSelected && isInstalled) {
            m.emissive.setHex(0x059669);
            m.emissiveIntensity = 0.25;
          } else {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        }

        // Spin propellers if active
        for (const rg of rt.rotorGroups) {
          const dir = rg.userData.cw ? 1 : -1;
          rg.rotation.y = spin ? rotorAngle * dir : 0.35 * dir;
        }
      }

      renderer.render(scene, camera);

      if (needsMoreFrames) {
        if (isSoftwareGl) {
          scheduleAfterDraw(renderer, tick, (hid) => {
            frameHandle = hid;
          });
        } else {
          frameHandle = requestAnimationFrame(tick);
        }
      } else {
        loopRunning = false;
      }
    };

    function requestWake() {
      if (disposed || loopRunning) return;
      loopRunning = true;
      lastTime = performance.now();
      frameHandle = requestAnimationFrame(tick);
    }

    requestWakeRef.current = requestWake;
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestWake();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameHandle);
      clearTimeout(frameHandle);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full relative" />;
}
