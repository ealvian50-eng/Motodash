import type {
  ChargingStation,
  MotoSettings,
  MusicTrack,
  NavRoute,
  TripLog,
} from '../types/moto';

export const ASSETS = {
  heroBanner: '/src/assets/images/moto_hero_banner_1798512276634.jpg',
  dashcamRoad: '/src/assets/images/dashcam_road_view_1798512277407.jpg',
  albumCover: '/src/assets/images/album_dream_cover_1798512276774.jpg',
} as const;

export const DEFAULT_SETTINGS: MotoSettings = {
  theme: 'racing',
  darkMode: true,
  orientation: 'auto',
  speedUnit: 'km/h',
  regenLevel: 'LOW',
  sideStandInterlock: true,
  masterVolume: 72,
  avasSound: false,
  speedWarning: true,
  navBeep: true,
  bluetooth: true,
  wifi: true,
  offlineMaps: true,
  voiceGuidance: true,
  mapStyle: '3d',
  resolution: '1080P',
  loopMinutes: 3,
  gSensor: 'Sedang',
};

// Realistic 20S lithium pack average cell voltage per group (2S each -> display per cell ~3.66V)
export const INITIAL_CELL_VOLTAGES = [
  3.67, 3.68, 3.66, 3.69, 3.67, 3.68, 3.68, 3.67, 3.66, 3.69,
];

export const CHARGING_STATIONS: ChargingStation[] = [
  {
    id: 'spklu-demangan',
    name: 'SPKLU PLN Demangan',
    operator: 'PLN Mobile',
    powerKw: 7.4,
    distanceKm: 1.2,
    availableSlots: 3,
    totalSlots: 4,
    connector: 'Type 2 AC',
    mapX: 890,
    mapY: 325,
  },
  {
    id: 'spklu-gejayan',
    name: 'Swap & Charge Gejayan',
    operator: 'Volta Point',
    powerKw: 3.3,
    distanceKm: 2.8,
    availableSlots: 5,
    totalSlots: 6,
    connector: 'EV Scooter AC',
    mapX: 300,
    mapY: 310,
  },
  {
    id: 'spklu-ringroad',
    name: 'SPKLU Fast Ring Road',
    operator: 'PLN Fast',
    powerKw: 22,
    distanceKm: 4.5,
    availableSlots: 2,
    totalSlots: 2,
    connector: 'CCS2 / Type 2',
    mapX: 960,
    mapY: 600,
  },
];

export const NAV_ROUTES: NavRoute[] = [
  {
    id: 'demangan',
    name: 'Jl. Raya Demangan',
    totalDistanceKm: 8.4,
    etaMinutes: 17,
    avgSpeedKmh: 62,
    steps: [
      {
        id: 'd1',
        direction: 'right',
        instruction: 'Belok kanan',
        street: 'Jl. Raya Demangan',
        distanceMeters: 250,
        speedLimit: 60,
      },
      {
        id: 'd2',
        direction: 'straight',
        instruction: 'Lurus terus',
        street: 'Jl. Gejayan Utama',
        distanceMeters: 1200,
        speedLimit: 60,
      },
      {
        id: 'd3',
        direction: 'left',
        instruction: 'Belok kiri',
        street: 'Ring Road Utara',
        distanceMeters: 480,
        speedLimit: 80,
      },
    ],
  },
  {
    id: 'spklu-demangan',
    name: 'SPKLU PLN Demangan',
    totalDistanceKm: 1.2,
    etaMinutes: 4,
    avgSpeedKmh: 38,
    isChargingRoute: true,
    steps: [
      {
        id: 'c1',
        direction: 'right',
        instruction: 'Belok kanan ke SPKLU',
        street: 'Area Parkir PLN Demangan',
        distanceMeters: 180,
        speedLimit: 40,
      },
      {
        id: 'c2',
        direction: 'straight',
        instruction: 'Masuk area charger',
        street: 'Bay Type 2 AC (7.4 kW)',
        distanceMeters: 40,
        speedLimit: 20,
      },
    ],
  },
  {
    id: 'sudirman',
    name: 'Jl. Jenderal Sudirman',
    totalDistanceKm: 12.6,
    etaMinutes: 22,
    avgSpeedKmh: 58,
    steps: [
      {
        id: 's1',
        direction: 'straight',
        instruction: 'Lurus terus',
        street: 'Jl. Jenderal Sudirman',
        distanceMeters: 600,
        speedLimit: 60,
      },
      {
        id: 's2',
        direction: 'left',
        instruction: 'Belok kiri',
        street: 'Jl. M.H. Thamrin',
        distanceMeters: 400,
        speedLimit: 50,
      },
    ],
  },
  {
    id: 'lembang',
    name: 'Rute Touring Lembang',
    totalDistanceKm: 19.2,
    etaMinutes: 34,
    avgSpeedKmh: 54,
    steps: [
      {
        id: 'l1',
        direction: 'left',
        instruction: 'Belok kiri menanjak',
        street: 'Jl. Dr. Setiabudi',
        distanceMeters: 380,
        speedLimit: 50,
      },
      {
        id: 'l2',
        direction: 'right',
        instruction: 'Tikungan kanan tajam',
        street: 'Jl. Raya Lembang',
        distanceMeters: 740,
        speedLimit: 40,
      },
    ],
  },
];

export const INITIAL_TRIP_LOGS: TripLog[] = [
  {
    id: 'trip-seed-1',
    dateLabel: 'Kemarin · 17:20',
    distanceKm: 16.4,
    durationSec: 1620,
    avgSpeedKmh: 36,
    maxSpeedKmh: 78,
    energyWh: 475,
    whPerKm: 29,
  },
  {
    id: 'trip-seed-2',
    dateLabel: '26 Des · 08:15',
    distanceKm: 9.2,
    durationSec: 840,
    avgSpeedKmh: 39,
    maxSpeedKmh: 68,
    energyWh: 258,
    whPerKm: 28,
  },
];

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'dream-it-possible',
    title: 'Dream It Possible',
    artist: 'Delacey',
    durationSec: 204,
    coverUrl: ASSETS.albumCover,
    accentFrom: '#38bdf8',
    accentTo: '#c026d3',
    bpm: 108,
    rootHz: 220,
    scaleOffsets: [0, 3, 7, 10, 12, 10, 7, 3],
  },
  {
    id: 'midnight-cruise',
    title: 'Midnight Cruise',
    artist: 'Aero Pulse',
    durationSec: 238,
    coverUrl: ASSETS.albumCover,
    accentFrom: '#06b6d4',
    accentTo: '#3b82f6',
    bpm: 118,
    rootHz: 196,
    scaleOffsets: [0, 2, 7, 9, 12, 9, 7, 5],
  },
  {
    id: 'neon-highway',
    title: 'Neon Highway',
    artist: 'Kova Drift',
    durationSec: 192,
    coverUrl: ASSETS.albumCover,
    accentFrom: '#10b981',
    accentTo: '#06b6d4',
    bpm: 124,
    rootHz: 246.94,
    scaleOffsets: [0, 3, 5, 7, 10, 12, 7, 5],
  },
  {
    id: 'electric-horizon',
    title: 'Electric Horizon',
    artist: 'Nova Sound',
    durationSec: 215,
    coverUrl: ASSETS.albumCover,
    accentFrom: '#f59e0b',
    accentTo: '#ef4444',
    bpm: 112,
    rootHz: 174.61,
    scaleOffsets: [0, 4, 7, 11, 12, 11, 7, 4],
  },
];

export const INITIAL_HISTORY = [
  12, 22, 28, 34, 42, 38, 46, 52, 58, 55, 62, 68, 74, 82, 76, 70, 64, 58, 66,
  72, 68, 60, 56, 63, 68, 71, 68,
].map((speedKmh, idx) => ({
  t: idx,
  speedKmh,
  powerKw:
    idx === 15 || idx === 16 || idx === 21
      ? Number((-0.45 - (idx % 2) * 0.25).toFixed(2))
      : Number(((speedKmh / 68) * 1.65).toFixed(2)),
}));

export function formatSpeed(speedKmh: number, unit: 'km/h' | 'mph'): number {
  return unit === 'mph' ? Math.round(speedKmh * 0.621371) : Math.round(speedKmh);
}

export function formatDistance(km: number, unit: 'km/h' | 'mph'): string {
  const val = unit === 'mph' ? km * 0.621371 : km;
  return val.toFixed(1);
}

export function distanceUnit(unit: 'km/h' | 'mph'): string {
  return unit === 'mph' ? 'mi' : 'km';
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getCompassLabel(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const normalized = ((deg % 360) + 360) % 360;
  return dirs[Math.round(normalized / 45) % 8];
}
