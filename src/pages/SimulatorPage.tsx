import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Battery,
  Camera,
  CheckCircle2,
  Compass,
  Gauge,
  MapPin,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Satellite,
  Sliders,
  TriangleAlert,
  Wind,
} from 'lucide-react';
import { SimulatorCanvas } from '../components/three/SimulatorCanvas';
import { CityMinimap } from '../components/CityMinimap';
import {
  computeFlightTelemetryExtras,
  createInitialDroneState,
} from '../sim/physics';
import { formatFlightTimer } from '../utils/filtering';
import type {
  CameraMode,
  DroneState,
  EnvironmentPreset,
  FlightAssistMode,
  MissionConfig,
  SimControlInput,
  SimSettings,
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
    windSpeed: activeMission?.windSpeed ?? 1.5,
    windDirectionDeg: 45,
    weather: activeMission?.weather ?? 'clear',
    environment: activeMission?.environment ?? 'urban-inspection',
    assistMode: activeMission?.assistMode ?? 'training',
    sensitivity: 1.0,
    batteryDrainRate: 1.0,
  }));

  const [cameraMode, setCameraMode] = useState<CameraMode>('third-person');
  const [paused, setPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [telemetry, setTelemetry] = useState<DroneState>(() => createInitialDroneState());
  const [gamepadConnected, setGamepadConnected] = useState(false);

  const [touchInput, setTouchInput] = useState<SimControlInput>({
    pitchInput: 0,
    rollInput: 0,
    yawInput: 0,
    throttleInput: 0,
  });

  const recordedThisRunRef = useRef(false);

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
      }));
    }
    recordedThisRunRef.current = false;
    setPaused(false);
    setResetToken((t) => t + 1);
  };

  useEffect(() => {
    if (initialMissionId && initialMissionId !== selectedMissionId) {
      handleSelectMission(initialMissionId);
    }
  }, [initialMissionId]);

  // Global simulator hotkeys (P/Esc pause, C camera, R restart)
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
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
    setPaused(false);
    setTelemetry(createInitialDroneState());
    setResetToken((t) => t + 1);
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

  const telemetryExtras = useMemo(
    () => computeFlightTelemetryExtras(telemetry, settings.environment),
    [telemetry, settings.environment]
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

  const simStatus = telemetry.crashed
    ? 'crashed'
    : telemetry.missionCompleted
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

          <span className="text-xs text-slate-500 hidden 2xl:inline">
            {settings.assistMode === 'training'
              ? 'DJI Öwreniş režimi (Awto-stabil)'
              : settings.assistMode === 'stabilized'
              ? 'Durnukly režim'
              : 'Sport režim'}
            {gamepadConnected ? ' · Gamepad bagly' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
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
          externalTouchInput={touchInput}
          onTelemetryUpdate={setTelemetry}
          onMissionComplete={handleMissionComplete}
          onCrash={handleCrash}
        />

        {/* Flight HUD Overlay (No backdrop-blur over WebGL!) */}
        <div className="pointer-events-none absolute inset-0 p-3 sm:p-4 flex flex-col justify-between z-10">
          {/* Top HUD Row */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
            {/* Mission Progress */}
            {activeMission && (
              <div className="bg-white/95 border border-slate-200 rounded-xl px-3 py-2 max-w-[215px] shadow-sm hidden md:block shrink-0">
                <div className="text-[10px] font-semibold text-sky-700 uppercase tracking-wide">
                  Missiýa Maksatnamasy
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

          {/* Center Artificial Horizon (FPV Pitch Ladder & Roll Gauge) */}
          <div className="flex items-center justify-center">
            <svg
              width="148"
              height="148"
              viewBox="-74 -74 148 148"
              className="opacity-75"
              aria-hidden="true"
            >
              <circle
                cx="0"
                cy="0"
                r="54"
                fill="none"
                stroke="#0284c7"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              {/* Top bank reference triangle */}
              <polygon points="0,-52 -4,-59 4,-59" fill="#0d9488" />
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
              {/* Fixed boresight */}
              <circle cx="0" cy="0" r="2.6" fill="#0d9488" />
            </svg>
          </div>

          {/* Bottom Controls Bar + Live City Minimap + On-Screen Flight Pad */}
          <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-3">
            <div className="hidden sm:flex flex-col items-start gap-2">
              <CityMinimap
                environment={settings.environment}
                telemetry={telemetry}
                mission={activeMission}
              />
              <div className="bg-white/95 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-600 shadow-sm">
                <span className="font-semibold text-slate-900">Dolandyryş:</span>{' '}
                W/S/A/D (Hereket) · Space/Shift (Gal/Düş) · Q/E (Öwür) · C (Kamera) · P (Duruz)
              </div>
            </div>

            {/* Interactive Touch / Mouse Flight Buttons */}
            <div className="pointer-events-auto bg-white/95 border border-slate-200 rounded-xl p-2 shadow-sm flex items-center gap-2">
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
          <div className="absolute top-3 right-3 z-30 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-5 space-y-4">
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
        {paused && !telemetry.crashed && !telemetry.missionCompleted && (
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

        {telemetry.missionCompleted && !telemetry.crashed && (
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
