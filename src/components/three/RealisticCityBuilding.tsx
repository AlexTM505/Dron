import * as THREE from 'three';

export interface RealisticCityBuildingProps {
  x: number;
  baseY: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  facadeTex: THREE.CanvasTexture;
  styleIndex: number;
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
}: RealisticCityBuildingProps) {
  const isGlass = styleIndex % 3 === 0;
  const isTall = height >= 20;
  const hasCrown = height >= 14;
  const mainH = hasCrown ? height * 0.78 : height;
  const crownH = hasCrown ? height * 0.22 : 0;
  const trimColor = isGlass ? 0x0284c7 : styleIndex % 3 === 1 ? 0x334155 : 0x94a3b8;
  const mullionColor = isGlass ? 0x475569 : 0x64748b;

  // Determine canopy street-facing direction toward central plaza (0,0)
  const canopyZ = z <= 0 ? depth / 2 + 0.65 : -(depth / 2 + 0.65);

  return (
    <group position={[x, baseY, z]}>
      {/* 1. Ground Granite Lobby Podium */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.5, 3.0, depth + 0.5]} />
        <meshStandardMaterial color={0x334155} roughness={0.58} metalness={0.25} />
      </mesh>

      {/* 2. 3D Street-Facing Entrance Glass Canopy & Columns */}
      <group position={[0, 0, canopyZ]}>
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[width * 0.48, 0.14, 1.25]} />
          <meshStandardMaterial color={0x0284c7} roughness={0.2} metalness={0.75} />
        </mesh>
        {[-width * 0.18, width * 0.18].map((cx, i) => (
          <mesh key={`col-${i}`} position={[cx, 1.25, z <= 0 ? 0.42 : -0.42]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 2.5, 8]} />
            <meshStandardMaterial color={0xcbd5e1} roughness={0.28} metalness={0.85} />
          </mesh>
        ))}
      </group>

      {/* 3. Main Architectural Tower Shaft */}
      <mesh position={[0, mainH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, mainH, depth]} />
        <meshStandardMaterial
          map={facadeTex}
          color={0xffffff}
          roughness={isGlass ? 0.18 : 0.6}
          metalness={isGlass ? 0.68 : 0.14}
          envMapIntensity={isGlass ? 1.4 : 0.85}
        />
      </mesh>

      {/* 4. 3D Corner Structural Pilasters (Protruding Vertical Columns) */}
      {[
        [-width / 2, -depth / 2],
        [width / 2, -depth / 2],
        [-width / 2, depth / 2],
        [width / 2, depth / 2],
      ].map(([px, pz], idx) => (
        <mesh key={`pil-${idx}`} position={[px, mainH / 2, pz]} castShadow>
          <boxGeometry args={[0.38, mainH, 0.38]} />
          <meshStandardMaterial color={mullionColor} roughness={0.38} metalness={0.55} />
        </mesh>
      ))}

      {/* 5. 3D Mid-Height Architectural Belt Cornice */}
      <mesh position={[0, mainH * 0.52, 0]}>
        <boxGeometry args={[width + 0.32, 0.28, depth + 0.32]} />
        <meshStandardMaterial color={trimColor} roughness={0.42} metalness={0.48} />
      </mesh>

      {/* 6. Stepped Upper Crown Tier (for mid/high-rise buildings) */}
      {hasCrown && (
        <group position={[0, mainH, 0]}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[width + 0.4, 0.36, depth + 0.4]} />
            <meshStandardMaterial color={trimColor} roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, crownH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.82, crownH, depth * 0.82]} />
            <meshStandardMaterial
              map={facadeTex}
              color={0xffffff}
              roughness={isGlass ? 0.18 : 0.58}
              metalness={isGlass ? 0.7 : 0.15}
              envMapIntensity={isGlass ? 1.45 : 0.85}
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
        <meshStandardMaterial color={trimColor} roughness={0.4} metalness={0.5} />
      </mesh>

      {/* 8. Rooftop Mechanical Penthouse & 3D HVAC Fan Units */}
      <group position={[0, height + 0.4, 0]}>
        <mesh position={[-width * 0.12, 0.55, 0]} castShadow>
          <boxGeometry args={[width * 0.34, 1.1, depth * 0.34]} />
          <meshStandardMaterial color={0x64748b} roughness={0.55} metalness={0.35} />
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

      {/* 9. Telecom Mast & Dual Aviation Warning Beacons on Tall Towers */}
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
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
