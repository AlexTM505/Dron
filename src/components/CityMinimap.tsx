import { useMemo } from 'react';
import { getEnvironmentObstacles, LANDING_PAD_POS } from '../sim/physics';
import type { DroneState, EnvironmentPreset, MissionConfig } from '../types/uav';

interface CityMinimapProps {
  environment: EnvironmentPreset;
  telemetry: DroneState;
  mission: MissionConfig | null;
}

export function CityMinimap({ environment, telemetry, mission }: CityMinimapProps) {
  const obstacles = useMemo(() => getEnvironmentObstacles(environment), [environment]);

  // Map world coordinates [-65, +65] meters to SVG [0, 140]
  const size = 140;
  const worldSpan = 130;
  const toSvg = (v: number) => ((v + worldSpan / 2) / worldSpan) * size;
  const scaleLen = (len: number) => (len / worldSpan) * size;

  const dx = Math.max(8, Math.min(size - 8, toSvg(telemetry.x)));
  const dz = Math.max(8, Math.min(size - 8, toSvg(telemetry.z)));
  const headingDeg = (-telemetry.yaw * 180) / Math.PI;

  const isCity = environment === 'urban-inspection';
  const envLabel = isCity
    ? 'Şäher Kartasy'
    : environment === 'mountain-valley'
    ? 'Daglyk Jülge'
    : 'Öwreniş Meýdançasy';

  return (
    <div
      data-testid="city-minimap"
      className="bg-white/95 border border-slate-200 rounded-xl p-2 shadow-sm w-[156px] hidden sm:block"
    >
      <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700 mb-1 px-0.5">
        <span>{envLabel}</span>
        <span className="font-mono-tabular text-slate-500">N ↑</span>
      </div>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="rounded-lg border border-slate-200 bg-slate-100 block"
        aria-label={envLabel}
      >
        {/* City streets and green park blocks when City Map is active */}
        {isCity && (
          <g>
            {/* Park strips */}
            <rect x={toSvg(-30)} y={toSvg(-8)} width={scaleLen(14)} height={scaleLen(5)} fill="#bbf7d0" />
            <rect x={toSvg(16)} y={toSvg(-8)} width={scaleLen(14)} height={scaleLen(5)} fill="#bbf7d0" />
            <rect x={toSvg(-30)} y={toSvg(-33)} width={scaleLen(14)} height={scaleLen(5)} fill="#bbf7d0" />
            <rect x={toSvg(16)} y={toSvg(-33)} width={scaleLen(14)} height={scaleLen(5)} fill="#bbf7d0" />

            {/* Secondary avenues */}
            <rect x={toSvg(-39.5)} y={0} width={scaleLen(7)} height={size} fill="#64748b" />
            <rect x={toSvg(32.5)} y={0} width={scaleLen(7)} height={size} fill="#64748b" />
            <rect x={0} y={toSvg(-39.5)} width={size} height={scaleLen(7)} fill="#64748b" />
            <rect x={0} y={toSvg(32.5)} width={size} height={scaleLen(7)} fill="#64748b" />

            {/* Main central boulevards */}
            <rect x={toSvg(-4.25)} y={0} width={scaleLen(8.5)} height={size} fill="#475569" />
            <rect x={0} y={toSvg(-4.25)} width={size} height={scaleLen(8.5)} fill="#475569" />

            {/* Central Civic Plaza */}
            <circle cx={toSvg(0)} cy={toSvg(0)} r={scaleLen(8.2)} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
          </g>
        )}

        {/* Landing Pad 'H' */}
        <circle
          cx={toSvg(LANDING_PAD_POS.x)}
          cy={toSvg(LANDING_PAD_POS.z)}
          r={scaleLen(LANDING_PAD_POS.radius)}
          fill="#334155"
          stroke="#0284c7"
          strokeWidth="1.2"
        />

        {/* Obstacles / Buildings / Towers / Trees */}
        {obstacles.map((obs) => {
          if (obs.kind === 'tree') {
            return (
              <circle
                key={obs.id}
                cx={toSvg(obs.x)}
                cy={toSvg(obs.z)}
                r={Math.max(1.8, scaleLen(obs.width * 0.55))}
                fill="#16a34a"
              />
            );
          }
          if (obs.kind === 'tower') {
            return (
              <circle
                key={obs.id}
                cx={toSvg(obs.x)}
                cy={toSvg(obs.z)}
                r={2.5}
                fill="#ef4444"
              />
            );
          }
          return (
            <rect
              key={obs.id}
              x={toSvg(obs.x - obs.width / 2)}
              y={toSvg(obs.z - obs.depth / 2)}
              width={Math.max(3, scaleLen(obs.width))}
              height={Math.max(3, scaleLen(obs.depth))}
              rx={1}
              fill={obs.kind === 'building' ? '#1e293b' : '#94a3b8'}
              stroke="#cbd5e1"
              strokeWidth="0.6"
            />
          );
        })}

        {/* Waypoints */}
        {mission?.waypoints.map((wp) => {
          const done = telemetry.completedWaypoints.includes(wp.id);
          return (
            <circle
              key={wp.id}
              cx={toSvg(wp.x)}
              cy={toSvg(wp.z)}
              r={3.2}
              fill={done ? '#10b981' : '#0ea5e9'}
              stroke="#ffffff"
              strokeWidth="1"
            />
          );
        })}

        {/* Live DJI Drone Heading Marker */}
        <g transform={`translate(${dx}, ${dz}) rotate(${headingDeg})`}>
          <polygon points="0,-6 4.5,5 0,2.5 -4.5,5" fill="#f97316" stroke="#ffffff" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
