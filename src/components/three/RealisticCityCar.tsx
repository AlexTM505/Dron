import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  cloneGlbForTargetInstance,
  loadCachedGlbTemplate,
} from './glbLoaderUtils';
import { detectSoftwareWebGL } from './webglUtils';

export interface RealisticCityCarProps {
  color?: number;
  variant?: 'sedan' | 'suv';
  speed?: number;
  customCarGlbUrl?: string | null;
  onCarModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
}

export function RealisticCityCar({
  color = 0x0284c7,
  variant = 'sedan',
  speed = 0,
  customCarGlbUrl = null,
  onCarModelStatusChange,
}: RealisticCityCarProps) {
  const { gl, scene, camera, advance } = useThree();
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const [customInstance, setCustomInstance] = useState<THREE.Group | null>(null);
  const onStatusRef = useRef(onCarModelStatusChange);
  onStatusRef.current = onCarModelStatusChange;

  useEffect(() => {
    if (!customCarGlbUrl) {
      setCustomInstance(null);
      return;
    }

    let cancelled = false;
    onStatusRef.current?.('loading');

    loadCachedGlbTemplate(customCarGlbUrl, 4.15, 'bottom-center', gl)
      .then((templateRoot) => {
        if (cancelled) return;
        const cloned = cloneGlbForTargetInstance(templateRoot, false);
        setCustomInstance(cloned);
        onStatusRef.current?.('ready');
      })
      .catch((err) => {
        if (!cancelled) {
          console.warn('GLB car load error:', err);
          setCustomInstance(null);
          onStatusRef.current?.('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [customCarGlbUrl, gl]);

  useEffect(() => {
    if (!customInstance) return;
    if (detectSoftwareWebGL()) {
      advance(performance.now());
      gl.render(scene, camera);
    }
  }, [customInstance, advance, gl, scene, camera]);

  // 1. Aerodynamic ExtrudeGeometry body silhouette (profile in XY, extruded along Z = width)
  const { bodyGeo, cabinGeo } = useMemo(() => {
    const isSuv = variant === 'suv';
    const bShape = new THREE.Shape();
    bShape.moveTo(-2.05, 0.24);
    bShape.lineTo(-2.1, 0.62);
    bShape.quadraticCurveTo(-2.08, 0.84, -1.85, 0.88);
    bShape.lineTo(-1.32, isSuv ? 1.38 : 1.02);
    if (isSuv) {
      bShape.lineTo(0.45, 1.42);
    } else {
      bShape.lineTo(-0.78, 1.34);
      bShape.lineTo(0.28, 1.35);
    }
    bShape.lineTo(0.95, 0.96);
    bShape.quadraticCurveTo(1.55, 0.92, 2.02, 0.72);
    bShape.quadraticCurveTo(2.14, 0.56, 2.08, 0.24);
    bShape.closePath();

    const body = new THREE.ExtrudeGeometry(bShape, {
      depth: 1.56,
      curveSegments: 14,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    body.translate(0, 0, -0.78);
    body.rotateY(-Math.PI / 2);
    body.computeVertexNormals();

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
    if (speed === 0 || customInstance) return;
    const dt = Math.min(delta, 0.05);
    const omega = (speed / 0.31) * dt;
    for (let i = 0; i < 4; i++) {
      const w = wheelRefs.current[i];
      if (w) w.rotation.x += omega;
    }
  });

  if (customInstance) {
    return (
      <group>
        <primitive object={customInstance} />
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.1, 4.4]} />
          <meshBasicMaterial color={0x0f172a} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      </group>
    );
  }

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

      {/* 7. 4 Multi-Part 3D Wheels */}
      {wheelPositions.map(([wx, wy, wz], idx) => (
        <group
          key={`whl-${idx}`}
          ref={(el) => {
            wheelRefs.current[idx] = el;
          }}
          position={[wx, wy, wz]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tire} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.22, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
            <cylinderGeometry args={[0.19, 0.19, 0.23, 14]} />
          </mesh>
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
