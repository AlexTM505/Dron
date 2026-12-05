import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Maximize2,
  Play,
  RotateCcw,
  Square,
  Wrench,
  X,
} from 'lucide-react';
import {
  ASSEMBLY_PARTS,
  canInstallPart,
  computeAssemblyTelemetry,
  getMissingPrerequisites,
  getPartSpec,
  installPartSafe,
  REAL_DRONE_GALLERY,
  removePartWithDependents,
  type AssemblyPartId,
} from '../../sim/droneAssembly';
import {
  DroneAssemblyCanvas,
  type AssemblyCameraPreset,
} from '../three/DroneAssemblyCanvas';

interface DroneAssemblyLabProps {
  installedParts: AssemblyPartId[];
  onChangeInstalledParts: (next: AssemblyPartId[]) => void;
  onLaunchCodeLab?: () => void;
}

function GnssModuleSchematic({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 240 150"
      className="w-full h-full bg-slate-100"
      role="img"
      aria-label="GNSS M10 we Kompas modulynyň tehniki shemasy"
    >
      <rect width="240" height="150" fill="#f1f5f9" />
      <circle cx="120" cy="72" r="46" fill="#0f172a" stroke="#334155" strokeWidth="3" />
      <rect x="94" y="46" width="52" height="52" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="120" cy="72" r="7" fill="#d97706" />
      {!compact && (
        <>
          <line x1="120" y1="18" x2="120" y2="30" stroke="#059669" strokeWidth="2.5" />
          <text x="120" y="136" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">
            GNSS M10 + HMC5883L Kompas
          </text>
        </>
      )}
    </svg>
  );
}

function PartPhotoFrame({
  imageUrl,
  alt,
  focus = 'center',
  className = '',
}: {
  imageUrl?: string;
  alt: string;
  focus?: 'center' | 'left' | 'right';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <div className={`overflow-hidden bg-slate-100 ${className}`}>
        <GnssModuleSchematic compact={className.includes('w-10')} />
      </div>
    );
  }

  const posClass =
    focus === 'left'
      ? 'object-left scale-125 origin-left'
      : focus === 'right'
      ? 'object-right scale-125 origin-right'
      : 'object-center';

  return (
    <div className={`overflow-hidden bg-slate-100 ${className}`}>
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${posClass}`}
      />
    </div>
  );
}

export function DroneAssemblyLab({
  installedParts,
  onChangeInstalledParts,
  onLaunchCodeLab,
}: DroneAssemblyLabProps) {
  const [selectedPartId, setSelectedPartId] = useState<AssemblyPartId>('frame');
  const [explodedAmount, setExplodedAmount] = useState<number>(0);
  const [spinMotors, setSpinMotors] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<AssemblyCameraPreset>('iso');
  const [cameraPresetTrigger, setCameraPresetTrigger] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    src: string;
    title: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  const telemetry = useMemo(
    () => computeAssemblyTelemetry(installedParts),
    [installedParts]
  );

  const selectedSpec = getPartSpec(selectedPartId);
  const selectedInstalled = installedParts.includes(selectedPartId);
  const selectedCanInstall = canInstallPart(selectedPartId, installedParts);
  const missingPrereqs = getMissingPrerequisites(selectedPartId, installedParts);

  const handleInstallSelected = (partId: AssemblyPartId) => {
    const res = installPartSafe(partId, installedParts);
    if (res.added) {
      onChangeInstalledParts(res.installed);
      setFeedbackNotice(`${getPartSpec(partId).shortName} şowly oturdylýar.`);
      const nextPart = ASSEMBLY_PARTS.find((p) => !res.installed.includes(p.id));
      if (nextPart) {
        setSelectedPartId(nextPart.id);
      }
    } else if (res.missing.length > 0) {
      const names = res.missing.map((m) => getPartSpec(m).shortName).join(', ');
      setFeedbackNotice(`Ilki bilen ${names} gurnalmalydyr.`);
    }
  };

  const handleRemoveSelected = (partId: AssemblyPartId) => {
    setSpinMotors(false);
    const next = removePartWithDependents(partId, installedParts);
    onChangeInstalledParts(next);
    setFeedbackNotice(`${getPartSpec(partId).shortName} we bagly modullar aýryldy.`);
  };

  const handleAssembleAll = () => {
    onChangeInstalledParts(ASSEMBLY_PARTS.map((p) => p.id));
    setExplodedAmount(0);
    setFeedbackNotice('Ähli 8 modul doly ýygnaldy — motor synagy üçin taýýar!');
  };

  const handleResetAll = () => {
    setSpinMotors(false);
    onChangeInstalledParts([]);
    setSelectedPartId('frame');
    setExplodedAmount(0);
    setFeedbackNotice('Stend arassalandy. 1-nji ädimden (Karbon Karkas) başlaň.');
  };

  const triggerCamera = (preset: AssemblyCameraPreset) => {
    setCameraPreset(preset);
    setCameraPresetTrigger((n) => n + 1);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 65% Stage: 3D Interactive Workbench + Real Drone Photo Gallery */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative h-[500px] lg:h-[580px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
            <DroneAssemblyCanvas
              installedParts={installedParts}
              selectedPartId={selectedPartId}
              explodedAmount={explodedAmount}
              spinMotors={spinMotors && telemetry.isFlightReady}
              cameraPreset={cameraPreset}
              cameraPresetTrigger={cameraPresetTrigger}
              onSelectPart={(id) => {
                setSelectedPartId(id);
                setFeedbackNotice(null);
              }}
            />

            {/* Minimal Top-Left Readout (solid slate surface, no backdrop-filter) */}
            <div className="absolute top-3.5 left-3.5 pointer-events-none bg-slate-900/90 border border-slate-700/80 rounded-xl px-3.5 py-2 text-white">
              <div className="text-[11px] font-medium text-emerald-300 uppercase tracking-wider">
                3D Ýygnama Stendi
              </div>
              <div className="text-sm font-display font-semibold tabular-nums">
                {telemetry.installedCount} / {telemetry.totalCount} Modul · {telemetry.completionPct}%
              </div>
            </div>

            {/* Bottom Collapsible Control Dock */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(96%,760px)] flex flex-col items-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((v) => !v)}
                className="px-3 py-1 rounded-t-lg bg-slate-900/95 border border-b-0 border-slate-700 text-[11px] font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" /> Dolandyryşy Aç
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" /> Dolandyryşy Gizle
                  </>
                )}
              </button>

              {!dockCollapsed && (
                <div className="w-full bg-slate-900/95 border border-slate-700 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-100">
                  <div className="flex items-center gap-2.5 min-w-[190px]">
                    <Layers className="w-4 h-4 text-emerald-400 shrink-0" />
                    <label htmlFor="exploded-range" className="whitespace-nowrap font-medium">
                      Partalary Aç: {Math.round(explodedAmount * 100)}%
                    </label>
                    <input
                      id="exploded-range"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(explodedAmount * 100)}
                      onChange={(e) => setExplodedAmount(Number(e.target.value) / 100)}
                      className="w-24 accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        ['iso', 'Izometrik'],
                        ['stack', 'Steck'],
                        ['top', 'Ýokardan'],
                        ['front', 'Öňden'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => triggerCamera(key)}
                        className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                          cameraPreset === key
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={!telemetry.isFlightReady}
                    onClick={() => setSpinMotors((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                      !telemetry.isFlightReady
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : spinMotors
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {spinMotors ? (
                      <>
                        <Square className="w-3.5 h-3.5" /> Motorlary Duruz
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Motor Synagy
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Real Assembled Drone Photo Reference Gallery below 3D stage */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-700" />
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Hakyky Dron Suratlary (Ýygnalýan Kwadrokopter Nusgalary)
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Uly görnüşde görmek üçin suratyň üstüne basyň
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {REAL_DRONE_GALLERY.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() =>
                    setLightboxPhoto({
                      src: photo.imageUrl,
                      title: photo.title,
                      caption: photo.subtitle,
                    })
                  }
                  className="group text-left bg-slate-50 border border-slate-200 hover:border-emerald-400 rounded-xl overflow-hidden transition-colors flex flex-col"
                >
                  <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <div className="font-display font-semibold text-xs text-slate-900 line-clamp-1">
                      {photo.title}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                      {photo.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 35% Control & Engineering Deck */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Live Telemetry Summary Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm text-slate-900">
                Gurluşyk Telemetriýasy
              </h2>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded ${
                  telemetry.isFlightReady
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {telemetry.isFlightReady ? 'Uçuşa Taýýar' : 'Ýygnalýar'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <div className="text-slate-500">Umumy Massa</div>
                <div className="font-display font-bold text-base text-slate-900 font-mono-tabular">
                  {telemetry.totalMassG} g
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <div className="text-slate-500">T:W Gatnaşygy</div>
                <div className="font-display font-bold text-base text-emerald-700 font-mono-tabular">
                  {telemetry.thrustToWeight > 0 ? `${telemetry.thrustToWeight} : 1` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <div className="text-slate-500">Jemi Göteriji Güýç</div>
                <div className="font-display font-bold text-base text-slate-900 font-mono-tabular">
                  {telemetry.totalThrustG} g
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <div className="text-slate-500">Çaklamaly Uçuş</div>
                <div className="font-display font-bold text-base text-slate-900 font-mono-tabular">
                  {telemetry.estimatedFlightMin > 0 ? `${telemetry.estimatedFlightMin} min` : '—'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleAssembleAll}
                className="flex-1 py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
              >
                Ählisini Ýygna
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Arassala
              </button>
            </div>
          </div>

          {/* Selected Component Inspector with Real Hardware Photo */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                  Ädim {selectedSpec.order} · {selectedSpec.category}
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  {selectedSpec.name}
                </h3>
              </div>
              <span className="text-xs font-mono-tabular text-slate-500 shrink-0">
                {selectedSpec.massGrams} g
              </span>
            </div>

            {/* Real Component Studio Photo */}
            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <PartPhotoFrame
                imageUrl={selectedSpec.imageUrl}
                alt={selectedSpec.name}
                focus={selectedSpec.imageFocus}
                className="w-full h-40 sm:h-44"
              />
              {selectedSpec.imageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxPhoto({
                      src: selectedSpec.imageUrl!,
                      title: selectedSpec.name,
                      caption: selectedSpec.imageCaption ?? selectedSpec.role,
                    })
                  }
                  aria-label={`${selectedSpec.shortName} suratyny ulalt`}
                  className="absolute top-2 right-2 px-2 py-1 rounded-md bg-slate-900/85 hover:bg-slate-900 text-white text-[11px] font-medium inline-flex items-center gap-1"
                >
                  <Maximize2 className="w-3 h-3" /> Ulalt
                </button>
              )}
              {selectedSpec.imageCaption && (
                <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-600">
                  {selectedSpec.imageCaption}
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{selectedSpec.role}</p>

            <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 text-xs text-slate-700 space-y-1">
              <div>
                <span className="font-semibold text-slate-900">Ýeri:</span> {selectedSpec.mountLocation}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Sim/Gurluş:</span>{' '}
                {selectedSpec.wiringNote}
              </div>
            </div>

            {!selectedInstalled && !selectedCanInstall && missingPrereqs.length > 0 && (
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Gurnamak üçin ilki gerek:{' '}
                <span className="font-semibold">
                  {missingPrereqs.map((id) => getPartSpec(id).shortName).join(', ')}
                </span>
              </div>
            )}

            {feedbackNotice && (
              <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                {feedbackNotice}
              </div>
            )}

            <div className="flex items-center gap-2">
              {!selectedInstalled ? (
                <button
                  type="button"
                  disabled={!selectedCanInstall}
                  onClick={() => handleInstallSelected(selectedPartId)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                    selectedCanInstall
                      ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" /> 3D Drona Oturdyň
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRemoveSelected(selectedPartId)}
                  className="flex-1 py-2.5 px-4 rounded-lg border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-700 text-xs font-semibold transition-colors"
                >
                  Moduly Aýyr
                </button>
              )}
            </div>
          </div>

          {/* 8-Part Checklist with Component Photo Thumbnails */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-xs uppercase tracking-wide text-slate-500 whitespace-nowrap">
                Komponentler (8)
              </h3>
              {onLaunchCodeLab && telemetry.isFlightReady && (
                <button
                  type="button"
                  onClick={onLaunchCodeLab}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                >
                  Kod Ýazmaga Geç →
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {ASSEMBLY_PARTS.map((part) => {
                const installed = installedParts.includes(part.id);
                const active = selectedPartId === part.id;
                const unlocked = canInstallPart(part.id, installedParts);
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      setSelectedPartId(part.id);
                      setFeedbackNotice(null);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'border-emerald-500 bg-emerald-50/70 text-slate-900 font-semibold'
                        : installed
                        ? 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        : 'border-slate-100 bg-slate-50/60 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <PartPhotoFrame
                        imageUrl={part.imageUrl}
                        alt={part.shortName}
                        focus={part.imageFocus}
                        className="w-10 h-7 rounded border border-slate-200 shrink-0"
                      />
                      <span className="truncate">
                        {part.order}. {part.shortName}
                      </span>
                    </span>
                    <span className="shrink-0 flex items-center gap-1.5">
                      {installed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : unlocked ? (
                        <span className="text-[11px] font-semibold text-emerald-700">Taýýar</span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Garaşýar</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Resolution Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden border border-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  {lightboxPhoto.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{lightboxPhoto.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Suraty ýap"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 max-h-[75vh] flex items-center justify-center overflow-hidden">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
