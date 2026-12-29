import { useState } from 'react';
import {
  BarChart3,
  Clock,
  Crosshair,
  Gauge,
  Route,
} from 'lucide-react';
import {
  distanceUnit,
  formatDistance,
  formatDuration,
  formatSpeed,
} from '../../data/motoData';
import type { MotoSettings, RideState } from '../../types/moto';

interface TelemetryScreenProps {
  ride: RideState;
  settings: MotoSettings;
}

export function TelemetryScreen({ ride, settings }: TelemetryScreenProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const unit = distanceUnit(settings.speedUnit);

  const history = ride.history.length >= 2 ? ride.history : [{ t: 0, speedKmh: 0, powerKw: 0 }, { t: 1, speedKmh: 68, powerKw: 1.32 }];
  const maxVal = Math.max(100, ...history.map((p) => p.speedKmh));

  const W = 800;
  const H = 140;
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

  return (
    <div className="flex flex-col justify-between h-full w-full p-4 sm:p-6 gap-5 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-sky-500 dark:text-cyan-300" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-slate-900 dark:text-white uppercase">
            Ride Telemetry
          </h1>
        </div>
        <span className="text-xs font-mono-num font-medium text-slate-500 dark:text-cyan-200/80">
          Live {ride.powerKw.toFixed(2)} kW
        </span>
      </div>

      {/* 2x3 Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-x-10 sm:gap-y-6 my-auto">
        {/* Left Column */}
        <div className="flex flex-col gap-5 sm:gap-6 md:border-r md:border-slate-200 dark:md:border-cyan-400/20 md:pr-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-sky-500/15 border-2 border-sky-400/60 flex items-center justify-center shrink-0">
              <Gauge className="w-7 h-7 text-sky-500 dark:text-cyan-300" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-cyan-200/80">
                Kecepatan Rata-rata
              </p>
              <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {formatSpeed(ride.avgSpeedKmh, settings.speedUnit)}
                <span className="ml-1.5 text-base font-medium text-slate-500 dark:text-slate-400">
                  {settings.speedUnit}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-rose-500/15 border-2 border-rose-400/65 flex items-center justify-center shrink-0">
              <Gauge className="w-7 h-7 text-rose-500 dark:text-rose-400" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-rose-200/80">
                Kecepatan Maksimum
              </p>
              <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {formatSpeed(ride.maxSpeedKmh, settings.speedUnit)}
                <span className="ml-1.5 text-base font-medium text-slate-500 dark:text-slate-400">
                  {settings.speedUnit}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-cyan-500/15 border-2 border-cyan-400/60 flex items-center justify-center shrink-0">
              <Route className="w-7 h-7 text-cyan-600 dark:text-cyan-300" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-cyan-200/80">
                Jarak Perjalanan
              </p>
              <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {formatDistance(ride.tripKm, settings.speedUnit)}
                <span className="ml-1.5 text-base font-medium text-slate-500 dark:text-slate-400">
                  {unit}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-5 sm:gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-sky-500/15 border-2 border-sky-400/60 flex items-center justify-center shrink-0">
              <Clock className="w-7 h-7 text-sky-500 dark:text-cyan-300" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-cyan-200/80">
                Waktu Perjalanan
              </p>
              <p className="font-mono-num text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
                {formatDuration(ride.rideSeconds)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 border-2 border-emerald-400/65 flex items-center justify-center shrink-0">
              {/* Live leaning motorcycle angle indicator */}
              <svg
                viewBox="0 0 36 36"
                className="w-8 h-8 text-emerald-500 dark:text-emerald-400"
                fill="none"
              >
                <line x1="6" y1="28" x2="30" y2="28" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
                <g transform={`rotate(${ride.leanAngleDeg} 18 26)`}>
                  <path d="M18 26 L18 11 L24 16 L18 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="18" cy="8" r="2.2" fill="currentColor" />
                </g>
              </svg>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-emerald-200/80">
                Kemiringan Motor
              </p>
              <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {leanSign}
                {ride.leanAngleDeg}°
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 border-2 border-emerald-400/65 flex items-center justify-center shrink-0">
              <Crosshair className="w-7 h-7 text-emerald-500 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-emerald-200/80">
                G-Force
              </p>
              <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {ride.gForce.toFixed(1)}
                <span className="ml-1.5 text-base font-medium text-slate-500 dark:text-slate-400">
                  G
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Speed Area Sparkline */}
      <div className="relative pt-3 border-t border-slate-200 dark:border-cyan-400/20">
        <div className="flex items-center justify-between mb-1.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
          <span>Grafik Kecepatan Langsung</span>
          {hovered ? (
            <span className="text-sky-600 dark:text-cyan-300 font-semibold">
              {formatSpeed(hovered.pt.speedKmh, settings.speedUnit)} {settings.speedUnit} · {hovered.pt.powerKw.toFixed(2)} kW
            </span>
          ) : (
            <span>Maks {formatSpeed(maxVal, settings.speedUnit)} {settings.speedUnit}</span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-28 sm:h-32 overflow-visible cursor-crosshair"
          preserveAspectRatio="none"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            const idx = Math.max(0, Math.min(coords.length - 1, Math.round(relX * (coords.length - 1))));
            setHoverIdx(idx);
          }}
        >
          <defs>
            <linearGradient id="telemetryArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00c8ff" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0055ff" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#telemetryArea)" />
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
                fill="#00d4ff"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
