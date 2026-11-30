import type { DiagramType } from '../types/uav';

interface TechnicalDiagramProps {
  type: DiagramType;
  caption?: string;
}

export function TechnicalDiagram({ type, caption }: TechnicalDiagramProps) {
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="w-full aspect-[16/9] max-h-72 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center">
        <svg viewBox="0 0 640 320" className="w-full h-full" role="img" aria-label={caption ?? type}>
          <defs>
            <pattern id="diag-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
            </pattern>
            <marker
              id="arrow-sky"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
            </marker>
          </defs>
          <rect width="640" height="320" fill="#f8fafc" />
          <rect width="640" height="320" fill="url(#diag-grid)" />

          {type === 'flight-controller' && (
            <g fontFamily="DM Sans, sans-serif" fontSize="12" fill="#0f172a">
              <rect x="36" y="120" width="120" height="72" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <text x="96" y="152" textAnchor="middle" fontWeight="600">Operator / RC</text>
              <text x="96" y="170" textAnchor="middle" fill="#64748b" fontSize="11">SBUS / MAVLink</text>

              <rect x="220" y="100" width="180" height="112" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="310" y="136" textAnchor="middle" fontWeight="700" fontSize="13">Uçuş Dolandyryjysy</text>
              <text x="310" y="156" textAnchor="middle" fill="#0369a1" fontSize="11">PID Sazlaýjy + EKF</text>
              <text x="310" y="176" textAnchor="middle" fill="#475569" fontSize="11">1–8 kHz Aýlaw</text>

              <rect x="468" y="120" width="136" height="72" rx="8" fill="#ffffff" stroke="#0d9488" strokeWidth="2" />
              <text x="536" y="152" textAnchor="middle" fontWeight="600">ESC we Motorlar</text>
              <text x="536" y="170" textAnchor="middle" fill="#64748b" fontSize="11">DShot600 / Pärwane</text>

              <rect x="240" y="242" width="140" height="50" rx="8" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
              <text x="310" y="264" textAnchor="middle" fontWeight="600">IMU + GNSS + Baro</text>
              <text x="310" y="280" textAnchor="middle" fill="#64748b" fontSize="11">Yzyna gaýdyş (Feedback)</text>

              <line x1="156" y1="156" x2="216" y2="156" stroke="#0284c7" strokeWidth="2" markerEnd="url(#arrow-sky)" />
              <line x1="400" y1="156" x2="464" y2="156" stroke="#0284c7" strokeWidth="2" markerEnd="url(#arrow-sky)" />
              <path d="M 536 192 L 536 267 L 384 267" fill="none" stroke="#0d9488" strokeWidth="1.8" strokeDasharray="5 3" />
              <line x1="310" y1="242" x2="310" y2="216" stroke="#0284c7" strokeWidth="2" markerEnd="url(#arrow-sky)" />
            </g>
          )}

          {type === 'imu-axes' && (
            <g fontFamily="DM Sans, sans-serif" fontSize="12">
              <ellipse cx="320" cy="164" rx="85" ry="26" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <circle cx="320" cy="164" r="14" fill="#0284c7" />
              <line x1="320" y1="164" x2="320" y2="48" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arrow-sky)" />
              <text x="334" y="60" fontWeight="700" fill="#0f766e">Z Oky — Yaw (Öwrülme)</text>
              <line x1="320" y1="164" x2="500" y2="164" stroke="#0284c7" strokeWidth="2.5" markerEnd="url(#arrow-sky)" />
              <text x="508" y="168" fontWeight="700" fill="#0369a1">X Oky — Roll</text>
              <line x1="320" y1="164" x2="205" y2="255" stroke="#334155" strokeWidth="2.5" markerEnd="url(#arrow-sky)" />
              <text x="120" y="274" fontWeight="700" fill="#334155">Y Oky — Pitch (Eňme)</text>
              <path d="M 285 92 A 36 12 0 1 1 355 92" fill="none" stroke="#0d9488" strokeWidth="2" />
            </g>
          )}

          {type === 'gps-trilateration' && (
            <g fontFamily="DM Sans, sans-serif" fontSize="12" fill="#0f172a">
              <circle cx="150" cy="70" r="16" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="150" y="44" textAnchor="middle" fontWeight="600">GNSS Hemra 1</text>
              <circle cx="320" cy="54" r="16" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="320" y="30" textAnchor="middle" fontWeight="600">GNSS Hemra 2</text>
              <circle cx="495" cy="74" r="16" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="495" y="48" textAnchor="middle" fontWeight="600">GNSS Hemra 3</text>

              <circle cx="320" cy="215" r="22" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2.5" />
              <text x="320" y="256" textAnchor="middle" fontWeight="700">UUA Kabul Ediji (X, Y, Z, t)</text>
              <line x1="162" y1="82" x2="304" y2="202" stroke="#0284c7" strokeDasharray="5 4" strokeWidth="1.8" />
              <line x1="320" y1="70" x2="320" y2="193" stroke="#0284c7" strokeDasharray="5 4" strokeWidth="1.8" />
              <line x1="482" y1="86" x2="336" y2="202" stroke="#0284c7" strokeDasharray="5 4" strokeWidth="1.8" />
              <rect x="440" y="218" width="160" height="58" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <text x="520" y="242" textAnchor="middle" fontWeight="600">RTK Bazasy</text>
              <text x="520" y="260" textAnchor="middle" fill="#0d9488" fontSize="11">±2 sm düzediş</text>
            </g>
          )}

          {type === 'lipo-safety' && (
            <g fontFamily="DM Sans, sans-serif" fontSize="12" fill="#0f172a">
              <rect x="60" y="80" width="520" height="44" rx="8" fill="#e2e8f0" />
              <rect x="60" y="80" width="140" height="44" rx="8" fill="#fecaca" />
              <rect x="200" y="80" width="170" height="44" fill="#fef08a" />
              <rect x="370" y="80" width="210" height="44" rx="8" fill="#bbf7d0" />
              <text x="130" y="106" textAnchor="middle" fontWeight="600">Kritik (&lt;3.3V)</text>
              <text x="285" y="106" textAnchor="middle" fontWeight="600">Saklaýyş (3.8V)</text>
              <text x="475" y="106" textAnchor="middle" fontWeight="600">Doly (4.2V/öýjük)</text>

              <rect x="110" y="164" width="420" height="96" rx="10" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <text x="320" y="196" textAnchor="middle" fontWeight="700" fontSize="14">6S LiPo Akıllı Batareýa (25.2 V)</text>
              <text x="320" y="220" textAnchor="middle" fill="#475569">BMS Balans + Temperatura Sensor + RTH Goragy</text>
              <text x="320" y="242" textAnchor="middle" fill="#0369a1" fontSize="11">Uçuşdan soň Storage režimi ömrüni 2x uzaldýar</text>
            </g>
          )}

          {type === 'lidar-scan' && (
            <g fontFamily="DM Sans, sans-serif" fontSize="12" fill="#0f172a">
              <rect x="276" y="34" width="88" height="32" rx="6" fill="#0284c7" />
              <text x="320" y="54" textAnchor="middle" fill="#ffffff" fontWeight="600">LiDAR UUA</text>
              <polygon points="320,66 130,260 510,260" fill="#0ea5e9" fillOpacity="0.14" stroke="#0284c7" strokeDasharray="4 4" />
              <path d="M 80 262 Q 220 230 340 258 T 560 250" fill="none" stroke="#0f172a" strokeWidth="3" />
              <circle cx="230" cy="200" r="28" fill="#14b8a6" fillOpacity="0.35" stroke="#0d9488" strokeWidth="2" />
              <text x="230" y="164" textAnchor="middle" fontSize="11" fontWeight="600">1-nji gaýdyş (Agaç)</text>
              <text x="395" y="286" textAnchor="middle" fontSize="11" fontWeight="600">Soňky gaýdyş (Ýer relýefi DTM)</text>
            </g>
          )}

          {type === 'thermal-spectrum' && (
            <g fontFamily="DM Sans, sans-serif" fontSize="12" fill="#0f172a">
              <defs>
                <linearGradient id="ir-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0284c7" />
                  <stop offset="45%" stopColor="#14b8a6" />
                  <stop offset="75%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#dc2626" />
                </linearGradient>
              </defs>
              <rect x="60" y="96" width="520" height="44" rx="8" fill="url(#ir-grad)" />
              <text x="120" y="166" textAnchor="middle" fontWeight="600">Görnüp duran (0.4–0.7 µm)</text>
              <text x="320" y="166" textAnchor="middle" fontWeight="600">NIR / SWIR (0.8–2.5 µm)</text>
              <text x="510" y="166" textAnchor="middle" fontWeight="700" fill="#b91c1c">LWIR Termiki (8–14 µm)</text>
              <rect x="420" y="200" width="160" height="64" rx="8" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
              <text x="500" y="226" textAnchor="middle" fontWeight="600">Radiometriýa</text>
              <text x="500" y="246" textAnchor="middle" fill="#64748b" fontSize="11">Her pikselde °C ölçegi</text>
            </g>
          )}

          {(type === 'uav-anatomy' || type === 'propulsion-lift' || type === 'cv-pipeline' || type === 'cyber-link') && (
            <g fontFamily="DM Sans, sans-serif" fontSize="12" fill="#0f172a">
              <rect x="44" y="114" width="150" height="84" rx="10" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <text x="119" y="150" textAnchor="middle" fontWeight="700">
                {type === 'propulsion-lift'
                  ? 'CW / CCW Pärwane'
                  : type === 'cv-pipeline'
                  ? 'Stereo / RGB Kamera'
                  : type === 'cyber-link'
                  ? 'GCS Dolandyryş'
                  : 'Karkas we Gimbal'}
              </text>
              <text x="119" y="170" textAnchor="middle" fill="#64748b" fontSize="11">
                {type === 'propulsion-lift' ? 'Aýlaw momenti deňligi' : type === 'cyber-link' ? 'AES-256 Şifrleme' : 'Esasy Modul'}
              </text>

              <rect x="246" y="114" width="150" height="84" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="321" y="150" textAnchor="middle" fontWeight="700">
                {type === 'propulsion-lift'
                  ? 'BLDC Motor + ESC'
                  : type === 'cv-pipeline'
                  ? 'Edge-AI / VSLAM'
                  : type === 'cyber-link'
                  ? 'FHSS Radio Kanal'
                  : 'PDB + Awionika'}
              </text>
              <text x="321" y="170" textAnchor="middle" fill="#0369a1" fontSize="11">
                {type === 'cv-pipeline' ? 'Çuňluk we SLAM' : 'Merkezi Baglanyşyk'}
              </text>

              <rect x="448" y="114" width="150" height="84" rx="10" fill="#ffffff" stroke="#0d9488" strokeWidth="2" />
              <text x="523" y="150" textAnchor="middle" fontWeight="700">
                {type === 'propulsion-lift'
                  ? 'Göteriji Güýç (Thrust)'
                  : type === 'cv-pipeline'
                  ? 'Howpsuz Marşrut'
                  : type === 'cyber-link'
                  ? 'UUA + RTH Goragy'
                  : 'Durnukly Uçuş'}
              </text>
              <text x="523" y="170" textAnchor="middle" fill="#64748b" fontSize="11">Netije we Gözegçilik</text>

              <line x1="194" y1="156" x2="242" y2="156" stroke="#0284c7" strokeWidth="2" markerEnd="url(#arrow-sky)" />
              <line x1="396" y1="156" x2="444" y2="156" stroke="#0284c7" strokeWidth="2" markerEnd="url(#arrow-sky)" />
            </g>
          )}
        </svg>
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs text-slate-500">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
