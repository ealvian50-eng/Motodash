import type { MusicTrack } from '../types/moto';

class MotoAudioEngine {
  private ctx: AudioContext | null = null;
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private engineActive = false;

  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public updateEngine(enabled: boolean, speedKmh: number, volumePct: number): void {
    if (!enabled) {
      this.stopEngine();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.engineActive) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      gain.gain.value = 0.001;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      this.engineOsc1 = osc1;
      this.engineOsc2 = osc2;
      this.engineFilter = filter;
      this.engineGain = gain;
      this.engineActive = true;
    }

    const ratio = Math.min(1, Math.max(0, speedKmh / 160));
    const baseFreq = 72 + ratio * 195;
    const now = ctx.currentTime;
    this.engineOsc1?.frequency.setTargetAtTime(baseFreq, now, 0.08);
    this.engineOsc2?.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.08);
    this.engineFilter?.frequency.setTargetAtTime(220 + ratio * 1100, now, 0.08);
    const targetGain = (volumePct / 100) * (0.018 + ratio * 0.045);
    this.engineGain?.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  public stopEngine(): void {
    if (!this.engineActive) return;
    try {
      this.engineOsc1?.stop();
      this.engineOsc2?.stop();
      this.engineOsc1?.disconnect();
      this.engineOsc2?.disconnect();
      this.engineFilter?.disconnect();
      this.engineGain?.disconnect();
    } catch {
      // ignore stopped nodes
    }
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.engineActive = false;
  }

  public startMusic(track: MusicTrack, volumePct: number, muted: boolean): void {
    this.stopMusic();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const intervalMs = Math.max(180, Math.round((60 / track.bpm) * 500));
    this.musicStep = 0;

    const triggerNote = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const gainLevel = muted ? 0 : (volumePct / 100) * 0.06;
      if (gainLevel <= 0.0005) return;

      const offset = track.scaleOffsets[this.musicStep % track.scaleOffsets.length];
      const freq = track.rootHz * Math.pow(2, offset / 12);
      const now = this.ctx.currentTime;

      // Arpeggio synth tone
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainLevel, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + intervalMs / 1000 * 0.92);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + intervalMs / 1000);

      // Soft bass pulse every 4 steps
      if (this.musicStep % 4 === 0) {
        const bass = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(track.rootHz / 2, now);
        bassGain.gain.setValueAtTime(gainLevel * 1.15, now);
        bassGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.35);
        bass.connect(bassGain);
        bassGain.connect(this.ctx.destination);
        bass.start(now);
        bass.stop(now + 0.38);
      }

      this.musicStep += 1;
    };

    triggerNote();
    this.musicTimer = window.setInterval(triggerNote, intervalMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playBeep(freq = 660, durationSec = 0.09, volumePct = 50): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const level = Math.max(0.001, (volumePct / 100) * 0.055);
    gain.gain.setValueAtTime(level, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }
}

export const motoAudio = new MotoAudioEngine();
