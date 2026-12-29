import { useState } from 'react';
import {
  ArrowUp,
  Clock,
  CornerUpLeft,
  CornerUpRight,
  Crosshair,
  Flag,
  Gauge,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  NAV_ROUTES,
  distanceUnit,
  formatDistance,
  formatSpeed,
} from '../../data/motoData';
import type { MotoSettings, RideState, RouteStep } from '../../types/moto';

interface NavigationScreenProps {
  ride: RideState;
  settings: MotoSettings;
  onToast: (msg: string) => void;
}

function TurnIcon({ dir }: { dir: RouteStep['direction'] }) {
  switch (dir) {
    case 'left':
      return <CornerUpLeft className="w-10 h-10 text-sky-300 stroke-[2.8]" />;
    case 'straight':
      return <ArrowUp className="w-10 h-10 text-sky-300 stroke-[2.8]" />;
    case 'uturn':
      return <RotateCcw className="w-10 h-10 text-sky-300 stroke-[2.8]" />;
    default:
      return <CornerUpRight className="w-10 h-10 text-sky-300 stroke-[2.8]" />;
  }
}

export function NavigationScreen({ ride, settings, onToast }: NavigationScreenProps) {
  const [routeIndex, setRouteIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [routeMenuOpen, setRouteMenuOpen] = useState(false);

  const route = NAV_ROUTES[routeIndex];
  const step = route.steps[stepIndex] ?? route.steps[0];
  const unit = distanceUnit(settings.speedUnit);

  const handleRecenter = () => {
    setZoom(1);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => onToast('GPS terkunci — Posisi di tengah'),
        () => onToast('Mode simulasi rute aktif')
      );
    } else {
      onToast('Peta dipusatkan kembali');
    }
  };

  const handleNextStep = () => {
    const next = (stepIndex + 1) % route.steps.length;
    setStepIndex(next);
    onToast(`Langkah berikutnya: ${route.steps[next].instruction}`);
  };

  const perspectiveClass = settings.mapStyle === '3d' ? 'rotateX(48deg) scale(' : 'rotateX(0deg) scale(';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1e293b] dark:bg-[#111c2d]">
      {/* Stylized 3D Perspective Vector Map Canvas */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ perspective: '680px' }}
      >
        <div
          className="absolute inset-[-35%] transition-transform duration-300 ease-out origin-bottom"
          style={{
            transform: `${perspectiveClass}${zoom})`,
          }}
        >
          {/* Base land / city grid */}
          <svg
            viewBox="0 0 1200 900"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="routeGlow" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00d4ff" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <filter id="mapRouteBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Terrain */}
            <rect width="1200" height="900" fill={settings.darkMode ? '#2b3441' : '#cfd8e3'} />

            {/* Park / green zones */}
            <polygon points="80,140 380,110 340,340 40,320" fill={settings.darkMode ? '#3f5a3c' : '#9ad19c'} opacity="0.72" />
            <polygon points="790,120 1160,180 1120,420 760,360" fill={settings.darkMode ? '#435f3e' : '#9ad19c'} opacity="0.72" />
            <polygon points="820,490 1170,510 1140,790 790,740" fill={settings.darkMode ? '#3b5338' : '#a7d6a8'} opacity="0.6" />
            <polygon points="70,470 390,480 350,760 40,720" fill={settings.darkMode ? '#3e5339' : '#b2dbb2'} opacity="0.55" />

            {/* 3D City Blocks / Buildings */}
            {[
              { x: 110, y: 170, w: 90, h: 55 },
              { x: 225, y: 205, w: 80, h: 60 },
              { x: 120, y: 510, w: 115, h: 75 },
              { x: 265, y: 550, w: 95, h: 65 },
              { x: 840, y: 200, w: 120, h: 65 },
              { x: 990, y: 230, w: 110, h: 70 },
              { x: 860, y: 540, w: 125, h: 80 },
              { x: 1020, y: 580, w: 95, h: 65 },
            ].map((b, i) => (
              <g key={i}>
                <rect
                  x={b.x + 10}
                  y={b.y + 12}
                  width={b.w}
                  height={b.h}
                  rx="6"
                  fill="rgba(0,0,0,0.28)"
                />
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx="6"
                  fill={settings.darkMode ? '#475569' : '#94a3b8'}
                  stroke={settings.darkMode ? '#64748b' : '#cbd5e1'}
                  strokeWidth="1.5"
                />
              </g>
            ))}

            {/* Cross streets */}
            <path d="M 0 385 L 1200 385" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="42" />
            <path d="M 0 650 L 1200 650" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="26" />
            <path d="M 410 0 L 410 900" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="30" />
            <path d="M 800 0 L 800 900" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="32" />

            {/* Main vertical avenue */}
            <path d="M 600 900 L 600 0" stroke={settings.darkMode ? '#192231' : '#f1f5f9'} strokeWidth="76" />
            <path
              d="M 600 900 L 600 0"
              stroke={settings.darkMode ? '#64748b' : '#94a3b8'}
              strokeWidth="3"
              strokeDasharray="24 22"
              opacity="0.7"
            />

            {/* Active glowing turn-by-turn route ribbon */}
            {step.direction === 'left' ? (
              <path
                d="M 600 880 L 600 410 Q 600 385 570 385 L 180 385"
                fill="none"
                stroke="#2563eb"
                strokeWidth="34"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.45"
                filter="url(#mapRouteBlur)"
              />
            ) : step.direction === 'straight' ? (
              <path
                d="M 600 880 L 600 80"
                fill="none"
                stroke="#2563eb"
                strokeWidth="34"
                strokeLinecap="round"
                opacity="0.45"
                filter="url(#mapRouteBlur)"
              />
            ) : (
              <path
                d="M 600 880 L 600 410 Q 600 385 630 385 L 1060 385"
                fill="none"
                stroke="#2563eb"
                strokeWidth="34"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.45"
                filter="url(#mapRouteBlur)"
              />
            )}

            <path
              d={
                step.direction === 'left'
                  ? 'M 600 880 L 600 410 Q 600 385 570 385 L 180 385'
                  : step.direction === 'straight'
                  ? 'M 600 880 L 600 80'
                  : 'M 600 880 L 600 410 Q 600 385 630 385 L 1060 385'
              }
              fill="none"
              stroke="url(#routeGlow)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={
                step.direction === 'left'
                  ? 'M 600 880 L 600 410 Q 600 385 570 385 L 180 385'
                  : step.direction === 'straight'
                  ? 'M 600 880 L 600 80'
                  : 'M 600 880 L 600 410 Q 600 385 630 385 L 1060 385'
              }
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="4"
              strokeDasharray="18 22"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>
        </div>

        {/* Soft horizon fade for depth */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#071326]/85 to-transparent" />
      </div>

      {/* Top Turn-by-Turn Instruction Banner */}
      <div className="relative z-20 p-4 sm:p-5 flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={handleNextStep}
          className="flex-1 max-w-xl flex items-center gap-4 px-5 py-3.5 rounded-2xl border border-cyan-400/50 bg-[#07172e]/92 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)] text-left cursor-pointer hover:border-cyan-300 transition-colors"
          title="Ketuk untuk simulasi belokan berikutnya"
        >
          <div className="shrink-0 w-14 h-14 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
            <TurnIcon dir={step.direction} />
          </div>
          <div className="min-w-0">
            <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums leading-none">
              {step.distanceMeters} m
            </p>
            <p className="mt-1 text-base sm:text-lg font-semibold text-cyan-100 leading-tight truncate">
              {step.instruction}
            </p>
            <p className="text-xs sm:text-sm text-slate-300 truncate">
              {step.street}
            </p>
          </div>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setRouteMenuOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl border border-cyan-400/45 bg-[#07172e]/90 backdrop-blur-md text-xs font-semibold text-cyan-100 hover:border-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Ganti Rute</span>
          </button>

          {routeMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-cyan-400/40 bg-[#071529]/95 backdrop-blur-lg p-2 shadow-2xl">
              {NAV_ROUTES.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRouteIndex(i);
                    setStepIndex(0);
                    setRouteMenuOpen(false);
                    onToast(`Rute dipilih: ${r.name}`);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer ${
                    i === routeIndex
                      ? 'bg-cyan-500/20 text-cyan-200 font-semibold'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <p className="truncate">{r.name}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    {formatDistance(r.totalDistanceKm, settings.speedUnit)} {unit} · {r.etaMinutes} min
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Left Speed Limit Sign */}
      <div className="absolute z-20 left-4 sm:left-6 top-1/2 -translate-y-1/2">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border-[5px] border-rose-600 shadow-[0_6px_20px_rgba(0,0,0,0.45)] flex items-center justify-center">
          <span className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
            {formatSpeed(step.speedLimit, settings.speedUnit)}
          </span>
        </div>
      </div>

      {/* Right Zoom & Recenter Controls */}
      <div className="absolute z-20 right-4 sm:right-6 top-1/2 -translate-y-1/2 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
          aria-label="Perbesar peta"
          className="w-11 h-11 rounded-full bg-[#07172e]/90 border border-slate-500/60 hover:border-cyan-400 text-white flex items-center justify-center shadow-lg cursor-pointer transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
          aria-label="Perkecil peta"
          className="w-11 h-11 rounded-full bg-[#07172e]/90 border border-slate-500/60 hover:border-cyan-400 text-white flex items-center justify-center shadow-lg cursor-pointer transition-colors"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Pusatkan lokasi GPS"
          className="w-11 h-11 rounded-full bg-[#07172e]/90 border border-cyan-400/60 hover:bg-cyan-500/20 text-cyan-300 flex items-center justify-center shadow-lg cursor-pointer transition-colors mt-1"
        >
          <Crosshair className="w-5 h-5" />
        </button>
      </div>

      {/* Rider Navigation Chevron Arrow */}
      <div className="pointer-events-none absolute z-10 left-1/2 bottom-28 sm:bottom-32 -translate-x-1/2">
        <svg
          width="68"
          height="68"
          viewBox="0 0 68 68"
          className="drop-shadow-[0_0_20px_rgba(0,212,255,0.9)]"
        >
          <path
            d="M34 8 L58 56 L34 44 L10 56 Z"
            fill="#00b4ff"
            stroke="#e0f2fe"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Bottom Floating ETA Summary Bar */}
      <div className="absolute z-20 inset-x-4 sm:inset-x-6 bottom-4">
        <div className="grid grid-cols-3 divide-x divide-slate-600/50 rounded-2xl border border-cyan-400/40 bg-[#061224]/92 backdrop-blur-md px-2 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 px-2">
            <Flag className="w-5 h-5 text-white shrink-0" />
            <div className="text-center sm:text-left">
              <p className="font-display text-lg sm:text-2xl font-bold text-white tabular-nums leading-none">
                {formatDistance(route.totalDistanceKm, settings.speedUnit)}
                <span className="ml-1 text-xs font-medium text-slate-300">{unit}</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Jarak</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 px-2">
            <Clock className="w-5 h-5 text-white shrink-0" />
            <div className="text-center sm:text-left">
              <p className="font-display text-lg sm:text-2xl font-bold text-white tabular-nums leading-none">
                {route.etaMinutes}
                <span className="ml-1 text-xs font-medium text-slate-300">min</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">ETA</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 px-2">
            <Gauge className="w-5 h-5 text-white shrink-0" />
            <div className="text-center sm:text-left">
              <p className="font-display text-lg sm:text-2xl font-bold text-white tabular-nums leading-none">
                {formatSpeed(ride.speedKmh > 0 ? ride.speedKmh : route.avgSpeedKmh, settings.speedUnit)}
                <span className="ml-1 text-xs font-medium text-slate-300">{settings.speedUnit}</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Rata-rata</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
