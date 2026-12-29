import {
  BatteryCharging,
  Compass,
  Fuel,
  Gauge,
  Pause,
  Play,
  Thermometer,
  Zap,
} from 'lucide-react';
import {
  distanceUnit,
  formatDistance,
  formatSpeed,
  getCompassLabel,
} from '../../data/motoData';
import type { MotoSettings, RideState } from '../../types/moto';

interface CockpitScreenProps {
  ride: RideState;
  settings: MotoSettings;
  throttleInput: number;
  braking: boolean;
  onThrottleChange: (val: number) => void;
  onBrakingChange: (active: boolean) => void;
  onCycleRideMode: () => void;
  onToggleAutoCruise: () => void;
  onOpenEv: () => void;
}

const MODE_STYLE = {
  ECO: {
    text: 'text-emerald-300',
    border: 'border-emerald-400/80',
    bg: 'bg-emerald-500/15',
    glow: 'shadow-[0_0_24px_rgba(16,185,129,0.35)]',
  },
  NORMAL: {
    text: 'text-emerald-400',
    border: 'border-emerald-400/80',
    bg: 'bg-emerald-500/15',
    glow: 'shadow-[0_0_24px_rgba(52,211,153,0.35)]',
  },
  SPORT: {
    text: 'text-rose-400',
    border: 'border-rose-400/85',
    bg: 'bg-rose-500/20',
    glow: 'shadow-[0_0_24px_rgba(244,63,94,0.45)]',
  },
};

export function CockpitScreen({
  ride,
  settings,
  throttleInput,
  braking,
  onThrottleChange,
  onBrakingChange,
  onCycleRideMode,
  onToggleAutoCruise,
  onOpenEv,
}: CockpitScreenProps) {
  const maxDialKmh = 160;
  const maxDialDisplay = settings.speedUnit === 'mph' ? 100 : 160;
  const displaySpeed = formatSpeed(ride.speedKmh, settings.speedUnit);
  const ratio = Math.min(1, Math.max(0, ride.speedKmh / maxDialKmh));

  const unitLabel = distanceUnit(settings.speedUnit);
  const compassLabel = getCompassLabel(ride.headingDeg);

  // Arc math for SVG speedometer (230 deg sweep from -205 deg to +25 deg)
  const cx = 210;
  const cy = 198;
  const r = 156;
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

  const strokeAccent =
    settings.theme === 'minimalis'
      ? '#f1f5f9'
      : settings.theme === 'racing'
      ? ride.speedKmh > 125
        ? '#f43f5e'
        : '#0ea5e9'
      : '#00d4ff';

  const tickCount = 8;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const frac = i / tickCount;
    const angle = startAngleDeg + frac * sweepDeg;
    const value = Math.round(frac * maxDialDisplay);
    const outer = polar(angle, r - 6);
    const inner = polar(angle, r - 20);
    const labelPos = polar(angle, r - 36);
    return { value, outer, inner, labelPos, isRed: frac >= 0.82 };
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

  const now = new Date();
  const clockStr = now
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
    .replace('.', ':');
  const dateStr = now.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="relative flex flex-col justify-between h-full w-full px-4 sm:px-8 py-3 sm:py-4 overflow-y-auto no-scrollbar">
      {/* Main Cockpit Row */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_minmax(320px,460px)_1fr] items-center gap-4 min-h-0">
        {/* Left Column: Compass + Trip + ODO */}
        <div className="flex lg:flex-col justify-between lg:justify-center items-center lg:items-start gap-4 lg:gap-8 order-2 lg:order-1">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Compass
              className="w-6 h-6 text-sky-600 dark:text-cyan-300"
              style={{ transform: `rotate(${Math.round(ride.headingDeg - 45)}deg)` }}
            />
            <span className="font-display text-2xl sm:text-3xl font-bold tracking-wider">
              {compassLabel}
            </span>
          </div>

          <div className="flex lg:flex-col gap-6 lg:gap-5">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
                Trip A
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {formatDistance(ride.tripKm, settings.speedUnit)}
                <span className="ml-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                  {unitLabel}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
                Odo
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {Math.round(settings.speedUnit === 'mph' ? ride.odoKm * 0.621371 : ride.odoKm)}
                <span className="ml-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                  {unitLabel}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Center Arc Speedometer */}
        <div className="relative flex flex-col items-center justify-center order-1 lg:order-2">
          <svg
            viewBox="0 0 420 340"
            className="w-full max-w-[440px] h-auto select-none"
            aria-label={`Kecepatan ${displaySpeed} ${settings.speedUnit}`}
          >
            <defs>
              <linearGradient id="speedArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                {settings.theme === 'minimalis' ? (
                  <>
                    <stop offset="0%" stopColor="#64748b" />
                    <stop offset="100%" stopColor="#f8fafc" />
                  </>
                ) : settings.theme === 'racing' ? (
                  <>
                    <stop offset="0%" stopColor="#0284c7" />
                    <stop offset="55%" stopColor="#00d4ff" />
                    <stop offset="88%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#f43f5e" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="65%" stopColor="#00e5ff" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </>
                )}
              </linearGradient>
              <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer Track */}
            <path
              d={describeArc(startAngleDeg, startAngleDeg + sweepDeg, r + 10)}
              fill="none"
              stroke="currentColor"
              className="text-slate-300/60 dark:text-slate-800"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Background Main Arc */}
            <path
              d={describeArc(startAngleDeg, startAngleDeg + sweepDeg, r)}
              fill="none"
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-900/90"
              strokeWidth="16"
              strokeLinecap="round"
            />

            {/* Redline accent */}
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

            {/* Active Speed Arc */}
            {ratio > 0.01 && (
              <path
                d={describeArc(startAngleDeg, currentAngle, r)}
                fill="none"
                stroke="url(#speedArcGrad)"
                strokeWidth="16"
                strokeLinecap="round"
                filter={settings.darkMode ? 'url(#neonGlow)' : undefined}
              />
            )}

            {/* Minor Ticks */}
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

            {/* Major Ticks & Numbers */}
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
              className="fill-slate-900 dark:fill-white font-display italic font-bold tabular-nums"
              fontSize="102"
              style={
                settings.darkMode
                  ? { filter: 'drop-shadow(0 0 18px rgba(0, 212, 255, 0.35))' }
                  : undefined
              }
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

            {/* Inner glowing ring highlight */}
            <path
              d={describeArc(startAngleDeg + 20, startAngleDeg + sweepDeg - 20, r - 60)}
              fill="none"
              stroke="currentColor"
              className="text-slate-300/40 dark:text-cyan-400/20"
              strokeWidth="1.5"
            />
          </svg>

          {/* Clickable Ride Mode Badge (ECO / NORMAL / SPORT) */}
          <button
            type="button"
            onClick={onCycleRideMode}
            className={`-mt-7 sm:-mt-8 px-9 py-2 rounded-xl border-2 font-display italic font-bold text-lg sm:text-xl tracking-widest transition-all hover:scale-105 active:scale-95 cursor-pointer ${modeStyle.bg} ${modeStyle.border} ${modeStyle.text} ${modeStyle.glow}`}
            title="Ketuk untuk ganti mode berkendara (ECO / NORMAL / SPORT)"
          >
            {ride.rideMode}
          </button>
        </div>

        {/* Right Column: Clock/Date + Range + Quick Sim Controls */}
        <div className="flex lg:flex-col justify-between lg:justify-center items-center lg:items-end gap-4 lg:gap-8 order-3">
          <div className="text-left lg:text-right">
            <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white leading-tight">
              {clockStr}
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">
              {dateStr}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
              Range
            </p>
            <div className="flex items-center justify-end gap-2 mt-0.5">
              <Fuel className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
                {Math.round(settings.speedUnit === 'mph' ? ride.rangeKm * 0.621371 : ride.rangeKm)}
                <span className="ml-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                  {unitLabel}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Throttle / Cruise Bar */}
      <div className="mt-2 mb-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onToggleAutoCruise}
          className={`inline-flex items-center gap-2 px-4 h-9 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            ride.autoCruise
              ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-800 dark:text-cyan-200'
              : 'bg-slate-200/80 dark:bg-slate-900/70 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-400/60'
          }`}
        >
          {ride.autoCruise ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{ride.autoCruise ? 'Jeda Simulasi' : 'Auto Cruise'}</span>
        </button>

        <div className="flex items-center gap-2 px-3 h-9 rounded-lg bg-slate-200/70 dark:bg-slate-900/70 border border-slate-300 dark:border-slate-700/80">
          <Gauge className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
          <label htmlFor="throttle-slider" className="text-[11px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
            Gas
          </label>
          <input
            id="throttle-slider"
            type="range"
            min={0}
            max={100}
            value={throttleInput}
            onChange={(e) => onThrottleChange(Number(e.target.value))}
            className="moto-slider w-24 sm:w-32 bg-slate-300 dark:bg-slate-700 rounded-full h-1.5"
          />
          <button
            type="button"
            onMouseDown={() => onBrakingChange(true)}
            onMouseUp={() => onBrakingChange(false)}
            onMouseLeave={() => onBrakingChange(false)}
            onTouchStart={() => onBrakingChange(true)}
            onTouchEnd={() => onBrakingChange(false)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
              braking
                ? 'bg-rose-500 text-white'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25'
            }`}
          >
            Rem
          </button>
        </div>
      </div>

      {/* Bottom Cockpit Status Strip (matching reference image) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 rounded-2xl border border-slate-300/80 dark:border-cyan-400/35 bg-white/80 dark:bg-gradient-to-r dark:from-[#061224] dark:via-[#081a30] dark:to-[#061224]">
        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <Thermometer className="w-5 h-5 text-sky-600 dark:text-cyan-300" />
          <span className="font-mono-num text-base sm:text-lg font-semibold">
            {Math.round(ride.motorTempC)}°C
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenEv}
          className="flex items-center gap-3 cursor-pointer group"
          title="Buka detail EV System"
        >
          <BatteryCharging className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
          <div className="flex items-center gap-1">
            {Array.from({ length: 8 }, (_, idx) => (
              <span
                key={idx}
                className={`w-2.5 sm:w-3.5 h-4 sm:h-5 rounded-[3px] transition-colors ${
                  idx < filledBars
                    ? ride.batteryPct < 20
                      ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.65)]'
                      : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]'
                    : 'bg-slate-300 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
          <span className="font-mono-num text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-400 transition-colors">
            {Math.round(ride.batteryPct)}%
          </span>
        </button>

        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <Zap className="w-4 h-4 text-sky-600 dark:text-cyan-300" />
          <span className="font-mono-num text-base sm:text-lg font-semibold">
            {ride.voltageV.toFixed(1)} V
          </span>
        </div>
      </div>
    </div>
  );
}
