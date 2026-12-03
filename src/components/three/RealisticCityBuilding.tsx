import * as THREE from 'three';
import type { CityModelPreset } from '../../types/uav';

export interface RealisticCityBuildingProps {
  x: number;
  baseY: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  facadeTex: THREE.CanvasTexture;
  styleIndex: number;
  cityStyle?: CityModelPreset;
}

export function RealisticCityBuilding({
  x,
  baseY,
  z,
  width,
  height,
  depth,
  facadeTex,
  styleIndex,
  cityStyle = 'modern-metropolis',
}: RealisticCityBuildingProps) {
  const isTactical = cityStyle === 'tactical-outpost';
  const isNight = cityStyle === 'night-cyber';
  const isGlass = styleIndex % 3 === 0;
  const isTall = height >= 20;
  const hasCrown = height >= 14;
  const mainH = hasCrown ? height * 0.78 : height;
  const crownH = hasCrown ? height * 0.22 : 0;

  const trimColor = isTactical
    ? styleIndex % 2 === 0
      ? 0x57534e
      : 0x4d5d42
    : isNight
    ? 0x0ea5e9
    : isGlass
    ? 0x0284c7
    : styleIndex % 3 === 1
    ? 0x334155
    : 0x94a3b8;

  const mullionColor = isTactical ? 0x44403c : isNight ? 0x1e293b : isGlass ? 0x475569 : 0x64748b;
  const podiumColor = isTactical ? 0x44403c : isNight ? 0x0f172a : 0x334155;
  const facadeTint = isTactical ? (styleIndex % 2 === 0 ? 0xd6cfc2 : 0xb5b8a3) : isNight ? 0xdbeafe : 0xffffff;

  const canopyZ = z <= 0 ? depth / 2 + 0.65 : -(depth / 2 + 0.65);

  return (
    <group position={[x, baseY, z]}>
      {/* 1. Ground Granite / Bunker Lobby Podium */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.5, 3.0, depth + 0.5]} />
        <meshStandardMaterial color={podiumColor} roughness={0.62} metalness={0.25} />
      </mesh>

      {/* 2. 3D Street-Facing Entrance Canopy & Columns */}
      <group position={[0, 0, canopyZ]}>
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[width * 0.48, 0.14, 1.25]} />
          <meshStandardMaterial
            color={isTactical ? 0x4d5d42 : 0x0284c7}
            emissive={isNight ? 0x0284c7 : 0x000000}
            emissiveIntensity={isNight ? 0.6 : 0}
            roughness={0.25}
            metalness={0.65}
          />
        </mesh>
        {[-width * 0.18, width * 0.18].map((cx, i) => (
          <mesh key={`col-${i}`} position={[cx, 1.25, z <= 0 ? 0.42 : -0.42]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 2.5, 8]} />
            <meshStandardMaterial
              color={isTactical ? 0x78716c : 0xcbd5e1}
              roughness={0.32}
              metalness={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* 3. Main Architectural Tower Shaft */}
      <mesh position={[0, mainH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, mainH, depth]} />
        <meshStandardMaterial
          map={isTactical ? null : facadeTex}
          color={facadeTint}
          emissive={isNight ? 0x38bdf8 : 0x000000}
          emissiveMap={isNight ? facadeTex : null}
          emissiveIntensity={isNight ? 0.65 : 0}
          roughness={isTactical ? 0.82 : isGlass ? 0.18 : 0.6}
          metalness={isTactical ? 0.12 : isGlass ? 0.68 : 0.14}
          envMapIntensity={isTactical ? 0.45 : isGlass ? 1.4 : 0.85}
        />
      </mesh>

      {/* 4. 3D Corner Structural Pilasters */}
      {[
        [-width / 2, -depth / 2],
        [width / 2, -depth / 2],
        [-width / 2, depth / 2],
        [width / 2, depth / 2],
      ].map(([px, pz], idx) => (
        <mesh key={`pil-${idx}`} position={[px, mainH / 2, pz]} castShadow>
          <boxGeometry args={[0.38, mainH, 0.38]} />
          <meshStandardMaterial color={mullionColor} roughness={0.42} metalness={0.5} />
        </mesh>
      ))}

      {/* 5. 3D Mid-Height Architectural Belt Cornice */}
      <mesh position={[0, mainH * 0.52, 0]}>
        <boxGeometry args={[width + 0.32, 0.28, depth + 0.32]} />
        <meshStandardMaterial
          color={trimColor}
          emissive={isNight ? 0x0284c7 : 0x000000}
          emissiveIntensity={isNight ? 0.45 : 0}
          roughness={0.42}
          metalness={0.48}
        />
      </mesh>

      {/* 6. Stepped Upper Crown Tier */}
      {hasCrown && (
        <group position={[0, mainH, 0]}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[width + 0.4, 0.36, depth + 0.4]} />
            <meshStandardMaterial color={trimColor} roughness={0.42} metalness={0.48} />
          </mesh>
          <mesh position={[0, crownH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.82, crownH, depth * 0.82]} />
            <meshStandardMaterial
              map={isTactical ? null : facadeTex}
              color={facadeTint}
              emissive={isNight ? 0x38bdf8 : 0x000000}
              emissiveMap={isNight ? facadeTex : null}
              emissiveIntensity={isNight ? 0.65 : 0}
              roughness={isTactical ? 0.82 : isGlass ? 0.18 : 0.58}
              metalness={isTactical ? 0.12 : isGlass ? 0.7 : 0.15}
              envMapIntensity={isTactical ? 0.45 : isGlass ? 1.45 : 0.85}
            />
          </mesh>
        </group>
      )}

      {/* 7. Rooftop Parapet Coping */}
      <mesh position={[0, height + 0.2, 0]}>
        <boxGeometry
          args={[
            (hasCrown ? width * 0.82 : width) + 0.3,
            0.4,
            (hasCrown ? depth * 0.82 : depth) + 0.3,
          ]}
        />
        <meshStandardMaterial color={trimColor} roughness={0.45} metalness={0.45} />
      </mesh>

      {/* 8. Rooftop Mechanical Penthouse & 3D HVAC / Comms Array */}
      <group position={[0, height + 0.4, 0]}>
        <mesh position={[-width * 0.12, 0.55, 0]} castShadow>
          <boxGeometry args={[width * 0.34, 1.1, depth * 0.34]} />
          <meshStandardMaterial
            color={isTactical ? 0x57534e : 0x64748b}
            roughness={0.55}
            metalness={0.35}
          />
        </mesh>
        {[0.18, -0.18].map((oz, i) => (
          <group key={`hvac-${i}`} position={[width * 0.18, 0.25, depth * oz]}>
            <mesh castShadow>
              <boxGeometry args={[1.1, 0.5, 1.1]} />
              <meshStandardMaterial color={0x94a3b8} roughness={0.48} metalness={0.42} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.38, 0.38, 0.12, 12]} />
              <meshStandardMaterial color={0x1e293b} roughness={0.4} metalness={0.75} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 9. Telecom Mast & Dual Aviation Warning Beacons */}
      {isTall && (
        <group position={[0, height + 0.4, 0]}>
          <mesh position={[-width * 0.12, 2.3, 0]}>
            <cylinderGeometry args={[0.05, 0.14, 2.8, 8]} />
            <meshStandardMaterial color={0xe2e8f0} roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[-width * 0.12, 3.75, 0]}>
            <sphereGeometry args={[0.26, 8, 8]} />
            <meshStandardMaterial
              color={0xef4444}
              emissive={0xef4444}
              emissiveIntensity={isNight ? 2.2 : 1.5}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
