import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_CELL_LEVELS,
  INITIAL_HISTORY,
} from '../data/motoData';
import type {
  DashcamSnapshot,
  MotoSettings,
  RideMode,
  RideState,
} from '../types/moto';
import { motoAudio } from '../utils/audioEngine';

const SETTINGS_KEY = 'moto_dash_settings_v1';
const ODO_KEY = 'moto_dash_odo_v1';
const SNAPSHOTS_KEY = 'moto_dash_snapshots_v1';

const RIDE_MODE_CONFIG: Record<
  RideMode,
  { maxSpeed: number; accelRate: number; drainFactor: number; targetCruise: number }
> = {
  ECO: { maxSpeed: 95, accelRate: 4.2, drainFactor: 0.68, targetCruise: 52 },
  NORMAL: { maxSpeed: 135, accelRate: 7.0, drainFactor: 1.0, targetCruise: 68 },
  SPORT: { maxSpeed: 160, accelRate: 10.8, drainFactor: 1.48, targetCruise: 98 },
};

function loadSettings(): MotoSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<MotoSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadOdo(): number {
  try {
    const raw = localStorage.getItem(ODO_KEY);
    const num = raw ? Number(raw) : NaN;
    return Number.isFinite(num) && num >= 5423 ? num : 5423;
  } catch {
    return 5423;
  }
}

function loadSnapshots(): DashcamSnapshot[] {
  try {
    const raw = localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DashcamSnapshot[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useMotoSimulation() {
  const [settings, setSettings] = useState<MotoSettings>(loadSettings);
  const [snapshots, setSnapshots] = useState<DashcamSnapshot[]>(loadSnapshots);
  const [throttleInput, setThrottleInput] = useState<number>(0); // 0..100
  const [braking, setBraking] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [ride, setRide] = useState<RideState>(() => ({
    isRiding: true,
    autoCruise: false,
    speedKmh: 68,
    headingDeg: 45, // NE
    rideMode: 'NORMAL',
    tripKm: 12.8,
    odoKm: loadOdo(),
    batteryPct: 72,
    rangeKm: 87,
    voltageV: 73.5,
    currentA: 18.2,
    powerKw: 1.32,
    motorTempC: 72,
    batteryTempC: 32,
    cellLevels: INITIAL_CELL_LEVELS,
    maxSpeedKmh: 82,
    avgSpeedKmh: 42,
    rideSeconds: 1122, // 18:42
    leanAngleDeg: 12,
    gForce: 0.8,
    history: INITIAL_HISTORY,
    isRecording: true,
    recordingSeconds: 755, // 00:12:35
    clipLocked: false,
  }));

  const tickCountRef = useRef(0);
  const throttleRef = useRef(throttleInput);
  const brakingRef = useRef(braking);
  const settingsRef = useRef(settings);

  throttleRef.current = throttleInput;
  brakingRef.current = braking;
  settingsRef.current = settings;

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  // Persist settings and sync dark mode class on <html>
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings]);

  // Persist snapshots
  useEffect(() => {
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots));
    } catch {
      // ignore
    }
  }, [snapshots]);

  // Persist odometer periodically
  useEffect(() => {
    const id = window.setInterval(() => {
      try {
        localStorage.setItem(ODO_KEY, String(Math.floor(ride.odoKm)));
      } catch {
        // ignore
      }
    }, 4000);
    return () => window.clearInterval(id);
  }, [ride.odoKm]);

  // Virtual engine sound sync
  useEffect(() => {
    motoAudio.updateEngine(
      settings.virtualEngineSound && ride.isRiding,
      ride.speedKmh,
      settings.masterVolume
    );
    return () => {
      if (!settings.virtualEngineSound) {
        motoAudio.stopEngine();
      }
    };
  }, [settings.virtualEngineSound, settings.masterVolume, ride.speedKmh, ride.isRiding]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      motoAudio.stopEngine();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Core simulation loop (250ms)
  useEffect(() => {
    const interval = window.setInterval(() => {
      tickCountRef.current += 1;
      const dt = 0.25;

      setRide((prev) => {
        const cfg = RIDE_MODE_CONFIG[prev.rideMode];
        let nextSpeed = prev.speedKmh;
        let accel = 0;

        if (brakingRef.current) {
          accel = -18.5;
          nextSpeed = Math.max(0, prev.speedKmh + accel * dt * 2.1);
        } else if (throttleRef.current > 0) {
          const target = (throttleRef.current / 100) * cfg.maxSpeed;
          const diff = target - prev.speedKmh;
          accel = Math.sign(diff) * Math.min(Math.abs(diff), cfg.accelRate * 1.6);
          nextSpeed = Math.max(0, Math.min(160, prev.speedKmh + accel * dt * 1.4));
        } else if (prev.autoCruise && prev.isRiding) {
          const wave = Math.sin(tickCountRef.current * 0.12) * 14 + Math.cos(tickCountRef.current * 0.05) * 6;
          const target = Math.max(24, Math.min(cfg.maxSpeed, cfg.targetCruise + wave));
          const diff = target - prev.speedKmh;
          accel = diff * 0.45;
          nextSpeed = Math.max(0, Math.min(160, prev.speedKmh + accel * dt));
        } else {
          // Gentle coasting wobble around current speed if in idle cruise demo, or slow coast down if manually rode
          nextSpeed = prev.speedKmh;
        }

        const isMoving = nextSpeed > 0.4 && (prev.autoCruise || throttleRef.current > 0 || brakingRef.current);
        const distanceDeltaKm = isMoving ? (nextSpeed / 3600) * dt * 4 : 0; // slight demo scale so trip moves nicely
        const nextTrip = prev.tripKm + distanceDeltaKm;
        const nextOdo = prev.odoKm + distanceDeltaKm;
        const nextRideSeconds = prev.rideSeconds + (isMoving ? dt : 0);

        // Energy & EV stats linked to speed and throttle
        const speedRatio = nextSpeed / 68;
        const nextCurrentA = Number(
          Math.max(0.8, (nextSpeed === 0 ? 0.8 : 18.2 * speedRatio * (0.85 + cfg.drainFactor * 0.15) + Math.max(0, accel) * 1.4)).toFixed(1)
        );
        const nextVoltageV = Number(
          Math.max(66.2, 69.5 + (prev.batteryPct / 100) * 5.6 - nextCurrentA * 0.025).toFixed(1)
        );
        const nextPowerKw = Number(((nextVoltageV * nextCurrentA) / 1000).toFixed(2));
        const drain = isMoving ? nextPowerKw * 0.004 * cfg.drainFactor : 0;
        const nextBatteryPct = Math.max(5, prev.batteryPct - drain);
        const nextRangeKm = Math.round((nextBatteryPct / 72) * 87 * (prev.rideMode === 'ECO' ? 1.15 : prev.rideMode === 'SPORT' ? 0.88 : 1));

        // Temperatures gently breathe
        const nextMotorTemp = isMoving
          ? Math.min(96, Math.max(54, prev.motorTempC + (nextPowerKw > 2.2 ? 0.08 : -0.02)))
          : prev.motorTempC;
        const nextBatteryTemp = isMoving
          ? Math.min(48, Math.max(28, prev.batteryTempC + (nextCurrentA > 28 ? 0.04 : -0.01)))
          : prev.batteryTempC;

        // Lean angle & G-force dynamics
        const dynamicLean = isMoving
          ? Math.round(Math.sin(tickCountRef.current * 0.18) * Math.min(28, 6 + nextSpeed * 0.18))
          : prev.leanAngleDeg;
        const dynamicG = isMoving
          ? Number(Math.min(1.6, Math.max(0.1, Math.abs(accel) * 0.06 + Math.abs(dynamicLean) * 0.016)).toFixed(1))
          : prev.gForce;

        const nextHeading = isMoving
          ? (prev.headingDeg + Math.sin(tickCountRef.current * 0.09) * 0.8 + 360) % 360
          : prev.headingDeg;

        const nextMax = Math.max(prev.maxSpeedKmh, Math.round(nextSpeed));
        const nextAvg = isMoving
          ? Math.round((prev.avgSpeedKmh * 0.992) + (nextSpeed * 0.008))
          : prev.avgSpeedKmh;

        const nextRecSeconds = prev.isRecording ? prev.recordingSeconds + dt : prev.recordingSeconds;

        // Append chart point every ~1 second
        let nextHistory = prev.history;
        if (tickCountRef.current % 4 === 0 && isMoving) {
          const lastT = prev.history[prev.history.length - 1]?.t ?? 0;
          nextHistory = [
            ...prev.history.slice(-31),
            {
              t: lastT + 1,
              speedKmh: Math.round(nextSpeed),
              powerKw: nextPowerKw,
            },
          ];
        }

        // Slightly shift cell balance bars for liveliness
        const nextCells =
          tickCountRef.current % 8 === 0
            ? prev.cellLevels.map((val, idx) => {
                const wave = Math.sin(tickCountRef.current * 0.2 + idx) * 2;
                const base = Math.min(100, Math.max(20, (nextBatteryPct / 72) * INITIAL_CELL_LEVELS[idx] + wave));
                return Math.round(base);
              })
            : prev.cellLevels;

        return {
          ...prev,
          speedKmh: nextSpeed,
          headingDeg: nextHeading,
          tripKm: nextTrip,
          odoKm: nextOdo,
          batteryPct: nextBatteryPct,
          rangeKm: nextRangeKm,
          voltageV: nextVoltageV,
          currentA: nextCurrentA,
          powerKw: nextPowerKw,
          motorTempC: nextMotorTemp,
          batteryTempC: nextBatteryTemp,
          cellLevels: nextCells,
          maxSpeedKmh: nextMax,
          avgSpeedKmh: nextAvg,
          rideSeconds: nextRideSeconds,
          leanAngleDeg: dynamicLean,
          gForce: dynamicG,
          history: nextHistory,
          recordingSeconds: nextRecSeconds,
        };
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, []);

  // Keyboard shortcuts for riding
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        setThrottleInput((t) => Math.min(100, Math.max(45, t + 15)));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        setBraking(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        setThrottleInput(0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        setBraking(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const updateSetting = useCallback(
    <K extends keyof MotoSettings>(key: K, value: MotoSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const cycleRideMode = useCallback(() => {
    const order: RideMode[] = ['ECO', 'NORMAL', 'SPORT'];
    setRide((prev) => {
      const next = order[(order.indexOf(prev.rideMode) + 1) % order.length];
      showToast(`Mode berkendara: ${next}`);
      if (settingsRef.current.navBeep) {
        motoAudio.playBeep(next === 'SPORT' ? 880 : next === 'ECO' ? 520 : 660, 0.08, settingsRef.current.masterVolume);
      }
      return { ...prev, rideMode: next };
    });
  }, [showToast]);

  const setRideMode = useCallback(
    (mode: RideMode) => {
      setRide((prev) => ({ ...prev, rideMode: mode }));
      showToast(`Mode berkendara: ${mode}`);
    },
    [showToast]
  );

  const toggleAutoCruise = useCallback(() => {
    setRide((prev) => {
      const next = !prev.autoCruise;
      showToast(next ? 'Simulasi berkendara aktif' : 'Simulasi dijeda');
      return { ...prev, autoCruise: next };
    });
  }, [showToast]);

  const startAutoCruise = useCallback(() => {
    setRide((prev) => ({ ...prev, autoCruise: true, isRiding: true }));
    showToast('Ready to Ride — Simulasi aktif');
  }, [showToast]);

  const toggleRecording = useCallback(() => {
    setRide((prev) => {
      const next = !prev.isRecording;
      showToast(next ? 'Perekaman dashcam dimulai' : 'Perekaman dashcam dihentikan');
      return { ...prev, isRecording: next };
    });
  }, [showToast]);

  const toggleClipLock = useCallback(() => {
    setRide((prev) => {
      const next = !prev.clipLocked;
      showToast(next ? 'Klip video dikunci (G-Sensor)' : 'Kunci klip dilepas');
      return { ...prev, clipLocked: next };
    });
  }, [showToast]);

  const takeSnapshot = useCallback(() => {
    const now = new Date();
    const snap: DashcamSnapshot = {
      id: `${Date.now()}`,
      timestamp: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      resolution: settingsRef.current.resolution,
      speedKmh: Math.round(ride.speedKmh),
      locked: ride.clipLocked,
    };
    setSnapshots((prev) => [snap, ...prev.slice(0, 11)]);
    showToast(`Screenshot tersimpan (${snap.resolution})`);
    if (settingsRef.current.navBeep) {
      motoAudio.playBeep(980, 0.06, settingsRef.current.masterVolume);
    }
  }, [ride.clipLocked, ride.speedKmh, showToast]);

  const clearSnapshots = useCallback(() => {
    setSnapshots([]);
    showToast('Semua snapshot dihapus');
  }, [showToast]);

  const resetTrip = useCallback(() => {
    setRide((prev) => ({
      ...prev,
      tripKm: 0,
      maxSpeedKmh: Math.round(prev.speedKmh),
      avgSpeedKmh: Math.round(prev.speedKmh),
      rideSeconds: 0,
      history: [{ t: 0, speedKmh: Math.round(prev.speedKmh), powerKw: prev.powerKw }],
    }));
    showToast('Trip A & statistik perjalanan direset');
  }, [showToast]);

  return {
    settings,
    updateSetting,
    ride,
    snapshots,
    throttleInput,
    setThrottleInput,
    braking,
    setBraking,
    toast,
    showToast,
    cycleRideMode,
    setRideMode,
    toggleAutoCruise,
    startAutoCruise,
    toggleRecording,
    toggleClipLock,
    takeSnapshot,
    clearSnapshots,
    resetTrip,
  };
}
