import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ExplosionEffectProps {
  x: number;
  y: number;
  z: number;
  durationSec?: number;
}

interface SparkSeed {
  vx: number;
  vy: number;
  vz: number;
  scale: number;
}

export function ExplosionEffect({ x, y, z, durationSec = 2.1 }: ExplosionEffectProps) {
  const ageRef = useRef(0);
  const flashRef = useRef<THREE.Mesh>(null);
  const fireballRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const sparkRefs = useRef<(THREE.Mesh | null)[]>([]);

  const sparks = useMemo<SparkSeed[]>(() => {
    const arr: SparkSeed[] = [];
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + (i % 3) * 0.25;
      const spd = 5 + (i % 5) * 2.2;
      arr.push({
        vx: Math.cos(ang) * spd,
        vy: 5.5 + (i % 4) * 2.6,
        vz: Math.sin(ang) * spd,
        scale: 0.16 + (i % 3) * 0.08,
      });
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    ageRef.current += dt;
    const t = ageRef.current;
    const p = Math.min(1, t / durationSec);

    if (flashRef.current) {
      const flashScale = t < 0.25 ? 0.5 + (t / 0.25) * 3.4 : Math.max(0.01, 3.9 * (1 - (t - 0.25) * 2));
      flashRef.current.scale.setScalar(flashScale);
      flashRef.current.visible = t < 0.7;
    }

    if (fireballRef.current) {
      const fbScale = 0.6 + Math.sin(Math.min(1, t / 0.8) * Math.PI * 0.5) * 4.2;
      fireballRef.current.scale.setScalar(fbScale);
      fireballRef.current.position.y = 0.8 + t * 2.8;
      const mat = fireballRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.92 * (1 - p * 1.15));
      fireballRef.current.visible = p < 0.88;
    }

    if (smokeRef.current) {
      const smScale = 0.8 + p * 5.6;
      smokeRef.current.scale.setScalar(smScale);
      smokeRef.current.position.y = 1.2 + t * 4.2;
      const mat = smokeRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.62 * (1 - p));
    }

    if (ringRef.current) {
      const ringScale = 0.5 + t * 14.0;
      ringRef.current.scale.set(ringScale, ringScale, 1);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.75 * (1 - Math.min(1, t / 0.85)));
      ringRef.current.visible = t < 0.85;
    }

    sparks.forEach((s, idx) => {
      const mesh = sparkRefs.current[idx];
      if (!mesh) return;
      mesh.position.set(
        s.vx * t,
        Math.max(0.1, 0.6 + s.vy * t - 6.8 * t * t),
        s.vz * t
      );
      mesh.rotation.x += dt * 8;
      mesh.rotation.y += dt * 6;
      mesh.visible = t < 1.35;
    });
  });

  return (
    <group position={[x, y, z]}>
      {/* Bright White-Yellow Blast Core */}
      <mesh ref={flashRef} position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.9, 12, 10]} />
        <meshBasicMaterial color={0xfef08a} transparent opacity={0.95} />
      </mesh>

      {/* Orange-Red Fireball Plume */}
      <mesh ref={fireballRef} position={[0, 1.0, 0]}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshBasicMaterial color={0xf97316} transparent opacity={0.9} />
      </mesh>

      {/* Dark Expanding Smoke Cloud */}
      <mesh ref={smokeRef} position={[0, 1.2, 0]}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshBasicMaterial color={0x334155} transparent opacity={0.6} />
      </mesh>

      {/* Ground Shockwave Ring */}
      <mesh ref={ringRef} position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 1.05, 28]} />
        <meshBasicMaterial color={0xfb923c} side={THREE.DoubleSide} transparent opacity={0.75} />
      </mesh>

      {/* Flying Fiery Debris Sparks */}
      {sparks.map((s, idx) => (
        <mesh
          key={`spark-${idx}`}
          ref={(el) => {
            sparkRefs.current[idx] = el;
          }}
          position={[0, 0.6, 0]}
        >
          <boxGeometry args={[s.scale, s.scale, s.scale * 1.4]} />
          <meshBasicMaterial color={idx % 2 === 0 ? 0xfbbf24 : 0xef4444} />
        </mesh>
      ))}
    </group>
  );
}

/** Synthesizes a clean procedural impact boom using Web Audio API (no external audio assets needed). */
export function playExplosionSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Sub-bass impact thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
    oscGain.gain.setValueAtTime(0.45, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);

    // 2. Filtered noise blast tail
    const bufferSize = Math.floor(ctx.sampleRate * 0.75);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.7);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.42, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(now);

    window.setTimeout(() => {
      void ctx.close();
    }, 900);
  } catch {
    // Audio playback unavailable or blocked by autoplay policy
  }
}
