import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { TargetKind } from '../../sim/targets';
import {
  cloneGlbForTargetInstance,
  createConfiguredGltfLoader,
  disposeObject3D,
  loadGlbAsset,
  sanitizeAndNormalizeGlb,
} from './glbLoaderUtils';
import { detectSoftwareWebGL } from './webglUtils';

export interface TargetTankModelProps {
  kind: TargetKind;
  destroyed: boolean;
  locked: boolean;
  speed: number;
  customTankGlbUrl?: string | null;
  customVehicleGlbUrl?: string | null;
  onTankModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onVehicleModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
}

const targetTemplateCache = new Map<string, Promise<THREE.Group>>();

function loadTargetTemplate(
  url: string,
  targetSpanM: number,
  gl: THREE.WebGLRenderer
): Promise<THREE.Group> {
  const cacheKey = `${url}::${targetSpanM}`;
  const existing = targetTemplateCache.get(cacheKey);
  if (existing) return existing;

  const promise = new Promise<THREE.Group>((resolve, reject) => {
    const loader = createConfiguredGltfLoader(gl);
    loadGlbAsset(
      loader,
      url,
      (gltf) => {
        const { root } = sanitizeAndNormalizeGlb(gltf.scene, targetSpanM, 'bottom-center');
        resolve(root);
      },
      (err) => {
        targetTemplateCache.delete(cacheKey);
        reject(err);
      }
    );
  });

  targetTemplateCache.set(cacheKey, promise);
  return promise;
}

export function TargetTankModel({
  kind,
  destroyed,
  locked,
  speed,
  customTankGlbUrl = null,
  customVehicleGlbUrl = null,
  onTankModelStatusChange,
  onVehicleModelStatusChange,
}: TargetTankModelProps) {
  const { gl, scene, camera, advance } = useThree();
  const beaconRef = useRef<THREE.Group>(null);
  const turretRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [customInstance, setCustomInstance] = useState<THREE.Group | null>(null);
  const onTankStatusRef = useRef(onTankModelStatusChange);
  onTankStatusRef.current = onTankModelStatusChange;
  const onVehicleStatusRef = useRef(onVehicleModelStatusChange);
  onVehicleStatusRef.current = onVehicleModelStatusChange;

  const activeCustomUrl = kind === 'tank' ? customTankGlbUrl : customVehicleGlbUrl;
  const activeSpanM = kind === 'tank' ? 4.25 : 4.05;

  useEffect(() => {
    const emitStatus =
      kind === 'tank' ? onTankStatusRef.current : onVehicleStatusRef.current;

    if (!activeCustomUrl) {
      setCustomInstance(null);
      return;
    }

    let cancelled = false;
    let activeClone: THREE.Group | null = null;
    emitStatus?.('loading');

    loadTargetTemplate(activeCustomUrl, activeSpanM, gl)
      .then((templateRoot) => {
        if (cancelled) return;
        activeClone = cloneGlbForTargetInstance(templateRoot, destroyed);
        setCustomInstance(activeClone);
        emitStatus?.('ready');
      })
      .catch((err) => {
        if (!cancelled) {
          console.warn(`GLB ${kind} load error:`, err);
          setCustomInstance(null);
          emitStatus?.('error');
        }
      });

    return () => {
      cancelled = true;
      if (activeClone && destroyed) {
        activeClone.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) m?.dispose();
          }
        });
      }
    };
  }, [kind, activeCustomUrl, activeSpanM, destroyed, gl]);

  useEffect(() => {
    if (!customInstance) return;
    if (detectSoftwareWebGL()) {
      advance(performance.now());
      gl.render(scene, camera);
    }
  }, [customInstance, advance, gl, scene, camera]);

  const materials = useMemo(() => {
    const armorColor = destroyed ? 0x1e293b : kind === 'tank' ? 0x4d5d42 : 0x57534e;
    const accentColor = destroyed ? 0x0f172a : kind === 'tank' ? 0x36432e : 0x334155;
    return {
      armor: new THREE.MeshStandardMaterial({
        color: armorColor,
        roughness: destroyed ? 0.92 : 0.58,
        metalness: destroyed ? 0.2 : 0.42,
      }),
      darkArmor: new THREE.MeshStandardMaterial({
        color: accentColor,
        roughness: 0.72,
        metalness: 0.35,
      }),
      track: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.88,
        metalness: 0.18,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: destroyed ? 0x0f172a : 0x0c4a6e,
        roughness: 0.15,
        metalness: 0.5,
      }),
      beacon: new THREE.MeshStandardMaterial({
        color: locked ? 0xef4444 : 0xf97316,
        emissive: locked ? 0xef4444 : 0xf97316,
        emissiveIntensity: locked ? 1.5 : 1.0,
      }),
      ember: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.2,
      }),
    };
  }, [kind, destroyed, locked]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (beaconRef.current && !destroyed) {
      beaconRef.current.rotation.y += dt * (locked ? 3.2 : 1.4);
      beaconRef.current.position.y = (kind === 'tank' ? 2.65 : 2.35) + Math.sin(t * 4) * 0.16;
    }
    if (turretRef.current && !destroyed && kind === 'tank' && !customInstance) {
      turretRef.current.rotation.y = Math.sin(t * 0.6) * 0.25;
    }
    if (!destroyed && speed > 0.2 && !customInstance) {
      for (const w of wheelRefs.current) {
        if (w) w.rotation.x += speed * dt * 1.8;
      }
    }
  });

  // Dispose unused procedural materials on unmount
  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Clean up stale cached blob templates when switching or resetting tank/vehicle GLB URLs
  useEffect(() => {
    for (const [k, promise] of targetTemplateCache.entries()) {
      const urlPart = k.split('::')[0];
      if (
        urlPart.startsWith('blob:') &&
        urlPart !== customTankGlbUrl &&
        urlPart !== customVehicleGlbUrl
      ) {
        void promise.then((grp) => disposeObject3D(grp)).catch(() => {});
        targetTemplateCache.delete(k);
      }
    }
  }, [customTankGlbUrl, customVehicleGlbUrl]);

  return (
    <group>
      {customInstance ? (
        <primitive object={customInstance} />
      ) : kind === 'tank' ? (
        <group>
          {/* Left & Right Caterpillar Track Pods */}
          {[-1.18, 1.18].map((tx, sideIdx) => (
            <group key={`track-${sideIdx}`} position={[tx, 0.42, 0]}>
              <mesh material={materials.track} castShadow receiveShadow>
                <boxGeometry args={[0.56, 0.72, 4.35]} />
              </mesh>
              <mesh position={[tx > 0 ? 0.06 : -0.06, 0.16, 0]} material={materials.darkArmor}>
                <boxGeometry args={[0.52, 0.36, 4.45]} />
              </mesh>
              {[-1.55, -0.78, 0, 0.78, 1.55].map((rz, wIdx) => (
                <mesh
                  key={`rw-${sideIdx}-${wIdx}`}
                  ref={(el) => {
                    wheelRefs.current[sideIdx * 5 + wIdx] = el;
                  }}
                  position={[tx > 0 ? 0.28 : -0.28, -0.14, rz]}
                  rotation={[0, 0, Math.PI / 2]}
                  material={materials.darkArmor}
                >
                  <cylinderGeometry args={[0.25, 0.25, 0.1, 10]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Main Sloped Armored Hull */}
          <mesh position={[0, 0.72, 0]} material={materials.armor} castShadow receiveShadow>
            <boxGeometry args={[1.95, 0.68, 4.15]} />
          </mesh>
          {/* Front Glacis Slope */}
          <mesh
            position={[0, 0.7, 2.15]}
            rotation={[0.48, 0, 0]}
            material={materials.darkArmor}
            castShadow
          >
            <boxGeometry args={[1.9, 0.42, 0.68]} />
          </mesh>
          {/* Reactive Armor Side Plates */}
          <mesh position={[0, 0.76, -2.02]} material={materials.darkArmor}>
            <boxGeometry args={[1.72, 0.56, 0.32]} />
          </mesh>

          {/* Rotating Tank Turret + Main Gun Barrel */}
          <group
            ref={turretRef}
            position={[0, 1.28, 0.1]}
            rotation={[destroyed ? 0.08 : 0, destroyed ? 0.45 : 0, destroyed ? 0.12 : 0]}
          >
            <mesh material={materials.armor} castShadow>
              <cylinderGeometry args={[0.92, 1.12, 0.56, 8]} />
            </mesh>
            {/* Turret Bustle */}
            <mesh position={[0, 0.04, -0.92]} material={materials.darkArmor} castShadow>
              <boxGeometry args={[1.25, 0.42, 0.78]} />
            </mesh>
            {/* Commander Cupola */}
            <mesh position={[-0.36, 0.38, -0.18]} material={materials.darkArmor}>
              <cylinderGeometry args={[0.26, 0.3, 0.22, 10]} />
            </mesh>
            {/* Main Cannon Barrel */}
            <mesh
              position={[0, 0.04, 2.05]}
              rotation={[Math.PI / 2, 0, 0]}
              material={materials.darkArmor}
              castShadow
            >
              <cylinderGeometry args={[0.09, 0.12, 2.65, 10]} />
            </mesh>
            {/* Bore Evacuator */}
            <mesh
              position={[0, 0.04, 1.85]}
              rotation={[Math.PI / 2, 0, 0]}
              material={materials.armor}
            >
              <cylinderGeometry args={[0.145, 0.145, 0.52, 10]} />
            </mesh>
          </group>
        </group>
      ) : (
        /* Tactical Armored Patrol Vehicle */
        <group>
          {/* Lower Chassis */}
          <mesh position={[0, 0.66, 0]} material={materials.armor} castShadow receiveShadow>
            <boxGeometry args={[1.82, 0.68, 4.1]} />
          </mesh>
          {/* Upper Armored Cabin */}
          <mesh position={[0, 1.24, -0.18]} material={materials.armor} castShadow>
            <boxGeometry args={[1.64, 0.58, 2.35]} />
          </mesh>
          {/* Sloped Hood */}
          <mesh position={[0, 0.96, 1.48]} rotation={[0.18, 0, 0]} material={materials.darkArmor}>
            <boxGeometry args={[1.68, 0.26, 1.15]} />
          </mesh>
          {/* Armored Windshield & Side Slits */}
          <mesh position={[0, 1.24, 1.0]} material={materials.glass}>
            <boxGeometry args={[1.42, 0.32, 0.08]} />
          </mesh>
          {/* Roof Sensor Cupola */}
          <mesh position={[0, 1.62, -0.15]} material={materials.darkArmor}>
            <cylinderGeometry args={[0.28, 0.34, 0.18, 8]} />
          </mesh>
          {/* 4 Heavy Offroad Tires */}
          {[
            [-0.92, 0.38, 1.32],
            [0.92, 0.38, 1.32],
            [-0.92, 0.38, -1.32],
            [0.92, 0.38, -1.32],
          ].map(([wx, wy, wz], idx) => (
            <mesh
              key={`veh-w-${idx}`}
              ref={(el) => {
                wheelRefs.current[idx] = el;
              }}
              position={[wx, wy, wz]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.track}
              castShadow
            >
              <cylinderGeometry args={[0.38, 0.38, 0.26, 12]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Active Target Lock Diamond Beacon OR Destroyed Ember Smoke */}
      {!destroyed ? (
        <group ref={beaconRef} position={[0, kind === 'tank' ? 2.65 : 2.35, 0]}>
          <mesh material={materials.beacon}>
            <octahedronGeometry args={[locked ? 0.42 : 0.3, 0]} />
          </mesh>
          {locked && (
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.beacon}>
              <torusGeometry args={[0.68, 0.045, 8, 24]} />
            </mesh>
          )}
        </group>
      ) : (
        <group position={[0, 1.4, 0]}>
          <mesh material={materials.ember}>
            <sphereGeometry args={[0.35, 8, 8]} />
          </mesh>
          <mesh position={[0.15, 0.9, -0.1]}>
            <sphereGeometry args={[0.55, 8, 8]} />
            <meshBasicMaterial color={0x334155} transparent opacity={0.55} />
          </mesh>
          <mesh position={[-0.2, 1.75, 0.15]}>
            <sphereGeometry args={[0.72, 8, 8]} />
            <meshBasicMaterial color={0x475569} transparent opacity={0.38} />
          </mesh>
        </group>
      )}
    </group>
  );
}
