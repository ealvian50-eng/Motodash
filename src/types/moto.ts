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

export type EvGear = 'P' | 'R' | 'D';

export type RegenLevel = 'OFF' | 'LOW' | 'HIGH';

export type OrientationMode = 'auto' | 'portrait' | 'landscape';

export type DashboardTheme = 'neon' | 'racing' | 'minimalis';

export type SpeedUnit = 'km/h' | 'mph';

export type SettingsCategory =
  | 'tampilan'
  | 'ev'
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
  orientation: OrientationMode;
  speedUnit: SpeedUnit;
  regenLevel: RegenLevel;
  sideStandInterlock: boolean;
  masterVolume: number;
  avasSound: boolean;
  speedWarning: boolean;
  navBeep: boolean;
  bluetooth: boolean;
  wifi: boolean;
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

export interface ChargingStation {
  id: string;
  name: string;
  operator: string;
  powerKw: number;
  distanceKm: number;
  availableSlots: number;
  totalSlots: number;
  connector: string;
  mapX: number;
  mapY: number;
}

export interface NavRoute {
  id: string;
  name: string;
  totalDistanceKm: number;
  etaMinutes: number;
  avgSpeedKmh: number;
  isChargingRoute?: boolean;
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

export interface TripLog {
  id: string;
  dateLabel: string;
  distanceKm: number;
  durationSec: number;
  avgSpeedKmh: number;
  maxSpeedKmh: number;
  energyWh: number;
  whPerKm: number;
}

export interface TelemetryPoint {
  t: number;
  speedKmh: number;
  powerKw: number; // positive = discharge, negative = regen
}

export interface RideState {
  gear: EvGear;
  sideStandDown: boolean;
  isCharging: boolean;
  chargePowerKw: number;
  isRiding: boolean;
  autoCruise: boolean;
  speedKmh: number;
  headingDeg: number;
  rideMode: RideMode;
  tripKm: number;
  odoKm: number;
  batteryPct: number;
  batteryHealthPct: number;
  rangeKm: number;
  voltageV: number;
  currentA: number;
  powerKw: number; // positive = draw, negative = regen
  regenKw: number;
  tripEnergyWh: number;
  tripRegenWh: number;
  efficiencyWhKm: number;
  motorTempC: number;
  controllerTempC: number;
  batteryTempC: number;
  cellVoltages: number[]; // 10 sampled groups representing 20S pack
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
