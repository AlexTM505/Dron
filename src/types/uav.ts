export type NavSection =
  | 'home'
  | 'simulator'
  | 'academy'
  | 'database'
  | 'technology'
  | 'missions'
  | 'admin';

export type UAVCountry =
  | 'ABŞ'
  | 'Russiýa'
  | 'Hytaý'
  | 'Türkiýe'
  | 'Ysraýyl'
  | 'Eýran'
  | 'Beýik Britaniýa'
  | 'Fransiýa'
  | 'Germaniýa'
  | 'Ýaponiýa'
  | 'Ukraina'
  | 'Hindistan'
  | 'Günorta Koreýa'
  | 'Beýlekiler';

export type UAVCategory =
  | 'Razwedka UUA'
  | 'MALE UUA'
  | 'HALE UUA'
  | 'VTOL UUA'
  | 'Bütin ganatly UUA'
  | 'Köp rotorly UUA'
  | 'Garaşýan ok-däri UUA'
  | 'Söweşjeň uçarmansyz uçar';

export type AirframeSilhouette = 'hale' | 'male' | 'vtol' | 'multirotor' | 'delta' | 'swept';

export interface UAVTimelineEvent {
  year: string;
  event: string;
}

export interface UAVSource {
  title: string;
  publisher: string;
  url: string;
}

export interface UAVProfile {
  id: string;
  name: string;
  country: UAVCountry;
  manufacturer: string;
  category: UAVCategory;
  silhouette: AirframeSilhouette;
  imageUrl?: string;
  firstFlight: string;
  wingspan: string;
  endurance: string;
  ceiling: string;
  summary: string;
  developmentHistory: string;
  documentedPurpose: string;
  technologyDescription: string;
  operators: string[];
  variants: string[];
  timeline: UAVTimelineEvent[];
  sources: UAVSource[];
}

export type DiagramType =
  | 'uav-anatomy'
  | 'flight-controller'
  | 'imu-axes'
  | 'gps-trilateration'
  | 'lipo-safety'
  | 'propulsion-lift'
  | 'lidar-scan'
  | 'thermal-spectrum'
  | 'cv-pipeline'
  | 'cyber-link';

export interface Lesson {
  id: string;
  title: string;
  durationMinutes: number;
  summary: string;
  content: string[];
  keyTakeaways: string[];
  diagramType: DiagramType;
  diagramCaption: string;
  engineeringFormula?: string;
  engineeringSpecs?: { label: string; value: string }[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  category: 'Esaslar' | 'Awionika' | 'Sensorlar' | 'Howpsuzlyk' | 'Emeli Aň';
  level: 'Başlangyç' | 'Orta' | 'Ýokary';
  durationHours: number;
  imageUrl?: string;
  diagramType: DiagramType;
  description: string;
  linkedMissionId: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
}

export interface TechTopic {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  diagramType: DiagramType;
  imageUrl?: string;
  overview: string;
  architecturePoints: string[];
  specs: { label: string; value: string }[];
  relatedCourseId: string;
}

export type CameraMode = 'third-person' | 'fpv' | 'overhead';
export type EnvironmentPreset = 'training-field' | 'mountain-valley' | 'urban-inspection';
export type WeatherCondition = 'clear' | 'fog' | 'windy';
export type FlightAssistMode = 'training' | 'stabilized' | 'acro';
export type DroneModelPreset = 'cadet-fpv-glb' | 'dji-mavic' | 'custom-glb';
export type TargetModelPreset = 'procedural' | 'custom-glb';
export type TankModelPreset = TargetModelPreset;
export type VehicleModelPreset = TargetModelPreset;
export type ParkedCarModelPreset = 'procedural' | 'sedan' | 'suv' | 'custom-glb';
export type CityModelPreset =
  | 'modern-metropolis'
  | 'tactical-outpost'
  | 'night-cyber'
  | 'custom-glb';
export type SimulatorMode = 'target-hunt' | 'waypoint-training';

export interface SimSettings {
  windSpeed: number; // m/s (0 - 15)
  windDirectionDeg: number; // 0 - 360
  weather: WeatherCondition;
  environment: EnvironmentPreset;
  assistMode: FlightAssistMode;
  sensitivity: number; // 0.5 - 1.5
  batteryDrainRate: number; // 0.5 - 2.0 multiplier
  droneModel?: DroneModelPreset;
  customGlbUrl?: string | null;
  customGlbName?: string | null;
  tankModel?: TankModelPreset;
  customTankGlbUrl?: string | null;
  customTankGlbName?: string | null;
  vehicleModel?: VehicleModelPreset;
  customVehicleGlbUrl?: string | null;
  customVehicleGlbName?: string | null;
  parkedCarModel?: ParkedCarModelPreset;
  customParkedCarGlbUrl?: string | null;
  customParkedCarGlbName?: string | null;
  cityModel?: CityModelPreset;
  customCityGlbUrl?: string | null;
  customCityGlbName?: string | null;
  gameMode?: SimulatorMode;
}

export interface Waypoint {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  label: string;
}

export interface MissionConfig {
  id: string;
  title: string;
  category: string;
  difficulty: 'Ýeňil' | 'Orta' | 'Çylşyrymly';
  description: string;
  objectiveSummary: string;
  environment: EnvironmentPreset;
  weather: WeatherCondition;
  windSpeed: number;
  assistMode: FlightAssistMode;
  waypoints: Waypoint[];
  requireLandingAtEnd?: boolean;
  targetPhotoDurationSec?: number;
  isTargetHunt?: boolean;
}

export interface DroneState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  pitch: number; // radians
  roll: number; // radians
  yaw: number; // radians
  throttle: number; // 0..1
  battery: number; // 0..100
  voltage: number; // V
  flightTimeSec: number;
  distanceFlownM: number;
  maxAltitudeM: number;
  maxSpeedMs: number;
  crashed: boolean;
  crashReason?: string;
  landed: boolean;
  completedWaypoints: string[];
  missionCompleted: boolean;
  rotorPhase: number;
}

export interface SimControlInput {
  pitchInput: number; // -1..1 (forward/back)
  rollInput: number; // -1..1 (left/right)
  yawInput: number; // -1..1 (turn left/right)
  throttleInput: number; // -1..1 (descend/ascend)
}

export interface UserProgress {
  completedLessons: Record<string, string[]>; // courseId -> lessonIds
  quizScores: Record<string, number>; // courseId -> percentage 0..100
  completedMissions: string[];
  totalFlightTimeSec: number;
  totalFlights: number;
  assembledParts?: string[];
  completedCodeChallenges?: string[];
}
