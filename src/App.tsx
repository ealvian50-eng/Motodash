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

  const {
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
  } = useMotoSimulation();

  // Close Quick Panel with Escape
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
      {/* Smart Motorcycle Display Bezel Container */}
      <div
        className={`relative w-full max-w-[1360px] h-[100dvh] sm:h-[min(860px,calc(100dvh-2rem))] sm:rounded-[28px] overflow-hidden flex flex-col transition-all duration-300 ${
          settings.darkMode
            ? 'bg-[#040a16] moto-grid-bg moto-frame-shadow'
            : 'bg-slate-50 light-grid-bg light-frame-shadow'
        }`}
      >
        <StatusBar
          currentScreen={screen}
          onNavigate={setScreen}
          onOpenQuickPanel={() => setQuickPanelOpen(true)}
          batteryPct={ride.batteryPct}
          isRecording={ride.isRecording}
          settings={settings}
        />

        {/* Active Screen Viewport */}
        <main className="relative flex-1 min-h-0 overflow-hidden">
          {screen === 'home' && (
            <HomeScreen
              onNavigate={setScreen}
              onReadyToRide={handleReadyToRide}
            />
          )}

          {screen === 'cockpit' && (
            <CockpitScreen
              ride={ride}
              settings={settings}
              throttleInput={throttleInput}
              braking={braking}
              onThrottleChange={setThrottleInput}
              onBrakingChange={setBraking}
              onCycleRideMode={cycleRideMode}
              onToggleAutoCruise={toggleAutoCruise}
              onOpenEv={() => setScreen('ev')}
            />
          )}

          {screen === 'navigation' && (
            <NavigationScreen
              ride={ride}
              settings={settings}
              onToast={showToast}
            />
          )}

          {screen === 'ev' && (
            <EvSystemScreen ride={ride} settings={settings} />
          )}

          {screen === 'dashcam' && (
            <DashcamScreen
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
            <TelemetryScreen ride={ride} settings={settings} />
          )}

          {screen === 'media' && (
            <MediaScreen
              settings={settings}
              onVolumeChange={(vol) => updateSetting('masterVolume', vol)}
            />
          )}

          {screen === 'settings' && (
            <SettingsScreen
              settings={settings}
              snapshotCount={snapshots.length}
              onUpdate={updateSetting}
              onClearSnapshots={clearSnapshots}
            />
          )}

          {/* Subtle Action Feedback Toast */}
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none fixed sm:absolute bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-slate-900/92 dark:bg-[#081c36]/95 border border-cyan-400/50 text-white text-xs sm:text-sm font-medium shadow-[0_8px_30px_rgba(0,0,0,0.45)] whitespace-nowrap"
            >
              {toast}
            </div>
          )}
        </main>

        {/* Bottom Dock on sub-screens for effortless jumping across all 8 views */}
        {screen !== 'home' && (
          <BottomDock currentScreen={screen} onNavigate={setScreen} />
        )}

        {/* Quick Panel Overlay */}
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
          onToggleEngineSound={() => {
            const next = !settings.virtualEngineSound;
            updateSetting('virtualEngineSound', next);
            showToast(`Suara Mesin Virtual ${next ? 'aktif' : 'nonaktif'}`);
          }}
          onToggleOfflineMaps={() => {
            const next = !settings.offlineMaps;
            updateSetting('offlineMaps', next);
            showToast(`Peta Offline ${next ? 'aktif' : 'nonaktif'}`);
          }}
          onToggleEcoMode={handleToggleEco}
          onResetTrip={resetTrip}
          onStandby={() => {
            setQuickPanelOpen(false);
            setStandby(true);
          }}
        />

        {/* Standby Lock Screen */}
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
