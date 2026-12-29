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
  isPortrait: boolean;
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
  isPortrait,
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
          alt="Pratinjau kamera depan dashcam"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ${
            ride.autoCruise && ride.speedKmh > 5 ? 'dashcam-moving' : ''
          }`}
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/75 via-black/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

      {flashing && (
        <div className="pointer-events-none absolute inset-0 bg-white animate-shutter z-30" />
      )}

      {/* Top HUD */}
      <div className="relative z-20 flex items-center justify-between px-3.5 sm:px-5 pt-3.5 gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15">
          <span
            className={`w-3 h-3 rounded-full ${
              ride.isRecording
                ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.9)] animate-pulse'
                : 'bg-slate-400'
            }`}
          />
          <span className="font-display font-bold text-xs sm:text-sm tracking-wider text-rose-400">
            {ride.isRecording ? 'REC' : 'PAUSED'}
          </span>
          <span className="font-mono-num text-xs sm:text-sm font-semibold text-white">
            {formattedRec}
          </span>
          {ride.clipLocked && <Lock className="w-3.5 h-3.5 text-amber-300" />}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleResolution}
            className="px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur-md border border-white/20 text-xs font-display font-bold text-white hover:border-cyan-400 cursor-pointer"
          >
            {settings.resolution}
          </button>
          <button
            type="button"
            onClick={() => void toggleLiveCamera()}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg backdrop-blur-md border text-xs font-semibold cursor-pointer ${
              useLiveCam
                ? 'bg-emerald-500/85 border-emerald-300 text-white'
                : 'bg-black/50 border-white/20 text-white hover:border-cyan-400'
            }`}
          >
            {useLiveCam ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            {!isPortrait && <span>{useLiveCam ? 'Live' : 'Sim'}</span>}
          </button>
        </div>
      </div>

      {/* Embedded EV Telemetry Watermark */}
      <div className="pointer-events-none relative z-10 px-4 sm:px-5 mt-2 flex items-center justify-between text-[11px] font-mono-num text-white/90 drop-shadow">
        <span>
          {formatSpeed(ride.speedKmh, settings.speedUnit)} {settings.speedUnit} · {ride.gear} ·{' '}
          {ride.regenKw > 0 ? `REGEN -${ride.regenKw} kW` : `${Math.max(0, ride.powerKw).toFixed(2)} kW`}
        </span>
        {snapshots.length > 0 && <span>{snapshots.length} foto</span>}
      </div>

      {/* Bottom Control Dock */}
      <div className="absolute z-20 inset-x-0 bottom-5 flex items-center justify-center px-3">
        <div
          className={`flex items-center rounded-full bg-black/55 backdrop-blur-lg border border-white/20 shadow-2xl ${
            isPortrait ? 'gap-3 px-4 py-2.5' : 'gap-6 px-6 py-3'
          }`}
        >
          <button
            type="button"
            onClick={onToggleClipLock}
            aria-label={ride.clipLocked ? 'Buka kunci klip' : 'Kunci klip darurat'}
            className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
              ride.clipLocked
                ? 'bg-amber-500/30 border-amber-300 text-amber-200'
                : 'bg-white/15 border-white/30 text-white hover:bg-white/25'
            }`}
          >
            {ride.clipLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleRecording}
            aria-label={ride.isRecording ? 'Hentikan rekaman' : 'Mulai rekaman'}
            className={`w-15 h-15 sm:w-16 sm:h-16 rounded-full border-4 border-white/85 flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${
              ride.isRecording
                ? 'bg-rose-600 shadow-[0_0_24px_rgba(244,63,94,0.8)]'
                : 'bg-rose-500/35 hover:bg-rose-500/55'
            }`}
          >
            {ride.isRecording ? (
              <Square className="w-5 h-5 fill-white text-white rounded-sm" />
            ) : (
              <span className="w-6 h-6 rounded-full bg-rose-500" />
            )}
          </button>

          <button
            type="button"
            onClick={handleSnapshot}
            aria-label="Ambil snapshot foto"
            className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/15 border border-white/30 hover:bg-white/25 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer"
          >
            <Camera className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => void handleFullscreen()}
            aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/15 border border-white/30 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
