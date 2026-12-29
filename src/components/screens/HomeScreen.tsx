import {
  Activity,
  BatteryCharging,
  ChevronRight,
  Gauge,
  MapPin,
  Music,
  Settings,
  Video,
  Zap,
} from 'lucide-react';
import { ASSETS, distanceUnit } from '../../data/motoData';
import type { MotoSettings, RideState, ScreenId } from '../../types/moto';

interface HomeScreenProps {
  isPortrait: boolean;
  ride: RideState;
  settings: MotoSettings;
  onNavigate: (screen: ScreenId) => void;
  onReadyToRide: () => void;
}

const MENU_TILES: Array<{
  id: ScreenId;
  label: string;
  icon: typeof Gauge;
  boxClass: string;
  iconClass: string;
}> = [
  {
    id: 'cockpit',
    label: 'Cockpit',
    icon: Gauge,
    boxClass:
      'from-sky-500/35 to-blue-900/65 border-sky-400/65 shadow-[0_0_24px_-6px_rgba(56,189,248,0.55)] hover:border-sky-300',
    iconClass: 'text-sky-200 drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]',
  },
  {
    id: 'navigation',
    label: 'Navigasi',
    icon: MapPin,
    boxClass:
      'from-emerald-500/30 to-teal-950/75 border-emerald-400/65 shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)] hover:border-emerald-300',
    iconClass: 'text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.85)]',
  },
  {
    id: 'ev',
    label: 'Baterai EV',
    icon: BatteryCharging,
    boxClass:
      'from-green-500/30 to-emerald-950/75 border-green-400/65 shadow-[0_0_24px_-6px_rgba(74,222,128,0.5)] hover:border-green-300',
    iconClass: 'text-green-300 drop-shadow-[0_0_8px_rgba(74,222,128,0.85)]',
  },
  {
    id: 'dashcam',
    label: 'Dashcam',
    icon: Video,
    boxClass:
      'from-indigo-500/35 to-violet-950/75 border-violet-400/65 shadow-[0_0_24px_-6px_rgba(139,92,246,0.55)] hover:border-violet-300',
    iconClass: 'text-violet-200 drop-shadow-[0_0_8px_rgba(167,139,250,0.85)]',
  },
  {
    id: 'media',
    label: 'Media',
    icon: Music,
    boxClass:
      'from-amber-500/35 to-orange-950/75 border-amber-400/65 shadow-[0_0_24px_-6px_rgba(245,158,11,0.55)] hover:border-amber-300',
    iconClass: 'text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.85)]',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    boxClass:
      'from-slate-500/35 to-slate-900/80 border-slate-300/60 shadow-[0_0_20px_-6px_rgba(148,163,184,0.4)] hover:border-slate-200',
    iconClass: 'text-slate-100',
  },
];

export function HomeScreen({
  isPortrait,
  ride,
  settings,
  onNavigate,
  onReadyToRide,
}: HomeScreenProps) {
  const unit = distanceUnit(settings.speedUnit);
  const rangeDisplay = Math.round(
    settings.speedUnit === 'mph' ? ride.rangeKm * 0.621371 : ride.rangeKm
  );

  return (
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar">
      {/* Hero Banner */}
      <div
        className={`relative shrink-0 overflow-hidden bg-[#020712] ${
          isPortrait ? 'h-44' : 'h-48 sm:h-60 lg:h-64'
        }`}
      >
        <img
          src={ASSETS.heroBanner}
          alt="Siluet motor listrik futuristik Moto Dash"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020712]/70 via-[#020712]/20 to-[#040a16]" />

        <div className="relative z-10 flex flex-col items-center justify-between h-full py-5 px-4 text-center">
          <div>
            <h1
              className={`font-display italic font-bold tracking-wide text-white drop-shadow-[0_4px_24px_rgba(0,180,255,0.55)] ${
                isPortrait ? 'text-4xl' : 'text-4xl sm:text-5xl lg:text-6xl'
              }`}
            >
              MOTO DASH
            </h1>
            <p className="mt-1 font-display text-[11px] sm:text-xs tracking-[0.26em] uppercase text-cyan-200/90">
              Electric Mobility · Ready to Ride
            </p>
          </div>

          {/* Unboxed EV quick readout */}
          <div className="flex items-center gap-3 text-xs font-mono-num text-cyan-100/95 bg-black/35 backdrop-blur-sm px-4 py-1.5 rounded-full border border-cyan-400/25">
            <span>{Math.round(ride.batteryPct)}% SOC</span>
            <span aria-hidden="true" className="text-cyan-500/60">·</span>
            <span>{rangeDisplay} {unit}</span>
            <span aria-hidden="true" className="text-cyan-500/60">·</span>
            <span className={ride.isCharging ? 'text-emerald-300 font-semibold' : 'text-cyan-200'}>
              {ride.isCharging ? 'Mengisi Daya' : `Regen ${settings.regenLevel}`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Tile Launcher */}
      <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pb-5 pt-3 max-w-4xl mx-auto w-full gap-4">
        <div
          className={`grid gap-3 ${
            isPortrait ? 'grid-cols-2' : 'grid-cols-3 sm:gap-4'
          }`}
        >
          {MENU_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => onNavigate(tile.id)}
                className={`group relative flex flex-col items-center justify-center gap-2 rounded-2xl border bg-gradient-to-b transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                  isPortrait ? 'h-24' : 'h-28 sm:h-32'
                } ${tile.boxClass}`}
              >
                <Icon
                  className={`transition-transform duration-200 group-hover:scale-110 ${
                    isPortrait ? 'w-9 h-9' : 'w-10 h-10 sm:w-11 sm:h-11'
                  } ${tile.iconClass}`}
                />
                <span className="text-sm font-semibold text-white tracking-wide">
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className={`flex gap-3 ${isPortrait ? 'flex-col' : 'flex-row items-center'}`}>
          <button
            type="button"
            onClick={onReadyToRide}
            className="flex-1 flex items-center justify-between gap-4 px-5 h-14 rounded-full border border-cyan-400/50 bg-gradient-to-r from-[#07182f] via-[#0a2342] to-[#07182f] hover:border-cyan-300 shadow-[0_0_24px_-6px_rgba(0,212,255,0.45)] transition-all active:scale-[0.99] cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
                <Zap className="w-5 h-5 text-emerald-300" />
              </div>
              <span className="font-display text-base sm:text-lg font-semibold text-white tracking-wide">
                {ride.isCharging ? 'Lepas Charger & Jalan' : 'Ready to Ride'}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-cyan-300 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('telemetry')}
            className="flex items-center justify-center gap-2 px-5 h-12 sm:h-14 rounded-full border border-slate-300/70 dark:border-cyan-400/35 bg-white/85 dark:bg-[#081529]/90 hover:border-cyan-400 text-slate-800 dark:text-cyan-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Activity className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
            <span>Telemetri & Riwayat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
