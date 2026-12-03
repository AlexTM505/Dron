import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  CityModelPreset,
  EnvironmentPreset,
  MissionConfig,
  ParkedCarModelPreset,
  WeatherCondition,
} from '../../types/uav';
import { groundHeightAt, LANDING_PAD_POS, type ObstacleBox } from '../../sim/physics';
import type { ExplosionEvent, SimTarget } from '../../sim/targets';
import { CustomCityGlbLayer } from './CustomCityGlbLayer';
import {
  sampleCustomCityGroundY,
  type CustomCitySpatialData,
} from './customCitySpatial';
import { ExplosionEffect } from './ExplosionEffect';
import { evictInactiveBlobTemplates } from './glbLoaderUtils';
import { RealisticCityBuilding } from './RealisticCityBuilding';
import { RealisticCityCar } from './RealisticCityCar';
import { TargetTankModel } from './TargetTankModel';
import {
  createBuildingFacadeTexture,
  createCityMapGroundTexture,
  createGroundGridTexture,
  createLandingPadTexture,
} from './webglUtils';

interface SimulatorWorldProps {
  environment: EnvironmentPreset;
  weather: WeatherCondition;
  windSpeed: number;
  obstacles: ObstacleBox[];
  mission: MissionConfig | null;
  completedWaypoints: string[];
  targets?: SimTarget[];
  targetRefs?: React.MutableRefObject<(THREE.Group | null)[]>;
  lockedTargetId?: string | null;
  explosions?: ExplosionEvent[];
  customTankGlbUrl?: string | null;
  customVehicleGlbUrl?: string | null;
  parkedCarModel?: ParkedCarModelPreset;
  customParkedCarGlbUrl?: string | null;
  cityModel?: CityModelPreset;
  customCityGlbUrl?: string | null;
  customCitySpatial?: CustomCitySpatialData | null;
  onTankModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onVehicleModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onParkedCarModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onCityModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onCustomCitySpatialReady?: (spatial: CustomCitySpatialData | null) => void;
}

const STREETLIGHT_POSITIONS: [number, number][] = [
  [-5.4, -18],
  [5.4, -18],
  [-5.4, -28],
  [5.4, -28],
  [-5.4, -44],
  [5.4, -44],
  [-5.4, 18],
  [5.4, 18],
  [-18, -5.4],
  [18, -5.4],
  [-28, -5.4],
  [28, -5.4],
];

const TRAFFIC_SIGNAL_POSITIONS: [number, number, number][] = [
  [-5.1, -31.8, 0],
  [5.1, -40.2, Math.PI],
  [-5.1, 31.8, 0],
  [5.1, 40.2, Math.PI],
];

const HELIPAD_BEACON_ANGLES = [
  Math.PI * 0.25,
  Math.PI * 0.75,
  Math.PI * 1.25,
  Math.PI * 1.75,
];

interface CityCarSpec {
  axis: 'x' | 'z';
  laneOffset: number;
  dir: 1 | -1;
  speed: number;
  phase: number;
  color: number;
  variant: 'sedan' | 'suv';
}

const CITY_CARS: CityCarSpec[] = [
  { axis: 'z', laneOffset: -37.7, dir: 1, speed: 7.5, phase: -40, color: 0xf8fafc, variant: 'sedan' },
  { axis: 'z', laneOffset: -34.3, dir: -1, speed: 8.4, phase: 28, color: 0x0284c7, variant: 'suv' },
  { axis: 'z', laneOffset: 34.3, dir: 1, speed: 6.8, phase: -12, color: 0x475569, variant: 'sedan' },
  { axis: 'z', laneOffset: 37.7, dir: -1, speed: 7.9, phase: 32, color: 0xdc2626, variant: 'suv' },
  { axis: 'x', laneOffset: -37.7, dir: 1, speed: 8.1, phase: 15, color: 0x0d9488, variant: 'sedan' },
  { axis: 'x', laneOffset: -34.3, dir: -1, speed: 6.5, phase: 44, color: 0xe2e8f0, variant: 'suv' },
  { axis: 'x', laneOffset: 37.7, dir: -1, speed: 7.2, phase: -52, color: 0xf59e0b, variant: 'sedan' },
  { axis: 'x', laneOffset: 34.3, dir: 1, speed: 8.6, phase: -20, color: 0x1e293b, variant: 'suv' },
];

const PARKED_CARS: { x: number; z: number; rotY: number; color: number; variant: 'sedan' | 'suv' }[] = [
  { x: -6.4, z: -22.5, rotY: Math.PI, color: 0x0ea5e9, variant: 'sedan' },
  { x: 6.4, z: -23.5, rotY: 0, color: 0xf8fafc, variant: 'suv' },
  { x: -6.4, z: 22.5, rotY: Math.PI, color: 0x64748b, variant: 'sedan' },
];

const CLOUD_CLUSTERS: [number, number, number, number][] = [
  [-55, 64, -68, 1.2],
  [18, 68, -75, 1.4],
  [65, 62, -40, 1.1],
  [-70, 66, 30, 1.3],
  [45, 70, 58, 1.25],
];

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 topColor;
  uniform vec3 horizonColor;
  uniform vec3 sunColor;
  uniform vec3 sunDirection;
  varying vec3 vWorldPosition;
  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 sky = mix(horizonColor, topColor, pow(h, 0.55));
    float sunDot = max(dot(dir, normalize(sunDirection)), 0.0);
    float sunGlow = pow(sunDot, 12.0) * 0.25 + pow(sunDot, 180.0) * 0.85;
    sky += sunColor * sunGlow;
    gl_FragColor = vec4(sky, 1.0);
  }
`;

export function SimulatorWorld({
  environment,
  weather,
  windSpeed,
  obstacles,
  mission,
  completedWaypoints,
  targets = [],
  targetRefs,
  lockedTargetId = null,
  explosions = [],
  customTankGlbUrl = null,
  customVehicleGlbUrl = null,
  parkedCarModel = 'procedural',
  customParkedCarGlbUrl = null,
  cityModel = 'modern-metropolis',
  customCityGlbUrl = null,
  customCitySpatial = null,
  onTankModelStatusChange,
  onVehicleModelStatusChange,
  onParkedCarModelStatusChange,
  onCityModelStatusChange,
  onCustomCitySpatialReady,
}: SimulatorWorldProps) {
  const { gl } = useThree();
  const windParticleRef = useRef<THREE.Points>(null);
  const carRefs = useRef<(THREE.Group | null)[]>([]);
  const cloudsRef = useRef<THREE.Group>(null);
  const simClockRef = useRef(0);

  const isCity = environment === 'urban-inspection';
  const isCustomCityGlb = isCity && cityModel === 'custom-glb' && Boolean(customCityGlbUrl);
  const isNightCity = isCity && cityModel === 'night-cyber';
  const isTacticalCity = isCity && cityModel === 'tactical-outpost';

  useEffect(() => {
    evictInactiveBlobTemplates([customParkedCarGlbUrl, customCityGlbUrl]);
  }, [customParkedCarGlbUrl, customCityGlbUrl]);

  const groundTex = useMemo(() => createGroundGridTexture(gl), [gl]);
  const cityGroundTex = useMemo(() => createCityMapGroundTexture(gl), [gl]);
  const padTex = useMemo(() => createLandingPadTexture(gl), [gl]);
  const glassTex = useMemo(() => createBuildingFacadeTexture(gl, 'glass-blue'), [gl]);
  const slateTex = useMemo(() => createBuildingFacadeTexture(gl, 'modern-slate'), [gl]);
  const limestoneTex = useMemo(() => createBuildingFacadeTexture(gl, 'limestone'), [gl]);

  const skyUniforms = useMemo(
    () => ({
      topColor: { value: new THREE.Color('#0284c7') },
      horizonColor: { value: new THREE.Color('#e0f2fe') },
      sunColor: { value: new THREE.Color('#fff7ed') },
      sunDirection: { value: new THREE.Vector3(0.52, 0.62, 0.36).normalize() },
    }),
    []
  );

  // Update sky shader colors smoothly when weather or city atmosphere changes
  useEffect(() => {
    if (isNightCity) {
      skyUniforms.topColor.value.set('#020617');
      skyUniforms.horizonColor.value.set('#0f172a');
      skyUniforms.sunColor.value.set('#38bdf8');
    } else if (weather === 'fog') {
      skyUniforms.topColor.value.set('#94a3b8');
      skyUniforms.horizonColor.value.set('#cbd5e1');
      skyUniforms.sunColor.value.set('#e2e8f0');
    } else if (isTacticalCity) {
      skyUniforms.topColor.value.set('#0369a1');
      skyUniforms.horizonColor.value.set('#e7e5e4');
      skyUniforms.sunColor.value.set('#fef3c7');
    } else if (weather === 'windy') {
      skyUniforms.topColor.value.set('#0369a1');
      skyUniforms.horizonColor.value.set('#dbeafe');
      skyUniforms.sunColor.value.set('#fef3c7');
    } else {
      skyUniforms.topColor.value.set('#0284c7');
      skyUniforms.horizonColor.value.set('#e0f2fe');
      skyUniforms.sunColor.value.set('#fff7ed');
    }
  }, [weather, isNightCity, isTacticalCity, skyUniforms]);

  useEffect(() => {
    return () => {
      groundTex.dispose();
      cityGroundTex.dispose();
      padTex.dispose();
      glassTex.dispose();
      slateTex.dispose();
      limestoneTex.dispose();
    };
  }, [groundTex, cityGroundTex, padTex, glassTex, slateTex, limestoneTex]);

  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(280, 280, 48, 48);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, groundHeightAt(x, z, environment));
    }
    geo.computeVertexNormals();
    return geo;
  }, [environment]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
    };
  }, [terrainGeo]);

  // Pre-allocated wind particle positions
  const windGeo = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 90;
      positions[i * 3 + 1] = Math.random() * 25 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      windGeo.dispose();
    };
  }, [windGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    simClockRef.current += dt;

    // Gentle cloud drift
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(simClockRef.current * 0.04) * 14;
    }

    // Animate 3D city traffic along outer avenues (hidden when custom city GLB replaces the map)
    if (isCity && !isCustomCityGlb) {
      for (let i = 0; i < CITY_CARS.length; i++) {
        const ref = carRefs.current[i];
        if (!ref) continue;
        const spec = CITY_CARS[i];
        const travel = ((simClockRef.current * spec.speed + spec.phase + 72) % 144) - 72;
        const posAlong = travel * spec.dir;
        if (spec.axis === 'z') {
          ref.position.set(spec.laneOffset, 0.015, posAlong);
          ref.rotation.y = spec.dir > 0 ? 0 : Math.PI;
        } else {
          ref.position.set(posAlong, 0.015, spec.laneOffset);
          ref.rotation.y = spec.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
      }
    }

    // Wind particles
    if (windParticleRef.current) {
      const activeWind = weather === 'windy' ? Math.max(windSpeed, 6.5) : windSpeed;
      if (activeWind >= 1.0 || weather === 'fog') {
        const posAttr = windParticleRef.current.geometry.getAttribute(
          'position'
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const drift = Math.max(2, activeWind) * dt * 2.2;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i] += drift;
          if (arr[i] > 45) arr[i] = -45;
        }
        posAttr.needsUpdate = true;
      }
    }
  });

  const fogColor = isNightCity
    ? '#0f172a'
    : weather === 'fog'
    ? '#cbd5e1'
    : isTacticalCity
    ? '#e7e5e4'
    : weather === 'windy'
    ? '#dbeafe'
    : '#e0f2fe';
  const fogNear = weather === 'fog' ? 20 : 68;
  const fogFar = weather === 'fog' ? 85 : 210;
  const terrainColor =
    environment === 'mountain-valley'
      ? 0xdbeafe
      : isNightCity
      ? 0x1e293b
      : isTacticalCity
      ? 0xd6d3d1
      : isCity
      ? 0xcbd5e1
      : 0xf1f5f9;
  const activeParkedCarGlb =
    parkedCarModel === 'custom-glb' && customParkedCarGlbUrl ? customParkedCarGlbUrl : null;
  const activePadPos =
    isCustomCityGlb && customCitySpatial
      ? customCitySpatial.padPos
      : { ...LANDING_PAD_POS, y: 0 };
  const activeParkedCars =
    isCustomCityGlb && customCitySpatial
      ? customCitySpatial.parkedSpots.map((spot, idx) => ({
          x: spot.x,
          y: spot.y,
          z: spot.z,
          rotY: spot.rotY,
          color: PARKED_CARS[idx % PARKED_CARS.length].color,
          variant: PARKED_CARS[idx % PARKED_CARS.length].variant,
        }))
      : PARKED_CARS.map((c) => ({ ...c, y: 0 }));

  return (
    <>
      <fog attach="fog" args={[fogColor, fogNear, fogFar]} />

      {/* Atmospheric Rayleigh Sky Dome */}
      <mesh>
        <sphereGeometry args={[225, 24, 16]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          uniforms={skyUniforms}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
        />
      </mesh>

      {/* High-Altitude Layered Cumulus Clouds */}
      <group ref={cloudsRef}>
        {CLOUD_CLUSTERS.map(([cx, cy, cz, sc], idx) => (
          <group key={`cloud-${idx}`} position={[cx, cy, cz]} scale={sc}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[6.5, 10, 8]} />
              <meshBasicMaterial color={0xffffff} transparent opacity={0.78} depthWrite={false} />
            </mesh>
            <mesh position={[5.2, -0.8, 1.4]}>
              <sphereGeometry args={[4.8, 10, 8]} />
              <meshBasicMaterial color={0xf8fafc} transparent opacity={0.72} depthWrite={false} />
            </mesh>
            <mesh position={[-5.0, -0.6, -1.2]}>
              <sphereGeometry args={[5.0, 10, 8]} />
              <meshBasicMaterial color={0xf8fafc} transparent opacity={0.72} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Outer Ground Terrain (completely removed when uploaded custom city GLB supplies ground) */}
      {(!isCustomCityGlb || (customCitySpatial && !customCitySpatial.hasGroundMesh)) && (
        <mesh
          geometry={terrainGeo}
          position={[0, isCustomCityGlb ? -0.04 : 0, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            map={isCustomCityGlb ? null : groundTex}
            color={terrainColor}
            roughness={0.88}
            metalness={0.04}
          />
        </mesh>
      )}

      {/* City Street & Block Map Surface (160m x 160m) — procedural when not using custom city GLB */}
      {isCity && !isCustomCityGlb && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[160, 160]} />
          <meshStandardMaterial
            map={cityGroundTex}
            color={isNightCity ? 0x64748b : isTacticalCity ? 0xe7e5e4 : 0xffffff}
            roughness={0.84}
            metalness={0.04}
          />
        </mesh>
      )}

      {/* Custom Uploaded 3D City Environment (.glb) */}
      {isCustomCityGlb && customCityGlbUrl && (
        <CustomCityGlbLayer
          url={customCityGlbUrl}
          onStatusChange={onCityModelStatusChange}
          onSpatialReady={onCustomCitySpatialReady}
        />
      )}

      {/* 3D Raised Concrete Sidewalk Curbs along Main Central Boulevard */}
      {isCity &&
        !isCustomCityGlb &&
        [
          [-5.1, -21.5, 1.2, 22],
          [5.1, -21.5, 1.2, 22],
          [-5.1, 21.5, 1.2, 22],
          [5.1, 21.5, 1.2, 22],
          [-21.5, -5.1, 22, 1.2],
          [21.5, -5.1, 22, 1.2],
        ].map(([cx, cz, cw, cd], idx) => (
          <mesh key={`curb-${idx}`} position={[cx, 0.075, cz]} receiveShadow>
            <boxGeometry args={[cw, 0.12, cd]} />
            <meshStandardMaterial
              color={isNightCity ? 0x334155 : isTacticalCity ? 0xa8a29e : 0xcbd5e1}
              roughness={0.75}
              metalness={0.05}
            />
          </mesh>
        ))}

      {/* Landing Pad 'H' flush on active map surface */}
      <mesh
        position={[activePadPos.x, activePadPos.y + 0.045, activePadPos.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[activePadPos.radius, 36]} />
        <meshStandardMaterial
          map={padTex}
          color={0xffffff}
          roughness={0.62}
          metalness={0.12}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Helipad Perimeter Navigation Beacons */}
      {HELIPAD_BEACON_ANGLES.map((ang, idx) => {
        const bx = activePadPos.x + Math.cos(ang) * (activePadPos.radius + 0.35);
        const bz = activePadPos.z + Math.sin(ang) * (activePadPos.radius + 0.35);
        return (
          <group
            key={`pad-beacon-${idx}`}
            position={[bx, activePadPos.y + 0.045, bz]}
          >
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 0.16, 10]} />
              <meshStandardMaterial color={0x334155} roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <sphereGeometry args={[0.085, 8, 8]} />
              <meshStandardMaterial
                color={0x14b8a6}
                emissive={0x14b8a6}
                emissiveIntensity={1.4}
              />
            </mesh>
          </group>
        );
      })}

      {/* Stepped 3D Horizon City Skyline vs Mountain Ridges */}
      {isCity
        ? !isCustomCityGlb &&
          [
            [-75, -82, 16, 36, 14],
            [-32, -88, 18, 44, 14],
            [28, -88, 18, 40, 14],
            [75, -80, 16, 34, 14],
            [-85, -35, 14, 30, 16],
            [85, -30, 14, 32, 16],
            [-85, 35, 14, 26, 16],
            [85, 35, 14, 28, 16],
            [-40, 86, 18, 30, 14],
            [40, 86, 18, 32, 14],
          ].map(([bx, bz, w, h, d], idx) => (
            <group key={`skyline-${idx}`} position={[bx, 0, bz]}>
              <mesh position={[0, (h * 0.78) / 2, 0]}>
                <boxGeometry args={[w, h * 0.78, d]} />
                <meshStandardMaterial
                  map={isTacticalCity ? null : idx % 2 === 0 ? glassTex : slateTex}
                  color={isTacticalCity ? 0xa8a29e : isNightCity ? 0x1e293b : 0xcbd5e1}
                  emissive={isNightCity ? 0x0ea5e9 : 0x000000}
                  emissiveMap={isNightCity ? (idx % 2 === 0 ? glassTex : slateTex) : null}
                  emissiveIntensity={isNightCity ? 0.55 : 0}
                  roughness={isTacticalCity ? 0.85 : 0.45}
                  metalness={isTacticalCity ? 0.1 : 0.45}
                />
              </mesh>
              <mesh position={[0, h * 0.78 + (h * 0.22) / 2, 0]}>
                <boxGeometry args={[w * 0.76, h * 0.22, d * 0.76]} />
                <meshStandardMaterial
                  map={isTacticalCity ? null : idx % 2 === 0 ? glassTex : slateTex}
                  color={isTacticalCity ? 0x78716c : isNightCity ? 0x0f172a : 0xe2e8f0}
                  emissive={isNightCity ? 0x38bdf8 : 0x000000}
                  emissiveMap={isNightCity ? (idx % 2 === 0 ? glassTex : slateTex) : null}
                  emissiveIntensity={isNightCity ? 0.55 : 0}
                  roughness={isTacticalCity ? 0.85 : 0.4}
                  metalness={isTacticalCity ? 0.1 : 0.5}
                />
              </mesh>
              <mesh position={[0, h + 1.5, 0]}>
                <cylinderGeometry args={[0.12, 0.22, 3, 6]} />
                <meshStandardMaterial color={0x94a3b8} roughness={0.4} metalness={0.75} />
              </mesh>
            </group>
          ))
        : [
            [0, -90],
            [75, -60],
            [-75, -60],
            [95, 25],
            [-95, 25],
          ].map(([rx, rz], i) => (
            <mesh key={`ridge-${i}`} position={[rx, 8, rz]} rotation={[0, i * 0.6, 0]}>
              <coneGeometry args={[26, 22, 6]} />
              <meshStandardMaterial color={0xcbd5e1} roughness={0.95} metalness={0.02} />
            </mesh>
          ))}

      {/* Realistic 3D Cruising City Vehicles along Avenues (procedural city only) */}
      {isCity &&
        !isCustomCityGlb &&
        CITY_CARS.map((car, idx) => (
          <group
            key={`car-${idx}`}
            ref={(el) => {
              carRefs.current[idx] = el;
            }}
          >
            <RealisticCityCar color={car.color} variant={car.variant} speed={car.speed} />
          </group>
        ))}

      {/* Realistic 3D Parked Cars placed on open bays of active map (Preset or Custom .glb) */}
      {isCity &&
        activeParkedCars.map((car, idx) => {
          const resolvedVariant =
            parkedCarModel === 'sedan'
              ? 'sedan'
              : parkedCarModel === 'suv'
              ? 'suv'
              : car.variant;
          return (
            <group
              key={`parked-${idx}`}
              position={[car.x, car.y + 0.015, car.z]}
              rotation={[0, car.rotY, 0]}
            >
              <RealisticCityCar
                color={car.color}
                variant={resolvedVariant}
                speed={0}
                customCarGlbUrl={activeParkedCarGlb}
                onCarModelStatusChange={idx === 0 ? onParkedCarModelStatusChange : undefined}
              />
            </group>
          );
        })}

      {/* 3D Intersection Traffic Light Gantries (procedural city only) */}
      {isCity &&
        !isCustomCityGlb &&
        TRAFFIC_SIGNAL_POSITIONS.map(([tx, tz, rotY], idx) => (
          <group key={`sig-${idx}`} position={[tx, 0, tz]} rotation={[0, rotY, 0]}>
            <mesh position={[0, 2.7, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.13, 5.4, 8]} />
              <meshStandardMaterial color={0x334155} roughness={0.4} metalness={0.75} />
            </mesh>
            <mesh position={[1.4, 5.15, 0]}>
              <boxGeometry args={[2.9, 0.14, 0.14]} />
              <meshStandardMaterial color={0x334155} roughness={0.4} metalness={0.75} />
            </mesh>
            {/* Signal Head Box + R/Y/G Lights */}
            <mesh position={[2.2, 4.75, 0]}>
              <boxGeometry args={[0.36, 0.85, 0.28]} />
              <meshStandardMaterial color={0x0f172a} roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[2.2, 5.0, 0.14]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color={0xef4444} emissive={0xef4444} emissiveIntensity={1.2} />
            </mesh>
            <mesh position={[2.2, 4.75, 0.14]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color={0xf59e0b} emissive={0xf59e0b} emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[2.2, 4.5, 0.14]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color={0x22c55e} emissive={0x22c55e} emissiveIntensity={1.3} />
            </mesh>
          </group>
        ))}

      {/* City Streetlights along main avenues (procedural city only) */}
      {isCity &&
        !isCustomCityGlb &&
        STREETLIGHT_POSITIONS.map(([sx, sz], idx) => (
          <group key={`lamp-${idx}`} position={[sx, 0, sz]}>
            <mesh position={[0, 2.2, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.1, 4.4, 8]} />
              <meshStandardMaterial color={0x334155} roughness={0.45} metalness={0.7} />
            </mesh>
            <mesh position={[sx > 0 ? -0.4 : 0.4, 4.35, 0]}>
              <boxGeometry args={[0.85, 0.12, 0.24]} />
              <meshStandardMaterial color={0x475569} roughness={0.4} metalness={0.75} />
            </mesh>
            <mesh position={[sx > 0 ? -0.65 : 0.65, 4.28, 0]}>
              <boxGeometry args={[0.35, 0.08, 0.18]} />
              <meshStandardMaterial color={0xfef08a} emissive={0xfde047} emissiveIntensity={0.9} />
            </mesh>
          </group>
        ))}

      {/* Obstacles (Hidden visually when Custom City GLB provides its own 3D geometry) */}
      {!isCustomCityGlb &&
        obstacles.map((obs, idx) => {
        const baseY = groundHeightAt(obs.x, obs.z, environment);
        if (obs.kind === 'tree') {
          const r = obs.width * 0.48;
          return (
            <group key={obs.id} position={[obs.x, baseY, obs.z]}>
              {/* Flared tree trunk + branch limbs */}
              <mesh position={[0, obs.height * 0.25, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.34, obs.height * 0.5, 8]} />
                <meshStandardMaterial color={0x78350f} roughness={0.92} />
              </mesh>
              <mesh position={[0.35, obs.height * 0.44, 0.15]} rotation={[0.2, 0, -0.55]} castShadow>
                <cylinderGeometry args={[0.08, 0.14, obs.height * 0.28, 6]} />
                <meshStandardMaterial color={0x78350f} roughness={0.92} />
              </mesh>
              <mesh position={[-0.32, obs.height * 0.42, -0.18]} rotation={[-0.2, 0, 0.52]} castShadow>
                <cylinderGeometry args={[0.08, 0.13, obs.height * 0.26, 6]} />
                <meshStandardMaterial color={0x78350f} roughness={0.92} />
              </mesh>
              {/* Multi-cluster organic 3D foliage lobes */}
              <mesh position={[0, obs.height * 0.68, 0]} castShadow>
                <icosahedronGeometry args={[r * 1.15, 1]} />
                <meshStandardMaterial color={0x15803d} roughness={0.84} />
              </mesh>
              <mesh position={[r * 0.48, obs.height * 0.6, r * 0.22]} castShadow>
                <icosahedronGeometry args={[r * 0.85, 1]} />
                <meshStandardMaterial color={0x16a34a} roughness={0.82} />
              </mesh>
              <mesh position={[-r * 0.45, obs.height * 0.62, -r * 0.24]} castShadow>
                <icosahedronGeometry args={[r * 0.88, 1]} />
                <meshStandardMaterial color={0x14532d} roughness={0.86} />
              </mesh>
              <mesh position={[0, obs.height * 0.88, 0]} castShadow>
                <icosahedronGeometry args={[r * 0.72, 1]} />
                <meshStandardMaterial color={0x22c55e} roughness={0.78} />
              </mesh>
            </group>
          );
        }
        if (obs.kind === 'tower') {
          return (
            <group key={obs.id} position={[obs.x, baseY, obs.z]}>
              <mesh position={[0, obs.height / 2, 0]} castShadow>
                <cylinderGeometry args={[obs.width * 0.28, obs.width * 0.48, obs.height, 8]} />
                <meshStandardMaterial color={0x64748b} roughness={0.38} metalness={0.72} />
              </mesh>
              <mesh position={[0, obs.height * 0.78, 0]}>
                <cylinderGeometry args={[obs.width * 0.62, obs.width * 0.62, 0.45, 12]} />
                <meshStandardMaterial color={0x0284c7} roughness={0.35} metalness={0.6} />
              </mesh>
              <mesh position={[0, obs.height + 0.3, 0]}>
                <sphereGeometry args={[0.42, 10, 10]} />
                <meshStandardMaterial color={0xef4444} emissive={0xef4444} emissiveIntensity={1.2} />
              </mesh>
            </group>
          );
        }
        if (obs.kind === 'rock') {
          return (
            <mesh
              key={obs.id}
              position={[obs.x, baseY + obs.height * 0.45, obs.z]}
              castShadow
              receiveShadow
            >
              <dodecahedronGeometry args={[obs.width * 0.55, 0]} />
              <meshStandardMaterial color={0x94a3b8} roughness={0.92} />
            </mesh>
          );
        }

        const facadeTex =
          idx % 3 === 0 ? glassTex : idx % 3 === 1 ? slateTex : limestoneTex;

        return (
          <RealisticCityBuilding
            key={obs.id}
            x={obs.x}
            baseY={baseY}
            z={obs.z}
            width={obs.width}
            height={obs.height}
            depth={obs.depth}
            facadeTex={facadeTex}
            styleIndex={idx}
            cityStyle={cityModel}
          />
        );
      })}

      {/* Mission Waypoint Rings */}
      {mission?.waypoints.map((wp) => {
        const done = completedWaypoints.includes(wp.id);
        const minSurfaceY =
          isCustomCityGlb && customCitySpatial
            ? sampleCustomCityGroundY(customCitySpatial, wp.x, wp.z) + 2.5
            : 0;
        const wpY = Math.max(wp.y, minSurfaceY);
        return (
          <group key={wp.id} position={[wp.x, wpY, wp.z]}>
            <mesh>
              <torusGeometry args={[wp.radius * 0.65, 0.14, 12, 32]} />
              <meshStandardMaterial
                color={done ? 0x10b981 : 0x0284c7}
                emissive={done ? 0x10b981 : 0x0ea5e9}
                emissiveIntensity={done ? 0.5 : 0.9}
                roughness={0.3}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.32, 12, 12]} />
              <meshBasicMaterial color={done ? 0x10b981 : 0x14b8a6} transparent opacity={0.55} />
            </mesh>
          </group>
        );
      })}

      {/* Moving Armored Target Tanks & Tactical Vehicles (Target Hunt Game Mode) */}
      {targets.map((tgt, idx) => (
        <group
          key={tgt.id}
          ref={(el) => {
            if (targetRefs) targetRefs.current[idx] = el;
          }}
          position={[tgt.x, tgt.y, tgt.z]}
          rotation={[0, tgt.yaw, 0]}
        >
          <TargetTankModel
            kind={tgt.kind}
            destroyed={tgt.destroyed}
            locked={tgt.id === lockedTargetId}
            speed={tgt.speed}
            customTankGlbUrl={customTankGlbUrl}
            customVehicleGlbUrl={customVehicleGlbUrl}
            onTankModelStatusChange={tgt.kind === 'tank' ? onTankModelStatusChange : undefined}
            onVehicleModelStatusChange={
              tgt.kind === 'vehicle' ? onVehicleModelStatusChange : undefined
            }
          />
        </group>
      ))}

      {/* Active 3D Kamikaze Strike Explosions */}
      {explosions.map((ex) => (
        <ExplosionEffect key={ex.id} x={ex.x} y={ex.y} z={ex.z} />
      ))}

      {/* Wind / Atmospheric Dust Particles */}
      {(windSpeed > 0.5 || weather !== 'clear') && (
        <points ref={windParticleRef} geometry={windGeo}>
          <pointsMaterial color={0x64748b} size={0.18} transparent opacity={0.45} />
        </points>
      )}
    </>
  );
}


