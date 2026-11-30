import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface QuadcopterMeshProps {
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

// Authentic DJI Mavic-style swept folding arm geometry
const DJI_ARMS: ArmSpec[] = [
  { mx: -0.49, my: 0.035, mz: -0.43, hx: -0.14, hy: 0.015, hz: -0.17, isFront: true },  // Front-Left
  { mx: 0.49, my: 0.035, mz: -0.43, hx: 0.14, hy: 0.015, hz: -0.17, isFront: true },   // Front-Right
  { mx: -0.44, my: -0.025, mz: 0.41, hx: -0.12, hy: -0.015, hz: 0.17, isFront: false }, // Rear-Left
  { mx: 0.44, my: -0.025, mz: 0.41, hx: 0.12, hy: -0.015, hz: 0.17, isFront: false },   // Rear-Right
];

export function QuadcopterMesh({
  rotorPhaseRef,
  autoSpinSpeed = 0,
  scale = 1,
  showContactShadow = false,
}: QuadcopterMeshProps) {
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);
  const localPhaseRef = useRef(0);

  // Tapered DJI Mavic aerodynamic fuselage shell
  const hullGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.11, -0.34);
    shape.lineTo(0.11, -0.34);
    shape.lineTo(0.165, -0.16);
    shape.lineTo(0.155, 0.14);
    shape.lineTo(0.105, 0.34);
    shape.lineTo(-0.105, 0.34);
    shape.lineTo(-0.155, 0.14);
    shape.lineTo(-0.165, -0.16);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.095,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.024,
      bevelSegments: 3,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    return geo;
  }, []);

  // Intelligent flight battery top cover contour
  const batteryGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.082, -0.16);
    shape.lineTo(0.082, -0.16);
    shape.lineTo(0.092, 0.06);
    shape.lineTo(0.072, 0.23);
    shape.lineTo(-0.072, 0.23);
    shape.lineTo(-0.092, 0.06);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    return geo;
  }, []);

  const armSegments = useMemo(() => {
    return DJI_ARMS.map((arm) => {
      const start = new THREE.Vector3(arm.hx, arm.hy, arm.hz);
      const end = new THREE.Vector3(arm.mx, arm.my, arm.mz);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const dir = end.clone().sub(start);
      const length = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        dir.clone().normalize()
      );
      const euler = new THREE.Euler().setFromQuaternion(quat);
      return { ...arm, mid, length, euler };
    });
  }, []);

  const materials = useMemo(() => {
    return {
      // Classic DJI storm titanium matte gray shell
      djiGray: new THREE.MeshStandardMaterial({
        color: 0x64748b,
        roughness: 0.46,
        metalness: 0.24,
      }),
      // Lighter upper battery hatch & sensor trim
      djiLightGray: new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.4,
        metalness: 0.22,
      }),
      // Matte dark charcoal lower belly & vents
      charcoal: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.72,
        metalness: 0.14,
      }),
      // CNC anodized gimbal frame & motor bell
      brushedAluminum: new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.24,
        metalness: 0.88,
      }),
      gunmetal: new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.34,
        metalness: 0.72,
      }),
      copperCoil: new THREE.MeshStandardMaterial({
        color: 0xb45309,
        roughness: 0.3,
        metalness: 0.88,
      }),
      propCarbon: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.44,
        metalness: 0.18,
      }),
      // Signature DJI low-noise propeller orange safety tips
      propOrangeTip: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.36,
        metalness: 0.12,
      }),
      hasselbladGoldRing: new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.28,
        metalness: 0.85,
      }),
      lensGlass: new THREE.MeshPhysicalMaterial({
        color: 0x0c4a6e,
        roughness: 0.06,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      frontLed: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xf97316,
        emissiveIntensity: 1.5,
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
        emissiveIntensity: 1.2,
        roughness: 0.25,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      hullGeo.dispose();
      batteryGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [hullGeo, batteryGeo, materials]);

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
      {/* 1. Primary aerodynamic DJI Mavic hull */}
      <mesh geometry={hullGeo} material={materials.djiGray} castShadow receiveShadow />

      {/* 2. Top Intelligent Flight Battery pack & dorsal status LEDs */}
      <mesh geometry={batteryGeo} position={[0, 0.072, 0.045]} material={materials.djiLightGray} castShadow />
      <mesh position={[0, 0.095, 0.04]} material={materials.charcoal}>
        <boxGeometry args={[0.078, 0.008, 0.095]} />
      </mesh>
      {[-0.024, -0.008, 0.008, 0.024].map((lx, i) => (
        <mesh key={i} position={[lx, 0.101, 0.085]} material={materials.batteryLed}>
          <boxGeometry args={[0.009, 0.006, 0.018]} />
        </mesh>
      ))}

      {/* 3. Lower charcoal avionics belly & downward vision/ToF sensor array */}
      <mesh position={[0, -0.055, 0.02]} material={materials.charcoal} castShadow>
        <boxGeometry args={[0.21, 0.045, 0.44]} />
      </mesh>
      {[-0.042, 0.042].map((sx, idx) => (
        <mesh key={idx} position={[sx, -0.08, -0.04]} rotation={[Math.PI / 2, 0, 0]} material={materials.lensGlass}>
          <cylinderGeometry args={[0.016, 0.016, 0.012, 12]} />
        </mesh>
      ))}
      <mesh position={[0, -0.08, 0.06]} material={materials.gunmetal}>
        <boxGeometry args={[0.055, 0.01, 0.036]} />
      </mesh>

      {/* 4. Rear molded landing heels (classic Mavic rear rubber pads) */}
      {[-0.075, 0.075].map((rx, idx) => (
        <mesh key={idx} position={[rx, -0.115, 0.23]} material={materials.charcoal} castShadow>
          <boxGeometry args={[0.028, 0.09, 0.042]} />
        </mesh>
      ))}

      {/* 5. Forward nose cowling, cooling grilles & stereo obstacle-avoidance vision sensors */}
      <group position={[0, 0.015, -0.34]}>
        <mesh material={materials.charcoal}>
          <boxGeometry args={[0.175, 0.078, 0.055]} />
        </mesh>
        {[-0.058, 0.058].map((vx, idx) => (
          <group key={idx} position={[vx, 0.008, -0.028]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.gunmetal}>
              <cylinderGeometry args={[0.022, 0.024, 0.014, 14]} />
            </mesh>
            <mesh position={[0, 0, -0.006]} rotation={[Math.PI / 2, 0, 0]} material={materials.lensGlass}>
              <cylinderGeometry args={[0.015, 0.015, 0.008, 14]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 6. 3-Axis Hasselblad-style Front Optical Gimbal Camera */}
      <group position={[0, -0.058, -0.275]}>
        {/* Gimbal damper & L-arm */}
        <mesh position={[0, 0.036, 0.02]} material={materials.gunmetal}>
          <boxGeometry args={[0.086, 0.022, 0.062]} />
        </mesh>
        <mesh position={[-0.052, 0.0, 0.005]} material={materials.gunmetal}>
          <boxGeometry args={[0.016, 0.078, 0.034]} />
        </mesh>
        {/* Camera housing */}
        <mesh position={[0, -0.012, -0.01]} material={materials.charcoal} castShadow>
          <boxGeometry args={[0.084, 0.068, 0.074]} />
        </mesh>
        {/* Lens barrel & accent ring */}
        <mesh position={[0, -0.012, -0.048]} rotation={[Math.PI / 2, 0, 0]} material={materials.gunmetal}>
          <cylinderGeometry args={[0.032, 0.034, 0.026, 18]} />
        </mesh>
        <mesh position={[0, -0.012, -0.058]} rotation={[Math.PI / 2, 0, 0]} material={materials.hasselbladGoldRing}>
          <cylinderGeometry args={[0.031, 0.031, 0.006, 18]} />
        </mesh>
        <mesh position={[0, -0.012, -0.061]} rotation={[Math.PI / 2, 0, 0]} material={materials.lensGlass}>
          <cylinderGeometry args={[0.024, 0.024, 0.006, 18]} />
        </mesh>
      </group>

      {/* 7-10. Swept Folding Arms, Hinges, Front Landing Legs, Brushless Motors & Orange-Tipped Rotors */}
      {armSegments.map((arm, idx) => (
        <group key={idx}>
          {/* Folding hinge knuckle at chassis shoulder */}
          <mesh position={[arm.hx, arm.hy, arm.hz]} material={materials.gunmetal}>
            <cylinderGeometry args={[0.026, 0.026, 0.058, 12]} />
          </mesh>

          {/* Tapered aerodynamic arm strut */}
          <mesh
            position={[arm.mid.x, arm.mid.y, arm.mid.z]}
            rotation={arm.euler}
            material={materials.djiGray}
            castShadow
          >
            <boxGeometry args={[0.046, 0.034, arm.length]} />
          </mesh>

          {/* Motor nacelle pod */}
          <group position={[arm.mx, arm.my, arm.mz]}>
            <mesh position={[0, -0.006, 0]} material={materials.djiGray} castShadow>
              <cylinderGeometry args={[0.052, 0.044, 0.042, 16]} />
            </mesh>

            {/* Integrated DJI front landing leg under front motor pods */}
            {arm.isFront && (
              <group position={[0, -0.092, 0]}>
                <mesh material={materials.djiGray} castShadow>
                  <cylinderGeometry args={[0.018, 0.013, 0.145, 10]} />
                </mesh>
                <mesh position={[0, -0.072, 0]} material={materials.charcoal}>
                  <cylinderGeometry args={[0.018, 0.02, 0.022, 10]} />
                </mesh>
              </group>
            )}

            {/* Navigation LED beneath motor pod (Orange front / Green rear) */}
            <mesh position={[0, -0.03, 0]} material={arm.isFront ? materials.frontLed : materials.rearLed}>
              <sphereGeometry args={[0.016, 8, 8]} />
            </mesh>

            {/* Brushless motor bell & copper stator */}
            <mesh position={[0, 0.028, 0]} material={materials.brushedAluminum} castShadow>
              <cylinderGeometry args={[0.056, 0.058, 0.034, 18]} />
            </mesh>
            <mesh position={[0, 0.02, 0]} material={materials.copperCoil}>
              <cylinderGeometry args={[0.05, 0.05, 0.018, 14]} />
            </mesh>

            {/* Quick-release DJI low-noise folding propellers with orange tips */}
            <group
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
              position={[0, 0.054, 0]}
            >
              {/* Silver spinner hub */}
              <mesh material={materials.brushedAluminum}>
                <cylinderGeometry args={[0.018, 0.024, 0.022, 12]} />
              </mesh>
              {/* Main carbon-nylon blade */}
              <mesh material={materials.propCarbon} rotation={[0.05, 0, 0]}>
                <boxGeometry args={[0.46, 0.006, 0.042]} />
              </mesh>
              {/* Orange high-visibility wingtips */}
              <mesh position={[-0.255, 0, 0]} material={materials.propOrangeTip} rotation={[0.05, 0, 0]}>
                <boxGeometry args={[0.065, 0.007, 0.038]} />
              </mesh>
              <mesh position={[0.255, 0, 0]} material={materials.propOrangeTip} rotation={[0.05, 0, 0]}>
                <boxGeometry args={[0.065, 0.007, 0.038]} />
              </mesh>
            </group>
          </group>
        </group>
      ))}

      {/* 11. Ground Contact Shadow Disc */}
      {showContactShadow && (
        <mesh position={[0, -0.23, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.65, 24]} />
          <meshBasicMaterial color={0x0f172a} transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
