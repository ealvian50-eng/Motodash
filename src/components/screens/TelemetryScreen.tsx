import { useState } from 'react';
import {
  BarChart3,
  Clock,
  Crosshair,
  Gauge,
  Leaf,
  Save,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  distanceUnit,
  formatDistance,
  formatDuration,
  formatSpeed,
} from '../../data/motoData';
import type { MotoSettings, RideState, TripLog } from '../../types/moto';

interface TelemetryScreenProps {
  isPortrait: boolean;
  ride: RideState;
  settings: MotoSettings;
  tripLogs: TripLog[];
  onSaveTrip: () => void;
  onDeleteTrip: (id: string) => void;
}

export function TelemetryScreen({
  isPortrait,
  ride,
  settings,
  tripLogs,
  onSaveTrip,
  onDeleteTrip,
}: TelemetryScreenProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const unit = distanceUnit(settings.speedUnit);

  const history =
    ride.history.length >= 2
      ? ride.history
      : [
          { t: 0, speedKmh: 0, powerKw: 0 },
          { t: 1, speedKmh: 68, powerKw: 1.65 },
        ];
  const maxVal = Math.max(100, ...history.map((p) => p.speedKmh));

  const W = 800;
  const H = 120;
  const padX = 8;
  const padY = 12;

  const coords = history.map((pt, i) => {
    const x = padX + (i / (history.length - 1)) * (W - padX * 2);
    const y = H - padY - (pt.speedKmh / maxVal) * (H - padY * 2);
    return { x, y, pt };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${H} L ${coords[0].x.toFixed(1)} ${H} Z`;
  const hovered = hoverIdx !== null ? coords[hoverIdx] : null;
  const leanSign = ride.leanAngleDeg >= 0 ? '+' : '';

  const stats = [
    {
      label: 'Rata-rata',
      value: `${formatSpeed(ride.avgSpeedKmh, settings.speedUnit)}`,
      unit: settings.speedUnit,
      icon: Gauge,
      color: 'text-sky-500 dark:text-cyan-300',
    },
    {
      label: 'Maksimum',
      value: `${formatSpeed(ride.maxSpeedKmh, settings.speedUnit)}`,
      unit: settings.speedUnit,
      icon: Gauge,
      color: 'text-rose-500 dark:text-rose-400',
    },
    {
      label: 'Efisiensi',
      value: `${ride.efficiencyWhKm}`,
      unit: 'Wh/km',
      icon: Leaf,
      color: 'text-emerald-500 dark:text-emerald-400',
    },
    {
      label: 'Energi Terpakai',
      value: `${Math.round(ride.tripEnergyWh)}`,
      unit: 'Wh',
      icon: Zap,
      color: 'text-amber-500 dark:text-amber-300',
    },
    {
      label: 'Regen Terkumpul',
      value: `+${Math.round(ride.tripRegenWh)}`,
      unit: 'Wh',
      icon: Zap,
      color: 'text-emerald-500 dark:text-emerald-300',
    },
    {
      label: 'Waktu Trip',
      value: formatDuration(ride.rideSeconds),
      unit: '',
      icon: Clock,
      color: 'text-sky-500 dark:text-cyan-300',
    },
    {
      label: 'Kemiringan',
      value: `${leanSign}${ride.leanAngleDeg}°`,
      unit: '',
      icon: Crosshair,
      color: 'text-emerald-500 dark:text-emerald-400',
    },
    {
      label: 'G-Force',
      value: `${ride.gForce.toFixed(1)}`,
      unit: 'G',
      icon: Crosshair,
      color: 'text-cyan-500 dark:text-cyan-300',
    },
  ];

  return (
    <div className="flex flex-col h-full w-full p-4 sm:p-5 gap-4 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-sky-500 dark:text-cyan-300" />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-wider text-slate-900 dark:text-white uppercase">
            Telemetri EV
          </h1>
        </div>
        <button
          type="button"
          onClick={onSaveTrip}
          className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl bg-sky-500/15 border border-sky-400/50 text-sky-700 dark:text-cyan-200 hover:bg-sky-500/25 text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Simpan Trip</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div
        className={`grid gap-2.5 sm:gap-3 ${
          isPortrait ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-slate-200 dark:border-cyan-400/20 bg-white/85 dark:bg-[#07162a]/85 p-3 sm:p-3.5"
            >
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Icon className={`w-3.5 h-3.5 shrink-0 ${s.color}`} />
                <span className="text-[11px] font-medium truncate">{s.label}</span>
              </div>
              <p className="mt-1.5 font-mono-num text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-none">
                {s.value}
                {s.unit && (
                  <span className="ml-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {s.unit}
                  </span>
                )}
              </p>
            </div>
          );
        })}
      </div>

      {/* Live Speed & Power/Regen Curve */}
      <div className="rounded-2xl border border-slate-200 dark:border-cyan-400/25 bg-white/85 dark:bg-[#07162a]/85 p-3.5">
        <div className="flex items-center justify-between mb-1.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
          <span>Grafik Kecepatan & Daya</span>
          {hovered ? (
            <span
              className={`font-semibold ${
                hovered.pt.powerKw < 0
                  ? 'text-emerald-500 dark:text-emerald-300'
                  : 'text-sky-600 dark:text-cyan-300'
              }`}
            >
              {formatSpeed(hovered.pt.speedKmh, settings.speedUnit)} {settings.speedUnit} ·{' '}
              {hovered.pt.powerKw < 0 ? `REGEN ${hovered.pt.powerKw}` : `+${hovered.pt.powerKw}`} kW
            </span>
          ) : (
            <span>Trip: {formatDistance(ride.tripKm, settings.speedUnit)} {unit}</span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-24 sm:h-28 overflow-visible cursor-crosshair"
          preserveAspectRatio="none"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            const idx = Math.max(
              0,
              Math.min(coords.length - 1, Math.round(relX * (coords.length - 1)))
            );
            setHoverIdx(idx);
          }}
        >
          <defs>
            <linearGradient id="telEvArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00c8ff" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0055ff" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#telEvArea)" />
          <path
            d={linePath}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {hovered && (
            <g>
              <line
                x1={hovered.x}
                y1={0}
                x2={hovered.x}
                y2={H}
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <circle
                cx={hovered.x}
                cy={hovered.y}
                r="5.5"
                fill={hovered.pt.powerKw < 0 ? '#10b981' : '#00d4ff'}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Saved Trip History */}
      <div className="rounded-2xl border border-slate-200 dark:border-cyan-400/20 bg-white/85 dark:bg-[#07162a]/85 p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
            Riwayat Perjalanan
          </h2>
          <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
            {tripLogs.length} catatan
          </span>
        </div>

        {tripLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
            Belum ada riwayat tersimpan. Tekan &ldquo;Simpan Trip&rdquo; setelah berkendara.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {tripLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white truncate">
                    {log.dateLabel}
                  </p>
                  <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 mt-0.5">
                    {formatDistance(log.distanceKm, settings.speedUnit)} {unit} ·{' '}
                    {formatDuration(log.durationSec)} · {log.whPerKm} Wh/km · {log.energyWh} Wh
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTrip(log.id)}
                  aria-label="Hapus riwayat"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
