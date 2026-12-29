import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Lock,
  Maximize2,
  Minimize2,
  Square,
  Unlock,
  Video,
  VideoOff,
} from 'lucide-react';
import { ASSETS, formatDuration, formatSpeed } from '../../data/motoData';
import type { DashcamSnapshot, MotoSettings, RideState } from '../../types/moto';

interface DashcamScreenProps {
  ride: RideState;
  settings: MotoSettings;
  snapshots: DashcamSnapshot[];
  onToggleRecording: () => void;
  onToggleClipLock: () => void;
  onTakeSnapshot: () => void;
  onToggleResolution: () => void;
  onToast: (msg: string) => void;
}

export function DashcamScreen({
  ride,
  settings,
  snapshots,
  onToggleRecording,
  onToggleClipLock,
  onTakeSnapshot,
  onToggleResolution,
  onToast,
}: DashcamScreenProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [useLiveCam, setUseLiveCam] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flashing, setFlashing] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      stopCamera();
    };
  }, []);

  const toggleLiveCamera = async () => {
    if (useLiveCam) {
      stopCamera();
      setUseLiveCam(false);
      onToast('Kembali ke pratinjau simulasi');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      onToast('Kamera perangkat tidak tersedia');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setUseLiveCam(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
      onToast('Kamera langsung aktif');
    } catch {
      onToast('Izin kamera ditolak — menggunakan pratinjau simulasi');
    }
  };

  const handleSnapshot = () => {
    setFlashing(true);
    onTakeSnapshot();
    window.setTimeout(() => setFlashing(false), 400);
  };

  const handleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const recClock = formatDuration(ride.recordingSeconds);
  const formattedRec = recClock.length === 5 ? `00:${recClock}` : recClock;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-black select-none"
    >
      {/* Camera Feed (Live or Simulated Indonesian Suburban Road) */}
      {useLiveCam ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <img
          src={ASSETS.dashcamRoad}
          alt="Pratinjau kamera depan dashcam Moto Dash"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ${
            ride.autoCruise && ride.speedKmh > 5 ? 'dashcam-moving' : ''
          }`}
        />
      )}

      {/* Subtle top and bottom contrast scrims for HUD legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/75 via-black/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

      {/* Shutter flash overlay */}
      {flashing && (
        <div className="pointer-events-none absolute inset-0 bg-white animate-shutter z-30" />
      )}

      {/* Top Overlay: REC timer + Resolution + Live Cam toggle */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 pt-4">
        <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
          <span
            className={`w-3.5 h-3.5 rounded-full ${
              ride.isRecording
                ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.9)] animate-pulse'
                : 'bg-slate-400'
            }`}
          />
          <span className="font-display font-bold text-sm sm:text-base tracking-wider text-rose-400">
            {ride.isRecording ? 'REC' : 'PAUSED'}
          </span>
          <span className="font-mono-num text-sm sm:text-base font-semibold text-white">
            {formattedRec}
          </span>
          {ride.clipLocked && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 border-l border-white/25 pl-2">
              <Lock className="w-3 h-3" />
              TERKUNCI
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleResolution}
            className="px-3 py-1.5 rounded-lg bg-black/45 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-display font-bold tracking-wider text-white hover:border-cyan-400 transition-colors cursor-pointer"
            title="Ubah resolusi rekaman"
          >
            {settings.resolution}
          </button>
          <button
            type="button"
            onClick={() => void toggleLiveCamera()}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg backdrop-blur-md border text-xs font-semibold transition-colors cursor-pointer ${
              useLiveCam
                ? 'bg-emerald-500/80 border-emerald-300 text-white'
                : 'bg-black/45 border-white/20 text-white hover:border-cyan-400'
            }`}
            title={useLiveCam ? 'Matikan kamera langsung' : 'Gunakan kamera perangkat'}
          >
            {useLiveCam ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            <span className="hidden sm:inline">{useLiveCam ? 'Live' : 'Sim'}</span>
          </button>
        </div>
      </div>

      {/* Subtle corner watermark with live speed & snapshots count */}
      <div className="pointer-events-none relative z-10 px-4 sm:px-6 mt-2 flex items-center justify-between text-[11px] font-mono-num text-white/85 drop-shadow">
        <span>
          {formatSpeed(ride.speedKmh, settings.speedUnit)} {settings.speedUnit}
        </span>
        {snapshots.length > 0 && <span>{snapshots.length} snapshot tersimpan</span>}
      </div>

      {/* Bottom Floating Dashcam Control Dock */}
      <div className="absolute z-20 inset-x-0 bottom-5 flex items-center justify-center px-4">
        <div className="flex items-center gap-4 sm:gap-7 px-6 py-3 rounded-full bg-black/55 backdrop-blur-lg border border-white/20 shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
          {/* Lock Clip */}
          <button
            type="button"
            onClick={onToggleClipLock}
            aria-label={ride.clipLocked ? 'Buka kunci klip' : 'Kunci klip darurat'}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
              ride.clipLocked
                ? 'bg-amber-500/30 border-amber-300 text-amber-200'
                : 'bg-white/15 border-white/30 text-white hover:bg-white/25'
            }`}
          >
            {ride.clipLocked ? <Lock className="w-5 h-5 sm:w-6 sm:h-6" /> : <Unlock className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Record / Stop Big Red Button */}
          <button
            type="button"
            onClick={onToggleRecording}
            aria-label={ride.isRecording ? 'Hentikan rekaman' : 'Mulai rekaman'}
            className={`w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border-4 border-white/85 flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${
              ride.isRecording
                ? 'bg-rose-600 shadow-[0_0_26px_rgba(244,63,94,0.8)]'
                : 'bg-rose-500/30 hover:bg-rose-500/50'
            }`}
          >
            {ride.isRecording ? (
              <Square className="w-6 h-6 fill-white text-white rounded-sm" />
            ) : (
              <span className="w-7 h-7 rounded-full bg-rose-500" />
            )}
          </button>

          {/* Snapshot */}
          <button
            type="button"
            onClick={handleSnapshot}
            aria-label="Ambil snapshot foto"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/15 border border-white/30 hover:bg-white/25 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer"
          >
            <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Fullscreen */}
          <button
            type="button"
            onClick={() => void handleFullscreen()}
            aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/15 border border-white/30 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Maximize2 className="w-5 h-5 sm:w-6 sm:h-6" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
