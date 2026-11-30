import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DjiMavicModel } from './DjiMavicModel';
import { createRoomEnvTexture, detectSoftwareWebGL, scheduleAfterDraw } from './webglUtils';

interface HeroStageSceneProps {
  isSoftwareGl: boolean;
  dragYawRef: React.MutableRefObject<number>;
  dragPitchRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
}

function HeroStageScene({
  isSoftwareGl,
  dragYawRef,
  dragPitchRef,
  isDraggingRef,
}: HeroStageSceneProps) {
  const { gl, scene, camera, size, advance } = useThree();
  const droneRef = useRef<THREE.Group>(null);

  useEffect(() => {
    camera.position.set(2.45, 1.38, 2.75);
    camera.lookAt(0, 0.04, 0);
    const envTex = createRoomEnvTexture(gl);
    scene.environment = envTex;
    advance(performance.now());
    gl.render(scene, camera);
    return () => {
      envTex.dispose();
    };
  }, [gl, scene, camera, advance]);

  useEffect(() => {
    if (!isSoftwareGl) return;
    advance(performance.now());
    gl.render(scene, camera);
  }, [isSoftwareGl, size.width, size.height, advance, gl, scene, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    camera.lookAt(0, 0.04, 0);
    if (droneRef.current) {
      const t = performance.now() * 0.0014;
      droneRef.current.position.y = Math.sin(t) * 0.06 + 0.12;
      if (!isDraggingRef.current) {
        dragYawRef.current += dt * 0.35;
      }
      droneRef.current.rotation.y = dragYawRef.current;
      droneRef.current.rotation.x = dragPitchRef.current;
      droneRef.current.rotation.z = Math.sin(t * 0.7) * 0.03;
    }
  });

  useEffect(() => {
    if (!isSoftwareGl) return;
    let active = true;
    let timerId = 0;

    const tick = () => {
      if (!active) return;
      advance(performance.now());
      gl.render(scene, camera);
      scheduleAfterDraw(gl, tick, (id) => {
        timerId = id;
      });
    };

    timerId = window.setTimeout(tick, 16);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [isSoftwareGl, advance, gl, scene, camera]);

  return (
    <>
      <color attach="background" args={['#f1f5f9']} />
      <fog attach="fog" args={['#f1f5f9', 8, 22]} />
      <hemisphereLight args={[0xe0f2fe, 0x94a3b8, 0.9]} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.6}
        color={0xfff7ed}
        castShadow={!isSoftwareGl}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.75} color={0xbae6fd} />

      <group ref={droneRef}>
        <DjiMavicModel autoSpinSpeed={18} scale={1.95} showContactShadow={false} />
      </group>

      <mesh position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[1.05, 1.35, 48]} />
        <meshStandardMaterial color={0x0284c7} roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.8, 48]} />
        <meshStandardMaterial color={0xe2e8f0} roughness={0.85} metalness={0.05} />
      </mesh>
    </>
  );
}

export function HeroDroneCanvas() {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);
  const dragYawRef = useRef(0.45);
  const dragPitchRef = useRef(0.08);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-600 text-sm p-6 text-center">
        3D görkeziji wagtlaýynça elýeterli däl. Sahypany täzeläp synanyşyň.
      </div>
    );
  }

  return (
    <div
      data-testid="hero-3d-drone"
      className="w-full h-full relative cursor-grab active:cursor-grabbing select-none"
      onPointerDown={(e) => {
        isDraggingRef.current = true;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current || !lastPointerRef.current) return;
        const dx = e.clientX - lastPointerRef.current.x;
        const dy = e.clientY - lastPointerRef.current.y;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        dragYawRef.current += dx * 0.012;
        dragPitchRef.current = THREE.MathUtils.clamp(dragPitchRef.current + dy * 0.008, -0.45, 0.55);
      }}
      onPointerUp={() => {
        isDraggingRef.current = false;
        lastPointerRef.current = null;
      }}
      onPointerLeave={() => {
        isDraggingRef.current = false;
        lastPointerRef.current = null;
      }}
    >
      <Canvas
        frameloop={isSoftwareGl ? 'never' : 'always'}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{ position: [2.45, 1.38, 2.75], fov: 40 }}
        gl={{
          antialias: !isSoftwareGl,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl, camera }) => {
          camera.lookAt(0, 0.04, 0);
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <HeroStageScene
          isSoftwareGl={isSoftwareGl}
          dragYawRef={dragYawRef}
          dragPitchRef={dragPitchRef}
          isDraggingRef={isDraggingRef}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-3 bg-white/90 border border-slate-200 rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-600">
        3D Model · Syçanjyk bilen öwüriň
      </div>
    </div>
  );
}
