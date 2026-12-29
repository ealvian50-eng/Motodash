import {
  Bluetooth,
  Camera,
  Leaf,
  PlugZap,
  Power,
  RotateCcw,
  Volume2,
  Waves,
  X,
  Zap,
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
  onToggleAvas: () => void;
  onCycleRegen: () => void;
  onToggleCharging: () => void;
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
  onToggleAvas,
  onCycleRegen,
  onToggleCharging,
  onToggleEcoMode,
  onResetTrip,
  onStandby,
}: QuickPanelModalProps) {
  if (!open) return null;

  const isEco = ride.rideMode === 'ECO';

  const items = [
    {
      id: 'rec',
      label: ride.isRecording ? 'Stop Rekam' : 'Rekam Cam',
      icon: (
        <span
          className={`w-6 h-6 rounded-full ${
            ride.isRecording
              ? 'bg-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.85)]'
              : 'bg-rose-500/40 border-2 border-rose-400'
          }`}
        />
      ),
      ringClass: ride.isRecording
        ? 'bg-rose-500/20 border-rose-400/70'
        : 'bg-slate-800/70 border-slate-600/50',
      onClick: onToggleRecording,
    },
    {
      id: 'snap',
      label: 'Screenshot',
      icon: <Camera className="w-6 h-6 text-slate-100" />,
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
      ringClass: settings.bluetooth
        ? 'bg-sky-500/80 border-sky-300 shadow-[0_0_20px_rgba(14,165,233,0.45)]'
        : 'bg-slate-800/70 border-slate-600/50',
      onClick: onToggleBluetooth,
    },
    {
      id: 'avas',
      label: settings.avasSound ? 'AVAS Aktif' : 'Suara AVAS',
      icon: settings.avasSound ? (
        <Volume2 className="w-6 h-6 text-cyan-200" />
      ) : (
        <Waves className="w-6 h-6 text-cyan-300" />
      ),
      ringClass: settings.avasSound
        ? 'bg-cyan-500/30 border-cyan-300 shadow-[0_0_20px_rgba(0,212,255,0.4)]'
        : 'bg-cyan-500/10 border-cyan-500/35',
      onClick: onToggleAvas,
    },
    {
      id: 'regen',
      label: `Regen: ${settings.regenLevel}`,
      icon: <Zap className="w-6 h-6 text-emerald-300" />,
      ringClass:
        settings.regenLevel !== 'OFF'
          ? 'bg-emerald-500/25 border-emerald-400/80'
          : 'bg-slate-800/70 border-slate-600/50',
      onClick: onCycleRegen,
    },
    {
      id: 'charge',
      label: ride.isCharging ? 'Stop Charge' : 'Charge EV',
      icon: <PlugZap className="w-6 h-6 text-emerald-300" />,
      ringClass: ride.isCharging
        ? 'bg-emerald-500/35 border-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
        : 'bg-emerald-500/10 border-emerald-500/35',
      onClick: onToggleCharging,
    },
    {
      id: 'eco',
      label: 'Mode ECO',
      icon: <Leaf className="w-6 h-6 text-emerald-300" />,
      ringClass: isEco
        ? 'bg-emerald-500/30 border-emerald-400/80'
        : 'bg-slate-800/70 border-slate-600/50',
      onClick: onToggleEcoMode,
    },
    {
      id: 'reset',
      label: 'Reset Trip',
      icon: <RotateCcw className="w-6 h-6 text-cyan-300" />,
      ringClass: 'bg-cyan-500/15 border-cyan-400/50',
      onClick: onResetTrip,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Cepat EV"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl border border-cyan-400/35 bg-gradient-to-b from-[#0b182c]/95 to-[#060e1c]/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-center font-display text-base font-semibold tracking-wider text-cyan-200 mb-5 uppercase">
          Panel Cepat EV
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="group flex flex-col items-center gap-2 text-center cursor-pointer rounded-2xl p-1.5 transition-transform active:scale-95"
            >
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 flex items-center justify-center transition-all group-hover:scale-105 ${item.ringClass}`}
              >
                {item.icon}
              </div>
              <span className="text-xs font-medium leading-tight text-slate-200">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-7 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onStandby}
            className="inline-flex items-center gap-2 px-4 h-11 rounded-full border border-rose-400/50 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 text-xs font-semibold cursor-pointer"
          >
            <Power className="w-4 h-4" />
            <span>Standby</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Cepat"
            className="w-11 h-11 rounded-full border-2 border-slate-500/70 bg-slate-900/80 hover:border-cyan-400 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
