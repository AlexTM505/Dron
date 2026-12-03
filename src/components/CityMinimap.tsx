import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getEnvironmentObstacles, groundHeightAt, LANDING_PAD_POS } from '../sim/physics';
import { detectSoftwareWebGL } from './three/webglUtils';
import type { CustomCitySpatialData } from './three/customCitySpatial';
import type { SimTarget } from '../sim/targets';
import type {
  CityModelPreset,
  DroneState,
  EnvironmentPreset,
  MissionConfig,
} from '../types/uav';

interface CityMinimapProps {
  environment: EnvironmentPreset;
  cityModel?: CityModelPreset;
  customCitySpatial?: CustomCitySpatialData | null;
  telemetry: DroneState;
  mission: MissionConfig | null;
  targets?: SimTarget[];
  lockedTargetId?: string | null;
}

interface MinimapSceneProps {
  environment: EnvironmentPreset;
  cityModel?: CityModelPreset;
  customCitySpatial?: CustomCitySpatialData | null;
  telemetry: DroneState;
  mission: MissionConfig | null;
  targets?: SimTarget[];
  lockedTargetId?: string | null;
}

function MinimapScene({
  environment,
  cityModel = 'modern-metropolis',
  customCitySpatial = null,
  telemetry,
  mission,
  targets = [],
  lockedTargetId = null,
}: MinimapSceneProps) {
  const { gl, scene, camera, advance } = useThree();
  const isCity = environment === 'urban-inspection';
  const isCustomCityGlb = isCity && cityModel === 'custom-glb' && Boolean(customCitySpatial);
  const obstacles = useMemo(
    () =>
      isCustomCityGlb && customCitySpatial
        ? customCitySpatial.obstacles
        : getEnvironmentObstacles(environment),
    [environment, isCustomCityGlb, customCitySpatial]
  );
  const lastRenderTimeRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  // Position isometric 3D radar camera & render on demand when telemetry/scene updates
  useEffect(() => {
    const updateCameraAndDraw = () => {
      lastRenderTimeRef.current = performance.now();
      camera.position.set(telemetry.x + 24, 38, telemetry.z + 30);
      camera.lookAt(telemetry.x, 2, telemetry.z - 6);
      camera.updateMatrixWorld();
      advance(performance.now());
      gl.render(scene, camera);
    };

    const minIntervalMs = detectSoftwareWebGL() ? 350 : 120;
    const elapsed = performance.now() - lastRenderTimeRef.current;
    if (elapsed >= minIntervalMs) {
      updateCameraAndDraw();
    } else {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(updateCameraAndDraw, minIntervalMs - elapsed);
    }

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [
    telemetry.x,
    telemetry.y,
    telemetry.z,
    telemetry.yaw,
    telemetry.completedWaypoints.length,
    targets,
    lockedTargetId,
    environment,
    cityModel,
    customCitySpatial,
    mission?.id,
    gl,
    scene,
    camera,
    advance,
  ]);

  const padPos =
    isCustomCityGlb && customCitySpatial ? customCitySpatial.padPos : { ...LANDING_PAD_POS, y: 0 };
  const isNightCity = isCity && cityModel === 'night-cyber';

  return (
    <>
      <color
        attach="background"
        args={[isNightCity ? '#0f172a' : isCity ? '#dbeafe' : '#e2e8f0']}
      />
      <hemisphereLight args={[0xffffff, 0x64748b, 1.1]} />
      <directionalLight position={[25, 45, 20]} intensity={1.4} color={0xfff7ed} />

      {/* Ground Base */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial
          color={isNightCity ? 0x1e293b : isCustomCityGlb ? 0xcbd5e1 : isCity ? 0xe2e8f0 : 0xdbeafe}
          roughness={0.9}
        />
      </mesh>

      {/* 3D City Avenues & Park Strips (procedural city only; hidden when custom GLB city is loaded) */}
      {isCity && !isCustomCityGlb && (
        <group position={[0, 0.02, 0]}>
          {/* Main Central Boulevards */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[8.5, 160]} />
            <meshStandardMaterial color={0x475569} roughness={0.85} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[160, 8.5]} />
            <meshStandardMaterial color={0x475569} roughness={0.85} />
          </mesh>
          {/* Secondary Ring Avenues */}
          {[-36, 36].map((pos) => (
            <group key={`ave-${pos}`}>
              <mesh position={[pos, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[7, 160]} />
                <meshStandardMaterial color={0x64748b} roughness={0.85} />
              </mesh>
              <mesh position={[0, 0, pos]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[160, 7]} />
                <meshStandardMaterial color={0x64748b} roughness={0.85} />
              </mesh>
            </group>
          ))}
          {/* Green Park Blocks */}
          {[
            [-23, -5.5, 14, 5],
            [23, -5.5, 14, 5],
            [-23, -30.5, 14, 5],
            [23, -30.5, 14, 5],
          ].map(([px, pz, pw, pd], i) => (
            <mesh key={`pk-${i}`} position={[px, 0.04, pz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[pw, pd]} />
              <meshStandardMaterial color={0x4ade80} roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {/* 3D Helipad Disc */}
      <mesh position={[padPos.x, padPos.y + 0.08, padPos.z]}>
        <cylinderGeometry args={[padPos.radius, padPos.radius, 0.12, 20]} />
        <meshStandardMaterial color={0x0284c7} roughness={0.5} />
      </mesh>

      {/* Real 3D Extruded Obstacles (Skyscrapers, Towers, Trees, Rocks) */}
      {obstacles.map((obs, idx) => {
        const baseY = groundHeightAt(obs.x, obs.z, environment);
        if (obs.kind === 'tree') {
          return (
            <mesh key={obs.id} position={[obs.x, baseY + obs.height * 0.55, obs.z]}>
              <icosahedronGeometry args={[obs.width * 0.55, 0]} />
              <meshStandardMaterial color={0x16a34a} roughness={0.85} />
            </mesh>
          );
        }
        if (obs.kind === 'tower') {
          return (
            <mesh key={obs.id} position={[obs.x, baseY + obs.height / 2, obs.z]}>
              <cylinderGeometry args={[0.7, 1.1, obs.height, 8]} />
              <meshStandardMaterial color={0xef4444} roughness={0.4} />
            </mesh>
          );
        }
        if (obs.kind === 'rock') {
          return (
            <mesh key={obs.id} position={[obs.x, baseY + obs.height * 0.45, obs.z]}>
              <dodecahedronGeometry args={[obs.width * 0.5, 0]} />
              <meshStandardMaterial color={0x94a3b8} roughness={0.9} />
            </mesh>
          );
        }
        return (
          <mesh key={obs.id} position={[obs.x, baseY + obs.height / 2, obs.z]}>
            <boxGeometry args={[obs.width, obs.height, obs.depth]} />
            <meshStandardMaterial
              color={idx % 3 === 0 ? 0x0369a1 : idx % 3 === 1 ? 0x334155 : 0x64748b}
              roughness={0.55}
              metalness={0.25}
            />
          </mesh>
        );
      })}

      {/* 3D Mission Waypoint Beacons */}
      {mission?.waypoints.map((wp) => {
        const done = telemetry.completedWaypoints.includes(wp.id);
        return (
          <mesh key={wp.id} position={[wp.x, wp.y, wp.z]}>
            <sphereGeometry args={[1.4, 10, 10]} />
            <meshStandardMaterial
              color={done ? 0x10b981 : 0x0ea5e9}
              emissive={done ? 0x10b981 : 0x0284c7}
              emissiveIntensity={0.8}
            />
          </mesh>
        );
      })}

      {/* 3D Target Tank / Vehicle Markers */}
      {targets.map((t) =>
        t.destroyed ? null : (
          <mesh key={t.id} position={[t.x, Math.max(1.5, t.y + 1.5), t.z]}>
            <boxGeometry args={[t.id === lockedTargetId ? 3.2 : 2.3, 2.2, t.id === lockedTargetId ? 3.2 : 2.3]} />
            <meshStandardMaterial
              color={t.id === lockedTargetId ? 0xef4444 : 0xf59e0b}
              emissive={t.id === lockedTargetId ? 0xef4444 : 0xd97706}
              emissiveIntensity={1.0}
            />
          </mesh>
        )
      )}

      {/* Live 3D Drone Beacon Pointer */}
      <group
        position={[telemetry.x, Math.max(1.8, telemetry.y + 1.2), telemetry.z]}
        rotation={[0, telemetry.yaw, 0]}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[1.8, 4.2, 4]} />
          <meshStandardMaterial
            color={0xf97316}
            emissive={0xf97316}
            emissiveIntensity={0.9}
            roughness={0.3}
          />
        </mesh>
      </group>
    </>
  );
}

export function CityMinimap({
  environment,
  cityModel = 'modern-metropolis',
  customCitySpatial = null,
  telemetry,
  mission,
  targets = [],
  lockedTargetId = null,
}: CityMinimapProps) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const isCity = environment === 'urban-inspection';
  const envLabel =
    isCity && cityModel === 'custom-glb' && customCitySpatial
      ? 'Ýüklenen 3D Karta'
      : isCity
      ? '3D Şäher Kartasy'
      : environment === 'mountain-valley'
      ? '3D Daglyk Jülge'
      : '3D Meýdança';

  return (
    <div
      data-testid="city-minimap"
      className="bg-white/95 border border-slate-200 rounded-xl p-2 shadow-sm w-[158px] hidden sm:block"
    >
      <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700 mb-1 px-0.5">
        <span className="truncate">{envLabel}</span>
        <span className="font-mono-tabular text-sky-700">3D</span>
      </div>
      <div className="w-[140px] h-[140px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
        <Canvas
          frameloop="never"
          dpr={1}
          camera={{ position: [24, 38, 30], fov: 46, near: 1, far: 260 }}
          gl={{
            antialias: !isSoftwareGl,
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
        >
          <MinimapScene
            environment={environment}
            cityModel={cityModel}
            customCitySpatial={customCitySpatial}
            telemetry={telemetry}
            mission={mission}
            targets={targets}
            lockedTargetId={lockedTargetId}
          />
        </Canvas>
      </div>
    </div>
  );
}
