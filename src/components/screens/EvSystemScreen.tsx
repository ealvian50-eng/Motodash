import {
  Activity,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Gauge,
  HeartPulse,
  PlugZap,
  Route,
  Thermometer,
  Zap,
} from 'lucide-react';
import { distanceUnit } from '../../data/motoData';
import type { MotoSettings, RideState } from '../../types/moto';

interface EvSystemScreenProps {
  isPortrait: boolean;
  ride: RideState;
  settings: MotoSettings;
  onToggleCharging: () => void;
  onSetChargePower: (kw: number) => void;
}

export function EvSystemScreen({
  isPortrait,
  ride,
  settings,
  onToggleCharging,
  onSetChargePower,
}: EvSystemScreenProps) {
  const soc = Math.round(ride.batteryPct);
  const r = 78;
  const circumference = 2 * Math.PI * r;
  const arcFraction = 0.78;
  const trackLength = circumference * arcFraction;
  const fillLength = trackLength * (soc / 100);
  const unit = distanceUnit(settings.speedUnit);

  const minCell = Math.min(...ride.cellVoltages);
  const maxCell = Math.max(...ride.cellVoltages);
  const deltaMv = Math.round((maxCell - minCell) * 1000);
  const etaChargeMin = Math.max(
    1,
    Math.round((((100 - ride.batteryPct) / 100) * 3600) / (ride.chargePowerKw * 1000) * 60)
  );

  const metrics = [
    { label: 'Tegangan Pack', value: ride.voltageV.toFixed(1), unit: 'V', icon: Zap },
    { label: 'Arus', value: ride.currentA.toFixed(1), unit: 'A', icon: Activity },
    {
      label: ride.isCharging ? 'Daya Masuk' : ride.regenKw > 0 ? 'Daya Regen' : 'Daya Keluar',
      value: Math.abs(ride.powerKw).toFixed(2),
      unit: 'kW',
      icon: Gauge,
    },
    { label: 'Suhu Baterai', value: `${Math.round(ride.batteryTempC)}`, unit: '°C', icon: Thermometer },
    { label: 'Suhu Motor', value: `${Math.round(ride.motorTempC)}`, unit: '°C', icon: Cpu },
    { label: 'Kesehatan (SOH)', value: `${ride.batteryHealthPct}`, unit: '%', icon: HeartPulse },
  ];

  return (
    <div className="flex flex-col h-full w-full p-4 sm:p-5 gap-4 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
            <BatteryCharging className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-wider text-slate-900 dark:text-white uppercase leading-none">
              Sistem Baterai EV
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              72V 50Ah Lithium · 20S BMS
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/55 text-emerald-700 dark:text-emerald-300 text-xs font-semibold shrink-0">
          {ride.isCharging ? (
            <>
              <PlugZap className="w-3.5 h-3.5" />
              <span>Charging</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>BMS Normal</span>
            </>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div
        className={`grid gap-4 items-center ${
          isPortrait ? 'grid-cols-1' : 'grid-cols-[minmax(220px,300px)_1fr]'
        }`}
      >
        {/* SOC Ring + Charging Control */}
        <div className="flex flex-col items-center gap-3">
          <svg
            viewBox="0 0 210 205"
            className={`select-none ${isPortrait ? 'w-48 h-48' : 'w-56 h-56'}`}
          >
            <defs>
              <linearGradient id="evSocRing" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
              <filter id="bmsGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g transform="rotate(130 105 105)">
              <circle
                cx="105"
                cy="105"
                r={r}
                fill="none"
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="16"
                strokeDasharray={`${trackLength} ${circumference}`}
                strokeLinecap="round"
              />
              <circle
                cx="105"
                cy="105"
                r={r}
                fill="none"
                stroke={soc < 20 ? '#ef4444' : 'url(#evSocRing)'}
                strokeWidth="16"
                strokeDasharray={`${fillLength} ${circumference}`}
                strokeLinecap="round"
                filter={settings.darkMode ? 'url(#bmsGlow)' : undefined}
              />
            </g>

            <text
              x="105"
              y="102"
              textAnchor="middle"
              className="fill-slate-900 dark:fill-white font-display font-bold tabular-nums"
              fontSize="48"
            >
              {soc}
              <tspan fontSize="24" dx="2">
                %
              </tspan>
            </text>
            <text
              x="105"
              y="130"
              textAnchor="middle"
              className="fill-emerald-600 dark:fill-emerald-300 font-display font-semibold tracking-widest uppercase"
              fontSize="13"
            >
              {ride.isCharging ? `±${etaChargeMin} mnt penuh` : 'SOC'}
            </text>
          </svg>

          {/* Charger Simulator Control */}
          <div className="flex flex-col items-center gap-2 w-full max-w-[260px]">
            <button
              type="button"
              onClick={onToggleCharging}
              className={`w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                ride.isCharging
                  ? 'bg-rose-500/15 border-rose-400/60 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25'
                  : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-400 text-slate-950'
              }`}
            >
              <PlugZap className="w-4 h-4" />
              <span>{ride.isCharging ? 'Hentikan Pengisian' : 'Simulasi Charge'}</span>
            </button>

            <div className="flex items-center gap-1.5 w-full">
              {[2.2, 3.3, 7.4].map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => onSetChargePower(kw)}
                  className={`flex-1 py-1 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                    ride.chargePowerKw === kw
                      ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-700 dark:text-emerald-200'
                      : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {kw} kW
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2x3 BMS Telemetry Grid */}
        <div
          className={`grid gap-2.5 sm:gap-3 ${
            isPortrait ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="rounded-2xl border border-slate-200 dark:border-cyan-400/25 bg-white/85 dark:bg-[#07162a]/85 p-3.5 sm:p-4"
              >
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Icon className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                  <span className="text-[11px] sm:text-xs font-medium truncate">
                    {m.label}
                  </span>
                </div>
                <p className="mt-2 font-mono-num text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-none">
                  {m.value}
                  <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {m.unit}
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Cell Voltage Balance Bar Chart */}
      <div className="mt-auto rounded-2xl border border-slate-200 dark:border-cyan-400/25 bg-white/85 dark:bg-[#07162a]/85 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Route className="w-4 h-4 text-emerald-500" />
            <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
              Estimasi Jarak:{' '}
              <strong className="font-mono-num text-slate-900 dark:text-white">
                {Math.round(settings.speedUnit === 'mph' ? ride.rangeKm * 0.621371 : ride.rangeKm)} {unit}
              </strong>
            </span>
          </div>
          <span className="text-[11px] font-mono-num text-emerald-600 dark:text-emerald-300 font-semibold">
            Balance Sel: {minCell.toFixed(2)}–{maxCell.toFixed(2)}V · Δ{deltaMv}mV {deltaMv < 45 ? 'Sehat' : 'Perlu Cek'}
          </span>
        </div>

        <div className="grid grid-cols-10 gap-1.5 sm:gap-2 items-end h-14 pt-2">
          {ride.cellVoltages.map((v, idx) => {
            const pct = Math.min(100, Math.max(25, ((v - 3.2) / (4.2 - 3.2)) * 100));
            return (
              <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className="w-full rounded-t bg-gradient-to-t from-emerald-600 to-green-400 transition-all duration-500"
                  style={{ height: `${pct}%` }}
                  title={`Grup Sel ${idx + 1}: ${v.toFixed(2)} V`}
                />
                <span className="text-[9px] font-mono-num text-slate-500 dark:text-slate-400">
                  {v.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
