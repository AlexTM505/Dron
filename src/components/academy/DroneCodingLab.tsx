import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Download,
  Eye,
  ListChecks,
  Play,
  RotateCcw,
  Search,
  Square,
  Terminal,
} from 'lucide-react';
import {
  CODING_ENGINEERING_GUIDES,
  DRONE_API_DOCS,
  type ApiCategory,
} from '../../data/droneCodingDocs';
import {
  compileDroneProgram,
  DRONE_CODE_CHALLENGES,
  sampleCodeFlightState,
} from '../../sim/droneCodeEngine';
import {
  DroneCodeSimCanvas,
  type CodeSimCameraView,
} from '../three/DroneCodeSimCanvas';

interface DroneCodingLabProps {
  completedChallengeIds: string[];
  onCompleteChallenge: (challengeId: string) => void;
}

type InspectorTab = 'console' | 'flight-plan' | 'api-docs' | 'engineering';

const API_SNIPPETS: { label: string; snippet: string; desc: string }[] = [
  { label: 'arm()', snippet: 'arm()', desc: 'Motorlary taýýarlamak' },
  { label: 'takeoff(5)', snippet: 'takeoff(5)', desc: '5 m belentlige galmak' },
  { label: 'forward(10)', snippet: 'forward(10)', desc: '10 m öňe uçmak' },
  { label: 'rotate(90)', snippet: 'rotate(90)', desc: '90° saga öwrülmek' },
  { label: 'circle(8, 360)', snippet: 'circle(8, 360, 5)', desc: 'Orbital aýlaw uçuşy' },
  { label: 'set_gimbal(-45)', snippet: 'set_gimbal(-45)', desc: 'Gimbal kamera burçy' },
  {
    label: 'for aýlawy',
    snippet: 'for i in range(4):\n  forward(10)\n  rotate(90)',
    desc: '4 gezek gaýtalama',
  },
  {
    label: 'if / else',
    snippet: 'if k % 2 == 0:\n  scan("Nokat")',
    desc: 'Şertli buýruk',
  },
  { label: 'goto(12, 6, -12)', snippet: 'goto(12, 6, -12)', desc: '3D nokada uçmak' },
  { label: 'scan("Bina")', snippet: 'scan("Bina")', desc: 'LiDAR/Kamera skan' },
  { label: 'rth()', snippet: 'rth()', desc: 'Başlangyja gaýtmak' },
  { label: 'land()', snippet: 'land()', desc: 'Ýumşak gonuş' },
  { label: 'disarm()', snippet: 'disarm()', desc: 'Motorlary öçürmek' },
];

const API_CATEGORIES: ('Ählisi' | ApiCategory)[] = [
  'Ählisi',
  'Dolandyryş we Howpsuzlyk',
  'Hereket we Traýektoriýa',
  'Sensorlar we Gimbal',
  'Telemetriýa we Logika',
];

export function DroneCodingLab({
  completedChallengeIds,
  onCompleteChallenge,
}: DroneCodingLabProps) {
  const [challengeId, setChallengeId] = useState<string>(DRONE_CODE_CHALLENGES[0].id);
  const activeChallenge = useMemo(
    () =>
      DRONE_CODE_CHALLENGES.find((c) => c.id === challengeId) ??
      DRONE_CODE_CHALLENGES[0],
    [challengeId]
  );

  const [codeByChallenge, setCodeByChallenge] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const ch of DRONE_CODE_CHALLENGES) {
      initial[ch.id] = ch.starterCode;
    }
    return initial;
  });

  const code = codeByChallenge[activeChallenge.id] ?? activeChallenge.starterCode;
  const setCode = (next: string) => {
    setCodeByChallenge((prev) => ({ ...prev, [activeChallenge.id]: next }));
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 4>(1);
  const [cameraView, setCameraView] = useState<CodeSimCameraView>('orbit');
  const [showPlannedPath, setShowPlannedPath] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [hasExecutedOnce, setHasExecutedOnce] = useState(false);

  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('console');
  const [apiSearch, setApiSearch] = useState('');
  const [apiCategory, setApiCategory] = useState<'Ählisi' | ApiCategory>('Ählisi');
  const [cursorPos, setCursorPos] = useState<{ line: number; col: number }>({ line: 1, col: 1 });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastFrameTsRef = useRef<number>(0);

  const compiled = useMemo(() => compileDroneProgram(code), [code]);
  const evaluation = useMemo(
    () => activeChallenge.check(compiled),
    [activeChallenge, compiled]
  );
  const frame = useMemo(
    () => sampleCodeFlightState(compiled, elapsedSec),
    [compiled, elapsedSec]
  );

  const errorLines = useMemo(
    () => new Set(compiled.errors.map((e) => e.line)),
    [compiled.errors]
  );

  const filteredApis = useMemo(() => {
    const q = apiSearch.trim().toLowerCase();
    return DRONE_API_DOCS.filter((doc) => {
      if (apiCategory !== 'Ählisi' && doc.category !== apiCategory) return false;
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.signature.toLowerCase().includes(q) ||
        doc.shortDesc.toLowerCase().includes(q) ||
        doc.mavsdkEquivalent.toLowerCase().includes(q)
      );
    });
  }, [apiSearch, apiCategory]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || !compiled.ok) return;
    lastFrameTsRef.current = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTsRef.current) / 1000));
      lastFrameTsRef.current = now;
      setElapsedSec((prev) => Math.min(compiled.totalDurationSec, prev + dt * playbackSpeed));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, compiled.ok, compiled.totalDurationSec, playbackSpeed]);

  useEffect(() => {
    if (!isPlaying || !compiled.ok) return;
    if (elapsedSec >= compiled.totalDurationSec) {
      setIsPlaying(false);
      if (evaluation.passed) {
        onCompleteChallenge(activeChallenge.id);
      }
    }
  }, [
    isPlaying,
    elapsedSec,
    compiled.ok,
    compiled.totalDurationSec,
    evaluation.passed,
    onCompleteChallenge,
    activeChallenge.id,
  ]);

  const updateCursorStats = () => {
    const el = textareaRef.current;
    if (!el) return;
    const pos = el.selectionStart ?? 0;
    const before = code.slice(0, pos);
    const lines = before.split('\n');
    setCursorPos({ line: lines.length, col: (lines[lines.length - 1]?.length ?? 0) + 1 });
  };

  const handleRunCode = () => {
    setHasExecutedOnce(true);
    if (!compiled.ok) {
      setIsPlaying(false);
      return;
    }
    if (elapsedSec >= compiled.totalDurationSec) {
      setElapsedSec(0);
    }
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setElapsedSec(0);
  };

  const handleStepDelta = (dir: -1 | 1) => {
    if (!compiled.ok || compiled.steps.length === 0) return;
    setIsPlaying(false);
    setHasExecutedOnce(true);
    const curIdx =
      frame.activeStepIndex ?? (elapsedSec >= compiled.totalDurationSec ? compiled.steps.length : 0);
    const targetIdx = Math.max(0, Math.min(compiled.steps.length - 1, curIdx + dir));
    if (dir > 0 && curIdx >= compiled.steps.length - 1) {
      setElapsedSec(compiled.totalDurationSec);
    } else {
      const targetStep = compiled.steps[targetIdx];
      setElapsedSec(Number((targetStep.startSec + targetStep.durationSec * 0.55).toFixed(2)));
    }
  };

  const handleInsertSnippet = (snippet: string) => {
    setIsPlaying(false);
    setElapsedSec(0);
    const el = textareaRef.current;
    if (el && document.activeElement === el) {
      const start = el.selectionStart ?? code.length;
      const end = el.selectionEnd ?? code.length;
      const prefix = start > 0 && code[start - 1] !== '\n' ? '\n' : '';
      const suffix = code[end] && code[end] !== '\n' ? '\n' : '';
      const next = `${code.slice(0, start)}${prefix}${snippet}${suffix}${code.slice(end)}`;
      setCode(next);
      return;
    }
    const trimmedEnd = code.endsWith('\n') || code.length === 0 ? code : `${code}\n`;
    setCode(`${trimmedEnd}${snippet}\n`);
  };

  const handleEditorKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${code.slice(0, start)}  ${code.slice(end)}`;
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
        updateCursorStats();
      });
    }
  };

  const handleDownloadPython = () => {
    const header = `# ${activeChallenge.title}\n# DroneScript / Python UUA Awtonom Uçuş Kody\n\n`;
    const blob = new Blob([header + code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeChallenge.id}.py`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const lineCount = Math.max(12, code.split(/\r?\n/).length);
  const variableEntries = Object.entries(compiled.variablesSnapshot);

  return (
    <div className="space-y-4">
      {/* Challenge Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">
              Awtonom Dron Programmirleme Laboratoriýasy
            </h2>
            <p className="text-xs text-slate-500">
              Python görnüşli DroneScript IDE · 3D traýektoriýa öňünden görüş · MAVSDK deňeşdirmesi we inženerçilik gollanmasy
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-600 font-mono-tabular">
              Tamamlanan: {completedChallengeIds.length} / {DRONE_CODE_CHALLENGES.length}
            </span>
            <button
              type="button"
              onClick={handleDownloadPython}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" /> .py Ýükle
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DRONE_CODE_CHALLENGES.map((ch) => {
            const active = ch.id === activeChallenge.id;
            const done = completedChallengeIds.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setElapsedSec(0);
                  setHasExecutedOnce(false);
                  setChallengeId(ch.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : done
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{ch.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Zone Split IDE + 3D Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Zone: Code Editor, Snippets, Diagnostics & Scrubber */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-emerald-700">
                {activeChallenge.difficulty} · {activeChallenge.category} · ~{activeChallenge.estimatedSec} s
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setElapsedSec(0);
                    setCode(activeChallenge.starterCode);
                  }}
                  className="font-semibold text-slate-500 hover:text-slate-800"
                >
                  Başlangyç Kod
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setElapsedSec(0);
                    setCode(activeChallenge.solutionCode);
                  }}
                  className="font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Nusga Kody Goý
                </button>
              </div>
            </div>
            <h3 className="font-display font-bold text-base text-slate-900">
              {activeChallenge.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {activeChallenge.description}
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-700">
              <span className="font-semibold text-slate-900">Inženerçilik ünsi:</span>{' '}
              {activeChallenge.engineeringFocus}
            </div>
          </div>

          {/* Quick API Insertion Strip */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500">
              Çalt Buýruk Goşmak (Basyň)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {API_SNIPPETS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  title={item.desc}
                  onClick={() => handleInsertSnippet(item.snippet)}
                  className="px-2 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 text-[11px] font-mono text-slate-700 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Code Editor Surface */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden flex flex-col flex-1 min-h-[290px]">
            <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-mono min-w-0">
                <Code2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">{activeChallenge.id}.py</span>
              </span>
              <div className="flex items-center gap-2.5 text-[11px] font-mono-tabular text-slate-400 shrink-0 whitespace-nowrap">
                {frame.activeLine !== null && (
                  <span className="text-emerald-300 font-semibold">
                    Setir: {frame.activeLine}
                  </span>
                )}
                <span>
                  {cursorPos.line}:{cursorPos.col}
                </span>
              </div>
            </div>

            <div className="relative flex flex-1 overflow-auto font-mono text-xs leading-6">
              {/* Line Numbers Gutter */}
              <div
                aria-hidden="true"
                className="py-3 px-2 bg-slate-900/60 text-slate-500 select-none text-right border-r border-slate-800/80 min-w-[2.5rem]"
              >
                {Array.from({ length: lineCount }, (_, idx) => {
                  const ln = idx + 1;
                  const isActive = frame.activeLine === ln;
                  const hasErr = errorLines.has(ln);
                  return (
                    <div
                      key={ln}
                      className={`px-1 rounded ${
                        hasErr
                          ? 'bg-red-500/25 text-red-300 font-bold'
                          : isActive
                          ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                          : 'text-slate-500'
                      }`}
                    >
                      {ln}
                    </div>
                  );
                })}
              </div>

              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => {
                  setIsPlaying(false);
                  setElapsedSec(0);
                  setCode(e.target.value);
                  updateCursorStats();
                }}
                onKeyDown={handleEditorKeyDown}
                onClick={updateCursorStats}
                onKeyUp={updateCursorStats}
                spellCheck={false}
                aria-label="Dron uçuş kody redaktory"
                className="flex-1 w-full bg-transparent text-slate-100 p-3 focus:outline-none resize-none leading-6 font-mono"
              />
            </div>

            <div className="px-3 py-1.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-400">
              <span>
                {compiled.ok
                  ? `Kompýutirlenen: ${compiled.steps.length} buýruk · ${compiled.totalDurationSec} s`
                  : `${compiled.errors.length} ýalňyşlyk tapyldy`}
              </span>
              <span>Tab = 2 boşluk · # teswir</span>
            </div>
          </div>

          {/* Compile Errors / Diagnostics */}
          {!compiled.ok && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-900 space-y-1.5"
            >
              <div className="font-semibold inline-flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-red-600" /> Sintaksis / Logika Ýalňyşlygy
              </div>
              {compiled.errors.slice(0, 3).map((err, i) => (
                <div key={i} className="space-y-0.5">
                  <div className="font-mono-tabular font-semibold">
                    Setir {err.line}: {err.message}
                  </div>
                  {err.hint && (
                    <div className="text-[11px] text-red-700">Maslahat: {err.hint}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Playback Scrubber */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-600">
              <span>Wagt çyzgysy (Timeline Scrubber)</span>
              <span>
                {elapsedSec.toFixed(1)}s / {compiled.totalDurationSec.toFixed(1)}s
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0.1, compiled.totalDurationSec)}
              step={0.1}
              disabled={!compiled.ok}
              value={Math.min(elapsedSec, Math.max(0.1, compiled.totalDurationSec))}
              onChange={(e) => {
                setIsPlaying(false);
                setHasExecutedOnce(true);
                setElapsedSec(Number(e.target.value));
              }}
              aria-label="Uçuş wagtyny süýşür"
              className="w-full accent-emerald-700 cursor-pointer"
            />
          </div>

          {/* Run / Step / Reset Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {!isPlaying ? (
                <button
                  type="button"
                  onClick={handleRunCode}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" /> Kody Işlet
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlaying(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Square className="w-3.5 h-3.5" /> Duruz
                </button>
              )}

              <button
                type="button"
                onClick={() => handleStepDelta(-1)}
                disabled={!compiled.ok}
                aria-label="Öňki ädime geç"
                title="Öňki ädim"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-semibold"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Yza
              </button>

              <button
                type="button"
                onClick={() => handleStepDelta(1)}
                disabled={!compiled.ok}
                aria-label="Indiki ädime geç"
                title="Indiki ädim"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-semibold"
              >
                Öňe <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Simulyatory täzeden başlat"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Täzeden
              </button>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {([1, 2, 4] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 rounded text-[11px] font-mono-tabular font-semibold transition-colors ${
                    playbackSpeed === spd
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {spd}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Zone: Live 3D Arena + Telemetry Instruments + 4-Tab Professional Deck */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* 3D Flight Viewport */}
          <div
            data-testid="drone-code-canvas"
            className="relative h-[360px] lg:h-[390px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900"
          >
            <DroneCodeSimCanvas
              frame={frame}
              plannedPath={compiled.ok ? compiled.plannedPath : []}
              showPlannedPath={showPlannedPath}
              showGrid={showGrid}
              isPlaying={isPlaying}
              cameraView={cameraView}
              targetPoint={activeChallenge.targetPoint}
            />

            {/* Top-Left Live Phase HUD (solid rgba, zero backdrop-blur) */}
            <div className="absolute top-3 left-3 bg-slate-900/92 border border-slate-700 rounded-xl px-3.5 py-2 text-white pointer-events-none">
              <div className="text-[11px] text-emerald-300 font-semibold">
                {frame.scanActive
                  ? `LiDAR Skan: ${frame.scanLabel}`
                  : isPlaying
                  ? 'Awtonom Uçuş Işleýär'
                  : frame.completed && hasExecutedOnce
                  ? 'Uçuş Tamamlandy'
                  : 'Simulyator Taýýar'}
              </div>
              <div className="text-xs font-medium text-slate-100 mt-0.5">
                {frame.activeLabel}
              </div>
            </div>

            {/* Top-Right Scene Overlay Toggles */}
            <div className="absolute top-3 right-3 flex items-center gap-2 bg-slate-900/92 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPlannedPath}
                  onChange={(e) => setShowPlannedPath(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>Meýilnama Ýoly</span>
              </label>
              <span aria-hidden="true" className="text-slate-600">|</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="accent-emerald-400"
                />
                <span>Tor & Kompas</span>
              </label>
            </div>

            {/* Bottom Camera Switcher */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-slate-900/92 border border-slate-700 rounded-lg p-1">
              <Eye className="w-3.5 h-3.5 text-emerald-400 ml-1.5 mr-0.5" />
              {(
                [
                  ['orbit', '3D Görüş'],
                  ['chase', 'Yzarlaýjy'],
                  ['fpv', 'FPV Kamera'],
                  ['overhead', 'Ýokardan'],
                ] as const
              ).map(([view, label]) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setCameraView(view)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    cameraView === view
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Bottom-Right Live XYZ HUD */}
            <div className="hidden sm:block absolute bottom-3 right-3 bg-slate-900/92 border border-slate-700 rounded-lg px-3 py-1.5 text-[11px] font-mono-tabular text-slate-100 pointer-events-none">
              X {frame.x.toFixed(1)} · Alt {Math.max(0, frame.y - 0.42).toFixed(1)} m · Z{' '}
              {frame.z.toFixed(1)} · {frame.headingDeg}°
            </div>
          </div>

          {/* Live 4-Card Telemetry Instrument Readout */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">Belentlik & Tizlik</div>
              <div className="text-sm font-bold text-slate-900 font-mono-tabular mt-0.5">
                {Math.max(0, frame.y - 0.42).toFixed(1)} m
              </div>
              <div className="text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                V_h: {frame.groundSpeedMs} m/s · V_z: {frame.verticalSpeedMs} m/s
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">Koordinata & Gimbal</div>
              <div className="text-sm font-bold text-slate-900 font-mono-tabular mt-0.5">
                ({frame.x.toFixed(1)}, {frame.z.toFixed(1)})
              </div>
              <div className="text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                Ugur: {frame.headingDeg}° · Gimbal: {frame.gimbalPitchDeg}°
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">Energiýa (6S LiPo)</div>
              <div className="text-sm font-bold text-slate-900 font-mono-tabular mt-0.5">
                {frame.battery}% · {frame.voltageV} V
              </div>
              <div className="text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                Tok: {frame.currentA} A · Gaz: {Math.round(frame.throttle * 100)}%
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">Missiýa Hasabaty</div>
              <div className="text-sm font-bold text-slate-900 font-mono-tabular mt-0.5 whitespace-nowrap">
                {compiled.totalDistanceM.toFixed(1)} m · {compiled.scanEvents.length} skan
              </div>
              <div className="text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                Max Alt: {compiled.maxAltitudeM} m · ~{compiled.estimatedEnergyMah} mAh
              </div>
            </div>
          </div>

          {/* 4-Tab Knowledge, Flight Plan, API Docs & Console Inspector */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col flex-1">
            <div
              role="tablist"
              aria-label="Kod simulyatory maglumat bölümleri"
              className="flex flex-wrap items-center gap-1 p-1.5 bg-slate-100 border-b border-slate-200"
            >
              {(
                [
                  ['console', 'Ýumuş we Konsol', Terminal],
                  ['flight-plan', `Uçuş Meýilnamasy (${compiled.steps.length})`, ListChecks],
                  ['api-docs', `SDK / API (${DRONE_API_DOCS.length})`, BookOpen],
                  ['engineering', 'Inženerçilik Gollanmasy', Compass],
                ] as const
              ).map(([tabId, label, Icon]) => {
                const active = inspectorTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setInspectorTab(tabId)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-emerald-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-4 flex-1">
              {inspectorTab === 'console' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Acceptance Rubric */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display font-bold text-sm text-slate-900">
                        Ýumşuň Şertleri
                      </h4>
                      <span
                        className={`text-xs font-semibold ${
                          evaluation.passed ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {evaluation.passed ? 'Geçdi ✓' : 'Barlanýar'}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {evaluation.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              item.ok ? 'text-emerald-600' : 'text-slate-300'
                            }`}
                          />
                          <span className={item.ok ? 'text-slate-900 font-medium' : 'text-slate-500'}>
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {variableEntries.length > 0 && (
                      <div className="pt-2 border-t border-slate-100">
                        <div className="text-[11px] font-semibold text-slate-500 mb-1">
                          Kesgitlenen Üýtgeýjiler (Variables)
                        </div>
                        <div className="flex flex-wrap gap-2 text-[11px] font-mono-tabular text-slate-700">
                          {variableEntries.map(([k, v]) => (
                            <span key={k} className="bg-slate-100 px-2 py-0.5 rounded">
                              {k} = {Number(v.toFixed(2))}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* MAVLink & DroneScript Console */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs font-display font-bold text-slate-900">
                      <span>MAVLink / Telemetriýa Konsoly</span>
                      <span className="font-mono-tabular text-[11px] font-normal text-slate-500">
                        {frame.logs.length} ýazgy
                      </span>
                    </div>
                    <div className="flex-1 min-h-[150px] max-h-52 overflow-y-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px] space-y-1">
                      {frame.logs.length === 0 ? (
                        <div className="text-slate-500">
                          Kod işledilende arm(), scan(), log() we mav_status() netijeleri şu ýerde görner...
                        </div>
                      ) : (
                        frame.logs.map((entry, idx) => (
                          <div
                            key={idx}
                            className={
                              entry.level === 'SCAN' ? 'text-cyan-300' : 'text-emerald-300'
                            }
                          >
                            <span className="text-slate-500">
                              [{entry.atSec.toFixed(1)}s · L{entry.line}]
                            </span>{' '}
                            <span className="text-slate-400">[{entry.level}]</span> {entry.text}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {inspectorTab === 'flight-plan' && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-600">
                      Islendik ädime basyp, dronyň şol pursatdaky 3D pozisiýasyny we telemetriýasyny görüň.
                    </p>
                    <span className="text-xs font-mono-tabular text-slate-500">
                      Jemi wagt: {compiled.totalDurationSec} s · {compiled.totalDistanceM} m
                    </span>
                  </div>

                  {compiled.steps.length === 0 ? (
                    <div className="text-xs text-slate-500 py-6 text-center">
                      Kompýutirlenen ädim ýok. Çepdäki kod ýalňyşlyklaryny düzediň.
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-[11px] text-slate-500 border-b border-slate-200 sticky top-0">
                          <tr>
                            <th className="py-2 px-2.5 font-semibold">#</th>
                            <th className="py-2 px-2.5 font-semibold">Setir</th>
                            <th className="py-2 px-2.5 font-semibold">Buýruk</th>
                            <th className="py-2 px-2.5 font-semibold">Koordinata (X, Alt, Z)</th>
                            <th className="py-2 px-2.5 font-semibold">Aralyk</th>
                            <th className="py-2 px-2.5 font-semibold">Wagt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono-tabular">
                          {compiled.steps.map((st) => {
                            const isActiveStep = frame.activeStepIndex === st.index;
                            return (
                              <tr
                                key={st.index}
                                className={isActiveStep ? 'bg-emerald-50' : 'hover:bg-slate-50'}
                              >
                                <td className="py-1.5 px-2.5 text-slate-500">{st.index + 1}</td>
                                <td className="py-1.5 px-2.5 text-slate-500">L{st.line}</td>
                                <td className="py-1.5 px-2.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsPlaying(false);
                                      setHasExecutedOnce(true);
                                      setElapsedSec(
                                        Number((st.startSec + st.durationSec * 0.6).toFixed(2))
                                      );
                                    }}
                                    className="text-left font-semibold text-emerald-800 hover:underline"
                                  >
                                    {st.label}
                                  </button>
                                </td>
                                <td className="py-1.5 px-2.5 text-slate-700">
                                  ({st.toX.toFixed(1)}, {Math.max(0, st.toY - 0.42).toFixed(1)},{' '}
                                  {st.toZ.toFixed(1)})
                                </td>
                                <td className="py-1.5 px-2.5 text-slate-600">{st.distanceM} m</td>
                                <td className="py-1.5 px-2.5 text-slate-600">
                                  {st.startSec.toFixed(1)}–{st.endSec.toFixed(1)}s
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {inspectorTab === 'api-docs' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1">
                      {API_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setApiCategory(cat)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                            apiCategory === cat
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-52">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={apiSearch}
                        onChange={(e) => setApiSearch(e.target.value)}
                        placeholder="API gözle (mysal: circle)..."
                        aria-label="SDK API gözle"
                        className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                    {filteredApis.map((doc) => (
                      <div
                        key={doc.id}
                        className="border border-slate-200 rounded-xl p-3 space-y-2 bg-slate-50/50"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <code className="text-xs font-bold font-mono text-emerald-800">
                              {doc.signature}
                            </code>
                            <span className="text-[11px] text-slate-500 ml-2">
                              · {doc.category}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleInsertSnippet(doc.exampleSnippet)}
                            className="px-2.5 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold whitespace-nowrap"
                          >
                            + Koda Goş
                          </button>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed">{doc.shortDesc}</p>

                        {doc.params.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                            {doc.params.map((p) => (
                              <div
                                key={p.name}
                                className="bg-white border border-slate-200 rounded-lg px-2 py-1"
                              >
                                <span className="font-mono font-semibold text-slate-900">
                                  {p.name}
                                </span>{' '}
                                <span className="text-slate-500">({p.range})</span> — {p.desc}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="text-[11px] text-slate-600">
                          <span className="font-semibold text-slate-800">Fizika:</span>{' '}
                          {doc.physicsNote}
                        </div>

                        <div className="bg-slate-900 text-sky-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px] overflow-x-auto">
                          MAVSDK-Python: {doc.mavsdkEquivalent}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inspectorTab === 'engineering' && (
                <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
                  {CODING_ENGINEERING_GUIDES.map((guide) => (
                    <div
                      key={guide.id}
                      className="border border-slate-200 rounded-xl p-3.5 space-y-2.5 bg-slate-50/40"
                    >
                      <div>
                        <h4 className="font-display font-bold text-sm text-slate-900">
                          {guide.title}
                        </h4>
                        <p className="text-xs text-slate-500">{guide.subtitle}</p>
                      </div>

                      {guide.formula && (
                        <div className="bg-slate-900 text-amber-300 rounded-lg px-3 py-2 font-mono text-xs overflow-x-auto">
                          {guide.formula}
                        </div>
                      )}

                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                        {guide.keyPoints.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>

                      <div className="grid grid-cols-3 gap-2">
                        {guide.specs.map((sp) => (
                          <div
                            key={sp.label}
                            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                          >
                            <div className="text-[10px] text-slate-500">{sp.label}</div>
                            <div className="text-xs font-bold font-mono-tabular text-slate-900">
                              {sp.value}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 text-emerald-300 rounded-lg p-2.5">
                        <pre className="font-mono text-[11px] leading-relaxed overflow-x-auto">
                          {guide.codeExample}
                        </pre>
                        <button
                          type="button"
                          onClick={() => handleInsertSnippet(guide.codeExample)}
                          className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold shrink-0"
                        >
                          + Mysaly Goş
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
