import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createCarbonBladeTexture, createDjiShellTexture } from './webglUtils';

export interface DjiMavicModelProps {
  rotorPhaseRef?: React.MutableRefObject<number>;
  autoSpinSpeed?: number;
  scale?: number;
  showContactShadow?: boolean;
}

interface ArmSpec {
  mx: number;
  my: number;
  mz: number;
  hx: number;
  hy: number;
  hz: number;
  isFront: boolean;
}

// Swept DJI Mavic 3 folding arm kinematics (Front arms elevated, Rear arms lower/swept)
const DJI_ARM_SPECS: ArmSpec[] = [
  { mx: -0.51, my: 0.04, mz: -0.44, hx: -0.135, hy: 0.015, hz: -0.175, isFront: true },
  { mx: 0.51, my: 0.04, mz: -0.44, hx: 0.135, hy: 0.015, hz: -0.175, isFront: true },
  { mx: -0.46, my: -0.025, mz: 0.42, hx: -0.12, hy: -0.015, hz: 0.175, isFront: false },
  { mx: 0.46, my: -0.025, mz: 0.42, hx: 0.12, hy: -0.015, hz: 0.175, isFront: false },
];

export function DjiMavicModel({
  rotorPhaseRef,
  autoSpinSpeed = 0,
  scale = 1,
  showContactShadow = false,
}: DjiMavicModelProps) {
  const { gl } = useThree();
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);
  const localPhaseRef = useRef(0);

  const shellTex = useMemo(() => createDjiShellTexture(gl), [gl]);
  const carbonTex = useMemo(() => createCarbonBladeTexture(gl), [gl]);

  // 1. Curved Bezier aerodynamic fuselage shell
  const hullGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.37);
    shape.bezierCurveTo(0.11, -0.37, 0.175, -0.25, 0.175, -0.12);
    shape.bezierCurveTo(0.175, 0.05, 0.15, 0.24, 0.105, 0.35);
    shape.bezierCurveTo(0.06, 0.38, -0.06, 0.38, -0.105, 0.35);
    shape.bezierCurveTo(-0.15, 0.24, -0.175, 0.05, -0.175, -0.12);
    shape.bezierCurveTo(-0.175, -0.25, -0.11, -0.37, 0, -0.37);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.095,
      curveSegments: 24,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.028,
      bevelSegments: 4,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 2. Sculpted Dorsal Intelligent Flight Battery Hatch
  const batteryGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.17);
    shape.bezierCurveTo(0.08, -0.17, 0.1, -0.05, 0.095, 0.09);
    shape.bezierCurveTo(0.088, 0.21, 0.06, 0.26, 0, 0.26);
    shape.bezierCurveTo(-0.06, 0.26, -0.088, 0.21, -0.095, 0.09);
    shape.bezierCurveTo(-0.1, -0.05, -0.08, -0.17, 0, -0.17);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      curveSegments: 18,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 3. LatheGeometry Brushless Motor Bell Housing
  const motorBellGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.056, 0.0),
      new THREE.Vector2(0.058, 0.014),
      new THREE.Vector2(0.056, 0.032),
      new THREE.Vector2(0.044, 0.038),
      new THREE.Vector2(0.018, 0.04),
      new THREE.Vector2(0.0, 0.04),
    ];
    const geo = new THREE.LatheGeometry(pts, 24);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 4. LatheGeometry Hasselblad Camera Optical Lens Barrel
  const lensBarrelGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.022, 0.0),
      new THREE.Vector2(0.035, 0.0),
      new THREE.Vector2(0.035, 0.014),
      new THREE.Vector2(0.032, 0.018),
      new THREE.Vector2(0.032, 0.028),
      new THREE.Vector2(0.025, 0.03),
      new THREE.Vector2(0.023, 0.024),
    ];
    const geo = new THREE.LatheGeometry(pts, 24);
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 5. Swept Scimitar Airfoil Propeller Blade (ExtrudeGeometry)
  const airfoilBladeGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.016, -0.012);
    s.bezierCurveTo(0.09, -0.022, 0.17, -0.018, 0.24, -0.008);
    s.bezierCurveTo(0.265, -0.004, 0.27, 0.006, 0.245, 0.013);
    s.bezierCurveTo(0.17, 0.022, 0.09, 0.021, 0.016, 0.012);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.0045,
      curveSegments: 16,
      bevelEnabled: true,
      bevelThickness: 0.0015,
      bevelSize: 0.0015,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 6. Sculpted Arm Struts (TubeGeometry + Oval Cross Section feel)
  const armGeometries = useMemo(() => {
    return DJI_ARM_SPECS.map((arm) => {
      const start = new THREE.Vector3(arm.hx, arm.hy, arm.hz);
      const mid = new THREE.Vector3(
        (arm.hx + arm.mx) * 0.5,
        (arm.hy + arm.my) * 0.5 + (arm.isFront ? 0.012 : -0.008),
        (arm.hz + arm.mz) * 0.5
      );
      const end = new THREE.Vector3(arm.mx, arm.my, arm.mz);
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tube = new THREE.TubeGeometry(curve, 14, 0.024, 10, false);
      tube.computeVertexNormals();
      return { arm, tube };
    });
  }, []);

  const materials = useMemo(() => {
    return {
      djiTitanium: new THREE.MeshStandardMaterial({
        map: shellTex,
        color: 0xffffff,
        roughness: 0.45,
        metalness: 0.25,
      }),
      djiUpperTrim: new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.38,
        metalness: 0.26,
      }),
      charcoalBelly: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.72,
        metalness: 0.16,
      }),
      anodizedCnc: new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.3,
        metalness: 0.78,
      }),
      brushedAluminum: new THREE.MeshStandardMaterial({
        color: 0xdbeafe,
        roughness: 0.2,
        metalness: 0.92,
      }),
      copperStator: new THREE.MeshStandardMaterial({
        color: 0xb45309,
        roughness: 0.28,
        metalness: 0.88,
      }),
      carbonBlade: new THREE.MeshStandardMaterial({
        map: carbonTex,
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.22,
      }),
      orangeWingtip: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.32,
        metalness: 0.15,
      }),
      hasselbladGold: new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.26,
        metalness: 0.86,
      }),
      sapphireLens: new THREE.MeshPhysicalMaterial({
        color: 0x0c4a6e,
        roughness: 0.05,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      }),
      frontLed: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xf97316,
        emissiveIntensity: 1.6,
        roughness: 0.2,
      }),
      rearLed: new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x22c55e,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
      batteryLed: new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 1.3,
        roughness: 0.2,
      }),
    };
  }, [shellTex, carbonTex]);

  useEffect(() => {
    return () => {
      hullGeo.dispose();
      batteryGeo.dispose();
      motorBellGeo.dispose();
      lensBarrelGeo.dispose();
      airfoilBladeGeo.dispose();
      armGeometries.forEach((a) => a.tube.dispose());
      shellTex.dispose();
      carbonTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [
    hullGeo,
    batteryGeo,
    motorBellGeo,
    lensBarrelGeo,
    airfoilBladeGeo,
    armGeometries,
    shellTex,
    carbonTex,
    materials,
  ]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    let phase = localPhaseRef.current;
    if (rotorPhaseRef) {
      phase = rotorPhaseRef.current;
    } else if (autoSpinSpeed > 0) {
      localPhaseRef.current = (localPhaseRef.current + dt * autoSpinSpeed) % (Math.PI * 2);
      phase = localPhaseRef.current;
    }

    for (let i = 0; i < 4; i++) {
      const ref = rotorRefs.current[i];
      if (ref) {
        const dir = i === 0 || i === 3 ? 1 : -1;
        ref.rotation.y = phase * dir + i * 0.7;
      }
    }
  });

  return (
    <group scale={scale}>
      {/* 1. Primary sculpted DJI Mavic aerodynamic fuselage */}
      <mesh geometry={hullGeo} material={materials.djiTitanium} castShadow receiveShadow />

      {/* 2. Intelligent Flight Battery hatch & 4-bar green status telemetry */}
      <mesh geometry={batteryGeo} position={[0, 0.078, 0.055]} material={materials.djiUpperTrim} castShadow />
      <mesh position={[0, 0.104, 0.055]} material={materials.charcoalBelly}>
        <boxGeometry args={[0.078, 0.008, 0.095]} />
      </mesh>
      {[-0.024, -0.008, 0.008, 0.024].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.11, 0.095]} material={materials.batteryLed}>
          <boxGeometry args={[0.009, 0.006, 0.018]} />
        </mesh>
      ))}

      {/* 3. Lower heatsink chassis & downward optical flow / ToF sensors */}
      <mesh position={[0, -0.058, 0.03]} material={materials.charcoalBelly} castShadow>
        <boxGeometry args={[0.21, 0.044, 0.44]} />
      </mesh>
      {[-0.045, 0.045].map((sx, idx) => (
        <mesh key={idx} position={[sx, -0.082, -0.04]} rotation={[Math.PI / 2, 0, 0]} material={materials.sapphireLens}>
          <cylinderGeometry args={[0.016, 0.016, 0.012, 14]} />
        </mesh>
      ))}
      <mesh position={[0, -0.082, 0.06]} material={materials.anodizedCnc}>
        <boxGeometry args={[0.056, 0.01, 0.036]} />
      </mesh>

      {/* 4. Rear molded landing heels & rear stereo obstacle sensors */}
      {[-0.075, 0.075].map((rx, idx) => (
        <mesh key={idx} position={[rx, -0.118, 0.24]} material={materials.charcoalBelly} castShadow>
          <boxGeometry args={[0.028, 0.092, 0.042]} />
        </mesh>
      ))}
      {[-0.042, 0.042].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.015, 0.36]} rotation={[Math.PI / 2, 0, 0]} material={materials.sapphireLens}>
          <cylinderGeometry args={[0.014, 0.014, 0.014, 12]} />
        </mesh>
      ))}

      {/* 5. Forward nose cooling intakes & omnidirectional stereo vision domes */}
      <group position={[0, 0.018, -0.35]}>
        <mesh material={materials.charcoalBelly}>
          <boxGeometry args={[0.175, 0.076, 0.055]} />
        </mesh>
        {[-0.062, 0.062].map((vx, idx) => (
          <group key={idx} position={[vx, 0.01, -0.028]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.anodizedCnc}>
              <cylinderGeometry args={[0.022, 0.024, 0.014, 16]} />
            </mesh>
            <mesh position={[0, 0, -0.008]} material={materials.sapphireLens}>
              <sphereGeometry args={[0.014, 12, 12]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 6. Articulated 3-Axis Hasselblad Gimbal + LatheGeometry Lens Barrel */}
      <group position={[0, -0.062, -0.285]}>
        {/* Vibration damper plate + 4 silicone isolation balls */}
        <mesh position={[0, 0.038, 0.02]} material={materials.anodizedCnc}>
          <boxGeometry args={[0.092, 0.018, 0.066]} />
        </mesh>
        {/* Gimbal Yaw & Roll CNC Yoke */}
        <mesh position={[-0.054, -0.004, 0.004]} material={materials.anodizedCnc}>
          <boxGeometry args={[0.016, 0.082, 0.032]} />
        </mesh>
        <mesh position={[0, -0.014, 0.035]} material={materials.anodizedCnc}>
          <cylinderGeometry args={[0.02, 0.02, 0.018, 16]} />
        </mesh>
        {/* Hasselblad Camera Housing */}
        <mesh position={[0, -0.012, -0.008]} material={materials.charcoalBelly} castShadow>
          <boxGeometry args={[0.084, 0.068, 0.074]} />
        </mesh>
        {/* Multi-step Lathe Optical Barrel */}
        <mesh position={[0, -0.012, -0.044]} geometry={lensBarrelGeo} material={materials.anodizedCnc} />
        <mesh position={[0, -0.012, -0.064]} rotation={[Math.PI / 2, 0, 0]} material={materials.hasselbladGold}>
          <torusGeometry args={[0.026, 0.0025, 10, 24]} />
        </mesh>
        <mesh position={[0, -0.012, -0.067]} rotation={[Math.PI / 2, 0, 0]} material={materials.sapphireLens}>
          <cylinderGeometry args={[0.023, 0.023, 0.008, 20]} />
        </mesh>
      </group>

      {/* 7-11. Curved Swept Folding Arms, Hinge Knuckles, Motor Bells & Scimitar Airfoil Propellers */}
      {armGeometries.map(({ arm, tube }, idx) => (
        <group key={idx}>
          {/* CNC Shoulder Hinge Knuckle */}
          <mesh position={[arm.hx, arm.hy, arm.hz]} material={materials.anodizedCnc}>
            <cylinderGeometry args={[0.028, 0.028, 0.06, 14]} />
          </mesh>

          {/* Curved Tubular Aerodynamic Arm */}
          <mesh geometry={tube} material={materials.djiTitanium} castShadow />

          {/* Motor Nacelle & Cooling Pod */}
          <group position={[arm.mx, arm.my, arm.mz]}>
            <mesh position={[0, -0.006, 0]} material={materials.djiTitanium} castShadow>
              <cylinderGeometry args={[0.054, 0.044, 0.044, 18]} />
            </mesh>

            {/* Front Landing Legs integrated directly beneath front motor pods */}
            {arm.isFront && (
              <group position={[0, -0.095, 0]}>
                <mesh material={materials.djiTitanium} castShadow>
                  <cylinderGeometry args={[0.019, 0.013, 0.148, 12]} />
                </mesh>
                <mesh position={[0, -0.072, 0]} material={materials.charcoalBelly}>
                  <cylinderGeometry args={[0.018, 0.021, 0.024, 12]} />
                </mesh>
              </group>
            )}

            {/* Orientation LED beneath pod (Amber front / Green rear) */}
            <mesh position={[0, -0.031, 0]} material={arm.isFront ? materials.frontLed : materials.rearLed}>
              <sphereGeometry args={[0.016, 10, 10]} />
            </mesh>

            {/* Brushless Motor Lathe Bell & Copper Stator Windings */}
            <mesh position={[0, 0.014, 0]} geometry={motorBellGeo} material={materials.brushedAluminum} castShadow />
            <mesh position={[0, 0.02, 0]} material={materials.copperStator}>
              <cylinderGeometry args={[0.048, 0.048, 0.016, 16]} />
            </mesh>

            {/* Quick-release Rotor Hub & Dual Swept Scimitar Blades with Orange Wingtips */}
            <group
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
              position={[0, 0.056, 0]}
            >
              <mesh material={materials.brushedAluminum}>
                <cylinderGeometry args={[0.016, 0.024, 0.024, 14]} />
              </mesh>
              {[0, Math.PI].map((rotY, bIdx) => (
                <group key={bIdx} rotation={[0, rotY, 0]}>
                  <mesh
                    geometry={airfoilBladeGeo}
                    material={materials.carbonBlade}
                    rotation={[0.07, 0, 0]}
                  />
                  {/* Signature DJI Low-Noise Orange Wingtip */}
                  <mesh
                    position={[0.258, 0.002, 0]}
                    material={materials.orangeWingtip}
                    rotation={[0.07, 0.18, 0]}
                  >
                    <boxGeometry args={[0.042, 0.006, 0.022]} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        </group>
      ))}

      {/* 12. Ground Contact Shadow Disc */}
      {showContactShadow && (
        <mesh position={[0, -0.23, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.68, 24]} />
          <meshBasicMaterial color={0x0f172a} transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
