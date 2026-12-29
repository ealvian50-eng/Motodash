import { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Bluetooth,
  ChevronLeft,
  LayoutGrid,
  Smartphone,
  Tablet,
  Zap,
} from 'lucide-react';
import type { MotoSettings, RideState, ScreenId } from '../types/moto';

interface StatusBarProps {
  currentScreen: ScreenId;
  isPortrait: boolean;
  onNavigate: (screen: ScreenId) => void;
  onOpenQuickPanel: () => void;
  onToggleOrientation: () => void;
  ride: RideState;
  settings: MotoSettings;
}

const SCREEN_TITLES: Record<ScreenId, string> = {
  home: 'Menu Utama',
  cockpit: 'Cockpit',
  navigation: 'Navigasi',
  ev: 'EV System',
  dashcam: 'Dashcam',
  telemetry: 'Telemetri',
  media: 'Media',
  settings: 'Pengaturan',
};

export function StatusBar({
  currentScreen,
  isPortrait,
  onNavigate,
  onOpenQuickPanel,
  onToggleOrientation,
  ride,
  settings,
}: StatusBarProps) {
  const [timeStr, setTimeStr] = useState('09:41');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now
          .toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          })
          .replace('.', ':')
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  const stateLabel = ride.isCharging ? 'CHG' : ride.gear === 'P' ? 'P' : ride.gear === 'R' ? 'R' : 'READY';
  const stateClass = ride.isCharging
    ? 'text-emerald-600 dark:text-emerald-400'
    : ride.gear === 'P'
    ? 'text-amber-600 dark:text-amber-300'
    : ride.gear === 'R'
    ? 'text-rose-600 dark:text-rose-400'
    : 'text-emerald-600 dark:text-emerald-400';

  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-3 sm:px-5 h-12 shrink-0 border-b border-slate-200/80 dark:border-cyan-400/15 bg-white/85 dark:bg-[#050b16]/90 backdrop-blur-md">
      {/* Left: Back + Clock + Active EV Screen */}
      <div className="flex items-center gap-2 min-w-0">
        {currentScreen !== 'home' && (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-cyan-500/15 transition-colors shrink-0 cursor-pointer"
            aria-label="Kembali ke Menu Utama"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
        <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-white tracking-tight whitespace-nowrap shrink-0">
          {timeStr}
        </span>
        {!isPortrait && currentScreen !== 'home' && (
          <>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">/</span>
            <span className="text-xs font-medium text-slate-600 dark:text-cyan-200/90 truncate">
              {SCREEN_TITLES[currentScreen]}
            </span>
          </>
        )}
        <span className={`font-display text-xs font-bold tracking-wider ml-1 ${stateClass} whitespace-nowrap shrink-0`}>
          {ride.isCharging && <Zap className="inline w-3 h-3 mr-0.5 -mt-0.5" />}
          {stateLabel}
        </span>
      </div>

      {/* Right: Clean EV Status + Orientation Switch + Quick Panel */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {!isPortrait && settings.bluetooth && (
          <Bluetooth className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" aria-label="Bluetooth aktif" />
        )}

        <button
          type="button"
          onClick={() => onNavigate('ev')}
          className="inline-flex items-center gap-1 text-xs font-mono-num font-semibold text-slate-800 dark:text-slate-100 hover:text-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-1.5 h-8 rounded-lg"
          aria-label="Info baterai EV"
        >
          <BatteryCharging
            className={`w-4 h-4 ${
              ride.batteryPct < 20
                ? 'text-rose-500'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          />
          <span>{Math.round(ride.batteryPct)}%</span>
        </button>

        <button
          type="button"
          onClick={onToggleOrientation}
          className="inline-flex items-center gap-1 px-2 h-8 rounded-lg text-xs font-medium bg-slate-900/5 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-700 border border-slate-300/70 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title={isPortrait ? 'Beralih ke mode Landscape' : 'Beralih ke mode Portrait'}
          aria-label="Ubah orientasi layar"
        >
          {isPortrait ? (
            <Tablet className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-300" />
          ) : (
            <Smartphone className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-300" />
          )}
          {!isPortrait && (
            <span className="hidden sm:inline">
              {settings.orientation === 'portrait'
                ? 'Portrait'
                : settings.orientation === 'landscape'
                ? 'Landscape'
                : 'Auto'}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenQuickPanel}
          className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium bg-sky-500/15 dark:bg-cyan-500/15 text-sky-700 dark:text-cyan-200 hover:bg-sky-500/25 dark:hover:bg-cyan-500/25 border border-sky-400/35 dark:border-cyan-400/35 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Buka Panel Cepat"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          {!isPortrait && <span className="hidden sm:inline">Panel</span>}
        </button>
      </div>
    </header>
  );
}
