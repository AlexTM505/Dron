import { CheckCircle2, Gamepad2, Wind } from 'lucide-react';
import type { MissionConfig } from '../types/uav';

interface MissionsPageProps {
  missions: MissionConfig[];
  completedMissionIds: string[];
  onLaunchMission: (missionId: string) => void;
}

const ENV_LABELS: Record<MissionConfig['environment'], string> = {
  'training-field': 'Öwreniş meýdançasy',
  'mountain-valley': 'Daglyk jülge',
  'urban-inspection': 'Şäher gözegçiligi',
};

const WEATHER_LABELS: Record<MissionConfig['weather'], string> = {
  clear: 'Açyk asman',
  fog: 'Dumanly',
  windy: 'Şemally',
};

export function MissionsPage({
  missions,
  completedMissionIds,
  onLaunchMission,
}: MissionsPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl text-slate-900">
          Okuw we Simulýasiýa Missiýalary
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Harby talyplaryň ýaragsyz FPV uçuş, navigasiýa we gözegçilik endiklerini ösdürmek üçin 9 sany interaktiw 3D okuw ssenariýasy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {missions.map((mission, idx) => {
          const isCompleted = completedMissionIds.includes(mission.id);
          return (
            <div
              key={mission.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {String(idx + 1).padStart(2, '0')} · {mission.category} · {mission.difficulty}
                  </span>
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 text-teal-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Tamamlandy
                    </span>
                  )}
                </div>

                <h2 className="font-display font-bold text-lg text-slate-900">
                  {mission.title}
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed">{mission.description}</p>

                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">Maksatnama:</span>{' '}
                  {mission.objectiveSummary}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{ENV_LABELS[mission.environment]}</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Wind className="w-3.5 h-3.5" />
                    {WEATHER_LABELS[mission.weather]} · {mission.windSpeed} m/s
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchMission(mission.id)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors"
                >
                  <Gamepad2 className="w-4 h-4" />
                  Simulyatorda Başlat
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
