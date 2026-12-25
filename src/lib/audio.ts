// Synthesized tabletop Web Audio foley — warm cedar wood clicks, captures, and chimes.
// Zero external asset dependencies; gracefully no-ops when muted or unavailable.

export type SoundEffect = 'move' | 'capture' | 'check' | 'blocked' | 'victory' | 'select';

class TabletopAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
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
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public play(effect: SoundEffect) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (effect) {
      case 'select': {
        this.woodTap(ctx, now, 520, 0.035, 0.06);
        break;
      }
      case 'move': {
        // Warm hollow wood-on-cedar placement clack
        this.woodTap(ctx, now, 340, 0.065, 0.16);
        this.woodTap(ctx, now + 0.012, 190, 0.05, 0.11);
        break;
      }
      case 'capture': {
        // Sharper, deeper two-piece wooden knock
        this.woodTap(ctx, now, 420, 0.07, 0.22);
        this.woodTap(ctx, now + 0.02, 150, 0.09, 0.18);
        break;
      }
      case 'check': {
        // Tactile clack + tense bronze harmonic
        this.woodTap(ctx, now, 380, 0.07, 0.2);
        this.bellTone(ctx, now + 0.03, 587.33, 0.45, 0.08);
        this.bellTone(ctx, now + 0.03, 880, 0.38, 0.045);
        break;
      }
      case 'blocked': {
        // Soft dull wooden thud indicating rule boundary
        this.woodTap(ctx, now, 130, 0.07, 0.13);
        this.woodTap(ctx, now + 0.06, 110, 0.06, 0.09);
        break;
      }
      case 'victory': {
        // Pentatonic celadon/bronze chime (D5 - E5 - A5 - D6)
        const notes = [587.33, 659.25, 880.0, 1174.66];
        notes.forEach((freq, i) => {
          this.bellTone(ctx, now + i * 0.085, freq, 0.9, 0.075);
        });
        break;
      }
    }
  }

  private woodTap(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    duration: number,
    gainPeak: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.42), startTime + duration);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 1.4, startTime);
    filter.Q.setValueAtTime(2.2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  private bellTone(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    duration: number,
    gainPeak: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}

export const tabletopAudio = new TabletopAudio();
