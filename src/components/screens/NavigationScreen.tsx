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
  Zap,
} from 'lucide-react';
import {
  CHARGING_STATIONS,
  NAV_ROUTES,
  distanceUnit,
  formatDistance,
  formatSpeed,
} from '../../data/motoData';
import type { ChargingStation, MotoSettings, RideState, RouteStep } from '../../types/moto';

interface NavigationScreenProps {
  isPortrait: boolean;
  ride: RideState;
  settings: MotoSettings;
  onToast: (msg: string) => void;
}

function TurnIcon({ dir, isCharge }: { dir: RouteStep['direction']; isCharge?: boolean }) {
  const color = isCharge ? 'text-emerald-300' : 'text-sky-300';
  switch (dir) {
    case 'left':
      return <CornerUpLeft className={`w-8 h-8 sm:w-10 sm:h-10 ${color} stroke-[2.8]`} />;
    case 'straight':
      return <ArrowUp className={`w-8 h-8 sm:w-10 sm:h-10 ${color} stroke-[2.8]`} />;
    case 'uturn':
      return <RotateCcw className={`w-8 h-8 sm:w-10 sm:h-10 ${color} stroke-[2.8]`} />;
    default:
      return <CornerUpRight className={`w-8 h-8 sm:w-10 sm:h-10 ${color} stroke-[2.8]`} />;
  }
}

export function NavigationScreen({
  isPortrait,
  ride,
  settings,
  onToast,
}: NavigationScreenProps) {
  const [routeIndex, setRouteIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [showSpklu, setShowSpklu] = useState(true);
  const [selectedStation, setSelectedStation] = useState<ChargingStation | null>(null);
  const [routeMenuOpen, setRouteMenuOpen] = useState(false);

  const route = NAV_ROUTES[routeIndex];
  const step = route.steps[stepIndex] ?? route.steps[0];
  const unit = distanceUnit(settings.speedUnit);

  const handleRecenter = () => {
    setZoom(1);
    setSelectedStation(null);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => onToast('GPS terkunci — Posisi di tengah'),
        () => onToast('Mode simulasi rute aktif')
      );
    } else {
      onToast('Peta dipusatkan kembali');
    }
  };

  const handleRouteToStation = (st: ChargingStation) => {
    const idx = NAV_ROUTES.findIndex((r) => r.isChargingRoute);
    if (idx >= 0) {
      setRouteIndex(idx);
      setStepIndex(0);
    }
    setSelectedStation(null);
    onToast(`Navigasi ke ${st.name} (${st.powerKw} kW)`);
  };

  const handleNextStep = () => {
    const next = (stepIndex + 1) % route.steps.length;
    setStepIndex(next);
    onToast(`Langkah berikutnya: ${route.steps[next].instruction}`);
  };

  const perspectiveClass =
    settings.mapStyle === '3d' ? 'rotateX(46deg) scale(' : 'rotateX(0deg) scale(';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1e293b] dark:bg-[#111c2d]">
      {/* Stylized 3D Perspective Map */}
      <div className="absolute inset-0 overflow-hidden" style={{ perspective: '680px' }}>
        <div
          className="absolute inset-[-35%] transition-transform duration-300 ease-out origin-bottom"
          style={{ transform: `${perspectiveClass}${zoom})` }}
        >
          <svg
            viewBox="0 0 1200 900"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="routeGlowEv" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={route.isChargingRoute ? '#10b981' : '#00d4ff'} />
                <stop offset="100%" stopColor={route.isChargingRoute ? '#34d399' : '#38bdf8'} />
              </linearGradient>
              <filter id="mapRouteBlurEv" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width="1200" height="900" fill={settings.darkMode ? '#2b3441' : '#cfd8e3'} />
            <polygon points="80,140 380,110 340,340 40,320" fill={settings.darkMode ? '#3f5a3c' : '#9ad19c'} opacity="0.72" />
            <polygon points="790,120 1160,180 1120,420 760,360" fill={settings.darkMode ? '#435f3e' : '#9ad19c'} opacity="0.72" />
            <polygon points="820,490 1170,510 1140,790 790,740" fill={settings.darkMode ? '#3b5338' : '#a7d6a8'} opacity="0.6" />
            <polygon points="70,470 390,480 350,760 40,720" fill={settings.darkMode ? '#3e5339' : '#b2dbb2'} opacity="0.55" />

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
                <rect x={b.x + 10} y={b.y + 12} width={b.w} height={b.h} rx="6" fill="rgba(0,0,0,0.28)" />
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

            <path d="M 0 385 L 1200 385" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="42" />
            <path d="M 0 650 L 1200 650" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="26" />
            <path d="M 410 0 L 410 900" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="30" />
            <path d="M 800 0 L 800 900" stroke={settings.darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="32" />
            <path d="M 600 900 L 600 0" stroke={settings.darkMode ? '#192231' : '#f1f5f9'} strokeWidth="76" />
            <path
              d="M 600 900 L 600 0"
              stroke={settings.darkMode ? '#64748b' : '#94a3b8'}
              strokeWidth="3"
              strokeDasharray="24 22"
              opacity="0.7"
            />

            {/* Route ribbon */}
            <path
              d={
                step.direction === 'left'
                  ? 'M 600 880 L 600 410 Q 600 385 570 385 L 180 385'
                  : step.direction === 'straight'
                  ? 'M 600 880 L 600 80'
                  : 'M 600 880 L 600 410 Q 600 385 630 385 L 1060 385'
              }
              fill="none"
              stroke={route.isChargingRoute ? '#059669' : '#2563eb'}
              strokeWidth="34"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.45"
              filter="url(#mapRouteBlurEv)"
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
              stroke="url(#routeGlowEv)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* SPKLU Charging Station Markers on map */}
            {showSpklu &&
              CHARGING_STATIONS.map((st) => (
                <g
                  key={st.id}
                  transform={`translate(${st.mapX}, ${st.mapY})`}
                  className="cursor-pointer"
                  onClick={() => setSelectedStation(st)}
                >
                  <circle r="24" fill="#10b981" opacity="0.28" />
                  <circle r="16" fill="#059669" stroke="#d1fae5" strokeWidth="3" />
                  <path
                    d="M2 -8 L-5 2 L0 2 L-2 8 L5 -2 L0 -2 Z"
                    fill="#ffffff"
                  />
                </g>
              ))}
          </svg>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#071326]/85 to-transparent" />
      </div>

      {/* Top Turn Banner & Actions */}
      <div className="relative z-20 p-3 sm:p-4 flex items-start justify-between gap-2.5">
        <button
          type="button"
          onClick={handleNextStep}
          className={`flex-1 max-w-xl flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-md shadow-xl text-left cursor-pointer transition-colors ${
            route.isChargingRoute
              ? 'border-emerald-400/60 bg-[#05231b]/92'
              : 'border-cyan-400/50 bg-[#07172e]/92'
          }`}
          title="Ketuk untuk langkah berikutnya"
        >
          <div
            className={`shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center border ${
              route.isChargingRoute
                ? 'bg-emerald-500/20 border-emerald-400/40'
                : 'bg-sky-500/20 border-sky-400/40'
            }`}
          >
            <TurnIcon dir={step.direction} isCharge={route.isChargingRoute} />
          </div>
          <div className="min-w-0">
            <p className="font-display text-xl sm:text-3xl font-bold text-white tabular-nums leading-none">
              {step.distanceMeters} m
            </p>
            <p className="mt-1 text-sm sm:text-base font-semibold text-cyan-100 leading-tight truncate">
              {step.instruction}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-300 truncate">{step.street}</p>
          </div>
        </button>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setShowSpklu((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-xl border backdrop-blur-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              showSpklu
                ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-100'
                : 'border-slate-500/60 bg-[#07172e]/85 text-slate-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-emerald-300" />
            {!isPortrait && <span>SPKLU</span>}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setRouteMenuOpen((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-xl border border-cyan-400/45 bg-[#07172e]/90 backdrop-blur-md text-xs font-semibold text-cyan-100 hover:border-cyan-300 transition-colors cursor-pointer whitespace-nowrap w-full"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-300" />
              {!isPortrait && <span>Rute</span>}
            </button>

            {routeMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-cyan-400/40 bg-[#071529]/95 backdrop-blur-lg p-2 shadow-2xl z-40">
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
                    <p className="truncate flex items-center gap-1.5">
                      {r.isChargingRoute && <Zap className="w-3 h-3 text-emerald-400 shrink-0" />}
                      {r.name}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                      {formatDistance(r.totalDistanceKm, settings.speedUnit)} {unit} · {r.etaMinutes} min
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Selected SPKLU Popup Card */}
      {selectedStation && (
        <div className="relative z-30 mx-4 mt-2 max-w-sm rounded-2xl border border-emerald-400/60 bg-[#061f19]/95 backdrop-blur-lg p-4 shadow-2xl text-white">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-display text-base font-bold text-emerald-300">
                {selectedStation.name}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {selectedStation.operator} · {selectedStation.connector} · {selectedStation.powerKw} kW
              </p>
              <p className="text-xs font-mono-num text-emerald-200 mt-1">
                {selectedStation.availableSlots}/{selectedStation.totalSlots} slot kosong · {selectedStation.distanceKm} km
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleRouteToStation(selectedStation)}
              className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
            >
              Arahkan
            </button>
          </div>
        </div>
      )}

      {/* Left Speed Limit Sign */}
      <div className="absolute z-20 left-3.5 sm:left-5 top-1/2 -translate-y-1/2">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-[4px] border-rose-600 shadow-lg flex items-center justify-center">
          <span className="font-display text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
            {formatSpeed(step.speedLimit, settings.speedUnit)}
          </span>
        </div>
      </div>

      {/* Right Zoom & Recenter */}
      <div className="absolute z-20 right-3.5 sm:right-5 top-1/2 -translate-y-1/2 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
          aria-label="Perbesar peta"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#07172e]/90 border border-slate-500/60 hover:border-cyan-400 text-white flex items-center justify-center shadow-lg cursor-pointer"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
          aria-label="Perkecil peta"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#07172e]/90 border border-slate-500/60 hover:border-cyan-400 text-white flex items-center justify-center shadow-lg cursor-pointer"
        >
          <Minus className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Pusatkan GPS"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#07172e]/90 border border-cyan-400/60 text-cyan-300 flex items-center justify-center shadow-lg cursor-pointer"
        >
          <Crosshair className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      {/* Rider Chevron */}
      <div className="pointer-events-none absolute z-10 left-1/2 bottom-24 sm:bottom-28 -translate-x-1/2">
        <svg width="58" height="58" viewBox="0 0 68 68" className="drop-shadow-[0_0_20px_rgba(0,212,255,0.9)]">
          <path
            d="M34 8 L58 56 L34 44 L10 56 Z"
            fill={route.isChargingRoute ? '#10b981' : '#00b4ff'}
            stroke="#e0f2fe"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Bottom Floating ETA Bar */}
      <div className="absolute z-20 inset-x-3.5 sm:inset-x-5 bottom-3.5">
        <div className="grid grid-cols-3 divide-x divide-slate-600/50 rounded-2xl border border-cyan-400/40 bg-[#061224]/92 backdrop-blur-md px-2 py-2.5 shadow-xl">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-1">
            <Flag className="w-4 h-4 text-white shrink-0" />
            <div className="text-center sm:text-left">
              <p className="font-display text-base sm:text-xl font-bold text-white tabular-nums leading-none">
                {formatDistance(route.totalDistanceKm, settings.speedUnit)}
                <span className="ml-0.5 text-[11px] font-medium text-slate-300">{unit}</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Jarak</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-1">
            <Clock className="w-4 h-4 text-white shrink-0" />
            <div className="text-center sm:text-left">
              <p className="font-display text-base sm:text-xl font-bold text-white tabular-nums leading-none">
                {route.etaMinutes}
                <span className="ml-0.5 text-[11px] font-medium text-slate-300">min</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">ETA</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-1">
            <Gauge className="w-4 h-4 text-white shrink-0" />
            <div className="text-center sm:text-left">
              <p className="font-display text-base sm:text-xl font-bold text-white tabular-nums leading-none">
                {formatSpeed(ride.speedKmh > 0 ? ride.speedKmh : route.avgSpeedKmh, settings.speedUnit)}
                <span className="ml-0.5 text-[11px] font-medium text-slate-300">{settings.speedUnit}</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Laju</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
