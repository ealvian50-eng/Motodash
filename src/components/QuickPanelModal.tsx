import {
  Bluetooth,
  Camera,
  Download,
  Leaf,
  Power,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import type { MotoSettings, RideState } from '../types/moto';

interface QuickPanelModalProps {
  open: boolean;
  onClose: () => void;
  ride: RideState;
  settings: MotoSettings;
  onToggleRecording: () => void;
  onScreenshot: () => void;
  onToggleBluetooth: () => void;
  onToggleEngineSound: () => void;
  onToggleOfflineMaps: () => void;
  onToggleEcoMode: () => void;
  onResetTrip: () => void;
  onStandby: () => void;
}

export function QuickPanelModal({
  open,
  onClose,
  ride,
  settings,
  onToggleRecording,
  onScreenshot,
  onToggleBluetooth,
  onToggleEngineSound,
  onToggleOfflineMaps,
  onToggleEcoMode,
  onResetTrip,
  onStandby,
}: QuickPanelModalProps) {
  if (!open) return null;

  const isEco = ride.rideMode === 'ECO';

  const items = [
    {
      id: 'rec',
      label: 'Rekam Perjalanan',
      icon: (
        <span className={`w-6 h-6 rounded-full ${ride.isRecording ? 'bg-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.85)]' : 'bg-rose-500/40 border-2 border-rose-400'}`} />
      ),
      active: ride.isRecording,
      ringClass: ride.isRecording
        ? 'bg-rose-500/20 border-rose-400/70 shadow-[0_0_24px_rgba(244,63,94,0.3)]'
        : 'bg-slate-800/70 border-slate-600/50',
      onClick: onToggleRecording,
    },
    {
      id: 'snap',
      label: 'Screenshot',
      icon: <Camera className="w-6 h-6 text-slate-100" />,
      active: false,
      ringClass: 'bg-slate-700/60 border-slate-400/50 hover:bg-slate-600/70',
      onClick: () => {
        onScreenshot();
        onClose();
      },
    },
    {
      id: 'bt',
      label: 'Bluetooth',
      icon: <Bluetooth className="w-6 h-6 text-white" />,
      active: settings.bluetooth,
      ringClass: settings.bluetooth
        ? 'bg-sky-500/80 border-sky-300 shadow-[0_0_24px_rgba(14,165,233,0.5)]'
        : 'bg-slate-800/70 border-slate-600/50',
      onClick: onToggleBluetooth,
    },
    {
      id: 'engine',
      label: 'Suara Mesin Virtual',
      icon: settings.virtualEngineSound ? (
        <Volume2 className="w-6 h-6 text-amber-300" />
      ) : (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-amber-400" fill="currentColor" aria-hidden="true">
          <path d="M8 5h8v2h-3v2h4l2 2v1h2v-2h2v7h-2v-2h-2v2h-3l-2 2H8l-2-2H4v-2H2v2H0v-7h2v2h2v-2h3V9h4V7H8V5z" />
        </svg>
      ),
      active: settings.virtualEngineSound,
      ringClass: settings.virtualEngineSound
        ? 'bg-amber-500/25 border-amber-400/80 shadow-[0_0_24px_rgba(245,158,11,0.35)]'
        : 'bg-amber-500/10 border-amber-500/35',
      onClick: onToggleEngineSound,
    },
    {
      id: 'offline',
      label: 'Peta Offline',
      icon: <Download className="w-6 h-6 text-emerald-300" />,
      active: settings.offlineMaps,
      ringClass: settings.offlineMaps
        ? 'bg-emerald-500/30 border-emerald-400/80 shadow-[0_0_24px_rgba(16,185,129,0.35)]'
        : 'bg-slate-800/70 border-slate-600/50',
      onClick: onToggleOfflineMaps,
    },
    {
      id: 'eco',
      label: 'Mode Hemat Daya',
      icon: <Leaf className="w-6 h-6 text-emerald-300" />,
      active: isEco,
      ringClass: isEco
        ? 'bg-emerald-500/30 border-emerald-400/80 shadow-[0_0_24px_rgba(16,185,129,0.35)]'
        : 'bg-emerald-500/10 border-emerald-500/35',
      onClick: onToggleEcoMode,
    },
    {
      id: 'reset',
      label: 'Reset Trip',
      icon: <RotateCcw className="w-6 h-6 text-cyan-300" />,
      active: false,
      ringClass: 'bg-cyan-500/15 border-cyan-400/50 hover:bg-cyan-500/25',
      onClick: onResetTrip,
    },
    {
      id: 'exit',
      label: 'Keluar Aplikasi',
      icon: <Power className="w-6 h-6 text-rose-400" />,
      active: false,
      ringClass: 'bg-rose-500/15 border-rose-500/50 hover:bg-rose-500/25',
      onClick: onStandby,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Cepat"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl border border-cyan-400/35 bg-gradient-to-b from-[#0b182c]/95 to-[#060e1c]/95 p-6 sm:p-8 shadow-[0_0_50px_rgba(0,170,255,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-center font-display text-lg font-semibold tracking-wider text-cyan-200 mb-6 uppercase">
          Panel Cepat
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-6">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="group flex flex-col items-center gap-2.5 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-2xl p-2 transition-transform active:scale-95"
            >
              <div
                className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all duration-200 group-hover:scale-105 ${item.ringClass}`}
              >
                {item.icon}
              </div>
              <span className="text-xs font-medium leading-tight text-slate-200 group-hover:text-white">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Cepat"
            className="w-12 h-12 rounded-full border-2 border-slate-500/70 bg-slate-900/80 hover:border-cyan-400 hover:bg-cyan-500/15 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
