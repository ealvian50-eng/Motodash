/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import { QuickPanelModal } from './components/QuickPanelModal';
import { StandbyScreen } from './components/StandbyScreen';
import { StatusBar } from './components/StatusBar';
import { CockpitScreen } from './components/screens/CockpitScreen';
import { DashcamScreen } from './components/screens/DashcamScreen';
import { EvSystemScreen } from './components/screens/EvSystemScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { MediaScreen } from './components/screens/MediaScreen';
import { NavigationScreen } from './components/screens/NavigationScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { TelemetryScreen } from './components/screens/TelemetryScreen';
import { useMotoSimulation } from './hooks/useMotoSimulation';
import type { ScreenId } from './types/moto';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [quickPanelOpen, setQuickPanelOpen] = useState(false);
  const [standby, setStandby] = useState(false);
  const [viewportIsPortrait, setViewportIsPortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false
  );

  const {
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
  } = useMotoSimulation();

  // Track real viewport aspect ratio for 'auto' orientation mode
  useEffect(() => {
    const onResize = () => {
      setViewportIsPortrait(window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Effective orientation driving all screen layouts
  const isPortrait =
    settings.orientation === 'portrait'
      ? true
      : settings.orientation === 'landscape'
      ? false
      : viewportIsPortrait;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (quickPanelOpen) {
          setQuickPanelOpen(false);
        } else if (screen !== 'home') {
          setScreen('home');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickPanelOpen, screen]);

  const handleToggleOrientation = () => {
    const next = isPortrait ? 'landscape' : 'portrait';
    updateSetting('orientation', next);
    showToast(`Mode layar: ${next === 'portrait' ? 'Portrait' : 'Landscape'}`);
  };

  const handleReadyToRide = () => {
    startAutoCruise();
    setScreen('cockpit');
  };

  const handleToggleEco = () => {
    setRideMode(ride.rideMode === 'ECO' ? 'NORMAL' : 'ECO');
  };

  const handleToggleResolution = () => {
    const next = settings.resolution === '1080P' ? '4K' : '1080P';
    updateSetting('resolution', next);
    showToast(`Resolusi dashcam: ${next}`);
  };

  return (
    <div
      data-dash-theme={settings.theme}
      className={`min-h-screen w-full flex items-center justify-center p-0 sm:p-3 lg:p-5 transition-colors duration-300 ${
        settings.darkMode ? 'bg-[#02050c] text-slate-100' : 'bg-slate-200 text-slate-900'
      }`}
    >
      {/* Smart EV Display Bezel Container adapting cleanly between Portrait & Landscape */}
      <div
        className={`relative w-full overflow-hidden flex flex-col transition-all duration-300 ${
          isPortrait
            ? 'max-w-[440px] h-[100dvh] sm:h-[min(860px,calc(100dvh-2rem))] sm:rounded-[34px]'
            : 'max-w-[1360px] h-[100dvh] sm:h-[min(820px,calc(100dvh-2rem))] sm:rounded-[28px]'
        } ${
          settings.darkMode
            ? 'bg-[#040a16] moto-grid-bg moto-frame-shadow'
            : 'bg-slate-50 light-grid-bg light-frame-shadow'
        }`}
      >
        <StatusBar
          currentScreen={screen}
          isPortrait={isPortrait}
          onNavigate={setScreen}
          onOpenQuickPanel={() => setQuickPanelOpen(true)}
          onToggleOrientation={handleToggleOrientation}
          ride={ride}
          settings={settings}
        />

        <main className="relative flex-1 min-h-0 overflow-hidden">
          {screen === 'home' && (
            <HomeScreen
              isPortrait={isPortrait}
              ride={ride}
              settings={settings}
              onNavigate={setScreen}
              onReadyToRide={handleReadyToRide}
            />
          )}

          {screen === 'cockpit' && (
            <CockpitScreen
              isPortrait={isPortrait}
              ride={ride}
              settings={settings}
              throttleInput={throttleInput}
              braking={braking}
              onThrottleChange={setThrottleInput}
              onBrakingChange={setBraking}
              onSetGear={setGear}
              onCycleRideMode={cycleRideMode}
              onCycleRegen={cycleRegen}
              onToggleAutoCruise={toggleAutoCruise}
              onToggleSideStand={toggleSideStand}
              onToggleCharging={toggleCharging}
              onOpenEv={() => setScreen('ev')}
            />
          )}

          {screen === 'navigation' && (
            <NavigationScreen
              isPortrait={isPortrait}
              ride={ride}
              settings={settings}
              onToast={showToast}
            />
          )}

          {screen === 'ev' && (
            <EvSystemScreen
              isPortrait={isPortrait}
              ride={ride}
              settings={settings}
              onToggleCharging={toggleCharging}
              onSetChargePower={setChargePowerKw}
            />
          )}

          {screen === 'dashcam' && (
            <DashcamScreen
              isPortrait={isPortrait}
              ride={ride}
              settings={settings}
              snapshots={snapshots}
              onToggleRecording={toggleRecording}
              onToggleClipLock={toggleClipLock}
              onTakeSnapshot={takeSnapshot}
              onToggleResolution={handleToggleResolution}
              onToast={showToast}
            />
          )}

          {screen === 'telemetry' && (
            <TelemetryScreen
              isPortrait={isPortrait}
              ride={ride}
              settings={settings}
              tripLogs={tripLogs}
              onSaveTrip={saveCurrentTrip}
              onDeleteTrip={deleteTripLog}
            />
          )}

          {screen === 'media' && (
            <MediaScreen
              isPortrait={isPortrait}
              settings={settings}
              onVolumeChange={(vol) => updateSetting('masterVolume', vol)}
            />
          )}

          {screen === 'settings' && (
            <SettingsScreen
              isPortrait={isPortrait}
              settings={settings}
              snapshotCount={snapshots.length}
              onUpdate={updateSetting}
              onClearSnapshots={clearSnapshots}
            />
          )}

          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none fixed sm:absolute bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-slate-900/92 dark:bg-[#081c36]/95 border border-cyan-400/50 text-white text-xs font-medium shadow-xl whitespace-nowrap max-w-[90%] truncate"
            >
              {toast}
            </div>
          )}
        </main>

        {screen !== 'home' && (
          <BottomDock
            currentScreen={screen}
            isPortrait={isPortrait}
            onNavigate={setScreen}
          />
        )}

        <QuickPanelModal
          open={quickPanelOpen}
          onClose={() => setQuickPanelOpen(false)}
          ride={ride}
          settings={settings}
          onToggleRecording={toggleRecording}
          onScreenshot={takeSnapshot}
          onToggleBluetooth={() => {
            const next = !settings.bluetooth;
            updateSetting('bluetooth', next);
            showToast(`Bluetooth ${next ? 'aktif' : 'nonaktif'}`);
          }}
          onToggleAvas={() => {
            const next = !settings.avasSound;
            updateSetting('avasSound', next);
            showToast(`Suara AVAS ${next ? 'aktif' : 'nonaktif'}`);
          }}
          onCycleRegen={cycleRegen}
          onToggleCharging={toggleCharging}
          onToggleEcoMode={handleToggleEco}
          onResetTrip={resetTrip}
          onStandby={() => {
            setQuickPanelOpen(false);
            setStandby(true);
          }}
        />

        {standby && (
          <StandbyScreen
            onWake={() => {
              setStandby(false);
              setScreen('home');
            }}
          />
        )}
      </div>
    </div>
  );
}
