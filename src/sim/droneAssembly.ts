export type AssemblyPartId =
  | 'frame'
  | 'pdb'
  | 'esc'
  | 'fc'
  | 'motors'
  | 'gps'
  | 'camera'
  | 'battery-props';

export interface AssemblyPartSpec {
  id: AssemblyPartId;
  order: number;
  name: string;
  shortName: string;
  category: 'Karkas' | 'Güýç' | 'Awionika' | 'Hereket' | 'Sensor';
  massGrams: number;
  thrustContributionG: number;
  requires: AssemblyPartId[];
  mountLocation: string;
  role: string;
  wiringNote: string;
  explodedOffset: [number, number, number];
  imageUrl?: string;
  imageFocus?: 'center' | 'left' | 'right';
  imageCaption?: string;
}

export interface RealDronePhoto {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
}

export const REAL_DRONE_GALLERY: RealDronePhoto[] = [
  {
    id: 'assembled-quad',
    title: '5" Taktiki Karbon Kwadrokopter (Doly Ýygnalan)',
    subtitle: '3K karbon karkas, 6S LiPo batareýa, GNSS mast we öňki gimbal kamera bilen',
    imageUrl: '/src/assets/images/drone_assembly_real_quad_1796456504231.jpg',
  },
  {
    id: 'skyranger-bench',
    title: 'Senagat we Gözegçilik Kwadrokopter Stendi',
    subtitle: 'Uzak uçuşly dört rotorly karkas we aşaky optiki payload ulgamy',
    imageUrl: '/src/assets/images/uavs/sky-ranger-r70.jpg',
  },
  {
    id: 'lidar-quad',
    title: 'Kartalaşdyryş we LiDAR Kwadrokopteri',
    subtitle: 'Ýokary takyklykly 3-oklu optiki we lazer sensorly häzirki zaman platformasy',
    imageUrl: '/src/assets/images/academy_lidar_mapping_1796015922593.jpg',
  },
  {
    id: 'tactical-kargu',
    title: 'Taktiki Kwadrokopter Konstruksiýasy',
    subtitle: 'Simmetrik dört golly şassi, brushless motorlar we burun sensor moduly',
    imageUrl: '/src/assets/images/uavs/stm-kargu.png',
  },
];

export const ASSEMBLY_PARTS: AssemblyPartSpec[] = [
  {
    id: 'frame',
    order: 1,
    name: 'Karbon X-Karkas (5" Frame)',
    shortName: 'Karkas',
    category: 'Karkas',
    massGrams: 145,
    thrustContributionG: 0,
    requires: [],
    mountLocation: 'Merkezi şassi we 4 gol',
    role: 'Ähli elektronika modullaryny we motorlary berkitmek üçin berk 3K uglerod süýüm konstruksiýasy.',
    wiringNote: 'Gurluşyk esasy: 30.5×30.5 mm merkezi M3 bolt ýerleri we rezin titreme amortizatorlary.',
    explodedOffset: [0, -0.34, 0],
    imageUrl: '/src/assets/images/drone_part_carbon_frame_1796456504061.jpg',
    imageFocus: 'center',
    imageCaption: '3K uglerod süýümli 5" X-karkas we bürünç diregler (standoffs)',
  },
  {
    id: 'pdb',
    order: 2,
    name: 'PDB Güýç Paýlaýjy Plata + XT60',
    shortName: 'PDB Plata',
    category: 'Güýç',
    massGrams: 24,
    thrustContributionG: 0,
    requires: ['frame'],
    mountLocation: 'Aşaky merkezi gatlak',
    role: '6S LiPo batareýadan gelýän ýokary toky (120A çenli) ESC we 5V/12V BEC liniýalaryna paýlaýar.',
    wiringNote: 'XT60 giriş (+ gyzyl / - gara) → 1000µF kondensator bilen tolkun süzgüji.',
    explodedOffset: [0, -0.22, 0],
    imageUrl: '/src/assets/images/drone_part_pdb_esc_1796456503050.jpg',
    imageFocus: 'left',
    imageCaption: 'Çepde: PDB Güýç Paýlaýjy Plata, XT60 rozetkasy we 1000µF kondensator',
  },
  {
    id: 'esc',
    order: 3,
    name: '4-in-1 BLHeli32 ESC (55A)',
    shortName: '4-in-1 ESC',
    category: 'Güýç',
    massGrams: 18,
    thrustContributionG: 0,
    requires: ['pdb'],
    mountLocation: 'Orta steck (PDB üstünde)',
    role: 'Uçuş dolandyryjysynyň DShot600 sanly signallaryny 3 fazaly motor tokuna öwürýär.',
    wiringNote: '4×3 motor fazalaryna lehimlenýär we 8-pin şleýf bilen FC-ä birikdirilýär.',
    explodedOffset: [0, 0.25, 0],
    imageUrl: '/src/assets/images/drone_part_pdb_esc_1796456503050.jpg',
    imageFocus: 'right',
    imageCaption: 'Sagda: 4-in-1 55A BLHeli32 ESC platasy we alýumin sowadyjy radiator',
  },
  {
    id: 'fc',
    order: 4,
    name: 'Uçuş Dolandyryjysy (F7 + Dual IMU)',
    shortName: 'Uçuş Dolandyryjysy',
    category: 'Awionika',
    massGrams: 14,
    thrustContributionG: 0,
    requires: ['esc'],
    mountLocation: 'Ýokarky steck gatlagy',
    role: 'STM32F7 prosessory, giroskop/akselerometr (IMU), barometr we PID stabilizasiýa beýnisi.',
    wiringNote: 'UART1 → Telemetriýa, UART3 → GNSS/Kompas, I2C → Barometr, USB-C → Konfigurator.',
    explodedOffset: [0, 0.44, 0],
    imageUrl: '/src/assets/images/tech_flight_controller_1796015922874.jpg',
    imageFocus: 'center',
    imageCaption: 'F7 Uçuş Dolandyryjysy, giroskop moduly we awionika birikdirijileri',
  },
  {
    id: 'motors',
    order: 5,
    name: '4× Fırçasız Motor (2207 1950KV)',
    shortName: 'Motorlar (×4)',
    category: 'Hereket',
    massGrams: 136,
    thrustContributionG: 0,
    requires: ['frame', 'esc'],
    mountLocation: 'Dört goluň uçlary',
    role: 'Ýokary öndürijilikli neodim magnitli we mis sargyly brushless motorlar.',
    wiringNote: 'Her motordan 3 sany silikon sim ESC padlaryna birikýär (CW/CCW ugry sazlanýar).',
    explodedOffset: [0, 0.38, 0],
    imageUrl: '/src/assets/images/drone_part_motors_1796456504137.jpg',
    imageFocus: 'center',
    imageCaption: '4× 2207 1950KV fırçasız motorlar: mis sargy we titanium oklar',
  },
  {
    id: 'gps',
    order: 6,
    name: 'GNSS M10 + Kompas Antennasy',
    shortName: 'GNSS + Kompas',
    category: 'Sensor',
    massGrams: 22,
    thrustContributionG: 0,
    requires: ['fc'],
    mountLocation: 'Arka karbon sütünde',
    role: 'GPS/Galileo/BeiDou hemra koordinatlaryny we magnit ugruny (±1.5 m takyklyk) ölçeýär.',
    wiringNote: 'TX/RX UART portuna we SDA/SCL I2C kompas liniýasyna çatylýar.',
    explodedOffset: [0, 0.58, 0.36],
    imageCaption: 'Keramiki patch GNSS M10 kabul edijisi we magnit kompas moduly',
  },
  {
    id: 'camera',
    order: 7,
    name: '3-Oklu Gimbal Kamera + ToF Sensor',
    shortName: 'Gimbal Kamera',
    category: 'Sensor',
    massGrams: 82,
    thrustContributionG: 0,
    requires: ['frame', 'fc'],
    mountLocation: 'Öňki burun nokady',
    role: 'Stabilizirlenen 4K optiki kamera we öňdäki päsgelçilikleri duýýan aralyk sensory.',
    wiringNote: 'MIPI wideo liniýasy + 5V/9V BEC energiýa we MAVLink kamera dolandyryşy.',
    explodedOffset: [0, -0.08, -0.68],
    imageUrl: '/src/assets/images/drone_part_gimbal_camera_1796456505444.jpg',
    imageFocus: 'center',
    imageCaption: '4K optiki linza, 3-oklu gimbal we öňki ToF aralyk sensory',
  },
  {
    id: 'battery-props',
    order: 8,
    name: '6S LiPo (2200mAh) + 4× CW/CCW Pärwane',
    shortName: 'Batareýa + Pärwane',
    category: 'Hereket',
    massGrams: 375,
    thrustContributionG: 2640,
    requires: ['pdb', 'motors', 'fc'],
    mountLocation: 'Ýokarky batareýa düşegi we rotor okları',
    role: '25.2V energiýa üpjünçiligi we garşylykly aýlanýan aerodinamiki pärwaneler (CW/CCW).',
    wiringNote: 'CW pärwaneler M1/M4-e, CCW pärwaneler M2/M3-e berkidilýär; iň soňky etapda çatylýar.',
    explodedOffset: [0, 0.68, 0],
    imageUrl: '/src/assets/images/drone_part_battery_props_1796456505499.jpg',
    imageFocus: 'center',
    imageCaption: '6S 2200mAh LiPo batareýa (XT60) we 4× 5" karbon CW/CCW pärwaneler',
  },
];

export const REQUIRED_FLIGHT_PARTS: AssemblyPartId[] = [
  'frame',
  'pdb',
  'esc',
  'fc',
  'motors',
  'battery-props',
];

export interface AssemblyTelemetry {
  installedCount: number;
  totalCount: number;
  completionPct: number;
  totalMassG: number;
  totalThrustG: number;
  thrustToWeight: number;
  estimatedFlightMin: number;
  isFlightReady: boolean;
  hasNavigationReady: boolean;
  missingForFlight: AssemblyPartId[];
}

export function getPartSpec(id: AssemblyPartId): AssemblyPartSpec {
  const found = ASSEMBLY_PARTS.find((p) => p.id === id);
  if (!found) {
    throw new Error(`Unknown part id: ${id}`);
  }
  return found;
}

export function getMissingPrerequisites(
  partId: AssemblyPartId,
  installed: AssemblyPartId[]
): AssemblyPartId[] {
  const spec = getPartSpec(partId);
  const installedSet = new Set(installed);
  return spec.requires.filter((req) => !installedSet.has(req));
}

export function canInstallPart(partId: AssemblyPartId, installed: AssemblyPartId[]): boolean {
  if (installed.includes(partId)) return true;
  return getMissingPrerequisites(partId, installed).length === 0;
}

export function installPartSafe(
  partId: AssemblyPartId,
  installed: AssemblyPartId[]
): { installed: AssemblyPartId[]; added: boolean; missing: AssemblyPartId[] } {
  if (installed.includes(partId)) {
    return { installed, added: false, missing: [] };
  }
  const missing = getMissingPrerequisites(partId, installed);
  if (missing.length > 0) {
    return { installed, added: false, missing };
  }
  return {
    installed: [...installed, partId],
    added: true,
    missing: [],
  };
}

export function removePartWithDependents(
  partId: AssemblyPartId,
  installed: AssemblyPartId[]
): AssemblyPartId[] {
  const toRemove = new Set<AssemblyPartId>([partId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const part of ASSEMBLY_PARTS) {
      if (!toRemove.has(part.id) && part.requires.some((req) => toRemove.has(req))) {
        toRemove.add(part.id);
        changed = true;
      }
    }
  }
  return installed.filter((id) => !toRemove.has(id));
}

export function computeAssemblyTelemetry(installed: AssemblyPartId[]): AssemblyTelemetry {
  const set = new Set(installed);
  let totalMassG = 0;
  let totalThrustG = 0;

  for (const part of ASSEMBLY_PARTS) {
    if (set.has(part.id)) {
      totalMassG += part.massGrams;
      totalThrustG += part.thrustContributionG;
    }
  }

  const missingForFlight = REQUIRED_FLIGHT_PARTS.filter((id) => !set.has(id));
  const isFlightReady = missingForFlight.length === 0;
  const hasNavigationReady = isFlightReady && set.has('gps') && set.has('camera');
  const thrustToWeight = totalMassG > 0 ? Number((totalThrustG / totalMassG).toFixed(2)) : 0;

  // Approximate hover flight endurance based on 6S 2200mAh (~48.8Wh) and hovering watt draw (~115W/kg)
  const hoverPowerWatts = Math.max(40, (totalMassG / 1000) * 145);
  const estimatedFlightMin =
    set.has('battery-props') && isFlightReady
      ? Number(((48.8 / hoverPowerWatts) * 60 * 0.85).toFixed(1))
      : 0;

  return {
    installedCount: installed.length,
    totalCount: ASSEMBLY_PARTS.length,
    completionPct: Math.round((installed.length / ASSEMBLY_PARTS.length) * 100),
    totalMassG,
    totalThrustG,
    thrustToWeight,
    estimatedFlightMin,
    isFlightReady,
    hasNavigationReady,
    missingForFlight,
  };
}
