import { useEffect, useState } from 'react';
import {
  Music,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MUSIC_TRACKS, formatDuration } from '../../data/motoData';
import type { MotoSettings } from '../../types/moto';
import { motoAudio } from '../../utils/audioEngine';

interface MediaScreenProps {
  settings: MotoSettings;
  onVolumeChange: (vol: number) => void;
}

export function MediaScreen({ settings, onVolumeChange }: MediaScreenProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(84); // 01:24 matching mockup
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [muted, setMuted] = useState(false);

  const track = MUSIC_TRACKS[trackIndex];

  // Progress timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= track.durationSec) {
          if (repeat) return 0;
          setTrackIndex((idx) =>
            shuffle
              ? (idx + 1 + Math.floor(Math.random() * (MUSIC_TRACKS.length - 1))) %
                MUSIC_TRACKS.length
              : (idx + 1) % MUSIC_TRACKS.length
          );
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, track.durationSec, repeat, shuffle]);

  // Web Audio synth playback synced with controls
  useEffect(() => {
    if (isPlaying) {
      motoAudio.startMusic(track, settings.masterVolume, muted);
    } else {
      motoAudio.stopMusic();
    }
    return () => {
      motoAudio.stopMusic();
    };
  }, [isPlaying, track, settings.masterVolume, muted]);

  const selectTrack = (nextIdx: number) => {
    setTrackIndex((nextIdx + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
    setElapsedSec(0);
  };

  const progressPct = Math.min(100, (elapsedSec / track.durationSec) * 100);

  return (
    <div className="flex flex-col justify-between h-full w-full p-4 sm:p-6 gap-5 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center">
          <Music className="w-5 h-5 text-sky-500 dark:text-cyan-300" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
          Kontrol Musik
        </h1>
      </div>

      {/* Main Layout: Album Art + Controls + Vertical Volume Slider */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[200px_1fr_64px] lg:grid-cols-[240px_1fr_72px] items-center gap-6 lg:gap-8">
        {/* Album Cover */}
        <div className="relative mx-auto md:mx-0 w-48 h-48 sm:w-56 sm:h-56 lg:w-60 lg:h-60 rounded-2xl overflow-hidden shadow-[0_0_40px_-8px_rgba(168,85,247,0.55)] border border-white/15">
          <img
            src={track.coverUrl}
            alt={`Sampul album ${track.title}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 opacity-25 mix-blend-color"
            style={{
              background: `linear-gradient(135deg, ${track.accentFrom}, ${track.accentTo})`,
            }}
          />
        </div>

        {/* Center Info + Scrubber + Transport Buttons */}
        <div className="flex flex-col gap-5">
          <div className="text-center md:text-left">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white truncate">
              {track.title}
            </h2>
            <p className="text-base sm:text-lg text-sky-600 dark:text-cyan-200/80 mt-0.5">
              {track.artist}
            </p>
          </div>

          {/* Scrubbable Progress Bar */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                aria-label="Progres lagu"
                min={0}
                max={track.durationSec}
                value={elapsedSec}
                onChange={(e) => setElapsedSec(Number(e.target.value))}
                className="moto-slider w-full h-2 rounded-full"
                style={{
                  background: `linear-gradient(to right, #00d4ff 0%, #38bdf8 ${progressPct}%, rgba(148,163,184,0.3) ${progressPct}%)`,
                }}
              />
            </div>
            <span className="font-mono-num text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
              {formatDuration(elapsedSec)} / {formatDuration(track.durationSec)}
            </span>
          </div>

          {/* Transport Controls */}
          <div className="flex items-center justify-center md:justify-between gap-4 sm:gap-6 max-w-md mx-auto md:mx-0 w-full">
            <button
              type="button"
              onClick={() => setShuffle((v) => !v)}
              aria-label="Acak lagu"
              className={`p-2.5 rounded-full transition-colors cursor-pointer ${
                shuffle
                  ? 'text-cyan-400 bg-cyan-500/15'
                  : 'text-slate-500 dark:text-slate-300 hover:text-cyan-400'
              }`}
            >
              <Shuffle className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => selectTrack(trackIndex - 1)}
              aria-label="Lagu sebelumnya"
              className="p-2.5 rounded-full text-slate-700 dark:text-slate-100 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              <SkipBack className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full border-2 border-cyan-400 bg-cyan-500/15 hover:bg-cyan-500/25 text-sky-600 dark:text-cyan-200 flex items-center justify-center shadow-[0_0_26px_rgba(0,212,255,0.45)] transition-transform active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 sm:w-8 sm:h-8 fill-current" />
              ) : (
                <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
              )}
            </button>

            <button
              type="button"
              onClick={() => selectTrack(trackIndex + 1)}
              aria-label="Lagu berikutnya"
              className="p-2.5 rounded-full text-slate-700 dark:text-slate-100 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              <SkipForward className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() => setRepeat((v) => !v)}
              aria-label="Ulangi lagu"
              className={`p-2.5 rounded-full transition-colors cursor-pointer ${
                repeat
                  ? 'text-cyan-400 bg-cyan-500/15'
                  : 'text-slate-500 dark:text-slate-300 hover:text-cyan-400'
              }`}
            >
              <Repeat className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Vertical Volume Slider Column */}
        <div className="flex md:flex-col items-center justify-center gap-3 px-4 py-3 md:py-4 rounded-2xl border border-slate-300/70 dark:border-cyan-400/30 bg-white/75 dark:bg-[#07162a]/80">
          <Volume2 className="w-5 h-5 text-slate-600 dark:text-slate-300 shrink-0" />
          <div className="flex items-center justify-center w-36 md:w-6 md:h-32">
            <input
              type="range"
              aria-label="Volume musik"
              min={0}
              max={100}
              value={muted ? 0 : settings.masterVolume}
              onChange={(e) => {
                setMuted(false);
                onVolumeChange(Number(e.target.value));
              }}
              className="moto-slider w-32 md:w-32 md:-rotate-90 h-2 rounded-full"
              style={{
                background: `linear-gradient(to right, #00b4ff 0%, #00e5ff ${muted ? 0 : settings.masterVolume}%, rgba(148,163,184,0.3) ${muted ? 0 : settings.masterVolume}%)`,
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setMuted((v) => !v)}
            aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-cyan-400 cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Playlist Quick Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-200 dark:border-cyan-400/20">
        {MUSIC_TRACKS.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTrackIndex(idx);
              setElapsedSec(0);
              setIsPlaying(true);
            }}
            className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
              idx === trackIndex
                ? 'border-cyan-400/70 bg-cyan-500/15 text-slate-900 dark:text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 hover:border-cyan-400/40'
            }`}
          >
            <p className="text-xs font-semibold truncate">{t.title}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{t.artist}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
