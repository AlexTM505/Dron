import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { EnvironmentPreset, MissionConfig, WeatherCondition } from '../../types/uav';
import { groundHeightAt, LANDING_PAD_POS, type ObstacleBox } from '../../sim/physics';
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

export function SimulatorWorld({
  environment,
  weather,
  windSpeed,
  obstacles,
  mission,
  completedWaypoints,
}: SimulatorWorldProps) {
  const { gl } = useThree();
  const windParticleRef = useRef<THREE.Points>(null);

  const groundTex = useMemo(() => createGroundGridTexture(gl), [gl]);
  const cityGroundTex = useMemo(() => createCityMapGroundTexture(gl), [gl]);
  const padTex = useMemo(() => createLandingPadTexture(gl), [gl]);
  const glassTex = useMemo(() => createBuildingFacadeTexture(gl, 'glass-blue'), [gl]);
  const slateTex = useMemo(() => createBuildingFacadeTexture(gl, 'modern-slate'), [gl]);
  const limestoneTex = useMemo(() => createBuildingFacadeTexture(gl, 'limestone'), [gl]);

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

  useFrame((_, delta) => {
    if (!windParticleRef.current) return;
    const activeWind = weather === 'windy' ? Math.max(windSpeed, 6.5) : windSpeed;
    if (activeWind < 1.0 && weather !== 'fog') return;
    const dt = Math.min(delta, 0.05);
    const posAttr = windParticleRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const drift = Math.max(2, activeWind) * dt * 2.2;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] += drift;
      if (arr[i] > 45) arr[i] = -45;
    }
    posAttr.needsUpdate = true;
  });

  const isCity = environment === 'urban-inspection';
  const skyColor =
    weather === 'fog' ? '#cbd5e1' : weather === 'windy' ? '#dbeafe' : '#e0f2fe';
  const fogNear = weather === 'fog' ? 18 : 60;
  const fogFar = weather === 'fog' ? 80 : 185;
  const terrainColor =
    environment === 'mountain-valley' ? 0xdbeafe : isCity ? 0xcbd5e1 : 0xf1f5f9;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, fogNear, fogFar]} />

      {/* Outer Ground Terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          map={groundTex}
          color={terrainColor}
          roughness={0.88}
          metalness={0.04}
        />
      </mesh>

      {/* City Street & Block Map Surface (160m x 160m) */}
      {isCity && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[160, 160]} />
          <meshStandardMaterial
            map={cityGroundTex}
            color={0xffffff}
            roughness={0.82}
            metalness={0.05}
          />
        </mesh>
      )}

      {/* Landing Pad 'H' raised +0.05m with negative polygonOffset so it stays crisp from overhead */}
      <mesh
        position={[LANDING_PAD_POS.x, 0.05, LANDING_PAD_POS.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[LANDING_PAD_POS.radius, 36]} />
        <meshStandardMaterial
          map={padTex}
          color={0xffffff}
          roughness={0.6}
          metalness={0.1}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Perimeter Horizon Landmarks (City Skyline vs Mountain Ridges) */}
      {isCity
        ? [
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
            <mesh key={`skyline-${idx}`} position={[bx, h / 2, bz]}>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color={0x94a3b8} roughness={0.75} metalness={0.2} />
            </mesh>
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

      {/* City Streetlights along main avenues */}
      {isCity &&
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

      {/* Obstacles */}
      {obstacles.map((obs, idx) => {
        const baseY = groundHeightAt(obs.x, obs.z, environment);
        if (obs.kind === 'tree') {
          return (
            <group key={obs.id} position={[obs.x, baseY, obs.z]}>
              <mesh position={[0, obs.height * 0.24, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.34, obs.height * 0.48, 8]} />
                <meshStandardMaterial color={0x78350f} roughness={0.9} />
              </mesh>
              <mesh position={[0, obs.height * 0.62, 0]} castShadow>
                <coneGeometry args={[obs.width * 0.62, obs.height * 0.56, 8]} />
                <meshStandardMaterial color={0x15803d} roughness={0.82} />
              </mesh>
              <mesh position={[0, obs.height * 0.84, 0]} castShadow>
                <coneGeometry args={[obs.width * 0.44, obs.height * 0.42, 8]} />
                <meshStandardMaterial color={0x16a34a} roughness={0.78} />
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

        // Architectural Building (textured curtain wall + lobby podium + parapet + HVAC penthouse)
        const facadeTex =
          idx % 3 === 0 ? glassTex : idx % 3 === 1 ? slateTex : limestoneTex;
        const isGlass = idx % 3 === 0;
        const isTall = obs.height >= 20;

        return (
          <group key={obs.id} position={[obs.x, baseY, obs.z]}>
            {/* Ground lobby podium */}
            <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
              <boxGeometry args={[obs.width + 0.35, 2.8, obs.depth + 0.35]} />
              <meshStandardMaterial color={0x475569} roughness={0.65} metalness={0.2} />
            </mesh>

            {/* Main architectural tower shaft */}
            <mesh position={[0, obs.height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[obs.width, obs.height, obs.depth]} />
              <meshStandardMaterial
                map={facadeTex}
                color={0xffffff}
                roughness={isGlass ? 0.24 : 0.62}
                metalness={isGlass ? 0.55 : 0.12}
              />
            </mesh>

            {/* Rooftop concrete/metallic parapet cap */}
            <mesh position={[0, obs.height + 0.2, 0]}>
              <boxGeometry args={[obs.width + 0.28, 0.4, obs.depth + 0.28]} />
              <meshStandardMaterial
                color={isGlass ? 0x0284c7 : 0x64748b}
                roughness={0.42}
                metalness={0.45}
              />
            </mesh>

            {/* Rooftop mechanical / HVAC penthouse */}
            <mesh position={[0, obs.height + 1.0, 0]}>
              <boxGeometry args={[obs.width * 0.45, 1.2, obs.depth * 0.45]} />
              <meshStandardMaterial color={0x94a3b8} roughness={0.55} metalness={0.35} />
            </mesh>

            {/* Aviation obstruction beacon on skyscrapers >= 20m */}
            {isTall && (
              <mesh position={[0, obs.height + 1.85, 0]}>
                <sphereGeometry args={[0.32, 8, 8]} />
                <meshStandardMaterial color={0xef4444} emissive={0xef4444} emissiveIntensity={1.4} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Mission Waypoint Rings */}
      {mission?.waypoints.map((wp) => {
        const done = completedWaypoints.includes(wp.id);
        return (
          <group key={wp.id} position={[wp.x, wp.y, wp.z]}>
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

      {/* Wind / Atmospheric Dust Particles */}
      {(windSpeed > 0.5 || weather !== 'clear') && (
        <points ref={windParticleRef} geometry={windGeo}>
          <pointsMaterial color={0x64748b} size={0.18} transparent opacity={0.45} />
        </points>
      )}
    </>
  );
}
