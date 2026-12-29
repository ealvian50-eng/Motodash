import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_CELL_VOLTAGES,
  INITIAL_HISTORY,
  INITIAL_TRIP_LOGS,
} from '../data/motoData';
import type {
  DashcamSnapshot,
  EvGear,
  MotoSettings,
  RegenLevel,
  RideMode,
  RideState,
  TripLog,
} from '../types/moto';
import { motoAudio } from '../utils/audioEngine';

const SETTINGS_KEY = 'moto_dash_ev_settings_v2';
const ODO_KEY = 'moto_dash_ev_odo_v2';
const SNAPSHOTS_KEY = 'moto_dash_ev_snapshots_v2';
const TRIPS_KEY = 'moto_dash_ev_trips_v2';

const BATTERY_CAPACITY_WH = 3600; // 72V 50Ah EV motorcycle pack

const RIDE_MODE_CONFIG: Record<
  RideMode,
  { maxSpeed: number; accelRate: number; maxKw: number; drainFactor: number; targetCruise: number }
> = {
  ECO: { maxSpeed: 72, accelRate: 4.5, maxKw: 2.8, drainFactor: 0.68, targetCruise: 48 },
  NORMAL: { maxSpeed: 108, accelRate: 7.4, maxKw: 4.6, drainFactor: 1.0, targetCruise: 68 },
  SPORT: { maxSpeed: 140, accelRate: 11.2, maxKw: 7.2, drainFactor: 1.45, targetCruise: 94 },
};

const REGEN_CONFIG: Record<RegenLevel, { decelRate: number; regenKwFactor: number }> = {
  OFF: { decelRate: 1.5, regenKwFactor: 0 },
  LOW: { decelRate: 4.2, regenKwFactor: 0.55 },
  HIGH: { decelRate: 8.6, regenKwFactor: 1.0 },
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useMotoSimulation() {
  const [settings, setSettings] = useState<MotoSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<MotoSettings>>(SETTINGS_KEY, {}),
  }));
  const [snapshots, setSnapshots] = useState<DashcamSnapshot[]>(() =>
    loadJson<DashcamSnapshot[]>(SNAPSHOTS_KEY, [])
  );
  const [tripLogs, setTripLogs] = useState<TripLog[]>(() =>
    loadJson<TripLog[]>(TRIPS_KEY, INITIAL_TRIP_LOGS)
  );
  const [throttleInput, setThrottleInput] = useState<number>(0);
  const [braking, setBraking] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [ride, setRide] = useState<RideState>(() => {
    const savedOdo = Number(localStorage.getItem(ODO_KEY) || '5423');
    return {
      gear: 'D',
      sideStandDown: false,
      isCharging: false,
      chargePowerKw: 3.3,
      isRiding: true,
      autoCruise: false,
      speedKmh: 68,
      headingDeg: 45,
      rideMode: 'NORMAL',
      tripKm: 12.8,
      odoKm: Number.isFinite(savedOdo) && savedOdo >= 5423 ? savedOdo : 5423,
      batteryPct: 72,
      batteryHealthPct: 98,
      rangeKm: 87,
      voltageV: 73.5,
      currentA: 22.4,
      powerKw: 1.65,
      regenKw: 0,
      tripEnergyWh: 371,
      tripRegenWh: 42,
      efficiencyWhKm: 29,
      motorTempC: 58,
      controllerTempC: 46,
      batteryTempC: 32,
      cellVoltages: INITIAL_CELL_VOLTAGES,
      maxSpeedKmh: 82,
      avgSpeedKmh: 42,
      rideSeconds: 1122,
      leanAngleDeg: 12,
      gForce: 0.8,
      history: INITIAL_HISTORY,
      isRecording: true,
      recordingSeconds: 755,
      clipLocked: false,
    };
  });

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

  // Persist settings & sync dark class on <html>
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots));
    } catch {
      // ignore
    }
  }, [snapshots]);

  useEffect(() => {
    try {
      localStorage.setItem(TRIPS_KEY, JSON.stringify(tripLogs));
    } catch {
      // ignore
    }
  }, [tripLogs]);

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

  // EV AVAS Sound Sync
  useEffect(() => {
    motoAudio.updateAvas(
      settings.avasSound && ride.gear !== 'P' && !ride.isCharging,
      ride.speedKmh,
      settings.masterVolume,
      ride.regenKw > 0.1
    );
    return () => {
      if (!settings.avasSound) {
        motoAudio.stopAvas();
      }
    };
  }, [
    settings.avasSound,
    settings.masterVolume,
    ride.speedKmh,
    ride.gear,
    ride.isCharging,
    ride.regenKw,
  ]);

  useEffect(() => {
    return () => {
      motoAudio.stopAvas();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Core EV Simulation Loop (250ms)
  useEffect(() => {
    const interval = window.setInterval(() => {
      tickCountRef.current += 1;
      const dt = 0.25;

      setRide((prev) => {
        const s = settingsRef.current;

        // Charging Mode Logic
        if (prev.isCharging) {
          const chargePctDelta = (prev.chargePowerKw / (BATTERY_CAPACITY_WH / 1000)) * (dt / 3600) * 90; // sped up for clear demo feedback
          const nextBat = Math.min(100, prev.batteryPct + chargePctDelta);
          const nextVolt = Number((66.0 + (nextBat / 100) * 18.0).toFixed(1));
          const nextRange = Math.round((nextBat / 100) * 124);
          const avgCell = nextVolt / 20;
          const nextCells =
            tickCountRef.current % 6 === 0
              ? prev.cellVoltages.map((_, idx) =>
                  Number((avgCell + Math.sin(tickCountRef.current * 0.12 + idx) * 0.008).toFixed(2))
                )
              : prev.cellVoltages;
          return {
            ...prev,
            gear: 'P',
            speedKmh: 0,
            autoCruise: false,
            batteryPct: nextBat,
            voltageV: nextVolt,
            currentA: Number(((prev.chargePowerKw * 1000) / nextVolt).toFixed(1)),
            powerKw: Number((-prev.chargePowerKw).toFixed(2)),
            regenKw: 0,
            rangeKm: nextRange,
            motorTempC: Math.max(30, prev.motorTempC - 0.08),
            controllerTempC: Math.max(29, prev.controllerTempC - 0.06),
            batteryTempC: Math.min(41, Math.max(28, prev.batteryTempC + (prev.chargePowerKw > 3 ? 0.03 : 0.01))),
            cellVoltages: nextCells,
            leanAngleDeg: 0,
            gForce: 0,
            isCharging: nextBat < 100,
          };
        }

        const cfg = RIDE_MODE_CONFIG[prev.rideMode];
        const regenCfg = REGEN_CONFIG[s.regenLevel];
        const canMove = prev.gear !== 'P' && !(s.sideStandInterlock && prev.sideStandDown);

        let nextSpeed = prev.speedKmh;
        let accel = 0;
        let regenKw = 0;

        if (!canMove) {
          accel = -15;
          nextSpeed = Math.max(0, prev.speedKmh + accel * dt * 2.5);
        } else if (prev.gear === 'R') {
          const target = throttleRef.current > 0 ? Math.min(8, (throttleRef.current / 100) * 8) : 0;
          const diff = target - prev.speedKmh;
          accel = diff * 2.5;
          nextSpeed = Math.max(0, Math.min(8, prev.speedKmh + accel * dt * 2));
        } else if (brakingRef.current) {
          accel = -16.5 - regenCfg.decelRate * 0.4;
          nextSpeed = Math.max(0, prev.speedKmh + accel * dt * 2.0);
          if (prev.speedKmh > 3) {
            regenKw = Number(
              Math.min(2.6, (prev.speedKmh / 68) * 1.45 * (0.45 + regenCfg.regenKwFactor * 0.55)).toFixed(2)
            );
          }
        } else if (throttleRef.current > 0) {
          const target = (throttleRef.current / 100) * cfg.maxSpeed;
          const diff = target - prev.speedKmh;
          accel = Math.sign(diff) * Math.min(Math.abs(diff), cfg.accelRate * 1.5);
          nextSpeed = Math.max(0, Math.min(cfg.maxSpeed, prev.speedKmh + accel * dt * 1.35));
          if (diff < -6 && prev.speedKmh > 6) {
            regenKw = Number((regenCfg.regenKwFactor * 0.85 * (prev.speedKmh / 80)).toFixed(2));
          }
        } else if (prev.autoCruise) {
          const wave =
            Math.sin(tickCountRef.current * 0.12) * 12 +
            Math.cos(tickCountRef.current * 0.05) * 6;
          const target = Math.max(20, Math.min(cfg.maxSpeed, cfg.targetCruise + wave));
          const diff = target - prev.speedKmh;
          accel = diff * 0.55;
          nextSpeed = Math.max(0, Math.min(cfg.maxSpeed, prev.speedKmh + accel * dt));
          if (accel < -1.2 && prev.speedKmh > 8) {
            regenKw = Number(
              Math.min(1.8, Math.abs(accel) * 0.25 * regenCfg.regenKwFactor).toFixed(2)
            );
          }
        } else {
          nextSpeed = prev.speedKmh;
        }

        const isMoving =
          canMove &&
          nextSpeed > 0.4 &&
          (prev.autoCruise || throttleRef.current > 0 || brakingRef.current);

        const distanceDeltaKm = isMoving ? (nextSpeed / 3600) * dt * 4 : 0;
        const nextTrip = prev.tripKm + distanceDeltaKm;
        const nextOdo = prev.odoKm + distanceDeltaKm;
        const nextRideSeconds = prev.rideSeconds + (isMoving ? dt : 0);

        // Compute realistic EV power (draw > 0, regen < 0)
        const baseCruiseKw = (nextSpeed / 68) * 1.65 * (0.85 + cfg.drainFactor * 0.15);
        const accelKw = Math.max(0, accel) * 0.34;
        const rawPowerKw =
          regenKw > 0
            ? -regenKw
            : nextSpeed < 0.5
            ? 0.04
            : Math.min(cfg.maxKw, baseCruiseKw + accelKw);
        const nextPowerKw = Number(rawPowerKw.toFixed(2));
        const nextVoltageV = Number(
          Math.max(66.0, 66.0 + (prev.batteryPct / 100) * 18.0 - Math.max(0, nextPowerKw) * 0.28).toFixed(1)
        );
        const nextCurrentA = Number((Math.abs(nextPowerKw * 1000) / nextVoltageV).toFixed(1));

        // Energy accounting (Wh)
        const whDelta = isMoving ? nextPowerKw * 1000 * (dt / 3600) * 4 : 0;
        const nextTripEnergyWh = Math.max(0, prev.tripEnergyWh + (whDelta > 0 ? whDelta : 0));
        const nextTripRegenWh = prev.tripRegenWh + (whDelta < 0 ? Math.abs(whDelta) : 0);
        const netWh = Math.max(1, nextTripEnergyWh - nextTripRegenWh);
        const nextEffWhKm = nextTrip > 0.2 ? Math.round(Math.min(65, Math.max(16, netWh / nextTrip))) : prev.efficiencyWhKm;

        const batteryDeltaPct = isMoving
          ? (nextPowerKw * 1000 * (dt / 3600) * 4) / BATTERY_CAPACITY_WH * 100
          : 0;
        const nextBatteryPct = Math.min(100, Math.max(4, prev.batteryPct - batteryDeltaPct));
        const modeRangeFactor = prev.rideMode === 'ECO' ? 1.18 : prev.rideMode === 'SPORT' ? 0.84 : 1.0;
        const nextRangeKm = Math.round((nextBatteryPct / 100) * 121 * modeRangeFactor);

        // Thermal telemetry
        const nextMotorTemp = isMoving
          ? Math.min(98, Math.max(38, prev.motorTempC + (nextPowerKw > 2.8 ? 0.08 : -0.02)))
          : prev.motorTempC;
        const nextControllerTemp = isMoving
          ? Math.min(78, Math.max(34, prev.controllerTempC + (nextPowerKw > 3.2 ? 0.06 : -0.015)))
          : prev.controllerTempC;
        const nextBatteryTemp = isMoving
          ? Math.min(48, Math.max(26, prev.batteryTempC + (nextCurrentA > 35 ? 0.035 : -0.01)))
          : prev.batteryTempC;

        const dynamicLean = isMoving && prev.gear === 'D'
          ? Math.round(Math.sin(tickCountRef.current * 0.17) * Math.min(28, 5 + nextSpeed * 0.18))
          : prev.gear === 'P' ? 0 : prev.leanAngleDeg;
        const dynamicG = isMoving
          ? Number(Math.min(1.6, Math.max(0.1, Math.abs(accel) * 0.06 + Math.abs(dynamicLean) * 0.015)).toFixed(1))
          : 0;
        const nextHeading = isMoving
          ? (prev.headingDeg + Math.sin(tickCountRef.current * 0.09) * 0.8 + 360) % 360
          : prev.headingDeg;

        const nextMax = Math.max(prev.maxSpeedKmh, Math.round(nextSpeed));
        const nextAvg = isMoving
          ? Math.round(prev.avgSpeedKmh * 0.992 + nextSpeed * 0.008)
          : prev.avgSpeedKmh;
        const nextRecSeconds = prev.isRecording ? prev.recordingSeconds + dt : prev.recordingSeconds;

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

        const avgCell = nextVoltageV / 20;
        const nextCells =
          tickCountRef.current % 8 === 0
            ? prev.cellVoltages.map((_, idx) => {
                const drift = Math.sin(tickCountRef.current * 0.16 + idx * 1.1) * 0.015;
                return Number((avgCell + drift).toFixed(2));
              })
            : prev.cellVoltages;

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
          regenKw,
          tripEnergyWh: nextTripEnergyWh,
          tripRegenWh: nextTripRegenWh,
          efficiencyWhKm: nextEffWhKm,
          motorTempC: nextMotorTemp,
          controllerTempC: nextControllerTemp,
          batteryTempC: nextBatteryTemp,
          cellVoltages: nextCells,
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

  // Keyboard shortcuts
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

  const setGear = useCallback(
    (nextGear: EvGear) => {
      setRide((prev) => {
        if (prev.isCharging && nextGear !== 'P') {
          showToast('Lepas charger terlebih dahulu untuk berkendara');
          return prev;
        }
        if (settingsRef.current.sideStandInterlock && prev.sideStandDown && nextGear !== 'P') {
          showToast('Angkat standar samping untuk masuk mode ' + nextGear);
          return prev;
        }
        if (nextGear === 'R' && prev.speedKmh > 6) {
          showToast('Berhenti dulu untuk masuk gigi Mundur (R)');
          return prev;
        }
        showToast(
          nextGear === 'P'
            ? 'Mode Parkir (P) aktif'
            : nextGear === 'R'
            ? 'Gigi Mundur (R) aktif — maks 8 km/h'
            : 'Motor Siap (READY / D)'
        );
        if (settingsRef.current.navBeep) {
          motoAudio.playBeep(nextGear === 'D' ? 760 : nextGear === 'R' ? 500 : 420, 0.08, settingsRef.current.masterVolume);
        }
        return {
          ...prev,
          gear: nextGear,
          autoCruise: nextGear === 'D' ? prev.autoCruise : false,
          speedKmh: nextGear === 'P' ? 0 : prev.speedKmh,
        };
      });
    },
    [showToast]
  );

  const toggleSideStand = useCallback(() => {
    setRide((prev) => {
      const next = !prev.sideStandDown;
      const forcePark = next && settingsRef.current.sideStandInterlock;
      showToast(
        next
          ? forcePark
            ? 'Standar samping turun — motor otomatis Parkir (P)'
            : 'Standar samping turun'
          : 'Standar samping terangkat — siap berkendara'
      );
      return {
        ...prev,
        sideStandDown: next,
        gear: forcePark ? 'P' : prev.gear,
        speedKmh: forcePark ? 0 : prev.speedKmh,
        autoCruise: forcePark ? false : prev.autoCruise,
      };
    });
  }, [showToast]);

  const toggleCharging = useCallback(() => {
    setRide((prev) => {
      const next = !prev.isCharging;
      if (next && prev.batteryPct >= 99.9) {
        showToast('Baterai sudah penuh (100%)');
        return prev;
      }
      showToast(
        next
          ? `Pengisian daya dimulai (${prev.chargePowerKw} kW)`
          : 'Pengisian daya dihentikan'
      );
      return {
        ...prev,
        isCharging: next,
        gear: next ? 'P' : prev.gear,
        speedKmh: next ? 0 : prev.speedKmh,
        autoCruise: false,
      };
    });
  }, [showToast]);

  const setChargePowerKw = useCallback((kw: number) => {
    setRide((prev) => ({ ...prev, chargePowerKw: kw }));
    showToast(`Daya charger diatur ke ${kw} kW`);
  }, [showToast]);

  const cycleRegen = useCallback(() => {
    const order: RegenLevel[] = ['OFF', 'LOW', 'HIGH'];
    setSettings((prev) => {
      const next = order[(order.indexOf(prev.regenLevel) + 1) % order.length];
      showToast(`Regen Braking: ${next}`);
      return { ...prev, regenLevel: next };
    });
  }, [showToast]);

  const cycleRideMode = useCallback(() => {
    const order: RideMode[] = ['ECO', 'NORMAL', 'SPORT'];
    setRide((prev) => {
      const next = order[(order.indexOf(prev.rideMode) + 1) % order.length];
      showToast(`Mode daya EV: ${next}`);
      if (settingsRef.current.navBeep) {
        motoAudio.playBeep(
          next === 'SPORT' ? 880 : next === 'ECO' ? 520 : 660,
          0.08,
          settingsRef.current.masterVolume
        );
      }
      return { ...prev, rideMode: next };
    });
  }, [showToast]);

  const setRideMode = useCallback(
    (mode: RideMode) => {
      setRide((prev) => ({ ...prev, rideMode: mode }));
      showToast(`Mode daya EV: ${mode}`);
    },
    [showToast]
  );

  const toggleAutoCruise = useCallback(() => {
    setRide((prev) => {
      if (prev.isCharging) {
        showToast('Lepas charger untuk simulasi berkendara');
        return prev;
      }
      if (settingsRef.current.sideStandInterlock && prev.sideStandDown) {
        showToast('Angkat standar samping terlebih dahulu');
        return prev;
      }
      const next = !prev.autoCruise;
      showToast(next ? 'Auto Cruise EV aktif' : 'Simulasi dijeda');
      return {
        ...prev,
        gear: next ? 'D' : prev.gear,
        autoCruise: next,
      };
    });
  }, [showToast]);

  const startAutoCruise = useCallback(() => {
    setRide((prev) => ({
      ...prev,
      isCharging: false,
      sideStandDown: false,
      gear: 'D',
      autoCruise: true,
      isRiding: true,
    }));
    showToast('Motor READY — Auto Cruise aktif');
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
      timestamp: now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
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

  const saveCurrentTrip = useCallback(() => {
    if (ride.tripKm < 0.2) {
      showToast('Jarak perjalanan terlalu pendek untuk disimpan');
      return;
    }
    const now = new Date();
    const newLog: TripLog = {
      id: `trip-${Date.now()}`,
      dateLabel: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' · Hari ini',
      distanceKm: Number(ride.tripKm.toFixed(1)),
      durationSec: Math.round(ride.rideSeconds),
      avgSpeedKmh: ride.avgSpeedKmh,
      maxSpeedKmh: ride.maxSpeedKmh,
      energyWh: Math.round(ride.tripEnergyWh),
      whPerKm: ride.efficiencyWhKm,
    };
    setTripLogs((prev) => [newLog, ...prev.slice(0, 9)]);
    showToast('Perjalanan disimpan ke Riwayat Trip');
  }, [ride, showToast]);

  const deleteTripLog = useCallback((id: string) => {
    setTripLogs((prev) => prev.filter((t) => t.id !== id));
    showToast('Riwayat perjalanan dihapus');
  }, [showToast]);

  const resetTrip = useCallback(() => {
    setRide((prev) => {
      if (prev.tripKm >= 1.0) {
        const now = new Date();
        const saved: TripLog = {
          id: `trip-${Date.now()}`,
          dateLabel: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' · Arsip',
          distanceKm: Number(prev.tripKm.toFixed(1)),
          durationSec: Math.round(prev.rideSeconds),
          avgSpeedKmh: prev.avgSpeedKmh,
          maxSpeedKmh: prev.maxSpeedKmh,
          energyWh: Math.round(prev.tripEnergyWh),
          whPerKm: prev.efficiencyWhKm,
        };
        setTripLogs((logs) => [saved, ...logs.slice(0, 9)]);
      }
      return {
        ...prev,
        tripKm: 0,
        tripEnergyWh: 0,
        tripRegenWh: 0,
        maxSpeedKmh: Math.round(prev.speedKmh),
        avgSpeedKmh: Math.round(prev.speedKmh),
        rideSeconds: 0,
        history: [
          { t: 0, speedKmh: Math.round(prev.speedKmh), powerKw: prev.powerKw },
        ],
      };
    });
    showToast('Trip A direset & diarsipkan');
  }, [showToast]);

  return {
    settings,
    updateSetting,
    ride,
    snapshots,
    tripLogs,
    throttleInput,
    setThrottleInput,
    braking,
    setBraking,
    toast,
    showToast,
    setGear,
    toggleSideStand,
    toggleCharging,
    setChargePowerKw,
    cycleRegen,
    cycleRideMode,
    setRideMode,
    toggleAutoCruise,
    startAutoCruise,
    toggleRecording,
    toggleClipLock,
    takeSnapshot,
    clearSnapshots,
    saveCurrentTrip,
    deleteTripLog,
    resetTrip,
  };
}
