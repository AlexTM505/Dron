import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  CameraMode,
  DroneState,
  MissionConfig,
  SimControlInput,
  SimSettings,
} from '../../types/uav';
import {
  getEnvironmentObstacles,
  groundHeightAt,
  LANDING_PAD_POS,
  normalizeGamepadInput,
  stepDronePhysics,
} from '../../sim/physics';
import {
  adaptTargetsToCustomCity,
  sampleCustomCityGroundY,
  type CustomCitySpatialData,
} from './customCitySpatial';
import {
  checkTargetStrike,
  computeChaseInput,
  createInitialTargetGameState,
  findNearestActiveTarget,
  stepTargets,
  type ExplosionEvent,
  type SimTarget,
  type TargetGameState,
} from '../../sim/targets';
import { DjiMavicModel } from './DjiMavicModel';
import { playExplosionSound } from './ExplosionEffect';
import { GlbDroneModel } from './GlbDroneModel';
import { SimulatorWorld } from './SimulatorWorld';
import {
  createGroundShadowTexture,
  createRoomEnvTexture,
  detectSoftwareWebGL,
  scheduleAfterDraw,
} from './webglUtils';

interface SimulatorCanvasProps {
  paused: boolean;
  cameraMode: CameraMode;
  settings: SimSettings;
  mission: MissionConfig | null;
  resetToken: number;
  waveToken?: number;
  autoChaseActive?: boolean;
  selectedTargetId?: string | null;
  externalTouchInput: SimControlInput;
  onTelemetryUpdate: (state: DroneState) => void;
  onTargetGameUpdate?: (game: TargetGameState) => void;
  onMissionComplete: (state: DroneState) => void;
  onCrash: (state: DroneState) => void;
  onDroneModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onTankModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onVehicleModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onParkedCarModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onCityModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onCustomCitySpatialChange?: (spatial: CustomCitySpatialData | null) => void;
}

const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();

interface FlightRigProps {
  paused: boolean;
  cameraMode: CameraMode;
  settings: SimSettings;
  mission: MissionConfig | null;
  resetToken: number;
  waveToken: number;
  autoChaseActive: boolean;
  selectedTargetId: string | null;
  isSoftwareGl: boolean;
  externalTouchInput: SimControlInput;
  onTelemetryUpdate: (state: DroneState) => void;
  onTargetGameUpdate?: (game: TargetGameState) => void;
  onMissionComplete: (state: DroneState) => void;
  onCrash: (state: DroneState) => void;
  onDroneModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onTankModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onVehicleModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onParkedCarModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onCityModelStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onCustomCitySpatialChange?: (spatial: CustomCitySpatialData | null) => void;
  initialState: DroneState;
}

function FlightRig({
  paused,
  cameraMode,
  settings,
  mission,
  resetToken,
  waveToken,
  autoChaseActive,
  selectedTargetId,
  isSoftwareGl,
  externalTouchInput,
  onTelemetryUpdate,
  onTargetGameUpdate,
  onMissionComplete,
  onCrash,
  onDroneModelStatusChange,
  onTankModelStatusChange,
  onVehicleModelStatusChange,
  onParkedCarModelStatusChange,
  onCityModelStatusChange,
  onCustomCitySpatialChange,
  initialState,
}: FlightRigProps) {
  const { gl, scene, camera, size, advance } = useThree();
  const droneGroupRef = useRef<THREE.Group>(null);
  const shadowDiscRef = useRef<THREE.Mesh>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const targetGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const stateRef = useRef<DroneState>(initialState);
  const rotorPhaseRef = useRef<number>(0);
  const keysRef = useRef<Set<string>>(new Set());
  const lastHudSyncRef = useRef<number>(0);
  const gameClockRef = useRef<number>(0);
  const missionNotifiedRef = useRef<boolean>(false);
  const crashNotifiedRef = useRef<boolean>(false);
  const prevWaveTokenRef = useRef<number>(waveToken);
  const [completedWps, setCompletedWps] = useState<string[]>([]);
  const lastWpCountRef = useRef<number>(0);

  const isTargetHunt = settings.gameMode === 'target-hunt';
  const targetGameRef = useRef<TargetGameState>(
    createInitialTargetGameState(settings.environment, 1)
  );
  const [renderTargets, setRenderTargets] = useState<SimTarget[]>(() =>
    isTargetHunt ? targetGameRef.current.targets : []
  );
  const [explosions, setExplosions] = useState<ExplosionEvent[]>([]);
  const [activeLockedId, setActiveLockedId] = useState<string | null>(
    targetGameRef.current.lockedTargetId
  );
  const [droneDetonated, setDroneDetonated] = useState(false);

  const shadowTex = useMemo(() => createGroundShadowTexture(), []);
  useEffect(() => {
    return () => {
      shadowTex.dispose();
    };
  }, [shadowTex]);

  const [customCitySpatial, setCustomCitySpatial] = useState<CustomCitySpatialData | null>(null);
  const customCitySpatialRef = useRef<CustomCitySpatialData | null>(null);

  // Store latest props/callbacks in refs to avoid tearing down Canvas
  const propsRef = useRef({
    paused,
    cameraMode,
    settings,
    mission,
    autoChaseActive,
    selectedTargetId,
    externalTouchInput,
    onTelemetryUpdate,
    onTargetGameUpdate,
    onMissionComplete,
    onCrash,
    onCustomCitySpatialChange,
  });
  propsRef.current = {
    paused,
    cameraMode,
    settings,
    mission,
    autoChaseActive,
    selectedTargetId,
    externalTouchInput,
    onTelemetryUpdate,
    onTargetGameUpdate,
    onMissionComplete,
    onCrash,
    onCustomCitySpatialChange,
  };

  const usingCustomCityGlb =
    settings.environment === 'urban-inspection' &&
    settings.cityModel === 'custom-glb' &&
    Boolean(settings.customCityGlbUrl);

  useEffect(() => {
    if (!usingCustomCityGlb) {
      customCitySpatialRef.current = null;
      setCustomCitySpatial(null);
      propsRef.current.onCustomCitySpatialChange?.(null);
    }
  }, [usingCustomCityGlb]);

  const handleCustomCitySpatialReady = useMemo(
    () => (spatial: CustomCitySpatialData | null) => {
      customCitySpatialRef.current = spatial;
      setCustomCitySpatial(spatial);
      propsRef.current.onCustomCitySpatialChange?.(spatial);

      if (spatial) {
        stateRef.current = {
          ...initialState,
          x: spatial.padPos.x,
          y: spatial.padPos.y + 0.42,
          z: spatial.padPos.z,
          landed: true,
          completedWaypoints: [],
        };
        missionNotifiedRef.current = false;
        crashNotifiedRef.current = false;
        lastWpCountRef.current = 0;
        setCompletedWps([]);
        setDroneDetonated(false);
        propsRef.current.onTelemetryUpdate(stateRef.current);

        if (propsRef.current.settings.gameMode === 'target-hunt') {
          const baseGame = createInitialTargetGameState(
            propsRef.current.settings.environment,
            1
          );
          const adaptedTargets = adaptTargetsToCustomCity(baseGame.targets, spatial);
          const nextGame: TargetGameState = {
            ...baseGame,
            targets: adaptedTargets,
            lockedTargetId: adaptedTargets[0]?.id ?? null,
          };
          targetGameRef.current = nextGame;
          setRenderTargets(nextGame.targets);
          setExplosions([]);
          setActiveLockedId(nextGame.lockedTargetId);
          propsRef.current.onTargetGameUpdate?.(nextGame);
        }
      }
    },
    [initialState]
  );

  const obstacles = useMemo(
    () =>
      usingCustomCityGlb
        ? customCitySpatial?.obstacles ?? []
        : getEnvironmentObstacles(settings.environment),
    [settings.environment, usingCustomCityGlb, customCitySpatial]
  );
  const obstaclesRef = useRef(obstacles);
  obstaclesRef.current = obstacles;

  // Reset drone and targets when resetToken, waveToken, environment, gameMode, or mission changes
  useEffect(() => {
    const isNextWave = waveToken !== prevWaveTokenRef.current;
    prevWaveTokenRef.current = waveToken;
    const activeSpatial = usingCustomCityGlb ? customCitySpatialRef.current : null;
    const pad = activeSpatial ? activeSpatial.padPos : { ...LANDING_PAD_POS, y: 0 };

    stateRef.current = {
      ...initialState,
      x: pad.x,
      y: isNextWave ? pad.y + 3.8 : pad.y + 0.42,
      z: pad.z,
      landed: !isNextWave,
      completedWaypoints: [],
    };
    missionNotifiedRef.current = false;
    crashNotifiedRef.current = false;
    lastWpCountRef.current = 0;
    setCompletedWps([]);
    setDroneDetonated(false);

    if (settings.gameMode === 'target-hunt') {
      const nextWaveNum = isNextWave ? targetGameRef.current.wave + 1 : 1;
      const carryScore = isNextWave ? targetGameRef.current.score : 0;
      const carryDrones = isNextWave ? targetGameRef.current.dronesUsed + 1 : 1;
      const baseGame = createInitialTargetGameState(
        settings.environment,
        nextWaveNum,
        carryScore,
        carryDrones
      );
      const adaptedTargets = activeSpatial
        ? adaptTargetsToCustomCity(baseGame.targets, activeSpatial)
        : baseGame.targets;
      const nextGame: TargetGameState = {
        ...baseGame,
        targets: adaptedTargets,
        lockedTargetId: adaptedTargets[0]?.id ?? null,
      };
      targetGameRef.current = nextGame;
      setRenderTargets(nextGame.targets);
      setExplosions([]);
      setActiveLockedId(nextGame.lockedTargetId);
      propsRef.current.onTargetGameUpdate?.(nextGame);
    } else {
      setRenderTargets([]);
      setExplosions([]);
      setActiveLockedId(null);
    }

    propsRef.current.onTelemetryUpdate(stateRef.current);
  }, [
    resetToken,
    waveToken,
    mission?.id,
    settings.environment,
    settings.cityModel,
    settings.gameMode,
    usingCustomCityGlb,
    initialState,
  ]);

  // RoomEnvironment IBL
  useEffect(() => {
    const envTex = createRoomEnvTexture(gl);
    scene.environment = envTex;
    if (isSoftwareGl) {
      advance(performance.now());
      gl.render(scene, camera);
    }
    return () => {
      envTex.dispose();
    };
  }, [gl, scene, camera, advance, isSoftwareGl]);

  useEffect(() => {
    if (!isSoftwareGl) return;
    advance(performance.now());
    gl.render(scene, camera);
  }, [
    isSoftwareGl,
    size.width,
    size.height,
    cameraMode,
    settings.environment,
    settings.weather,
    settings.droneModel,
    settings.customGlbUrl,
    settings.tankModel,
    settings.customTankGlbUrl,
    settings.vehicleModel,
    settings.customVehicleGlbUrl,
    settings.parkedCarModel,
    settings.customParkedCarGlbUrl,
    settings.cityModel,
    settings.customCityGlbUrl,
    customCitySpatial,
    settings.gameMode,
    renderTargets,
    explosions,
    activeLockedId,
    paused,
    advance,
    gl,
    scene,
    camera,
  ]);

  // Window keyboard listeners with focus-loss key release
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
          e.preventDefault();
        }
      }
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const clearKeys = () => {
      keysRef.current.clear();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
    };
  }, []);

  // Software WebGL paced render loop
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

  useFrame((_, delta) => {
    const {
      paused: isPaused,
      cameraMode: camMode,
      settings: simSettings,
      mission: activeMission,
      autoChaseActive: autoChase,
      selectedTargetId: userSelectedTargetId,
      externalTouchInput: touchInput,
      onTelemetryUpdate: emitTelemetry,
      onTargetGameUpdate: emitTargetGame,
      onMissionComplete: emitComplete,
      onCrash: emitCrash,
    } = propsRef.current;

    const rawDt = isSoftwareGl ? Math.min(delta, 0.45) : Math.min(delta, 0.05);
    const substeps = rawDt > 0.05 ? Math.ceil(rawDt / 0.05) : 1;
    const dt = rawDt / substeps;
    const inTargetHunt = simSettings.gameMode === 'target-hunt';
    const activeSpatial =
      simSettings.environment === 'urban-inspection' &&
      simSettings.cityModel === 'custom-glb' &&
      simSettings.customCityGlbUrl
        ? customCitySpatialRef.current
        : null;
    const customGroundSampler =
      activeSpatial && activeSpatial.hasGroundMesh
        ? (x: number, z: number) => sampleCustomCityGroundY(activeSpatial, x, z)
        : undefined;
    const activePadPos = activeSpatial ? activeSpatial.padPos : LANDING_PAD_POS;

    if (!isPaused) {
      for (let stepIdx = 0; stepIdx < substeps; stepIdx++) {
        gameClockRef.current += dt;
        const game = targetGameRef.current;

        // 1. Advance moving armored targets (60fps direct transform updates)
        if (inTargetHunt) {
          game.targets = stepTargets(
            game.targets,
            simSettings.environment,
            dt,
            customGroundSampler,
            obstaclesRef.current,
            activeSpatial?.isPositionBlockedByMesh
          );
          for (let i = 0; i < game.targets.length; i++) {
            const tGroup = targetGroupRefs.current[i];
            const t = game.targets[i];
            if (tGroup && t) {
              tGroup.position.set(t.x, t.y, t.z);
              tGroup.rotation.y = t.yaw;
            }
          }

          // Prune completed explosion effects
          if (game.explosions.length > 0) {
            const activeEx = game.explosions.filter(
              (ex) => gameClockRef.current - ex.startedAtSec < 2.15
            );
            if (activeEx.length !== game.explosions.length) {
              game.explosions = activeEx;
              setExplosions(activeEx);
            }
          }
        }

        // 2. If kamikaze drone just detonated, count down respawn timer while camera watches explosion
        if (inTargetHunt && game.respawnTimerSec > 0) {
          game.respawnTimerSec = Math.max(0, game.respawnTimerSec - dt);
          if (game.respawnTimerSec === 0 && !game.waveCleared) {
            const padGround = customGroundSampler
              ? customGroundSampler(activePadPos.x, activePadPos.z)
              : 0;
            stateRef.current = {
              ...initialState,
              x: activePadPos.x,
              y: padGround + 3.8,
              z: activePadPos.z + 2,
              landed: false,
              completedWaypoints: [],
            };
            game.dronesUsed += 1;
            setDroneDetonated(false);
            emitTelemetry(stateRef.current);
            emitTargetGame?.({ ...game });
          }
        } else {
          // 3. Normal flight / active chase control input
          const keys = keysRef.current;
          let pitchInput = touchInput.pitchInput;
          let rollInput = touchInput.rollInput;
          let yawInput = touchInput.yawInput;
          let throttleInput = touchInput.throttleInput;

          if (keys.has('KeyW') || keys.has('ArrowUp')) pitchInput += 1;
          if (keys.has('KeyS') || keys.has('ArrowDown')) pitchInput -= 1;
          if (keys.has('KeyA') || keys.has('ArrowLeft')) rollInput -= 1;
          if (keys.has('KeyD') || keys.has('ArrowRight')) rollInput += 1;
          if (keys.has('KeyQ')) yawInput -= 1;
          if (keys.has('KeyE')) yawInput += 1;
          if (keys.has('Space') || keys.has('KeyR')) throttleInput += 1;
          if (keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyF')) throttleInput -= 1;

          const pads = navigator.getGamepads ? navigator.getGamepads() : [];
          const gpInput = normalizeGamepadInput(pads[0] ?? null);
          if (gpInput) {
            pitchInput += gpInput.pitchInput;
            rollInput += gpInput.rollInput;
            yawInput += gpInput.yawInput;
            throttleInput += gpInput.throttleInput;
          }

          const hasManualMove =
            Math.abs(pitchInput) > 0.05 ||
            Math.abs(rollInput) > 0.05 ||
            Math.abs(yawInput) > 0.05 ||
            Math.abs(throttleInput) > 0.05;

          // Pick active target lock
          const activeTarget =
            (userSelectedTargetId
              ? game.targets.find((t) => t.id === userSelectedTargetId && !t.destroyed)
              : null) ??
            (game.lockedTargetId
              ? game.targets.find((t) => t.id === game.lockedTargetId && !t.destroyed)
              : null) ??
            findNearestActiveTarget(stateRef.current, game.targets);

          if (inTargetHunt && activeTarget && game.lockedTargetId !== activeTarget.id) {
            game.lockedTargetId = activeTarget.id;
            setActiveLockedId(activeTarget.id);
          }

          // Auto-Chase kamikaze guidance when toggled on and manual override isn't held
          if (inTargetHunt && autoChase && activeTarget && !hasManualMove) {
            const chase = computeChaseInput(
              stateRef.current,
              activeTarget,
              obstaclesRef.current,
              simSettings.environment,
              customGroundSampler
            );
            pitchInput = chase.pitchInput;
            rollInput = chase.rollInput;
            yawInput = chase.yawInput;
            throttleInput = chase.throttleInput;
          }

          const clampedInput: SimControlInput = {
            pitchInput: THREE.MathUtils.clamp(pitchInput, -1, 1),
            rollInput: THREE.MathUtils.clamp(rollInput, -1, 1),
            yawInput: THREE.MathUtils.clamp(yawInput, -1, 1),
            throttleInput: THREE.MathUtils.clamp(throttleInput, -1, 1),
          };

          const effectiveSettings =
            inTargetHunt && autoChase
              ? { ...simSettings, assistMode: 'acro' as const, sensitivity: Math.max(simSettings.sensitivity, 1.25) }
              : simSettings;

          const nextState = stepDronePhysics(
            stateRef.current,
            clampedInput,
            effectiveSettings,
            obstaclesRef.current,
            activeMission,
            dt,
            customGroundSampler,
            activePadPos,
            activeSpatial?.checkDroneMeshSweep
          );

          // 4. Target Strike & Explosion Check in Target Hunt Mode
          // Check strike before ground-crash handling so steep kamikaze dives onto a target always detonate cleanly
          const hitTarget = inTargetHunt
            ? checkTargetStrike(nextState, game.targets)
            : null;
          if (hitTarget) {
            nextState.crashed = false;
            nextState.crashReason = undefined;
            stateRef.current = nextState;
            rotorPhaseRef.current = nextState.rotorPhase;

            hitTarget.destroyed = true;
            hitTarget.destroyedAtSec = gameClockRef.current;

            const newExplosion: ExplosionEvent = {
              id: `exp-${hitTarget.id}-${Date.now()}`,
              x: hitTarget.x,
              y: hitTarget.y,
              z: hitTarget.z,
              startedAtSec: gameClockRef.current,
              kind: hitTarget.kind,
              points: hitTarget.points,
            };

            game.explosions = [...game.explosions, newExplosion];
            game.score += hitTarget.points;
            game.hits += 1;
            game.lastHitLabel = hitTarget.label;
            game.lastHitPoints = hitTarget.points;
            game.respawnTimerSec = 1.65;

            const remaining = game.targets.filter((t) => !t.destroyed);
            game.lockedTargetId = remaining[0]?.id ?? null;
            game.waveCleared = remaining.length === 0;

            playExplosionSound();
            setDroneDetonated(true);
            setRenderTargets([...game.targets]);
            setExplosions([...game.explosions]);
            setActiveLockedId(game.lockedTargetId);
            emitTargetGame?.({ ...game });
            emitTelemetry(nextState);

            if (game.waveCleared && !missionNotifiedRef.current) {
              missionNotifiedRef.current = true;
              emitComplete(nextState);
            }
          } else {
            stateRef.current = nextState;
            rotorPhaseRef.current = nextState.rotorPhase;
          }

        if (nextState.completedWaypoints.length !== lastWpCountRef.current) {
          lastWpCountRef.current = nextState.completedWaypoints.length;
          setCompletedWps([...nextState.completedWaypoints]);
        }

        if (nextState.crashed && !crashNotifiedRef.current) {
          crashNotifiedRef.current = true;
          emitCrash(nextState);
          emitTelemetry(nextState);
        }

          if (nextState.missionCompleted && !missionNotifiedRef.current) {
            missionNotifiedRef.current = true;
            emitComplete(nextState);
            emitTelemetry(nextState);
          }
        }
      }
    }

    const st = stateRef.current;

    // Apply transforms directly to 3D drone group
    if (droneGroupRef.current) {
      droneGroupRef.current.position.set(st.x, st.y, st.z);
      droneGroupRef.current.rotation.set(-st.pitch, st.yaw, st.roll, 'YXZ');
    }

    // Ground-projected dynamic soft shadow disc (stays grounded as drone climbs)
    const terrainY = customGroundSampler
      ? customGroundSampler(st.x, st.z)
      : groundHeightAt(st.x, st.z, simSettings.environment);
    const agl = Math.max(0, st.y - terrainY - 0.42);
    if (shadowDiscRef.current && shadowMatRef.current) {
      shadowDiscRef.current.position.set(st.x, terrainY + 0.058, st.z);
      const shadowScale = 1 + agl * 0.085;
      shadowDiscRef.current.scale.set(shadowScale, shadowScale, 1);
      shadowMatRef.current.opacity = Math.max(0.08, 0.78 * Math.exp(-agl * 0.14));
    }

    // Update camera based on CameraMode with exponential damping
    const dampAlpha = 1 - Math.exp(-8.5 * rawDt);
    const sinY = Math.sin(st.yaw);
    const cosY = Math.cos(st.yaw);

    if (inTargetHunt && targetGameRef.current.respawnTimerSec > 0) {
      // Dramatic impact orbit camera pulling slightly back so explosion fireball is centered
      _camTargetPos.set(st.x + sinY * 7.5 + 3.2, Math.max(st.y + 4.8, 5.5), st.z + cosY * 7.5);
      camera.position.lerp(_camTargetPos, dampAlpha);
      _camLookAt.set(st.x, Math.max(1.2, st.y), st.z);
      camera.lookAt(_camLookAt);
    } else if (camMode === 'fpv') {
      _camTargetPos.set(st.x - sinY * 0.35, st.y + 0.02, st.z - cosY * 0.35);
      _forwardVec.set(-sinY * 14, -Math.sin(st.pitch) * 14, -cosY * 14);
      _camLookAt.copy(_camTargetPos).add(_forwardVec);
      camera.position.copy(_camTargetPos);
      camera.lookAt(_camLookAt);
    } else if (camMode === 'overhead') {
      _camTargetPos.set(st.x, Math.max(st.y + 22, 24), st.z + 10);
      camera.position.lerp(_camTargetPos, dampAlpha);
      _camLookAt.set(st.x, st.y, st.z);
      camera.lookAt(_camLookAt);
    } else {
      _camTargetPos.set(st.x + sinY * 4.8, st.y + 2.1, st.z + cosY * 4.8);
      camera.position.lerp(_camTargetPos, dampAlpha);
      _camLookAt.set(st.x - sinY * 2.5, st.y + 0.3, st.z - cosY * 2.5);
      camera.lookAt(_camLookAt);
    }

    // Throttled telemetry emission (~10Hz)
    const now = performance.now();
    if (now - lastHudSyncRef.current >= 100) {
      lastHudSyncRef.current = now;
      emitTelemetry(st);
      if (inTargetHunt) {
        emitTargetGame?.({
          ...targetGameRef.current,
          targets: targetGameRef.current.targets.map((t) => ({ ...t })),
        });
      }
    }
  });

  const isNightCity =
    settings.environment === 'urban-inspection' && settings.cityModel === 'night-cyber';

  return (
    <>
      <hemisphereLight
        args={[
          isNightCity ? 0x38bdf8 : 0xe0f2fe,
          isNightCity ? 0x0f172a : 0x64748b,
          isNightCity ? 0.48 : 0.85,
        ]}
      />
      <directionalLight
        position={[45, 65, 32]}
        intensity={isNightCity ? 0.92 : 1.85}
        color={isNightCity ? 0xbae6fd : 0xfff7ed}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-35, 25, -40]}
        intensity={isNightCity ? 0.35 : 0.55}
        color={0xbae6fd}
      />

      <SimulatorWorld
        environment={settings.environment}
        weather={settings.weather}
        windSpeed={settings.windSpeed}
        obstacles={obstacles}
        mission={mission}
        completedWaypoints={completedWps}
        targets={isTargetHunt ? renderTargets : []}
        targetRefs={targetGroupRefs}
        lockedTargetId={isTargetHunt ? activeLockedId : null}
        explosions={isTargetHunt ? explosions : []}
        customTankGlbUrl={
          settings.tankModel === 'custom-glb' && settings.customTankGlbUrl
            ? settings.customTankGlbUrl
            : null
        }
        customVehicleGlbUrl={
          settings.vehicleModel === 'custom-glb' && settings.customVehicleGlbUrl
            ? settings.customVehicleGlbUrl
            : null
        }
        parkedCarModel={settings.parkedCarModel ?? 'procedural'}
        customParkedCarGlbUrl={
          settings.parkedCarModel === 'custom-glb' && settings.customParkedCarGlbUrl
            ? settings.customParkedCarGlbUrl
            : null
        }
        cityModel={settings.cityModel ?? 'modern-metropolis'}
        customCityGlbUrl={
          settings.cityModel === 'custom-glb' && settings.customCityGlbUrl
            ? settings.customCityGlbUrl
            : null
        }
        customCitySpatial={usingCustomCityGlb ? customCitySpatial : null}
        onTankModelStatusChange={onTankModelStatusChange}
        onVehicleModelStatusChange={onVehicleModelStatusChange}
        onParkedCarModelStatusChange={onParkedCarModelStatusChange}
        onCityModelStatusChange={onCityModelStatusChange}
        onCustomCitySpatialReady={handleCustomCitySpatialReady}
      />

      {/* Ground-projected dynamic soft shadow */}
      <mesh
        ref={shadowDiscRef}
        position={[0, 0.058, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={cameraMode !== 'fpv' && !droneDetonated}
      >
        <planeGeometry args={[1.65, 1.65]} />
        <meshBasicMaterial
          ref={shadowMatRef}
          map={shadowTex}
          transparent
          opacity={0.78}
          depthWrite={false}
        />
      </mesh>

      <group ref={droneGroupRef} visible={cameraMode !== 'fpv' && !droneDetonated}>
        {settings.droneModel === 'dji-mavic' ? (
          <DjiMavicModel rotorPhaseRef={rotorPhaseRef} scale={1.15} showContactShadow={false} />
        ) : (
          <GlbDroneModel
            url={
              settings.droneModel === 'custom-glb' && settings.customGlbUrl
                ? settings.customGlbUrl
                : '/models/cadet-fpv-trainer.glb'
            }
            rotorPhaseRef={rotorPhaseRef}
            scale={1.15}
            onModelStatusChange={onDroneModelStatusChange}
          />
        )}
      </group>
    </>
  );
}

export function SimulatorCanvas(props: SimulatorCanvasProps) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);
  const initialState = useMemo<DroneState>(
    () => ({
      x: 0,
      y: 0.42,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      pitch: 0,
      roll: 0,
      yaw: 0,
      throttle: 0,
      battery: 100,
      voltage: 25.2,
      flightTimeSec: 0,
      distanceFlownM: 0,
      maxAltitudeM: 0,
      maxSpeedMs: 0,
      crashed: false,
      landed: true,
      completedWaypoints: [],
      missionCompleted: false,
      rotorPhase: 0,
    }),
    []
  );

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-700 p-6">
        WebGL konteksti ýitdi. Simulyatory täzeden açyň.
      </div>
    );
  }

  return (
    <div data-testid="simulator-canvas" className="w-full h-full relative">
      <Canvas
        frameloop={isSoftwareGl ? 'never' : 'always'}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{ position: [0, 2.5, 5.2], fov: 62, near: 0.1, far: 480 }}
        gl={{
          antialias: !isSoftwareGl,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <FlightRig
          {...props}
          waveToken={props.waveToken ?? 0}
          autoChaseActive={props.autoChaseActive ?? false}
          selectedTargetId={props.selectedTargetId ?? null}
          isSoftwareGl={isSoftwareGl}
          initialState={initialState}
        />
      </Canvas>
    </div>
  );
}

