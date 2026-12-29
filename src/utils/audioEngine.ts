import type { MusicTrack } from '../types/moto';

class MotoAudioEngine {
  private ctx: AudioContext | null = null;
  private avasOsc1: OscillatorNode | null = null;
  private avasOsc2: OscillatorNode | null = null;
  private avasFilter: BiquadFilterNode | null = null;
  private avasGain: GainNode | null = null;
  private avasActive = false;

  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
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

  /**
   * EV AVAS (Acoustic Vehicle Alerting System) inverter hum.
   * Smooth sine/triangle harmonic sweep instead of ICE combustion noise.
   */
  public updateAvas(enabled: boolean, speedKmh: number, volumePct: number, isRegen: boolean): void {
    if (!enabled) {
      this.stopAvas();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.avasActive) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.6;
      gain.gain.value = 0.001;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      this.avasOsc1 = osc1;
      this.avasOsc2 = osc2;
      this.avasFilter = filter;
      this.avasGain = gain;
      this.avasActive = true;
    }

    const ratio = Math.min(1, Math.max(0, speedKmh / 140));
    const baseFreq = isRegen ? 220 + ratio * 280 : 155 + ratio * 390;
    const now = ctx.currentTime;
    this.avasOsc1?.frequency.setTargetAtTime(baseFreq, now, 0.07);
    this.avasOsc2?.frequency.setTargetAtTime(baseFreq * 1.498, now, 0.07);
    this.avasFilter?.frequency.setTargetAtTime(280 + ratio * 920, now, 0.07);
    const activeFactor = speedKmh < 1 ? 0.08 : 0.35 + ratio * 0.65;
    const targetGain = (volumePct / 100) * 0.042 * activeFactor;
    this.avasGain?.gain.setTargetAtTime(targetGain, now, 0.07);
  }

  public stopAvas(): void {
    if (!this.avasActive) return;
    try {
      this.avasOsc1?.stop();
      this.avasOsc2?.stop();
      this.avasOsc1?.disconnect();
      this.avasOsc2?.disconnect();
      this.avasFilter?.disconnect();
      this.avasGain?.disconnect();
    } catch {
      // ignore stopped nodes
    }
    this.avasOsc1 = null;
    this.avasOsc2 = null;
    this.avasFilter = null;
    this.avasGain = null;
    this.avasActive = false;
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

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainLevel, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0008,
        now + (intervalMs / 1000) * 0.92
      );

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + intervalMs / 1000);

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

  public playBeep(freq = 660, durationSec = 0.08, volumePct = 50): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const level = Math.max(0.001, (volumePct / 100) * 0.05);
    gain.gain.setValueAtTime(level, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }
}

export const motoAudio = new MotoAudioEngine();
