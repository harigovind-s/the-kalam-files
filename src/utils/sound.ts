/**
 * Lightweight Web Audio API sound engine for THE KALAM FILES.
 * Zero external audio assets required; respects mute and browser autoplay policies.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private muted = false;
  private musicOn = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusicLoop();
    } else if (this.musicOn) {
      this.startMusicLoop();
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicOn = enabled;
    if (enabled && !this.muted) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    freqEnd?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click() {
    this.playTone(540, 0.045, 'triangle', 0.045, 0, 320);
  }

  public keyType() {
    this.playTone(720 + Math.random() * 120, 0.03, 'square', 0.022, 0, 460);
  }

  public correct() {
    this.playTone(523.25, 0.14, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.09, 0.09);
    this.playTone(783.99, 0.24, 'sine', 0.1, 0.18);
  }

  public incorrect() {
    this.playTone(210, 0.18, 'sawtooth', 0.05, 0, 155);
    this.playTone(165, 0.24, 'sawtooth', 0.045, 0.14, 120);
  }

  public evidenceUnlock() {
    this.playTone(392.0, 0.15, 'triangle', 0.08, 0);
    this.playTone(493.88, 0.15, 'triangle', 0.08, 0.08);
    this.playTone(587.33, 0.18, 'triangle', 0.08, 0.16);
    this.playTone(783.99, 0.36, 'sine', 0.1, 0.26);
  }

  public levelComplete() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.55 : 0.18, 'triangle', 0.085, i * 0.1);
    });
  }

  public caseSolved() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, i) => {
      this.playTone(n, 1.2, i < 3 ? 'sine' : 'triangle', 0.075, i * 0.09);
    });
  }

  public tick() {
    this.playTone(900, 0.025, 'sine', 0.025);
  }

  private startMusicLoop() {
    if (this.musicTimer !== null) return;
    // Mysterious noir D-minor bass/arpeggio motif
    const pattern = [146.83, 174.61, 220.0, 174.61, 130.81, 164.81, 220.0, 196.0];
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.musicOn) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const freq = pattern[this.musicStep % pattern.length];
      this.playTone(freq, 0.9, 'sine', 0.024);
      if (this.musicStep % 4 === 0) {
        this.playTone(freq * 2, 1.1, 'triangle', 0.011, 0.08);
      }
      if (this.musicStep % 2 === 1) {
        this.playTone(1200, 0.018, 'sine', 0.006, 0.25);
      }
      this.musicStep++;
    }, 620);
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundEngine();
