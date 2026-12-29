import {
  Activity,
  BatteryCharging,
  CheckCircle2,
  Gauge,
  Route,
  Thermometer,
  Zap,
} from 'lucide-react';
import { distanceUnit } from '../../data/motoData';
import type { MotoSettings, RideState } from '../../types/moto';

interface EvSystemScreenProps {
  ride: RideState;
  settings: MotoSettings;
}

export function EvSystemScreen({ ride, settings }: EvSystemScreenProps) {
  const soc = Math.round(ride.batteryPct);
  const r = 82;
  const circumference = 2 * Math.PI * r;
  const arcFraction = 0.78; // 280 deg gauge
  const trackLength = circumference * arcFraction;
  const fillLength = trackLength * (soc / 100);
  const unit = distanceUnit(settings.speedUnit);

  const metrics = [
    {
      label: 'Tegangan',
      value: ride.voltageV.toFixed(1),
      unit: 'V',
      icon: Zap,
    },
    {
      label: 'Arus',
      value: ride.currentA.toFixed(1),
      unit: 'A',
      icon: Activity,
    },
    {
      label: 'Daya',
      value: ride.powerKw.toFixed(2),
      unit: 'kW',
      icon: Gauge,
    },
    {
      label: 'Suhu',
      value: `${Math.round(ride.batteryTempC)}`,
      unit: '°C',
      icon: Thermometer,
    },
  ];

  return (
    <div className="flex flex-col justify-between h-full w-full p-4 sm:p-6 gap-5 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
            <BatteryCharging className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-slate-900 dark:text-white uppercase">
            EV System
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/60 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>Connected</span>
        </div>
      </div>

      {/* Middle: SOC Circular Gauge + 4 Telemetry Rows */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[minmax(240px,340px)_1fr] items-center gap-6 lg:gap-10">
        {/* SOC Ring */}
        <div className="relative flex items-center justify-center">
          <svg viewBox="0 0 220 220" className="w-56 h-56 sm:w-64 sm:h-64 select-none">
            <defs>
              <linearGradient id="evSocGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
              <filter id="evGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4.5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g transform="rotate(130 110 110)">
              <circle
                cx="110"
                cy="110"
                r={r}
                fill="none"
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="18"
                strokeDasharray={`${trackLength} ${circumference}`}
                strokeLinecap="round"
              />
              <circle
                cx="110"
                cy="110"
                r={r}
                fill="none"
                stroke={soc < 20 ? '#ef4444' : 'url(#evSocGrad)'}
                strokeWidth="18"
                strokeDasharray={`${fillLength} ${circumference}`}
                strokeLinecap="round"
                filter={settings.darkMode ? 'url(#evGlow)' : undefined}
              />
            </g>

            <text
              x="110"
              y="108"
              textAnchor="middle"
              className="fill-slate-900 dark:fill-white font-display font-bold tabular-nums"
              fontSize="52"
            >
              {soc}
              <tspan fontSize="26" dx="2">
                %
              </tspan>
            </text>
            <text
              x="110"
              y="138"
              textAnchor="middle"
              className="fill-slate-500 dark:fill-emerald-300/90 font-display font-semibold tracking-widest uppercase"
              fontSize="16"
            >
              SOC
            </text>
          </svg>
        </div>

        {/* Metrics List Card */}
        <div className="rounded-3xl border border-slate-300/80 dark:border-cyan-400/35 bg-white/85 dark:bg-[#07162a]/85 divide-y divide-slate-200 dark:divide-slate-800/80 overflow-hidden shadow-lg">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="flex items-center justify-between px-5 sm:px-7 py-4 sm:py-5"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-base sm:text-lg font-medium text-slate-700 dark:text-slate-200">
                    {m.label}
                  </span>
                </div>
                <p className="font-mono-num text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {m.value}
                  <span className="ml-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                    {m.unit}
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Estimated Range & Battery Cell Balance Chart */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t border-slate-200 dark:border-cyan-400/20">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center">
            <Route className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              Jarak Estimasi
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
              {Math.round(settings.speedUnit === 'mph' ? ride.rangeKm * 0.621371 : ride.rangeKm)}
              <span className="ml-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                {unit}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-end gap-1.5 sm:gap-2 h-14">
          {ride.cellLevels.map((lvl, idx) => (
            <div
              key={idx}
              className="w-3 sm:w-4 md:w-5 rounded-t bg-gradient-to-t from-emerald-600 to-green-400 shadow-[0_0_10px_rgba(34,197,94,0.45)] transition-all duration-500"
              style={{ height: `${Math.max(18, Math.min(100, lvl))}%` }}
              title={`Sel ${idx + 1}: ${lvl}%`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
