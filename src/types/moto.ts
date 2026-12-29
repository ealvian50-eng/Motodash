export type ScreenId =
  | 'home'
  | 'cockpit'
  | 'navigation'
  | 'ev'
  | 'dashcam'
  | 'telemetry'
  | 'media'
  | 'settings';

export type RideMode = 'ECO' | 'NORMAL' | 'SPORT';

export type DashboardTheme = 'neon' | 'racing' | 'minimalis';

export type SpeedUnit = 'km/h' | 'mph';

export type SettingsCategory =
  | 'tampilan'
  | 'suara'
  | 'konektivitas'
  | 'peta'
  | 'perekaman';

export type MapStyleMode = '3d' | '2d';

export type DashcamResolution = '1080P' | '4K';

export type GSensorSensitivity = 'Rendah' | 'Sedang' | 'Tinggi';

export interface MotoSettings {
  theme: DashboardTheme;
  darkMode: boolean;
  speedUnit: SpeedUnit;
  masterVolume: number;
  virtualEngineSound: boolean;
  speedWarning: boolean;
  navBeep: boolean;
  bluetooth: boolean;
  wifi: boolean;
  callNotifications: boolean;
  offlineMaps: boolean;
  voiceGuidance: boolean;
  mapStyle: MapStyleMode;
  resolution: DashcamResolution;
  loopMinutes: 1 | 3 | 5;
  gSensor: GSensorSensitivity;
}

export interface RouteStep {
  id: string;
  direction: 'right' | 'left' | 'straight' | 'uturn';
  instruction: string;
  street: string;
  distanceMeters: number;
  speedLimit: number;
}

export interface NavRoute {
  id: string;
  name: string;
  totalDistanceKm: number;
  etaMinutes: number;
  avgSpeedKmh: number;
  steps: RouteStep[];
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  coverUrl: string;
  accentFrom: string;
  accentTo: string;
  bpm: number;
  rootHz: number;
  scaleOffsets: number[];
}

export interface DashcamSnapshot {
  id: string;
  timestamp: string;
  resolution: DashcamResolution;
  speedKmh: number;
  locked: boolean;
}

export interface TelemetryPoint {
  t: number;
  speedKmh: number;
  powerKw: number;
}

export interface RideState {
  isRiding: boolean;
  autoCruise: boolean;
  speedKmh: number;
  headingDeg: number;
  rideMode: RideMode;
  tripKm: number;
  odoKm: number;
  batteryPct: number;
  rangeKm: number;
  voltageV: number;
  currentA: number;
  powerKw: number;
  motorTempC: number;
  batteryTempC: number;
  cellLevels: number[];
  maxSpeedKmh: number;
  avgSpeedKmh: number;
  rideSeconds: number;
  leanAngleDeg: number;
  gForce: number;
  history: TelemetryPoint[];
  isRecording: boolean;
  recordingSeconds: number;
  clipLocked: boolean;
}
