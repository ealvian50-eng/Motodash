import { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Bluetooth,
  ChevronLeft,
  LayoutGrid,
  Signal,
  Wifi,
} from 'lucide-react';
import type { MotoSettings, ScreenId } from '../types/moto';

interface StatusBarProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onOpenQuickPanel: () => void;
  batteryPct: number;
  isRecording: boolean;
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
  onNavigate,
  onOpenQuickPanel,
  batteryPct,
  isRecording,
  settings,
}: StatusBarProps) {
  const [timeStr, setTimeStr] = useState('09:41');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).replace('.', ':')
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="relative z-30 flex items-center justify-between gap-4 px-4 sm:px-6 h-12 shrink-0 border-b border-slate-200/80 dark:border-cyan-400/15 bg-white/80 dark:bg-[#050b16]/85 backdrop-blur-md">
      {/* Left: Time + back affordance */}
      <div className="flex items-center gap-2.5 min-w-0">
        {currentScreen !== 'home' && (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1 -ml-1.5 px-2 h-8 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-cyan-500/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Kembali ke Menu Utama"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        )}
        <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-white tracking-tight whitespace-nowrap shrink-0">
          {timeStr}
        </span>
        {currentScreen !== 'home' && (
          <>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">/</span>
            <span className="text-xs font-medium text-slate-600 dark:text-cyan-200/90 truncate">
              {SCREEN_TITLES[currentScreen]}
            </span>
          </>
        )}
      </div>

      {/* Right: Connectivity icons + battery + Quick Panel button */}
      <div className="flex items-center gap-3 shrink-0">
        {isRecording && currentScreen !== 'dashcam' && (
          <button
            type="button"
            onClick={() => onNavigate('dashcam')}
            className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-rose-600 dark:text-rose-400 hover:opacity-80 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            REC
          </button>
        )}

        <div className="hidden sm:flex items-center gap-2 text-slate-500 dark:text-slate-300">
          {settings.bluetooth && <Bluetooth className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" aria-label="Bluetooth aktif" />}
          {settings.wifi && <Wifi className="w-3.5 h-3.5 text-slate-600 dark:text-slate-200" aria-label="Wi-Fi aktif" />}
          <Signal className="w-3.5 h-3.5 text-slate-600 dark:text-slate-200" aria-label="Sinyal penuh" />
        </div>

        <button
          type="button"
          onClick={() => onNavigate('ev')}
          className="inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold text-slate-800 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Info baterai EV"
        >
          <BatteryCharging className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{Math.round(batteryPct)}%</span>
        </button>

        <button
          type="button"
          onClick={onOpenQuickPanel}
          className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium bg-slate-900/5 dark:bg-cyan-500/15 text-slate-800 dark:text-cyan-200 hover:bg-slate-900/10 dark:hover:bg-cyan-500/25 border border-slate-300/70 dark:border-cyan-400/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Buka Panel Cepat"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Panel Cepat</span>
        </button>
      </div>
    </header>
  );
}
