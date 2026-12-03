import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Battery,
  Camera,
  CheckCircle2,
  Compass,
  Crosshair,
  Flame,
  Gauge,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Satellite,
  ShieldCheck,
  Sliders,
  Target,
  TriangleAlert,
  Upload,
  Wind,
} from 'lucide-react';
import { SimulatorCanvas } from '../components/three/SimulatorCanvas';
import {
  sampleCustomCityGroundY,
  type CustomCitySpatialData,
} from '../components/three/customCitySpatial';
import {
  registerGlbBuffer,
  unregisterGlbBuffer,
} from '../components/three/glbLoaderUtils';
import { CityMinimap } from '../components/CityMinimap';
import {
  computeFlightTelemetryExtras,
  createInitialDroneState,
  LANDING_PAD_POS,
} from '../sim/physics';
import { createInitialTargetGameState, type TargetGameState } from '../sim/targets';
import { formatFlightTimer } from '../utils/filtering';
import type {
  CameraMode,
  CityModelPreset,
  DroneModelPreset,
  DroneState,
  EnvironmentPreset,
  FlightAssistMode,
  MissionConfig,
  ParkedCarModelPreset,
  SimControlInput,
  SimSettings,
  SimulatorMode,
  TankModelPreset,
  VehicleModelPreset,
  WeatherCondition,
} from '../types/uav';

interface SimulatorPageProps {
  missions: MissionConfig[];
  initialMissionId?: string | null;
  onRecordFlight: (stats: {
    durationSec: number;
    missionId?: string;
    completed: boolean;
  }) => void;
}

export function SimulatorPage({
  missions,
  initialMissionId,
  onRecordFlight,
}: SimulatorPageProps) {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    initialMissionId ?? missions[0]?.id ?? 'basic-flight'
  );
  const activeMission = useMemo(
    () => missions.find((m) => m.id === selectedMissionId) ?? null,
    [missions, selectedMissionId]
  );

  const [settings, setSettings] = useState<SimSettings>(() => ({
    windSpeed: activeMission?.windSpeed ?? 0.5,
    windDirectionDeg: 45,
    weather: activeMission?.weather ?? 'clear',
    environment: activeMission?.environment ?? 'urban-inspection',
    assistMode: activeMission?.assistMode ?? 'stabilized',
    sensitivity: 1.0,
    batteryDrainRate: 1.0,
    droneModel: 'cadet-fpv-glb',
    customGlbUrl: null,
    customGlbName: null,
    tankModel: 'procedural',
    customTankGlbUrl: null,
    customTankGlbName: null,
    vehicleModel: 'procedural',
    customVehicleGlbUrl: null,
    customVehicleGlbName: null,
    parkedCarModel: 'procedural',
    customParkedCarGlbUrl: null,
    customParkedCarGlbName: null,
    cityModel: 'modern-metropolis',
    customCityGlbUrl: null,
    customCityGlbName: null,
    gameMode: activeMission?.isTargetHunt !== false ? 'target-hunt' : 'waypoint-training',
  }));
  const customGlbUrlRef = useRef<string | null>(null);
  const customTankGlbUrlRef = useRef<string | null>(null);
  const customVehicleGlbUrlRef = useRef<string | null>(null);
  const customParkedCarGlbUrlRef = useRef<string | null>(null);
  const customCityGlbUrlRef = useRef<string | null>(null);
  const [droneGlbStatus, setDroneGlbStatus] = useState<'loading' | 'ready' | 'error'>('ready');
  const [tankGlbStatus, setTankGlbStatus] = useState<'loading' | 'ready' | 'error'>('ready');
  const [vehicleGlbStatus, setVehicleGlbStatus] = useState<'loading' | 'ready' | 'error'>('ready');
  const [parkedCarGlbStatus, setParkedCarGlbStatus] = useState<'loading' | 'ready' | 'error'>('ready');
  const [cityGlbStatus, setCityGlbStatus] = useState<'loading' | 'ready' | 'error'>('ready');
  const [customCitySpatial, setCustomCitySpatial] = useState<CustomCitySpatialData | null>(null);

  useEffect(() => {
    return () => {
      if (customGlbUrlRef.current) {
        unregisterGlbBuffer(customGlbUrlRef.current);
        URL.revokeObjectURL(customGlbUrlRef.current);
      }
      if (customTankGlbUrlRef.current) {
        unregisterGlbBuffer(customTankGlbUrlRef.current);
        URL.revokeObjectURL(customTankGlbUrlRef.current);
      }
      if (customVehicleGlbUrlRef.current) {
        unregisterGlbBuffer(customVehicleGlbUrlRef.current);
        URL.revokeObjectURL(customVehicleGlbUrlRef.current);
      }
      if (customParkedCarGlbUrlRef.current) {
        unregisterGlbBuffer(customParkedCarGlbUrlRef.current);
        URL.revokeObjectURL(customParkedCarGlbUrlRef.current);
      }
      if (customCityGlbUrlRef.current) {
        unregisterGlbBuffer(customCityGlbUrlRef.current);
        URL.revokeObjectURL(customCityGlbUrlRef.current);
      }
    };
  }, []);

  const handleGlbFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setDroneGlbStatus('loading');
    try {
      const buffer = await file.arrayBuffer();
      if (customGlbUrlRef.current) {
        unregisterGlbBuffer(customGlbUrlRef.current);
        URL.revokeObjectURL(customGlbUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      registerGlbBuffer(nextUrl, buffer);
      customGlbUrlRef.current = nextUrl;
      setCameraMode((prev) => (prev === 'fpv' ? 'third-person' : prev));
      setSettings((prev) => ({
        ...prev,
        droneModel: 'custom-glb',
        customGlbUrl: nextUrl,
        customGlbName: file.name,
      }));
    } catch {
      setDroneGlbStatus('error');
    }
  };

  const handleTankGlbFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setTankGlbStatus('loading');
    try {
      const buffer = await file.arrayBuffer();
      if (customTankGlbUrlRef.current) {
        unregisterGlbBuffer(customTankGlbUrlRef.current);
        URL.revokeObjectURL(customTankGlbUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      registerGlbBuffer(nextUrl, buffer);
      customTankGlbUrlRef.current = nextUrl;
      setSettings((prev) => ({
        ...prev,
        tankModel: 'custom-glb',
        customTankGlbUrl: nextUrl,
        customTankGlbName: file.name,
      }));
    } catch {
      setTankGlbStatus('error');
    }
  };

  const handleVehicleGlbFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setVehicleGlbStatus('loading');
    try {
      const buffer = await file.arrayBuffer();
      if (customVehicleGlbUrlRef.current) {
        unregisterGlbBuffer(customVehicleGlbUrlRef.current);
        URL.revokeObjectURL(customVehicleGlbUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      registerGlbBuffer(nextUrl, buffer);
      customVehicleGlbUrlRef.current = nextUrl;
      setSettings((prev) => ({
        ...prev,
        vehicleModel: 'custom-glb',
        customVehicleGlbUrl: nextUrl,
        customVehicleGlbName: file.name,
      }));
    } catch {
      setVehicleGlbStatus('error');
    }
  };

  const handleParkedCarGlbFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setParkedCarGlbStatus('loading');
    try {
      const buffer = await file.arrayBuffer();
      if (customParkedCarGlbUrlRef.current) {
        unregisterGlbBuffer(customParkedCarGlbUrlRef.current);
        URL.revokeObjectURL(customParkedCarGlbUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      registerGlbBuffer(nextUrl, buffer);
      customParkedCarGlbUrlRef.current = nextUrl;
      setSettings((prev) => ({
        ...prev,
        environment: 'urban-inspection',
        parkedCarModel: 'custom-glb',
        customParkedCarGlbUrl: nextUrl,
        customParkedCarGlbName: file.name,
      }));
    } catch {
      setParkedCarGlbStatus('error');
    }
  };

  const handleCityGlbFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCityGlbStatus('loading');
    try {
      const buffer = await file.arrayBuffer();
      if (customCityGlbUrlRef.current) {
        unregisterGlbBuffer(customCityGlbUrlRef.current);
        URL.revokeObjectURL(customCityGlbUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      registerGlbBuffer(nextUrl, buffer);
      customCityGlbUrlRef.current = nextUrl;
      setSettings((prev) => ({
        ...prev,
        environment: 'urban-inspection',
        cityModel: 'custom-glb',
        customCityGlbUrl: nextUrl,
        customCityGlbName: file.name,
      }));
    } catch {
      setCityGlbStatus('error');
    }
  };

  const [cameraMode, setCameraMode] = useState<CameraMode>('third-person');
  const [paused, setPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [waveToken, setWaveToken] = useState(0);
  const [autoChaseActive, setAutoChaseActive] = useState(false);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<DroneState>(() => createInitialDroneState());
  const [targetGame, setTargetGame] = useState<TargetGameState>(() =>
    createInitialTargetGameState(activeMission?.environment ?? 'urban-inspection', 1)
  );
  const [gamepadConnected, setGamepadConnected] = useState(false);

  const [touchInput, setTouchInput] = useState<SimControlInput>({
    pitchInput: 0,
    rollInput: 0,
    yawInput: 0,
    throttleInput: 0,
  });

  const recordedThisRunRef = useRef(false);

  const handleCycleTarget = useCallback(() => {
    const active = targetGame.targets.filter((t) => !t.destroyed);
    if (active.length === 0) return;
    const currentId = selectedTargetId ?? targetGame.lockedTargetId;
    const idx = active.findIndex((t) => t.id === currentId);
    const next = active[(idx + 1) % active.length];
    if (next) {
      setSelectedTargetId(next.id);
    }
  }, [targetGame.targets, targetGame.lockedTargetId, selectedTargetId]);

  // Sync mission defaults when switching mission
  const handleSelectMission = (missionId: string) => {
    setSelectedMissionId(missionId);
    const m = missions.find((item) => item.id === missionId);
    if (m) {
      setSettings((prev) => ({
        ...prev,
        environment: m.environment,
        weather: m.weather,
        windSpeed: m.windSpeed,
        assistMode: m.assistMode,
        gameMode: m.isTargetHunt ? 'target-hunt' : 'waypoint-training',
      }));
    }
    recordedThisRunRef.current = false;
    setAutoChaseActive(false);
    setSelectedTargetId(null);
    setPaused(false);
    setResetToken((t) => t + 1);
  };

  useEffect(() => {
    if (initialMissionId && initialMissionId !== selectedMissionId) {
      handleSelectMission(initialMissionId);
    }
  }, [initialMissionId]);

  // Global simulator hotkeys (P/Esc pause, C camera, T auto-chase, Tab switch target)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.code === 'KeyP' || e.code === 'Escape') {
        setPaused((p) => !p);
      } else if (e.code === 'KeyC') {
        setCameraMode((prev) =>
          prev === 'third-person' ? 'fpv' : prev === 'fpv' ? 'overhead' : 'third-person'
        );
      } else if (e.code === 'KeyT') {
        setAutoChaseActive((prev) => !prev);
      } else if (e.code === 'Tab') {
        e.preventDefault();
        handleCycleTarget();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCycleTarget]);

  // Gamepad connection status listener
  useEffect(() => {
    const checkPads = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      setGamepadConnected(Boolean(pads[0]?.connected));
    };
    window.addEventListener('gamepadconnected', checkPads);
    window.addEventListener('gamepaddisconnected', checkPads);
    checkPads();
    return () => {
      window.removeEventListener('gamepadconnected', checkPads);
      window.removeEventListener('gamepaddisconnected', checkPads);
    };
  }, []);

  const handleRestart = useCallback(() => {
    recordedThisRunRef.current = false;
    setAutoChaseActive(false);
    setSelectedTargetId(null);
    setPaused(false);
    setTelemetry(createInitialDroneState());
    setResetToken((t) => t + 1);
  }, []);

  const handleNextWave = useCallback(() => {
    recordedThisRunRef.current = false;
    setAutoChaseActive(false);
    setSelectedTargetId(null);
    setPaused(false);
    setWaveToken((w) => w + 1);
  }, []);

  const handleMissionComplete = useCallback(
    (finalState: DroneState) => {
      if (!recordedThisRunRef.current) {
        recordedThisRunRef.current = true;
        onRecordFlight({
          durationSec: Math.round(finalState.flightTimeSec),
          missionId: activeMission?.id,
          completed: true,
        });
      }
    },
    [activeMission?.id, onRecordFlight]
  );

  const handleCrash = useCallback(
    (finalState: DroneState) => {
      if (!recordedThisRunRef.current) {
        recordedThisRunRef.current = true;
        onRecordFlight({
          durationSec: Math.round(finalState.flightTimeSec),
          missionId: activeMission?.id,
          completed: false,
        });
      }
    },
    [activeMission?.id, onRecordFlight]
  );

  const activeCitySpatial =
    settings.environment === 'urban-inspection' &&
    settings.cityModel === 'custom-glb' &&
    settings.customCityGlbUrl
      ? customCitySpatial
      : null;

  const telemetryExtras = useMemo(
    () =>
      computeFlightTelemetryExtras(
        telemetry,
        settings.environment,
        activeCitySpatial?.hasGroundMesh
          ? (x, z) => sampleCustomCityGroundY(activeCitySpatial, x, z)
          : undefined,
        activeCitySpatial?.padPos ?? LANDING_PAD_POS
      ),
    [telemetry, settings.environment, activeCitySpatial]
  );
  const pitchDeg = Math.round((telemetry.pitch * 180) / Math.PI);
  const rollDeg = Math.round((telemetry.roll * 180) / Math.PI);
  const batteryBarColor =
    telemetry.battery < 20
      ? 'bg-red-500'
      : telemetry.battery < 45
      ? 'bg-amber-500'
      : 'bg-teal-500';

  const setHoldControl = (field: keyof SimControlInput, val: number) => {
    setTouchInput((prev) => ({ ...prev, [field]: val }));
  };

  const isTargetHunt = settings.gameMode === 'target-hunt';
  const lockedTarget = useMemo(() => {
    const activeId = selectedTargetId ?? targetGame.lockedTargetId;
    return (
      targetGame.targets.find((t) => t.id === activeId && !t.destroyed) ??
      targetGame.targets.find((t) => !t.destroyed) ??
      null
    );
  }, [targetGame.targets, targetGame.lockedTargetId, selectedTargetId]);

  const lockedTargetDistM = lockedTarget
    ? Math.hypot(
        lockedTarget.x - telemetry.x,
        lockedTarget.y + 1.0 - telemetry.y,
        lockedTarget.z - telemetry.z
      )
    : 0;

  const simStatus = telemetry.crashed
    ? 'crashed'
    : (isTargetHunt ? targetGame.waveCleared : telemetry.missionCompleted)
    ? 'completed'
    : paused
    ? 'paused'
    : 'flying';

  return (
    <div
      data-sim-state={simStatus}
      className="flex flex-col h-[calc(100vh-4rem)] min-h-[580px] bg-slate-100 relative overflow-hidden"
    >
      {/* Top Simulator Toolbar */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-20 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0 w-full lg:w-auto">
          <label htmlFor="mission-select" className="text-xs font-semibold text-slate-600 shrink-0">
            Missiýa:
          </label>
          <select
            id="mission-select"
            value={selectedMissionId}
            onChange={(e) => handleSelectMission(e.target.value)}
            className="text-xs sm:text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 min-w-0 max-w-full flex-1 sm:flex-initial sm:max-w-[260px]"
          >
            {missions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} ({m.difficulty})
              </option>
            ))}
          </select>

          <label htmlFor="env-select" className="text-xs font-semibold text-slate-600 hidden sm:inline shrink-0">
            Karta:
          </label>
          <select
            id="env-select"
            value={settings.environment}
            onChange={(e) =>
              setSettings((s) => ({ ...s, environment: e.target.value as EnvironmentPreset }))
            }
            className="text-xs sm:text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="urban-inspection">Şäher kartasy</option>
            <option value="training-field">Öwreniş meýdançasy</option>
            <option value="mountain-valley">Daglyk jülge</option>
          </select>

          <button
            type="button"
            data-testid="toggle-game-mode"
            onClick={() =>
              setSettings((s) => ({
                ...s,
                gameMode: s.gameMode === 'target-hunt' ? 'waypoint-training' : 'target-hunt',
              }))
            }
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border shrink-0 transition-colors ${
              isTargetHunt
                ? 'bg-orange-50 text-orange-800 border-orange-300 hover:bg-orange-100'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            {isTargetHunt ? 'Oýun: Kamikadze Nyşan' : 'Okuw: Nokatlar'}
          </button>

          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
            {settings.droneModel === 'dji-mavic'
              ? 'DJI Mavic 3'
              : settings.droneModel === 'custom-glb' && settings.customGlbName
              ? `GLB: ${settings.customGlbName}`
              : 'FPV (.glb)'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {isTargetHunt && (
            <button
              type="button"
              data-testid="auto-chase-btn"
              onClick={() => setAutoChaseActive((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                autoChaseActive
                  ? 'bg-red-600 border-red-700 text-white hover:bg-red-700'
                  : 'bg-orange-600 border-orange-700 text-white hover:bg-orange-700'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              {autoChaseActive ? 'Kowalanýar... (T)' : 'Nyşany Kowala (T)'}
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setCameraMode((prev) =>
                prev === 'third-person' ? 'fpv' : prev === 'fpv' ? 'overhead' : 'third-person'
              )
            }
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0"
          >
            <Camera className="w-3.5 h-3.5 text-sky-600" />
            {cameraMode === 'third-person'
              ? '3-nji şahs'
              : cameraMode === 'fpv'
              ? 'FPV Kamera'
              : 'Ýokardan'}
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0"
          >
            {paused ? <Play className="w-3.5 h-3.5 text-teal-600" /> : <Pause className="w-3.5 h-3.5 text-slate-700" />}
            {paused ? 'Dowam et' : 'Duruz'}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Täzeden
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 ${
              showSettings
                ? 'bg-sky-50 border-sky-300 text-sky-800'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Sazlamalar
          </button>
        </div>
      </div>

      {/* Main 3D Viewport + Flight HUD */}
      <div className="relative flex-1 min-h-0">
        <SimulatorCanvas
          paused={paused}
          cameraMode={cameraMode}
          settings={settings}
          mission={activeMission}
          resetToken={resetToken}
          waveToken={waveToken}
          autoChaseActive={autoChaseActive}
          selectedTargetId={selectedTargetId}
          externalTouchInput={touchInput}
          onTelemetryUpdate={setTelemetry}
          onTargetGameUpdate={setTargetGame}
          onMissionComplete={handleMissionComplete}
          onCrash={handleCrash}
          onDroneModelStatusChange={setDroneGlbStatus}
          onTankModelStatusChange={setTankGlbStatus}
          onVehicleModelStatusChange={setVehicleGlbStatus}
          onParkedCarModelStatusChange={setParkedCarGlbStatus}
          onCityModelStatusChange={setCityGlbStatus}
          onCustomCitySpatialChange={setCustomCitySpatial}
        />

        {/* Flight HUD Overlay (No backdrop-blur over WebGL!) */}
        <div className="pointer-events-none absolute inset-0 p-3 sm:p-4 flex flex-col justify-between z-10">
          {/* Top HUD Row */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
            {/* Target Hunt Game Scoreboard OR Waypoint Mission Progress */}
            {isTargetHunt ? (
              <div
                data-testid="hud-game-panel"
                className="bg-slate-900/92 text-white border border-slate-700 rounded-xl px-3 py-2 max-w-[245px] shadow-sm hidden md:block shrink-0"
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-orange-400 uppercase tracking-wide">
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3 h-3" /> Kamikadze Oýny
                  </span>
                  <span className="font-mono-tabular text-sky-300">Tolkun #{targetGame.wave}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <div>
                    <div className="text-[10px] text-slate-400">Utuk</div>
                    <div data-testid="hud-score" className="text-base font-bold font-mono-tabular text-amber-300">
                      {targetGame.score}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">Ýok edilen</div>
                    <div data-testid="hud-hits" className="text-base font-bold font-mono-tabular text-white">
                      {targetGame.hits} / {targetGame.targets.length}
                    </div>
                  </div>
                </div>
                {lockedTarget ? (
                  <div className="mt-1.5 pt-1.5 border-t border-slate-700 flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-orange-300 font-medium">{lockedTarget.label}</span>
                    <span className="font-mono-tabular text-teal-300 shrink-0">
                      {lockedTargetDistM.toFixed(1)} m
                    </span>
                  </div>
                ) : (
                  <div className="mt-1.5 pt-1.5 border-t border-slate-700 text-[11px] text-teal-300">
                    Ähli nyşanlar ýok edildi!
                  </div>
                )}
              </div>
            ) : (
              activeMission && (
                <div className="bg-white/95 border border-slate-200 rounded-xl px-3 py-2 max-w-[225px] shadow-sm hidden md:block shrink-0">
                  <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-sky-700 uppercase tracking-wide">
                    <span>Harby Talyp Okuwy</span>
                    <span className="inline-flex items-center gap-0.5 text-teal-700">
                      <Radio className="w-3 h-3" /> ELRS
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-800 mt-0.5 line-clamp-2">
                    {activeMission.objectiveSummary}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600 font-mono-tabular">
                    <span>
                      Nokatlar: {telemetry.completedWaypoints.length} / {activeMission.waypoints.length}
                    </span>
                    {activeMission.requireLandingAtEnd && <span>+ H Gonuş</span>}
                  </div>
                </div>
              )
            )}

            {/* Center Aviation Compass Tape & GNSS Status */}
            <div className="bg-slate-900/90 text-white border border-slate-700 rounded-xl px-3 py-1.5 shadow-sm hidden xl:flex flex-col items-center gap-0.5 min-w-[195px] shrink-0">
              <div className="flex items-center justify-between w-full text-[10px] font-mono-tabular text-sky-300">
                <span className="inline-flex items-center gap-1">
                  <Satellite className="w-3 h-3 text-teal-400" />
                  RTK · 18 SAT
                </span>
                <span data-testid="hud-distance">
                  H: {telemetryExtras.homeDistanceM.toFixed(1)} m
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Navigation className="w-3 h-3 text-teal-400" />
                <span
                  data-testid="hud-heading"
                  className="text-sm font-bold font-mono-tabular tracking-wider"
                >
                  {String(telemetryExtras.headingDeg).padStart(3, '0')}° {telemetryExtras.cardinal}
                </span>
              </div>
              {/* Compass Degree Scale Tape (cleanly spaced ticks) */}
              <svg width="176" height="18" viewBox="-88 0 176 18" aria-hidden="true">
                <line x1="-80" y1="15" x2="80" y2="15" stroke="#475569" strokeWidth="1" />
                {[-30, 0, 30].map((offset) => {
                  const deg = ((telemetryExtras.headingDeg + offset) % 360 + 360) % 360;
                  const xPos = offset * 2.1;
                  return (
                    <g key={offset} transform={`translate(${xPos}, 0)`}>
                      <line
                        x1="0"
                        y1={offset === 0 ? 10 : 12}
                        x2="0"
                        y2="16"
                        stroke={offset === 0 ? '#2dd4bf' : '#94a3b8'}
                        strokeWidth={offset === 0 ? 2 : 1}
                      />
                      <text
                        x="0"
                        y="8"
                        textAnchor="middle"
                        fill={offset === 0 ? '#2dd4bf' : '#cbd5e1'}
                        fontSize="7"
                        fontFamily="monospace"
                      >
                        {String(deg).padStart(3, '0')}°
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Primary Real-Time Flight Telemetry Console */}
            <div className="bg-white/95 border border-slate-200 rounded-xl px-3 py-2 shadow-sm grid grid-cols-3 sm:flex sm:items-center gap-2.5 sm:gap-3.5 w-full md:w-auto shrink-0">
              <div>
                <div className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                  <Compass className="w-3 h-3 text-sky-600" /> Belentlik
                </div>
                <div
                  data-testid="hud-altitude"
                  className="text-sm font-bold text-slate-900 font-mono-tabular leading-tight"
                >
                  {telemetryExtras.altitudeAglM.toFixed(1)} m
                </div>
                <div className="text-[10px] text-slate-500 font-mono-tabular">
                  ASL {Math.round(telemetryExtras.altitudeAslM)} m
                </div>
              </div>

              <div>
                <div className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                  <Gauge className="w-3 h-3 text-sky-600" /> Tizlik
                </div>
                <div
                  data-testid="hud-speed"
                  className="text-sm font-bold text-slate-900 font-mono-tabular leading-tight"
                >
                  {telemetryExtras.groundSpeedMs.toFixed(1)} m/s
                </div>
                <div className="text-[10px] text-slate-500 font-mono-tabular">
                  {telemetryExtras.groundSpeedKmh.toFixed(0)} km/sag · V:{telemetry.vy >= 0 ? '+' : ''}
                  {telemetry.vy.toFixed(1)}
                </div>
              </div>

              {/* Real-Time GPS Coordinates */}
              <div className="col-span-2 sm:col-span-1">
                <div className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-teal-600" /> GPS Koordinatlary
                </div>
                <div
                  data-testid="hud-gps"
                  className="text-[11px] sm:text-xs font-bold text-slate-900 font-mono-tabular leading-tight"
                >
                  <div>{telemetryExtras.latFormatted}</div>
                  <div className="text-slate-600">{telemetryExtras.lonFormatted}</div>
                </div>
              </div>

              {/* Battery Level + Visual Fill Bar + Est. Flight Time */}
              <div className="min-w-[96px]">
                <div className="text-[10px] font-medium text-slate-500 flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1">
                    <Battery className="w-3 h-3 text-teal-600" /> Batareýa
                  </span>
                  <span className="font-mono-tabular text-slate-600">
                    ~{Math.round(telemetryExtras.remainingFlightMin)}m
                  </span>
                </div>
                <div
                  data-testid="hud-battery"
                  className={`text-xs sm:text-sm font-bold font-mono-tabular leading-tight ${
                    telemetry.battery < 25 ? 'text-red-600' : 'text-slate-900'
                  }`}
                >
                  {Math.round(telemetry.battery)}% · {telemetry.voltage.toFixed(1)}V
                </div>
                <div className="mt-1 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${batteryBarColor} transition-all duration-150`}
                    style={{ width: `${Math.max(0, Math.min(100, telemetry.battery))}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="text-[10px] font-medium text-slate-500">Uçuş Wagty</div>
                <div className="text-sm font-bold text-slate-900 font-mono-tabular leading-tight">
                  {formatFlightTimer(telemetry.flightTimeSec)}
                </div>
                <div className="text-[10px] text-slate-500 font-mono-tabular xl:hidden">
                  {String(telemetryExtras.headingDeg).padStart(3, '0')}° {telemetryExtras.cardinal} · H:{telemetryExtras.homeDistanceM.toFixed(0)}m
                </div>
              </div>

              <div className="hidden 2xl:block">
                <div className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                  <Wind className="w-3 h-3 text-slate-500" /> Şemal
                </div>
                <div className="text-xs font-semibold text-slate-800 font-mono-tabular">
                  {settings.weather === 'windy'
                    ? Math.max(settings.windSpeed, 6.5).toFixed(1)
                    : settings.windSpeed.toFixed(1)}{' '}
                  m/s
                </div>
              </div>
            </div>
          </div>

          {/* Center Artificial Horizon + Kamikaze Strike Lock Banner */}
          <div className="flex flex-col items-center justify-center gap-2 relative">
            {isTargetHunt && targetGame.respawnTimerSec > 0 && targetGame.lastHitLabel && (
              <div
                data-testid="explosion-banner"
                className="bg-red-600/95 text-white border border-amber-300 rounded-xl px-4 py-1.5 shadow-lg text-center -mt-6 mb-1"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-amber-200">
                  NYŞAN ÝARYLDY! +{targetGame.lastHitPoints} UTUK
                </div>
                <div className="text-sm font-bold">{targetGame.lastHitLabel}</div>
              </div>
            )}

            <svg
              width="148"
              height="148"
              viewBox="-74 -74 148 148"
              className="opacity-80"
              aria-hidden="true"
            >
              <circle
                cx="0"
                cy="0"
                r="54"
                fill="none"
                stroke={isTargetHunt && autoChaseActive ? '#ef4444' : '#0284c7'}
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              {/* Top bank reference triangle */}
              <polygon
                points="0,-52 -4,-59 4,-59"
                fill={isTargetHunt && autoChaseActive ? '#ef4444' : '#0d9488'}
              />
              <g
                transform={`rotate(${rollDeg}) translate(0, ${Math.max(
                  -26,
                  Math.min(26, pitchDeg * 0.9)
                )})`}
              >
                {/* +10 deg pitch bar */}
                <line x1="-18" y1="-14" x2="-6" y2="-14" stroke="#38bdf8" strokeWidth="1.2" />
                <line x1="6" y1="-14" x2="18" y2="-14" stroke="#38bdf8" strokeWidth="1.2" />
                {/* 0 deg artificial horizon wings */}
                <line x1="-34" y1="0" x2="-10" y2="0" stroke="#0284c7" strokeWidth="2.2" />
                <line x1="10" y1="0" x2="34" y2="0" stroke="#0284c7" strokeWidth="2.2" />
                <line x1="-10" y1="0" x2="-10" y2="5" stroke="#0284c7" strokeWidth="1.8" />
                <line x1="10" y1="0" x2="10" y2="5" stroke="#0284c7" strokeWidth="1.8" />
                {/* -10 deg pitch bar (dashed) */}
                <line
                  x1="-18"
                  y1="14"
                  x2="-6"
                  y2="14"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
                <line
                  x1="6"
                  y1="14"
                  x2="18"
                  y2="14"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
              </g>
              {/* Target Lock Corner Brackets in Target Hunt mode */}
              {isTargetHunt && lockedTarget && (
                <>
                  <path d="M-24,-14 L-24,-24 L-14,-24" fill="none" stroke="#ef4444" strokeWidth="2" />
                  <path d="M14,-24 L24,-24 L24,-14" fill="none" stroke="#ef4444" strokeWidth="2" />
                  <path d="M-24,14 L-24,24 L-14,24" fill="none" stroke="#ef4444" strokeWidth="2" />
                  <path d="M14,24 L24,24 L24,14" fill="none" stroke="#ef4444" strokeWidth="2" />
                </>
              )}
              {/* Fixed boresight */}
              <circle
                cx="0"
                cy="0"
                r="2.8"
                fill={isTargetHunt && lockedTarget ? '#ef4444' : '#0d9488'}
              />
            </svg>

            {isTargetHunt && lockedTarget && targetGame.respawnTimerSec === 0 && (
              <div className="bg-slate-900/85 text-white text-[11px] font-mono-tabular px-2.5 py-0.5 rounded-md border border-red-500/60">
                {autoChaseActive ? 'AWTO-KOWALA: ' : 'NYŞAN: '}
                {lockedTarget.label} · {lockedTargetDistM.toFixed(1)} m
              </div>
            )}
          </div>

          {/* Bottom Controls Bar + Live City Minimap + On-Screen Flight Pad */}
          <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-3">
            <div className="hidden sm:flex flex-col items-start gap-2">
              <CityMinimap
                environment={settings.environment}
                cityModel={settings.cityModel}
                customCitySpatial={activeCitySpatial}
                telemetry={telemetry}
                mission={activeMission}
                targets={isTargetHunt ? targetGame.targets : []}
                lockedTargetId={isTargetHunt ? lockedTarget?.id ?? null : null}
              />
              <div className="bg-white/95 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-600 shadow-sm">
                <span className="font-semibold text-slate-900">Dolandyryş:</span>{' '}
                W/S/A/D (Hereket) · Space/Shift (Gal/Düş) · Q/E (Öwür){' '}
                {isTargetHunt ? '· T (Kowala) · Tab (Nyşan çalyş)' : '· C (Kamera) · P (Duruz)'}
              </div>
            </div>

            {/* Interactive Touch / Mouse Flight Buttons + Target Switch */}
            <div className="pointer-events-auto bg-white/95 border border-slate-200 rounded-xl p-2 shadow-sm flex items-center gap-1.5 sm:gap-2">
              {isTargetHunt && (
                <button
                  type="button"
                  onClick={handleCycleTarget}
                  className="px-2.5 py-1.5 rounded bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-semibold"
                >
                  Nyşan Çalyş
                </button>
              )}
              <button
                type="button"
                onMouseDown={() => setHoldControl('throttleInput', 1)}
                onMouseUp={() => setHoldControl('throttleInput', 0)}
                onMouseLeave={() => setHoldControl('throttleInput', 0)}
                onTouchStart={() => setHoldControl('throttleInput', 1)}
                onTouchEnd={() => setHoldControl('throttleInput', 0)}
                className="px-2.5 py-1.5 rounded bg-sky-600 text-white text-xs font-semibold active:bg-sky-700"
              >
                Gal ↑
              </button>
              <button
                type="button"
                onMouseDown={() => setHoldControl('throttleInput', -1)}
                onMouseUp={() => setHoldControl('throttleInput', 0)}
                onMouseLeave={() => setHoldControl('throttleInput', 0)}
                onTouchStart={() => setHoldControl('throttleInput', -1)}
                onTouchEnd={() => setHoldControl('throttleInput', 0)}
                className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
              >
                Düş ↓
              </button>
              <button
                type="button"
                onMouseDown={() => setHoldControl('pitchInput', 1)}
                onMouseUp={() => setHoldControl('pitchInput', 0)}
                onMouseLeave={() => setHoldControl('pitchInput', 0)}
                onTouchStart={() => setHoldControl('pitchInput', 1)}
                onTouchEnd={() => setHoldControl('pitchInput', 0)}
                className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
              >
                Öňe
              </button>
              <button
                type="button"
                onMouseDown={() => setHoldControl('yawInput', -1)}
                onMouseUp={() => setHoldControl('yawInput', 0)}
                onMouseLeave={() => setHoldControl('yawInput', 0)}
                onTouchStart={() => setHoldControl('yawInput', -1)}
                onTouchEnd={() => setHoldControl('yawInput', 0)}
                className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
              >
                ↺ Çep
              </button>
              <button
                type="button"
                onMouseDown={() => setHoldControl('yawInput', 1)}
                onMouseUp={() => setHoldControl('yawInput', 0)}
                onMouseLeave={() => setHoldControl('yawInput', 0)}
                onTouchStart={() => setHoldControl('yawInput', 1)}
                onTouchEnd={() => setHoldControl('yawInput', 0)}
                className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
              >
                Sag ↻
              </button>
            </div>
          </div>
        </div>

        {/* Simulation Settings Drawer */}
        {showSettings && (
          <div className="absolute top-3 right-3 z-30 w-80 max-h-[calc(100%-1.5rem)] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-display font-bold text-sm text-slate-900">
                Simulyator Sazlamalary
              </h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Ýap
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Dron 3D Modeli (.glb)
                </label>
                <select
                  data-testid="drone-model-select"
                  value={settings.droneModel ?? 'cadet-fpv-glb'}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      droneModel: e.target.value as DroneModelPreset,
                    }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="cadet-fpv-glb">Harby Talyp 7&quot; FPV (.glb)</option>
                  <option value="dji-mavic">DJI Mavic 3 (Prosedural)</option>
                  {settings.customGlbUrl && (
                    <option value="custom-glb">
                      Ýüklenen: {settings.customGlbName ?? 'Model.glb'}
                    </option>
                  )}
                </select>
                <label className="mt-2 flex items-center justify-center gap-1.5 w-full px-2.5 py-1.5 rounded-lg border border-dashed border-sky-300 bg-sky-50/70 hover:bg-sky-50 text-sky-800 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Dron .glb faýl ýükle</span>
                  <input
                    data-testid="drone-glb-upload"
                    type="file"
                    accept=".glb,.GLB"
                    onChange={handleGlbFileChange}
                    className="sr-only"
                  />
                </label>
                {settings.droneModel === 'custom-glb' && (
                  <p
                    data-testid="drone-glb-status"
                    className={`mt-1 text-[10px] font-semibold ${
                      droneGlbStatus === 'error'
                        ? 'text-red-600'
                        : droneGlbStatus === 'loading'
                        ? 'text-sky-600'
                        : 'text-teal-700'
                    }`}
                  >
                    {droneGlbStatus === 'error'
                      ? 'Faýl okalmady (.glb görnüşini barlaň).'
                      : droneGlbStatus === 'loading'
                      ? 'Dron modeli ýüklenýär...'
                      : `Taýýar: ${settings.customGlbName ?? 'Model.glb'}`}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tank Nyşan 3D Modeli (.glb)
                </label>
                <select
                  data-testid="tank-model-select"
                  value={settings.tankModel ?? 'procedural'}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      tankModel: e.target.value as TankModelPreset,
                    }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="procedural">Standart 3D Tank (T-72)</option>
                  {settings.customTankGlbUrl && (
                    <option value="custom-glb">
                      Ýüklenen: {settings.customTankGlbName ?? 'Tank.glb'}
                    </option>
                  )}
                </select>
                <label className="mt-2 flex items-center justify-center gap-1.5 w-full px-2.5 py-1.5 rounded-lg border border-dashed border-orange-300 bg-orange-50/70 hover:bg-orange-50 text-orange-800 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Tank .glb faýl ýükle</span>
                  <input
                    data-testid="tank-glb-upload"
                    type="file"
                    accept=".glb,.GLB"
                    onChange={handleTankGlbFileChange}
                    className="sr-only"
                  />
                </label>
                {settings.tankModel === 'custom-glb' && (
                  <p
                    data-testid="tank-glb-status"
                    className={`mt-1 text-[10px] font-semibold ${
                      tankGlbStatus === 'error'
                        ? 'text-red-600'
                        : tankGlbStatus === 'loading'
                        ? 'text-orange-600'
                        : 'text-teal-700'
                    }`}
                  >
                    {tankGlbStatus === 'error'
                      ? 'Tank .glb faýly okalmady.'
                      : tankGlbStatus === 'loading'
                      ? 'Tank modeli ýüklenýär...'
                      : `Taýýar: ${settings.customTankGlbName ?? 'Tank.glb'}`}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Söweş Maşyny (Brone-awto) (.glb)
                </label>
                <select
                  data-testid="vehicle-model-select"
                  value={settings.vehicleModel ?? 'procedural'}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      vehicleModel: e.target.value as VehicleModelPreset,
                    }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="procedural">Standart Brone-awto (Prosedural)</option>
                  {settings.customVehicleGlbUrl && (
                    <option value="custom-glb">
                      Ýüklenen: {settings.customVehicleGlbName ?? 'Masyn.glb'}
                    </option>
                  )}
                </select>
                <label className="mt-2 flex items-center justify-center gap-1.5 w-full px-2.5 py-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 hover:bg-amber-50 text-amber-900 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Söweş maşyny .glb ýükle</span>
                  <input
                    data-testid="vehicle-glb-upload"
                    type="file"
                    accept=".glb,.GLB"
                    onChange={handleVehicleGlbFileChange}
                    className="sr-only"
                  />
                </label>
                {settings.vehicleModel === 'custom-glb' && (
                  <p
                    data-testid="vehicle-glb-status"
                    className={`mt-1 text-[10px] font-semibold ${
                      vehicleGlbStatus === 'error'
                        ? 'text-red-600'
                        : vehicleGlbStatus === 'loading'
                        ? 'text-amber-700'
                        : 'text-teal-700'
                    }`}
                  >
                    {vehicleGlbStatus === 'error'
                      ? 'Söweş maşyny .glb faýly okalmady.'
                      : vehicleGlbStatus === 'loading'
                      ? 'Söweş maşyny modeli ýüklenýär...'
                      : `Taýýar: ${settings.customVehicleGlbName ?? 'Masyn.glb'}`}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Şäher Görnüşi / 3D Modeli (.glb)
                </label>
                <select
                  data-testid="city-model-select"
                  value={settings.cityModel ?? 'modern-metropolis'}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      environment: 'urban-inspection',
                      cityModel: e.target.value as CityModelPreset,
                    }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="modern-metropolis">Standart Häzirki Zaman Şäher</option>
                  <option value="tactical-outpost">Harby Şäherçe (Bazasy)</option>
                  <option value="night-cyber">Gijeki Şäher (Yşykly)</option>
                  {settings.customCityGlbUrl && (
                    <option value="custom-glb">
                      Ýüklenen: {settings.customCityGlbName ?? 'Saher.glb'}
                    </option>
                  )}
                </select>
                <label className="mt-2 flex items-center justify-center gap-1.5 w-full px-2.5 py-1.5 rounded-lg border border-dashed border-indigo-300 bg-indigo-50/70 hover:bg-indigo-50 text-indigo-900 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Şäher .glb faýl ýükle</span>
                  <input
                    data-testid="city-glb-upload"
                    type="file"
                    accept=".glb,.GLB"
                    onChange={handleCityGlbFileChange}
                    className="sr-only"
                  />
                </label>
                {settings.cityModel === 'custom-glb' && (
                  <p
                    data-testid="city-glb-status"
                    className={`mt-1 text-[10px] font-semibold ${
                      cityGlbStatus === 'error'
                        ? 'text-red-600'
                        : cityGlbStatus === 'loading'
                        ? 'text-indigo-700'
                        : 'text-teal-700'
                    }`}
                  >
                    {cityGlbStatus === 'error'
                      ? 'Şäher .glb faýly okalmady.'
                      : cityGlbStatus === 'loading'
                      ? 'Şäher 3D modeli ýüklenýär...'
                      : `Taýýar: ${settings.customCityGlbName ?? 'Saher.glb'}`}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Duran Awtoulaglar (.glb)
                </label>
                <select
                  data-testid="parked-car-model-select"
                  value={settings.parkedCarModel ?? 'procedural'}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      environment: 'urban-inspection',
                      parkedCarModel: e.target.value as ParkedCarModelPreset,
                    }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="procedural">Standart Garyşyk (Sedan / SUV)</option>
                  <option value="sedan">Sport Sedan</option>
                  <option value="suv">Taktiki SUV</option>
                  {settings.customParkedCarGlbUrl && (
                    <option value="custom-glb">
                      Ýüklenen: {settings.customParkedCarGlbName ?? 'Awtoulag.glb'}
                    </option>
                  )}
                </select>
                <label className="mt-2 flex items-center justify-center gap-1.5 w-full px-2.5 py-1.5 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-900 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Duran awtoulag .glb ýükle</span>
                  <input
                    data-testid="parked-car-glb-upload"
                    type="file"
                    accept=".glb,.GLB"
                    onChange={handleParkedCarGlbFileChange}
                    className="sr-only"
                  />
                </label>
                {settings.parkedCarModel === 'custom-glb' && (
                  <p
                    data-testid="parked-car-glb-status"
                    className={`mt-1 text-[10px] font-semibold ${
                      parkedCarGlbStatus === 'error'
                        ? 'text-red-600'
                        : parkedCarGlbStatus === 'loading'
                        ? 'text-emerald-700'
                        : 'text-teal-700'
                    }`}
                  >
                    {parkedCarGlbStatus === 'error'
                      ? 'Duran awtoulag .glb faýly okalmady.'
                      : parkedCarGlbStatus === 'loading'
                      ? 'Awtoulag modeli ýüklenýär...'
                      : `Taýýar: ${settings.customParkedCarGlbName ?? 'Awtoulag.glb'}`}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Gurşaw</label>
                <select
                  value={settings.environment}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, environment: e.target.value as EnvironmentPreset }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="urban-inspection">Şäher kartasy</option>
                  <option value="training-field">Öwreniş meýdançasy</option>
                  <option value="mountain-valley">Daglyk jülge</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Howa şertleri</label>
                <select
                  value={settings.weather}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, weather: e.target.value as WeatherCondition }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="clear">Açyk asman</option>
                  <option value="fog">Dumanly</option>
                  <option value="windy">Güýçli şemal</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Uçuş režimi</label>
                <select
                  value={settings.assistMode}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, assistMode: e.target.value as FlightAssistMode }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                >
                  <option value="training">Öwreniş (Awto-hover)</option>
                  <option value="stabilized">Durnukly (Stabilized)</option>
                  <option value="acro">Sport (Tiz manýewr)</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-700 mb-1">
                  <span>Şemal tizligi</span>
                  <span className="font-mono-tabular">{settings.windSpeed.toFixed(1)} m/s</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="0.5"
                  value={settings.windSpeed}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, windSpeed: Number(e.target.value) }))
                  }
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-700 mb-1">
                  <span>Dolandyryş duýgurlygy</span>
                  <span className="font-mono-tabular">{settings.sensitivity.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={settings.sensitivity}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, sensitivity: Number(e.target.value) }))
                  }
                  className="w-full accent-sky-600"
                />
              </div>
            </div>
          </div>
        )}

        {/* Pause / Crash / Mission Complete Modals */}
        {paused && !telemetry.crashed && !telemetry.missionCompleted && !(isTargetHunt && targetGame.waveCleared) && (
          <div className="absolute inset-0 z-30 bg-slate-900/35 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4 text-center">
              <h2 className="font-display font-bold text-xl text-slate-900">Uçuş Duruzylan</h2>
              <div className="grid grid-cols-2 gap-3 text-left bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Iň ýokary belentlik</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-tabular">
                    {telemetry.maxAltitudeM.toFixed(1)} m
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Geçilen aralyk</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-tabular">
                    {telemetry.distanceFlownM.toFixed(0)} m
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="flex-1 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
                >
                  Dowam et
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold"
                >
                  Täzeden başla
                </button>
              </div>
            </div>
          </div>
        )}

        {telemetry.crashed && (
          <div className="absolute inset-0 z-30 bg-slate-900/40 flex items-center justify-center p-4">
            <div className="bg-white border border-red-200 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4 text-center">
              <div className="mx-auto w-11 h-11 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                <TriangleAlert className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl text-slate-900">Çaknyşma Hasaba Alyndy</h2>
                <p className="text-sm text-slate-600 mt-1">
                  {telemetry.crashReason ?? 'Apparat päsgelçilige ýa-da ýere uruldy.'}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-xs">
                <div>
                  <div className="text-slate-500">Wagt</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {formatFlightTimer(telemetry.flightTimeSec)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Aralyk</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {telemetry.distanceFlownM.toFixed(0)} m
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Max tizlik</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {telemetry.maxSpeedMs.toFixed(1)} m/s
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
              >
                Täzeden Uçuşy Başla
              </button>
            </div>
          </div>
        )}

        {isTargetHunt && targetGame.waveCleared && !telemetry.crashed && (
          <div className="absolute inset-0 z-30 bg-slate-900/45 flex items-center justify-center p-4">
            <div className="bg-white border border-orange-200 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl text-slate-900">
                  Tolkun #{targetGame.wave} Ýok Edildi!
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Ähli hereketli tanklar we brone-awto nyşanlar üstünlikli uruldy.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-xs">
                <div>
                  <div className="text-slate-500">Utuk</div>
                  <div className="font-bold text-orange-600 font-mono-tabular">
                    {targetGame.score}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Nyşan</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {targetGame.hits} / {targetGame.targets.length}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Dron sany</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {targetGame.dronesUsed}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleNextWave}
                  className="flex-1 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold"
                >
                  Indiki Tolkun (#{targetGame.wave + 1})
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold"
                >
                  Täzeden
                </button>
              </div>
            </div>
          </div>
        )}

        {!isTargetHunt && telemetry.missionCompleted && !telemetry.crashed && (
          <div className="absolute inset-0 z-30 bg-slate-900/35 flex items-center justify-center p-4">
            <div className="bg-white border border-teal-200 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4 text-center">
              <div className="mx-auto w-11 h-11 rounded-full bg-teal-50 flex items-center justify-center text-teal-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl text-slate-900">Missiýa Üstünlikli Tamamlandy</h2>
                <p className="text-sm text-slate-600 mt-1">{activeMission?.title}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-xs">
                <div>
                  <div className="text-slate-500">Uçuş wagty</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {formatFlightTimer(telemetry.flightTimeSec)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Max belentlik</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {telemetry.maxAltitudeM.toFixed(1)} m
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Galan batareýa</div>
                  <div className="font-bold text-slate-900 font-mono-tabular">
                    {Math.round(telemetry.battery)}%
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
              >
                Ýene bir gezek uç
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
