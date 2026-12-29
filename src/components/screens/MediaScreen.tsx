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
  isPortrait: boolean;
  settings: MotoSettings;
  onVolumeChange: (vol: number) => void;
}

export function MediaScreen({ isPortrait, settings, onVolumeChange }: MediaScreenProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(84);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [muted, setMuted] = useState(false);

  const track = MUSIC_TRACKS[trackIndex];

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
    <div className="flex flex-col justify-between h-full w-full p-4 sm:p-6 gap-4 overflow-y-auto no-scrollbar">
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center">
          <Music className="w-5 h-5 text-sky-500 dark:text-cyan-300" />
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-wide uppercase">
          Kontrol Musik
        </h1>
      </div>

      <div
        className={`flex-1 items-center gap-6 ${
          isPortrait
            ? 'flex flex-col justify-center'
            : 'grid grid-cols-[220px_1fr_68px] lg:gap-8'
        }`}
      >
        <div
          className={`relative rounded-2xl overflow-hidden shadow-[0_0_36px_-8px_rgba(168,85,247,0.5)] border border-white/15 shrink-0 ${
            isPortrait ? 'w-44 h-44' : 'w-52 h-52 lg:w-56 lg:h-56'
          }`}
        >
          <img
            src={track.coverUrl}
            alt={`Sampul ${track.title}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 opacity-20 mix-blend-color"
            style={{
              background: `linear-gradient(135deg, ${track.accentFrom}, ${track.accentTo})`,
            }}
          />
        </div>

        <div className="flex flex-col gap-4 w-full max-w-md">
          <div className={isPortrait ? 'text-center' : 'text-left'}>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white truncate">
              {track.title}
            </h2>
            <p className="text-sm sm:text-base text-sky-600 dark:text-cyan-200/80">
              {track.artist}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              aria-label="Progres lagu"
              min={0}
              max={track.durationSec}
              value={elapsedSec}
              onChange={(e) => setElapsedSec(Number(e.target.value))}
              className="moto-slider flex-1 h-2 rounded-full"
              style={{
                background: `linear-gradient(to right, #00d4ff 0%, #38bdf8 ${progressPct}%, rgba(148,163,184,0.3) ${progressPct}%)`,
              }}
            />
            <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300 shrink-0">
              {formatDuration(elapsedSec)} / {formatDuration(track.durationSec)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => setShuffle((v) => !v)}
              aria-label="Acak lagu"
              className={`p-2.5 rounded-full cursor-pointer ${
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
              className="p-2.5 rounded-full text-slate-700 dark:text-slate-100 hover:text-cyan-400 cursor-pointer"
            >
              <SkipBack className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
              className="w-16 h-16 rounded-full border-2 border-cyan-400 bg-cyan-500/15 hover:bg-cyan-500/25 text-sky-600 dark:text-cyan-200 flex items-center justify-center shadow-[0_0_24px_rgba(0,212,255,0.45)] transition-transform active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current ml-1" />
              )}
            </button>
            <button
              type="button"
              onClick={() => selectTrack(trackIndex + 1)}
              aria-label="Lagu berikutnya"
              className="p-2.5 rounded-full text-slate-700 dark:text-slate-100 hover:text-cyan-400 cursor-pointer"
            >
              <SkipForward className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => setRepeat((v) => !v)}
              aria-label="Ulangi lagu"
              className={`p-2.5 rounded-full cursor-pointer ${
                repeat
                  ? 'text-cyan-400 bg-cyan-500/15'
                  : 'text-slate-500 dark:text-slate-300 hover:text-cyan-400'
              }`}
            >
              <Repeat className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Volume slider adapts horizontal in Portrait, vertical in Landscape */}
        <div
          className={`flex items-center justify-center gap-3 rounded-2xl border border-slate-300/70 dark:border-cyan-400/30 bg-white/75 dark:bg-[#07162a]/80 ${
            isPortrait ? 'w-full max-w-md px-4 py-2.5 flex-row' : 'flex-col px-3 py-4'
          }`}
        >
          <button
            type="button"
            onClick={() => setMuted((v) => !v)}
            aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className="p-1 text-slate-600 dark:text-slate-300 hover:text-cyan-400 cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <div
            className={`flex items-center justify-center ${
              isPortrait ? 'flex-1' : 'w-6 h-28'
            }`}
          >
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
              className={`moto-slider h-2 rounded-full ${
                isPortrait ? 'w-full' : 'w-28 -rotate-90'
              }`}
              style={{
                background: `linear-gradient(to right, #00b4ff 0%, #00e5ff ${muted ? 0 : settings.masterVolume}%, rgba(148,163,184,0.3) ${muted ? 0 : settings.masterVolume}%)`,
              }}
            />
          </div>
          <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            {muted ? 0 : settings.masterVolume}%
          </span>
        </div>
      </div>

      {/* Compact Track Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200 dark:border-cyan-400/20 shrink-0">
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
                : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300'
            }`}
          >
            <p className="text-xs font-semibold truncate">{t.title}</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{t.artist}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
