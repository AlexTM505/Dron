import { useState } from 'react';
import type { AirframeSilhouette } from '../types/uav';

interface MediaVisualProps {
  imageUrl?: string;
  alt: string;
  silhouette?: AirframeSilhouette;
  subtitle?: string;
  className?: string;
}

function AirframeBlueprintSVG({ silhouette = 'male' }: { silhouette?: AirframeSilhouette }) {
  return (
    <svg
      viewBox="0 0 400 240"
      className="w-full h-full"
      role="img"
      aria-label="Aerokosmiki tehniki çyzgy"
    >
      <defs>
        <pattern id="aero-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#cbd5e1" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="400" height="240" fill="#f1f5f9" />
      <rect width="400" height="240" fill="url(#aero-grid)" opacity="0.7" />
      <line x1="200" y1="16" x2="200" y2="224" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1" />
      <line x1="24" y1="120" x2="376" y2="120" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1" />

      {silhouette === 'hale' && (
        <g stroke="#0369a1" strokeWidth="2" fill="#e0f2fe" fillOpacity="0.7">
          <ellipse cx="200" cy="118" rx="14" ry="52" />
          <path d="M 28 112 L 186 105 L 186 122 L 28 118 Z" />
          <path d="M 372 112 L 214 105 L 214 122 L 372 118 Z" />
          <path d="M 188 158 L 166 176 L 175 180 L 196 164 Z" />
          <path d="M 212 158 L 234 176 L 225 180 L 204 164 Z" />
          <circle cx="200" cy="82" r="6" fill="#0d9488" />
        </g>
      )}

      {silhouette === 'male' && (
        <g stroke="#0369a1" strokeWidth="2" fill="#e0f2fe" fillOpacity="0.7">
          <path d="M 193 60 C 193 48 207 48 207 60 L 207 166 L 200 176 L 193 166 Z" />
          <path d="M 52 116 L 193 108 L 193 124 L 52 122 Z" />
          <path d="M 348 116 L 207 108 L 207 124 L 348 122 Z" />
          <path d="M 194 164 L 170 184 L 178 188 L 198 171 Z" />
          <path d="M 206 164 L 230 184 L 222 188 L 202 171 Z" />
          <line x1="184" y1="178" x2="216" y2="178" stroke="#0d9488" strokeWidth="2.5" />
        </g>
      )}

      {silhouette === 'vtol' && (
        <g stroke="#0369a1" strokeWidth="2" fill="#e0f2fe" fillOpacity="0.7">
          <ellipse cx="200" cy="120" rx="13" ry="44" />
          <path d="M 68 114 L 187 108 L 187 124 L 68 122 Z" />
          <path d="M 332 114 L 213 108 L 213 124 L 332 122 Z" />
          <line x1="128" y1="86" x2="128" y2="152" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="272" y1="86" x2="272" y2="152" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="128" cy="86" r="18" fill="none" stroke="#0d9488" strokeDasharray="3 2" />
          <circle cx="128" cy="152" r="18" fill="none" stroke="#0d9488" strokeDasharray="3 2" />
          <circle cx="272" cy="86" r="18" fill="none" stroke="#0d9488" strokeDasharray="3 2" />
          <circle cx="272" cy="152" r="18" fill="none" stroke="#0d9488" strokeDasharray="3 2" />
        </g>
      )}

      {silhouette === 'multirotor' && (
        <g stroke="#0369a1" strokeWidth="2" fill="#e0f2fe" fillOpacity="0.7">
          <rect x="178" y="96" width="44" height="48" rx="8" />
          <line x1="178" y1="100" x2="122" y2="62" stroke="#0f172a" strokeWidth="3" />
          <line x1="222" y1="100" x2="278" y2="62" stroke="#0f172a" strokeWidth="3" />
          <line x1="178" y1="140" x2="122" y2="178" stroke="#0f172a" strokeWidth="3" />
          <line x1="222" y1="140" x2="278" y2="178" stroke="#0f172a" strokeWidth="3" />
          <circle cx="122" cy="62" r="28" fill="#bae6fd" fillOpacity="0.35" stroke="#0d9488" />
          <circle cx="278" cy="62" r="28" fill="#bae6fd" fillOpacity="0.35" stroke="#0d9488" />
          <circle cx="122" cy="178" r="28" fill="#bae6fd" fillOpacity="0.35" stroke="#0d9488" />
          <circle cx="278" cy="178" r="28" fill="#bae6fd" fillOpacity="0.35" stroke="#0d9488" />
        </g>
      )}

      {(silhouette === 'delta' || silhouette === 'swept') && (
        <g stroke="#0369a1" strokeWidth="2" fill="#e0f2fe" fillOpacity="0.7">
          <path
            d={
              silhouette === 'delta'
                ? 'M 200 50 L 308 164 L 222 154 L 200 172 L 178 154 L 92 164 Z'
                : 'M 200 66 L 210 156 L 200 166 L 190 156 Z M 74 134 L 192 98 L 192 118 L 74 146 Z M 326 134 L 208 98 L 208 118 L 326 146 Z'
            }
          />
          <circle cx="200" cy="88" r="4" fill="#0d9488" />
        </g>
      )}
    </svg>
  );
}

export function MediaVisual({
  imageUrl,
  alt,
  silhouette = 'male',
  subtitle,
  className = '',
}: MediaVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-100 flex flex-col ${className}`}>
      <AirframeBlueprintSVG silhouette={silhouette} />
      {subtitle && (
        <span className="absolute bottom-2.5 left-3 text-[11px] font-medium text-slate-600 bg-white/90 px-2 py-0.5 rounded border border-slate-200">
          {subtitle}
        </span>
      )}
    </div>
  );
}
