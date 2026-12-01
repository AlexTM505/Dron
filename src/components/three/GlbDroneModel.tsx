import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createConfiguredGltfLoader,
  disposeObject3D,
  filterSafeDroneAnimationClip,
  loadGlbAsset,
  sanitizeAndNormalizeGlb,
} from './glbLoaderUtils';
import { detectSoftwareWebGL } from './webglUtils';

export interface GlbDroneModelProps {
  url?: string;
  rotorPhaseRef?: React.MutableRefObject<number>;
  autoSpinSpeed?: number;
  scale?: number;
  onModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
}

interface LoadedGlbAsset {
  root: THREE.Group;
  rotors: THREE.Object3D[];
  mixer: THREE.AnimationMixer | null;
}

export function GlbDroneModel({
  url = '/models/cadet-fpv-trainer.glb',
  rotorPhaseRef,
  autoSpinSpeed = 0,
  scale = 1,
  onModelStatusChange,
}: GlbDroneModelProps) {
  const { gl, scene, camera, advance } = useThree();
  const [asset, setAsset] = useState<LoadedGlbAsset | null>(null);
  const localPhaseRef = useRef(0);
  const onStatusRef = useRef(onModelStatusChange);
  onStatusRef.current = onModelStatusChange;

  useEffect(() => {
    let cancelled = false;
    let loadedRoot: THREE.Group | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    const loader = createConfiguredGltfLoader(gl);
    setAsset(null);
    onStatusRef.current?.('loading');

    loadGlbAsset(
      loader,
      url,
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }

        const rootNodeNames = new Set<string>();
        if (gltf.scene.name) rootNodeNames.add(gltf.scene.name);
        for (const child of gltf.scene.children) {
          if (child.name) rootNodeNames.add(child.name);
        }

        const { root, rotors } = sanitizeAndNormalizeGlb(gltf.scene, 1.12, 'center');
        if (gltf.animations && gltf.animations.length > 0 && rotors.length === 0) {
          const safeClips = gltf.animations
            .map((clip) => filterSafeDroneAnimationClip(clip, rootNodeNames))
            .filter((c): c is THREE.AnimationClip => c !== null);
          if (safeClips.length > 0) {
            mixer = new THREE.AnimationMixer(root);
            for (const clip of safeClips) {
              mixer.clipAction(clip).play();
            }
          }
        }

        loadedRoot = root;
        setAsset({ root, rotors, mixer });
        onStatusRef.current?.('ready');
      },
      (err) => {
        if (!cancelled) {
          console.warn('GLB drone load error:', err);
          setAsset(null);
          onStatusRef.current?.('error');
        }
      }
    );

    return () => {
      cancelled = true;
      mixer?.stopAllAction();
      if (loadedRoot) {
        disposeObject3D(loadedRoot);
      }
    };
  }, [url, gl]);

  useEffect(() => {
    if (!asset) return;
    if (detectSoftwareWebGL()) {
      advance(performance.now());
      gl.render(scene, camera);
    }
  }, [asset, advance, gl, scene, camera]);

  useFrame((_, delta) => {
    if (!asset) return;
    const dt = Math.min(delta, 0.05);
    if (asset.mixer) {
      asset.mixer.update(dt);
    }
    let phase = 0;
    if (rotorPhaseRef) {
      phase = rotorPhaseRef.current;
    } else if (autoSpinSpeed > 0) {
      localPhaseRef.current += dt * autoSpinSpeed;
      phase = localPhaseRef.current;
    }

    asset.rotors.forEach((rotor, idx) => {
      const dir = idx === 0 || idx === 3 ? 1 : -1;
      rotor.rotation.y = phase * dir;
    });
  });

  if (!asset) {
    // Visible quadcopter silhouette while async .glb loads (or if a corrupt file fails)
    return (
      <group scale={scale}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.09, 0.46]} />
          <meshStandardMaterial color={0x334155} roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.01, -0.26]} castShadow>
          <boxGeometry args={[0.1, 0.08, 0.08]} />
          <meshStandardMaterial color={0x0284c7} roughness={0.35} metalness={0.6} />
        </mesh>
        {[
          [-0.28, 0.02, -0.26, 0.78],
          [0.28, 0.02, -0.26, -0.78],
          [-0.28, 0.02, 0.26, -0.78],
          [0.28, 0.02, 0.26, 0.78],
        ].map(([ax, ay, az, ry], idx) => (
          <group key={idx} position={[ax * 0.5, ay, az * 0.5]} rotation={[0, ry, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.045, 0.03, 0.36]} />
              <meshStandardMaterial color={0x1e293b} roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.035, az < 0 ? -0.16 : 0.16]}>
              <cylinderGeometry args={[0.16, 0.16, 0.015, 16]} />
              <meshStandardMaterial color={0xf97316} roughness={0.4} transparent opacity={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  return (
    <group scale={scale}>
      <primitive object={asset.root} />
    </group>
  );
}
