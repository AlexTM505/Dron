import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface RealisticCityCarProps {
  color?: number;
  variant?: 'sedan' | 'suv';
  speed?: number;
}

export function RealisticCityCar({
  color = 0x0284c7,
  variant = 'sedan',
  speed = 0,
}: RealisticCityCarProps) {
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);

  // 1. Aerodynamic ExtrudeGeometry body silhouette (profile in XY, extruded along Z = width)
  const { bodyGeo, cabinGeo } = useMemo(() => {
    const isSuv = variant === 'suv';
    const bShape = new THREE.Shape();
    // Profile along X (+X = front, -X = rear), Y = height above ground
    bShape.moveTo(-2.05, 0.24);
    bShape.lineTo(-2.1, 0.62);
    bShape.quadraticCurveTo(-2.08, 0.84, -1.85, 0.88); // rear bumper/trunk
    bShape.lineTo(-1.32, isSuv ? 1.38 : 1.02); // rear pillar or deck
    if (isSuv) {
      bShape.lineTo(0.45, 1.42); // long SUV roofline
    } else {
      bShape.lineTo(-0.78, 1.34); // fastback rear window
      bShape.lineTo(0.28, 1.35); // sedan roofline
    }
    bShape.lineTo(0.95, 0.96); // raked windshield
    bShape.quadraticCurveTo(1.55, 0.92, 2.02, 0.72); // sculpted hood
    bShape.quadraticCurveTo(2.14, 0.56, 2.08, 0.24); // front splitter
    bShape.closePath();

    const body = new THREE.ExtrudeGeometry(bShape, {
      depth: 1.56,
      curveSegments: 14,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    // Center width along Z, then rotate so +X_shape maps to +Z_world (forward)
    body.translate(0, 0, -0.78);
    body.rotateY(-Math.PI / 2);
    body.computeVertexNormals();

    // Separate inset tinted glass greenhouse canopy
    const gShape = new THREE.Shape();
    gShape.moveTo(-1.42, 0.92);
    if (isSuv) {
      gShape.lineTo(-1.26, 1.34);
      gShape.lineTo(0.42, 1.37);
    } else {
      gShape.lineTo(-0.76, 1.29);
      gShape.lineTo(0.25, 1.3);
    }
    gShape.lineTo(0.9, 0.92);
    gShape.closePath();

    const cabin = new THREE.ExtrudeGeometry(gShape, {
      depth: 1.44,
      curveSegments: 10,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    cabin.translate(0, 0, -0.72);
    cabin.rotateY(-Math.PI / 2);
    cabin.computeVertexNormals();

    return { bodyGeo: body, cabinGeo: cabin };
  }, [variant]);

  const materials = useMemo(() => {
    return {
      paint: new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.78,
        roughness: 0.26,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x0b1628,
        metalness: 0.25,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.72,
        metalness: 0.18,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.18,
        metalness: 0.92,
      }),
      tire: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.88,
        metalness: 0.05,
      }),
      headlight: new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        emissive: 0xfef08a,
        emissiveIntensity: 1.35,
        roughness: 0.15,
      }),
      taillight: new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 1.35,
        roughness: 0.2,
      }),
    };
  }, [color]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      cabinGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [bodyGeo, cabinGeo, materials]);

  useFrame((_, delta) => {
    if (speed === 0) return;
    const dt = Math.min(delta, 0.05);
    const omega = (speed / 0.31) * dt;
    for (let i = 0; i < 4; i++) {
      const w = wheelRefs.current[i];
      if (w) w.rotation.x += omega;
    }
  });

  const wheelPositions: [number, number, number][] = [
    [-0.81, 0.3, 1.24],
    [0.81, 0.3, 1.24],
    [-0.81, 0.3, -1.24],
    [0.81, 0.3, -1.24],
  ];

  return (
    <group>
      {/* 1. Sculpted Clearcoat Metallic Car Body */}
      <mesh geometry={bodyGeo} material={materials.paint} castShadow receiveShadow />

      {/* 2. Tinted Panoramic Glass Greenhouse */}
      <mesh geometry={cabinGeo} material={materials.glass} />

      {/* 3. Lower Chassis Skirt & Matte Diffuser Trim */}
      <mesh position={[0, 0.21, 0]} material={materials.trim}>
        <boxGeometry args={[1.64, 0.14, 4.12]} />
      </mesh>

      {/* 4. Front Grille, Chrome Bar & Dual LED Headlights */}
      <mesh position={[0, 0.45, 2.13]} material={materials.trim}>
        <boxGeometry args={[0.92, 0.22, 0.06]} />
      </mesh>
      <mesh position={[0, 0.56, 2.14]} material={materials.chrome}>
        <boxGeometry args={[0.96, 0.04, 0.05]} />
      </mesh>
      {[-0.6, 0.6].map((hx, idx) => (
        <mesh key={`hl-${idx}`} position={[hx, 0.56, 2.11]} material={materials.headlight}>
          <boxGeometry args={[0.32, 0.11, 0.08]} />
        </mesh>
      ))}

      {/* 5. Rear LED Taillight Bar & Dual Chrome Exhausts */}
      <mesh position={[0, 0.66, -2.11]} material={materials.taillight}>
        <boxGeometry args={[1.48, 0.1, 0.06]} />
      </mesh>
      {[-0.45, 0.45].map((ex, idx) => (
        <mesh
          key={`ex-${idx}`}
          position={[ex, 0.2, -2.1]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.chrome}
        >
          <cylinderGeometry args={[0.045, 0.045, 0.12, 10]} />
        </mesh>
      ))}

      {/* 6. Aerodynamic Side Mirrors & Roof Shark-Fin Antenna */}
      {[-0.91, 0.91].map((mx, idx) => (
        <mesh key={`mir-${idx}`} position={[mx, 0.88, 0.55]} material={materials.paint}>
          <boxGeometry args={[0.16, 0.09, 0.18]} />
        </mesh>
      ))}
      <mesh position={[0, variant === 'suv' ? 1.47 : 1.4, -0.58]} material={materials.trim}>
        <coneGeometry args={[0.045, 0.14, 6]} />
      </mesh>

      {/* 7. 4 Multi-Part 3D Wheels (Rubber Tire + Brushed Alloy Rim + Hub Cap) */}
      {wheelPositions.map(([wx, wy, wz], idx) => (
        <group
          key={`whl-${idx}`}
          ref={(el) => {
            wheelRefs.current[idx] = el;
          }}
          position={[wx, wy, wz]}
        >
          {/* Rubber tire */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tire} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.22, 16]} />
          </mesh>
          {/* Alloy wheel rim */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
            <cylinderGeometry args={[0.19, 0.19, 0.23, 14]} />
          </mesh>
          {/* Center axle hub */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.trim}>
            <cylinderGeometry args={[0.065, 0.065, 0.24, 10]} />
          </mesh>
        </group>
      ))}

      {/* 8. Undercarriage Contact Shadow */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.95, 4.35]} />
        <meshBasicMaterial color={0x0f172a} transparent opacity={0.34} depthWrite={false} />
      </mesh>
    </group>
  );
}
