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
  normalizeGamepadInput,
  stepDronePhysics,
} from '../../sim/physics';
import { DjiMavicModel } from './DjiMavicModel';
import { SimulatorWorld } from './SimulatorWorld';
import { createRoomEnvTexture, detectSoftwareWebGL, scheduleAfterDraw } from './webglUtils';

interface SimulatorCanvasProps {
  paused: boolean;
  cameraMode: CameraMode;
  settings: SimSettings;
  mission: MissionConfig | null;
  resetToken: number;
  externalTouchInput: SimControlInput;
  onTelemetryUpdate: (state: DroneState) => void;
  onMissionComplete: (state: DroneState) => void;
  onCrash: (state: DroneState) => void;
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
  isSoftwareGl: boolean;
  externalTouchInput: SimControlInput;
  onTelemetryUpdate: (state: DroneState) => void;
  onMissionComplete: (state: DroneState) => void;
  onCrash: (state: DroneState) => void;
  initialState: DroneState;
}

function FlightRig({
  paused,
  cameraMode,
  settings,
  mission,
  resetToken,
  isSoftwareGl,
  externalTouchInput,
  onTelemetryUpdate,
  onMissionComplete,
  onCrash,
  initialState,
}: FlightRigProps) {
  const { gl, scene, camera, size, advance } = useThree();
  const droneGroupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<DroneState>(initialState);
  const rotorPhaseRef = useRef<number>(0);
  const keysRef = useRef<Set<string>>(new Set());
  const lastHudSyncRef = useRef<number>(0);
  const missionNotifiedRef = useRef<boolean>(false);
  const crashNotifiedRef = useRef<boolean>(false);
  const [completedWps, setCompletedWps] = useState<string[]>([]);
  const lastWpCountRef = useRef<number>(0);

  // Store latest props/callbacks in refs to avoid tearing down Canvas
  const propsRef = useRef({
    paused,
    cameraMode,
    settings,
    mission,
    externalTouchInput,
    onTelemetryUpdate,
    onMissionComplete,
    onCrash,
  });
  propsRef.current = {
    paused,
    cameraMode,
    settings,
    mission,
    externalTouchInput,
    onTelemetryUpdate,
    onMissionComplete,
    onCrash,
  };

  const obstacles = useMemo(
    () => getEnvironmentObstacles(settings.environment),
    [settings.environment]
  );
  const obstaclesRef = useRef(obstacles);
  obstaclesRef.current = obstacles;

  // Reset drone when resetToken or mission changes
  useEffect(() => {
    stateRef.current = {
      ...initialState,
      completedWaypoints: [],
    };
    missionNotifiedRef.current = false;
    crashNotifiedRef.current = false;
    lastWpCountRef.current = 0;
    setCompletedWps([]);
    propsRef.current.onTelemetryUpdate(stateRef.current);
  }, [resetToken, mission?.id, initialState]);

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
  }, [isSoftwareGl, size.width, size.height, advance, gl, scene, camera]);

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
      externalTouchInput: touchInput,
      onTelemetryUpdate: emitTelemetry,
      onMissionComplete: emitComplete,
      onCrash: emitCrash,
    } = propsRef.current;

    const dt = Math.min(delta, 0.05);

    if (!isPaused) {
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

      // Gamepad support
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gpInput = normalizeGamepadInput(pads[0] ?? null);
      if (gpInput) {
        pitchInput += gpInput.pitchInput;
        rollInput += gpInput.rollInput;
        yawInput += gpInput.yawInput;
        throttleInput += gpInput.throttleInput;
      }

      const clampedInput: SimControlInput = {
        pitchInput: THREE.MathUtils.clamp(pitchInput, -1, 1),
        rollInput: THREE.MathUtils.clamp(rollInput, -1, 1),
        yawInput: THREE.MathUtils.clamp(yawInput, -1, 1),
        throttleInput: THREE.MathUtils.clamp(throttleInput, -1, 1),
      };

      const nextState = stepDronePhysics(
        stateRef.current,
        clampedInput,
        simSettings,
        obstaclesRef.current,
        activeMission,
        dt
      );
      stateRef.current = nextState;
      rotorPhaseRef.current = nextState.rotorPhase;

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

    const st = stateRef.current;

    // Apply transforms directly to 3D drone group
    if (droneGroupRef.current) {
      droneGroupRef.current.position.set(st.x, st.y, st.z);
      droneGroupRef.current.rotation.set(-st.pitch, st.yaw, st.roll, 'YXZ');
    }

    // Update camera based on CameraMode with exponential damping
    const dampAlpha = 1 - Math.exp(-8.5 * dt);
    const sinY = Math.sin(st.yaw);
    const cosY = Math.cos(st.yaw);

    if (camMode === 'fpv') {
      // Mounted at front optical gimbal
      _camTargetPos.set(st.x - sinY * 0.35, st.y + 0.02, st.z - cosY * 0.35);
      _forwardVec.set(
        -sinY * 14,
        -Math.sin(st.pitch) * 14,
        -cosY * 14
      );
      _camLookAt.copy(_camTargetPos).add(_forwardVec);
      camera.position.copy(_camTargetPos);
      camera.lookAt(_camLookAt);
    } else if (camMode === 'overhead') {
      _camTargetPos.set(st.x, Math.max(st.y + 22, 24), st.z + 10);
      camera.position.lerp(_camTargetPos, dampAlpha);
      _camLookAt.set(st.x, st.y, st.z);
      camera.lookAt(_camLookAt);
    } else {
      // Third-person chase camera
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
    }
  });

  return (
    <>
      <hemisphereLight args={[0xe0f2fe, 0x94a3b8, 0.8]} />
      <directionalLight
        position={[35, 55, 25]}
        intensity={1.55}
        color={0xfff7ed}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-bias={-0.0005}
      />

      <SimulatorWorld
        environment={settings.environment}
        weather={settings.weather}
        windSpeed={settings.windSpeed}
        obstacles={obstacles}
        mission={mission}
        completedWaypoints={completedWps}
      />

      <group ref={droneGroupRef} visible={cameraMode !== 'fpv'}>
        <DjiMavicModel rotorPhaseRef={rotorPhaseRef} scale={1.15} showContactShadow={true} />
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
        camera={{ position: [0, 2.5, 5.2], fov: 62, near: 0.1, far: 300 }}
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
        <FlightRig {...props} isSoftwareGl={isSoftwareGl} initialState={initialState} />
      </Canvas>
    </div>
  );
}
