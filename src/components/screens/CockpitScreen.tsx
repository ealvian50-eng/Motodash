import { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Compass,
  Pause,
  Play,
  SlidersHorizontal,
  Thermometer,
  Zap,
} from 'lucide-react';
import {
  distanceUnit,
  formatDistance,
  formatSpeed,
  getCompassLabel,
} from '../../data/motoData';
import type { EvGear, MotoSettings, RideState } from '../../types/moto';

interface CockpitScreenProps {
  isPortrait: boolean;
  ride: RideState;
  settings: MotoSettings;
  throttleInput: number;
  braking: boolean;
  onThrottleChange: (val: number) => void;
  onBrakingChange: (active: boolean) => void;
  onSetGear: (gear: EvGear) => void;
  onCycleRideMode: () => void;
  onCycleRegen: () => void;
  onToggleAutoCruise: () => void;
  onToggleSideStand: () => void;
  onToggleCharging: () => void;
  onOpenEv: () => void;
}

const MODE_STYLE = {
  ECO: {
    text: 'text-emerald-600 dark:text-emerald-300',
    border: 'border-emerald-500/70 dark:border-emerald-400/80',
    bg: 'bg-emerald-500/15',
  },
  NORMAL: {
    text: 'text-sky-600 dark:text-cyan-300',
    border: 'border-sky-500/70 dark:border-cyan-400/80',
    bg: 'bg-sky-500/15',
  },
  SPORT: {
    text: 'text-rose-600 dark:text-rose-300',
    border: 'border-rose-500/75 dark:border-rose-400/85',
    bg: 'bg-rose-500/15',
  },
};

export function CockpitScreen({
  isPortrait,
  ride,
  settings,
  throttleInput,
  braking,
  onThrottleChange,
  onBrakingChange,
  onSetGear,
  onCycleRideMode,
  onCycleRegen,
  onToggleAutoCruise,
  onToggleSideStand,
  onToggleCharging,
  onOpenEv,
}: CockpitScreenProps) {
  const [simOpen, setSimOpen] = useState(false);

  const maxDialKmh = 140;
  const maxDialDisplay = settings.speedUnit === 'mph' ? 90 : 140;
  const displaySpeed = formatSpeed(ride.speedKmh, settings.speedUnit);
  const ratio = Math.min(1, Math.max(0, ride.speedKmh / maxDialKmh));

  const unitLabel = distanceUnit(settings.speedUnit);
  const compassLabel = getCompassLabel(ride.headingDeg);
  const isRegenActive = ride.regenKw > 0.05;
  const isOverSpeed = settings.speedWarning && ride.speedKmh > 100 && !ride.isCharging;

  // Arc math for SVG speedometer
  const cx = 210;
  const cy = 194;
  const r = 152;
  const startAngleDeg = 148;
  const sweepDeg = 244;

  const polar = (angleDeg: number, radius = r) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const describeArc = (startDeg: number, endDeg: number, radius = r) => {
    const s = polar(startDeg, radius);
    const e = polar(endDeg, radius);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  };

  const currentAngle = startAngleDeg + ratio * sweepDeg;
  const redlineStart = startAngleDeg + 0.82 * sweepDeg;

  const strokeAccent = isRegenActive
    ? '#10b981'
    : settings.theme === 'minimalis'
    ? '#cbd5e1'
    : settings.theme === 'racing' && ride.speedKmh > 105
    ? '#f43f5e'
    : '#00d4ff';

  const tickCount = 7;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const frac = i / tickCount;
    const angle = startAngleDeg + frac * sweepDeg;
    const value = Math.round(frac * maxDialDisplay);
    return {
      value,
      outer: polar(angle, r - 6),
      inner: polar(angle, r - 20),
      labelPos: polar(angle, r - 35),
      isRed: frac >= 0.82,
    };
  });

  const minorTicks = Array.from({ length: tickCount * 2 + 1 }, (_, i) => {
    const frac = i / (tickCount * 2);
    const angle = startAngleDeg + frac * sweepDeg;
    return {
      outer: polar(angle, r - 6),
      inner: polar(angle, r - 13),
    };
  });

  const modeStyle = MODE_STYLE[ride.rideMode];
  const filledBars = Math.max(1, Math.min(8, Math.round((ride.batteryPct / 100) * 8)));

  // Power bar percentage (0-7.2 kW discharge or 0-2.6 kW regen)
  const powerPct = isRegenActive
    ? Math.min(100, (ride.regenKw / 2.6) * 100)
    : Math.min(100, (Math.max(0, ride.powerKw) / 7.2) * 100);

  const now = new Date();
  const clockStr = now
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
    .replace('.', ':');
  const dateStr = now.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const remainingWhToFull = ((100 - ride.batteryPct) / 100) * 3600;
  const etaChargeMin = Math.max(1, Math.round((remainingWhToFull / (ride.chargePowerKw * 1000)) * 60));

  return (
    <div className="relative flex flex-col justify-between h-full w-full px-3.5 sm:px-6 py-3 gap-2.5 overflow-y-auto no-scrollbar">
      {/* Safety / Charging Alert Banner (only shown when active) */}
      {ride.isCharging ? (
        <div className="flex items-center justify-between gap-3 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/60 text-emerald-700 dark:text-emerald-200 text-xs sm:text-sm font-medium shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <BatteryCharging className="w-4 h-4 shrink-0 text-emerald-500" />
            <span className="truncate">
              Mengisi {ride.chargePowerKw} kW · {Math.round(ride.batteryPct)}% · ±{etaChargeMin} mnt penuh
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleCharging}
            className="px-3 py-1 rounded-lg bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 cursor-pointer shrink-0"
          >
            Lepas
          </button>
        </div>
      ) : ride.sideStandDown && settings.sideStandInterlock ? (
        <div className="flex items-center justify-between gap-3 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-400/60 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-medium shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
            <span className="truncate">Standar samping turun — motor terkunci di P</span>
          </div>
          <button
            type="button"
            onClick={onToggleSideStand}
            className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 cursor-pointer shrink-0"
          >
            Angkat
          </button>
        </div>
      ) : null}

      {/* Main Cluster Layout: adapts cleanly between Portrait & Landscape */}
      <div
        className={`flex-1 min-h-0 ${
          isPortrait
            ? 'flex flex-col items-center justify-center gap-3'
            : 'grid grid-cols-[1fr_minmax(320px,450px)_1fr] items-center gap-4'
        }`}
      >
        {/* Left Stats (Landscape) / Hidden here in Portrait (shown below gauge) */}
        {!isPortrait && (
          <div className="flex flex-col justify-center items-start gap-7">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Compass
                className="w-6 h-6 text-sky-600 dark:text-cyan-300 transition-transform"
                style={{ transform: `rotate(${Math.round(ride.headingDeg - 45)}deg)` }}
              />
              <span className="font-display text-2xl sm:text-3xl font-bold tracking-wider">
                {compassLabel}
              </span>
            </div>

            <div className="flex flex-col gap-5">
              <div>
                <p className="text-[11px] font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
                  Trip A
                </p>
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                  {formatDistance(ride.tripKm, settings.speedUnit)}
                  <span className="ml-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                    {unitLabel}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
                  Odo
                </p>
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                  {Math.round(settings.speedUnit === 'mph' ? ride.odoKm * 0.621371 : ride.odoKm)}
                  <span className="ml-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                    {unitLabel}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Center EV Arc Speedometer */}
        <div className="relative flex flex-col items-center justify-center w-full">
          {/* P / R / D EV Gear Selector */}
          <div className="flex items-center gap-1.5 mb-1 p-1 rounded-xl bg-slate-200/80 dark:bg-[#081529] border border-slate-300/80 dark:border-cyan-400/25">
            {(['P', 'R', 'D'] as EvGear[]).map((g) => {
              const active = ride.gear === g;
              const activeStyle =
                g === 'P'
                  ? 'bg-amber-500 text-slate-950'
                  : g === 'R'
                  ? 'bg-rose-500 text-white'
                  : 'bg-emerald-500 text-slate-950';
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onSetGear(g)}
                  className={`w-10 h-8 rounded-lg font-display font-bold text-sm transition-colors cursor-pointer ${
                    active
                      ? activeStyle
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  aria-label={`Gear ${g}`}
                >
                  {g}
                </button>
              );
            })}
          </div>

          <svg
            viewBox="0 0 420 315"
            className={`w-full h-auto select-none ${
              isPortrait ? 'max-w-[330px]' : 'max-w-[420px]'
            }`}
            aria-label={`Kecepatan ${displaySpeed} ${settings.speedUnit}`}
          >
            <defs>
              <linearGradient id="evSpeedArc" x1="0%" y1="100%" x2="100%" y2="0%">
                {isRegenActive ? (
                  <>
                    <stop offset="0%" stopColor="#059669" />
                    <stop offset="100%" stopColor="#34d399" />
                  </>
                ) : settings.theme === 'minimalis' ? (
                  <>
                    <stop offset="0%" stopColor="#64748b" />
                    <stop offset="100%" stopColor="#f8fafc" />
                  </>
                ) : settings.theme === 'racing' ? (
                  <>
                    <stop offset="0%" stopColor="#0284c7" />
                    <stop offset="58%" stopColor="#00d4ff" />
                    <stop offset="88%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#f43f5e" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="70%" stopColor="#00e5ff" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </>
                )}
              </linearGradient>
              <filter id="cockpitGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d={describeArc(startAngleDeg, startAngleDeg + sweepDeg, r + 10)}
              fill="none"
              stroke="currentColor"
              className="text-slate-300/60 dark:text-slate-800"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d={describeArc(startAngleDeg, startAngleDeg + sweepDeg, r)}
              fill="none"
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-900/90"
              strokeWidth="16"
              strokeLinecap="round"
            />

            {settings.theme !== 'minimalis' && (
              <path
                d={describeArc(redlineStart, startAngleDeg + sweepDeg, r + 10)}
                fill="none"
                stroke="#ef4444"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.85"
              />
            )}

            {ratio > 0.01 && (
              <path
                d={describeArc(startAngleDeg, currentAngle, r)}
                fill="none"
                stroke="url(#evSpeedArc)"
                strokeWidth="16"
                strokeLinecap="round"
                filter={settings.darkMode ? 'url(#cockpitGlow)' : undefined}
              />
            )}

            {minorTicks.map((t, idx) => (
              <line
                key={`m-${idx}`}
                x1={t.outer.x}
                y1={t.outer.y}
                x2={t.inner.x}
                y2={t.inner.y}
                stroke="currentColor"
                className="text-slate-400 dark:text-slate-500"
                strokeWidth="1.5"
              />
            ))}

            {ticks.map((t) => (
              <g key={t.value}>
                <line
                  x1={t.outer.x}
                  y1={t.outer.y}
                  x2={t.inner.x}
                  y2={t.inner.y}
                  stroke={t.isRed && settings.theme !== 'minimalis' ? '#ef4444' : strokeAccent}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <text
                  x={t.labelPos.x}
                  y={t.labelPos.y + 4}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-100 font-display italic font-semibold"
                  fontSize="15"
                >
                  {t.value}
                </text>
              </g>
            ))}

            {/* Giant Speed Numeric Readout */}
            <text
              x={cx}
              y={cy + 8}
              textAnchor="middle"
              className={`font-display italic font-bold tabular-nums ${
                isOverSpeed ? 'fill-rose-500' : 'fill-slate-900 dark:fill-white'
              }`}
              fontSize="100"
            >
              {displaySpeed}
            </text>
            <text
              x={cx}
              y={cy + 36}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-cyan-200/80 font-display italic font-semibold"
              fontSize="20"
            >
              {settings.speedUnit}
            </text>

            {/* Inner Power / Regen Indicator Readout */}
            <text
              x={cx}
              y={cy + 70}
              textAnchor="middle"
              className={`font-mono-num font-bold ${
                isRegenActive
                  ? 'fill-emerald-500 dark:fill-emerald-400'
                  : 'fill-sky-600 dark:fill-cyan-300'
              }`}
              fontSize="15"
            >
              {ride.isCharging
                ? `CHG ${ride.chargePowerKw.toFixed(1)} kW`
                : isRegenActive
                ? `REGEN -${ride.regenKw.toFixed(2)} kW`
                : `${Math.max(0, ride.powerKw).toFixed(2)} kW`}
            </text>
          </svg>

          {/* Power / Regen horizontal meter */}
          <div className="w-56 sm:w-64 h-1.5 -mt-3 mb-3 rounded-full bg-slate-300 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                isRegenActive || ride.isCharging
                  ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]'
                  : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]'
              }`}
              style={{ width: `${Math.max(3, powerPct)}%` }}
            />
          </div>

          {/* Drive Mode & Regen Level Interactive Pills */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCycleRideMode}
              className={`px-6 py-1.5 rounded-xl border-2 font-display italic font-bold text-sm sm:text-base tracking-widest transition-all hover:scale-105 active:scale-95 cursor-pointer ${modeStyle.bg} ${modeStyle.border} ${modeStyle.text}`}
              title="Ganti mode daya EV (ECO / NORMAL / SPORT)"
            >
              {ride.rideMode}
            </button>

            <button
              type="button"
              onClick={onCycleRegen}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                settings.regenLevel === 'OFF'
                  ? 'border-slate-400/60 text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800/50'
                  : 'border-emerald-400/60 text-emerald-700 dark:text-emerald-300 bg-emerald-500/15'
              }`}
              title="Atur level pengereman regeneratif"
            >
              REGEN {settings.regenLevel}
            </button>
          </div>
        </div>

        {/* Right Stats (Landscape) */}
        {!isPortrait && (
          <div className="flex flex-col justify-center items-end gap-7">
            <div className="text-right">
              <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white leading-tight">
                {clockStr}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">
                {dateStr}
              </p>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
                Range
              </p>
              <div className="flex items-center justify-end gap-2 mt-0.5">
                <Zap className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                  {Math.round(settings.speedUnit === 'mph' ? ride.rangeKm * 0.621371 : ride.rangeKm)}
                  <span className="ml-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                    {unitLabel}
                  </span>
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
                Efisiensi
              </p>
              <p className="font-mono-num text-xl font-bold text-sky-600 dark:text-cyan-300 leading-tight">
                {ride.efficiencyWhKm}
                <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Wh/km
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Portrait Compact 2x2 EV Grid */}
        {isPortrait && (
          <div className="w-full grid grid-cols-2 gap-2.5 mt-1">
            <div className="rounded-xl border border-slate-200 dark:border-cyan-400/20 bg-white/75 dark:bg-[#071529]/80 px-3.5 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Trip A · Odo
              </p>
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {formatDistance(ride.tripKm, settings.speedUnit)} {unitLabel}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-cyan-400/20 bg-white/75 dark:bg-[#071529]/80 px-3.5 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sisa Jarak
              </p>
              <p className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {Math.round(settings.speedUnit === 'mph' ? ride.rangeKm * 0.621371 : ride.rangeKm)} {unitLabel}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-cyan-400/20 bg-white/75 dark:bg-[#071529]/80 px-3.5 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Efisiensi
              </p>
              <p className="font-mono-num text-base font-bold text-sky-600 dark:text-cyan-300">
                {ride.efficiencyWhKm} Wh/km
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-cyan-400/20 bg-white/75 dark:bg-[#071529]/80 px-3.5 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Arah · Motor
              </p>
              <p className="font-mono-num text-base font-bold text-slate-900 dark:text-white">
                {compassLabel} · {Math.round(ride.motorTempC)}°C
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Simulation / Test Bar (keeps cockpit clean during real riding!) */}
      {simOpen && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-200/80 dark:bg-[#07162b]/95 border border-slate-300 dark:border-cyan-400/30 shrink-0">
          <button
            type="button"
            onClick={onToggleAutoCruise}
            className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              ride.autoCruise
                ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-800 dark:text-cyan-200'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {ride.autoCruise ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{ride.autoCruise ? 'Jeda' : 'Auto Cruise'}</span>
          </button>

          <div className="flex items-center gap-2 px-2.5 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
            <label htmlFor="ev-throttle" className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Gas
            </label>
            <input
              id="ev-throttle"
              type="range"
              min={0}
              max={100}
              value={throttleInput}
              onChange={(e) => onThrottleChange(Number(e.target.value))}
              className="moto-slider w-20 sm:w-28 bg-slate-300 dark:bg-slate-700 rounded-full h-1.5"
            />
          </div>

          <button
            type="button"
            onMouseDown={() => onBrakingChange(true)}
            onMouseUp={() => onBrakingChange(false)}
            onMouseLeave={() => onBrakingChange(false)}
            onTouchStart={() => onBrakingChange(true)}
            onTouchEnd={() => onBrakingChange(false)}
            className={`px-3 h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              braking
                ? 'bg-emerald-500 text-white'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/40'
            }`}
          >
            Rem / Regen
          </button>

          <button
            type="button"
            onClick={onToggleSideStand}
            className={`px-3 h-8 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              ride.sideStandDown
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            Standar {ride.sideStandDown ? 'Turun' : 'Naik'}
          </button>
        </div>
      )}

      {/* Bottom EV Battery Strip + Compact Test Drawer Toggle */}
      <div className="flex items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 rounded-2xl border border-slate-300/80 dark:border-cyan-400/35 bg-white/85 dark:bg-gradient-to-r dark:from-[#061224] dark:via-[#081a30] dark:to-[#061224] shrink-0">
        {!isPortrait && (
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
            <Thermometer className="w-4 h-4 text-sky-600 dark:text-cyan-300" />
            <span className="font-mono-num text-sm font-semibold">
              {Math.round(ride.motorTempC)}°C
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenEv}
          className="flex items-center gap-2 cursor-pointer group"
          title="Buka detail BMS Baterai EV"
        >
          <BatteryCharging className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
          <div className="flex items-center gap-1">
            {Array.from({ length: 8 }, (_, idx) => (
              <span
                key={idx}
                className={`h-4 rounded-[2px] transition-colors ${isPortrait ? 'w-2' : 'w-3'} ${
                  idx < filledBars
                    ? ride.batteryPct < 20
                      ? 'bg-rose-500'
                      : 'bg-emerald-400'
                    : 'bg-slate-300 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
          <span className="font-mono-num text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-400 transition-colors">
            {Math.round(ride.batteryPct)}%
          </span>
        </button>

        <div className="flex items-center gap-2">
          {!isPortrait && (
            <span className="font-mono-num text-sm font-semibold text-slate-700 dark:text-slate-200">
              {ride.voltageV.toFixed(1)} V
            </span>
          )}
          <button
            type="button"
            onClick={() => setSimOpen((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              simOpen
                ? 'bg-sky-500 text-white border-sky-400'
                : 'bg-slate-900/5 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="Tampilkan kontrol uji simulasi"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Uji</span>
          </button>
        </div>
      </div>
    </div>
  );
}
