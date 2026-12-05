/**
 * Geometric traditional Turkmen carpet ("haly göli") architectural frieze.
 * Pure vector hairline motif inspired by the five classic Turkmen göls
 * (Ahal-Teke, Ýomut, Salyr, Ärsary, Çowdur) in emerald, carmine, and gold.
 */
export function TurkmenGolBorder({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden bg-emerald-900 select-none ${className}`}
    >
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-7 block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="turkmen-gol-pattern"
            width="80"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            {/* Base emerald field with crisp gold hairline rails */}
            <rect width="80" height="28" fill="#065f46" />
            <line x1="0" y1="2.5" x2="80" y2="2.5" stroke="#d97706" strokeWidth="1" strokeOpacity="0.85" />
            <line x1="0" y1="25.5" x2="80" y2="25.5" stroke="#d97706" strokeWidth="1" strokeOpacity="0.85" />

            {/* Stepped outer octagonal göl */}
            <polygon
              points="40,5 52,9 56,14 52,19 40,23 28,19 24,14 28,9"
              fill="#9f1239"
              stroke="#fef3c7"
              strokeWidth="1"
            />
            {/* Inner golden diamond */}
            <polygon
              points="40,8.5 47,14 40,19.5 33,14"
              fill="#f59e0b"
              stroke="#064e3b"
              strokeWidth="0.9"
            />
            {/* Center white-marble cross star */}
            <polygon
              points="40,11 42.5,14 40,17 37.5,14"
              fill="#ffffff"
            />

            {/* Side connector chevrons */}
            <polygon
              points="10,14 16,10 20,14 16,18"
              fill="#047857"
              stroke="#fcd34d"
              strokeWidth="0.9"
            />
            <polygon
              points="60,14 64,10 70,14 64,18"
              fill="#047857"
              stroke="#fcd34d"
              strokeWidth="0.9"
            />
            <circle cx="0" cy="14" r="2" fill="#fcd34d" />
            <circle cx="80" cy="14" r="2" fill="#fcd34d" />
          </pattern>
        </defs>
        <rect width="1200" height="28" fill="url(#turkmen-gol-pattern)" />
      </svg>
    </div>
  );
}
