import { ItemId } from './types';

class WorkshopAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private vinylBuffer: AudioBuffer | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private snareBus: BiquadFilterNode | null = null;
  private hatBus: BiquadFilterNode | null = null;
  private musicTimer: number | null = null;
  private musicRunning = false;
  private musicBar = 0;
  private musicNextBarTime = 0;
  private enabled = true;
  private musicEnabled = true;
  private hapticsEnabled = true;
  private unlocked = false;

  public setEnabled(on: boolean): void {
    this.enabled = on;
    this.syncMusicState();
  }

  public setMusicEnabled(on: boolean): void {
    this.musicEnabled = on;
    this.syncMusicState();
  }

  public setHapticsEnabled(on: boolean): void {
    this.hapticsEnabled = on;
  }

  public unlock(): void {
    this.unlocked = true;
    this.syncMusicState();
  }

  public isMusicActive(): boolean {
    return this.musicRunning;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private getVinylBuffer(ctx: AudioContext): AudioBuffer {
    if (this.vinylBuffer && this.vinylBuffer.sampleRate === ctx.sampleRate) {
      return this.vinylBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 3.0);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // Soft brown-ish warm tape floor + rare gentle vinyl dust pops
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      let sample = last * 0.65;
      if (Math.random() < 0.00045) {
        sample += (Math.random() * 2 - 1) * 0.35;
      }
      data[i] = Math.max(-1, Math.min(1, sample));
    }
    this.vinylBuffer = buffer;
    return buffer;
  }

  private ensureMusicBus(ctx: AudioContext): GainNode {
    if (!this.musicGain) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1750, ctx.currentTime);
      lp.Q.setValueAtTime(0.65, ctx.currentTime);
      gain.connect(lp);
      lp.connect(ctx.destination);

      const snareBp = ctx.createBiquadFilter();
      snareBp.type = 'bandpass';
      snareBp.frequency.setValueAtTime(1450, ctx.currentTime);
      snareBp.Q.setValueAtTime(1.1, ctx.currentTime);
      snareBp.connect(gain);

      const hatHp = ctx.createBiquadFilter();
      hatHp.type = 'highpass';
      hatHp.frequency.setValueAtTime(6200, ctx.currentTime);
      hatHp.connect(gain);

      this.musicGain = gain;
      this.snareBus = snareBp;
      this.hatBus = hatHp;
    }
    return this.musicGain;
  }

  private syncMusicState(): void {
    const shouldPlay = this.enabled && this.musicEnabled && this.unlocked;
    if (shouldPlay) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  private startMusic(): void {
    if (this.musicRunning || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.musicRunning = true;

    const bus = this.ensureMusicBus(ctx);
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
    bus.gain.linearRampToValueAtTime(0.28, now + 0.55);

    // Subtle looping vinyl warmth bed
    if (!this.vinylSource) {
      const src = ctx.createBufferSource();
      src.buffer = this.getVinylBuffer(ctx);
      src.loop = true;
      const vg = ctx.createGain();
      vg.gain.setValueAtTime(0.06, now);
      src.connect(vg);
      vg.connect(bus);
      src.start(now);
      this.vinylSource = src;
    }

    this.musicNextBarTime = now + 0.08;
    const scheduleAhead = () => {
      if (!this.musicRunning || !this.ctx || !this.musicGain) return;
      if (document.hidden) {
        this.musicNextBarTime = this.ctx.currentTime + 0.25;
        return;
      }
      const barDur = (60 / 72) * 4; // 72 BPM cozy groove (~3.33s/bar)
      while (this.musicNextBarTime < this.ctx.currentTime + 1.45) {
        this.scheduleLofiBar(this.ctx, this.musicGain, this.musicNextBarTime, this.musicBar, barDur);
        this.musicNextBarTime += barDur;
        this.musicBar = (this.musicBar + 1) % 8;
      }
    };

    scheduleAhead();
    this.musicTimer = window.setInterval(scheduleAhead, 650);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicRunning = false;

    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(Math.max(0.0001, this.musicGain.gain.value), now);
      this.musicGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
    if (this.vinylSource) {
      const src = this.vinylSource;
      this.vinylSource = null;
      window.setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // already stopped
        }
      }, 280);
    }
  }

  private scheduleLofiBar(
    ctx: AudioContext,
    bus: AudioNode,
    t0: number,
    barIndex: number,
    barDur: number
  ): void {
    const beat = barDur / 4;
    // Warm Fmaj7 -> Em7 -> Dm7 -> Cmaj7 progression
    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ];
    const bassRoots = [87.31, 82.41, 73.42, 65.41];
    const chord = chords[barIndex % 4];
    const root = bassRoots[barIndex % 4];

    // 1. Dusty Rhodes electric piano pad chord with soft tape wobble (filtered by shared music bus)
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      const detune = ((barIndex + i) % 2 === 0 ? 1 : -1) * 3.5;
      osc.frequency.setValueAtTime(freq, t0);
      osc.detune.setValueAtTime(detune, t0);
      const start = t0 + i * 0.025; // gentle strummed feel
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.044, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + barDur * 0.96);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(start);
      osc.stop(t0 + barDur);
    });

    // 2. Warm rounded sub/sine bass on beat 1 & gentle pickup on beat 3.5
    [0, beat * 2.5].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const bt = t0 + offset;
      osc.frequency.setValueAtTime(idx === 0 ? root : root * 1.5, bt);
      g.gain.setValueAtTime(0.0001, bt);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.09, bt + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, bt + beat * (idx === 0 ? 1.8 : 1.1));
      osc.connect(g);
      g.connect(bus);
      osc.start(bt);
      osc.stop(bt + beat * 1.9);
    });

    // 3. Soft bell-like pentatonic lo-fi melody variation across 8 bars
    const melodyPatterns: Array<Array<[number, number]>> = [
      [[0.5, 523.25], [2.0, 440.0], [3.0, 392.0]],
      [[1.0, 493.88], [2.5, 392.0], [3.5, 329.63]],
      [[0.5, 440.0], [1.5, 523.25], [3.0, 349.23]],
      [[1.0, 392.0], [2.5, 493.88]],
      [[0.0, 659.25], [1.5, 587.33], [3.0, 523.25]],
      [[0.5, 587.33], [2.0, 493.88], [3.5, 440.0]],
      [[1.0, 523.25], [2.0, 440.0], [3.0, 392.0]],
      [[0.5, 493.88], [2.5, 523.25]],
    ];
    for (const [bOff, freq] of melodyPatterns[barIndex % melodyPatterns.length]) {
      const mt = t0 + bOff * beat;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, mt);
      osc.detune.setValueAtTime(-2, mt);
      g.gain.setValueAtTime(0.0001, mt);
      g.gain.linearRampToValueAtTime(0.042, mt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, mt + 0.85);
      osc.connect(g);
      g.connect(bus);
      osc.start(mt);
      osc.stop(mt + 0.9);
    }

    // 4. Chill muted boom-bap drum pocket (kick 1 & 2.75, soft brush snare 2 & 4)
    [0, beat * 2.55].forEach((offset) => {
      const kt = t0 + offset;
      const kick = ctx.createOscillator();
      const kg = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(115, kt);
      kick.frequency.exponentialRampToValueAtTime(42, kt + 0.14);
      kg.gain.setValueAtTime(0.14, kt);
      kg.gain.exponentialRampToValueAtTime(0.001, kt + 0.19);
      kick.connect(kg);
      kg.connect(bus);
      kick.start(kt);
      kick.stop(kt + 0.21);
    });

    const noise = this.getNoiseBuffer(ctx);
    const snareOut = this.snareBus ?? bus;
    [beat, beat * 3].forEach((offset) => {
      const st = t0 + offset;
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.055, st);
      sg.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
      src.connect(sg);
      sg.connect(snareOut);
      src.start(st);
      src.stop(st + 0.14);
    });

    // Subtle swung hi-hat ticks (4 lightweight ticks/bar on shared filter bus)
    const hatOut = this.hatBus ?? bus;
    for (let h = 0; h < 4; h++) {
      const swing = h % 2 === 1 ? 0.045 : 0;
      const ht = t0 + h * beat + beat * 0.5 + swing;
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(h % 2 === 0 ? 0.022 : 0.015, ht);
      hg.gain.exponentialRampToValueAtTime(0.001, ht + 0.045);
      src.connect(hg);
      hg.connect(hatOut);
      src.start(ht);
      src.stop(ht + 0.055);
    }
  }

  public haptic(pattern: number | number[]): void {
    if (!this.hapticsEnabled || typeof navigator === 'undefined') return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // ignore unsupported devices
    }
  }

  public playScrew(variant: 'turn' | 'out' | 'in' = 'turn'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pitch = variant === 'out' ? 680 : variant === 'in' ? 520 : 590 + Math.random() * 80;

    // Metallic ratchet click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.42, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);

    if (variant === 'out' || variant === 'in') {
      const ping = ctx.createOscillator();
      const pg = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(variant === 'out' ? 1020 : 440, now + 0.03);
      ping.frequency.exponentialRampToValueAtTime(variant === 'out' ? 1440 : 620, now + 0.14);
      pg.gain.setValueAtTime(0.08, now + 0.03);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      ping.connect(pg);
      pg.connect(ctx.destination);
      ping.start(now + 0.03);
      ping.stop(now + 0.17);
      this.haptic(variant === 'out' ? 14 : 18);
    } else {
      this.haptic(8);
    }
  }

  public playBrush(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600 + Math.random() * 650, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.13);
  }

  public playPanel(open: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(open ? 240 : 390, now);
    osc.frequency.exponentialRampToValueAtTime(open ? 420 : 190, now + 0.11);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    this.haptic(16);
  }

  public playPartSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });
    this.haptic([12, 24, 18]);
  }

  public playSolder(done = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (!done) {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3600 + Math.random() * 1100, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.035, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      src.connect(hp);
      hp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.1);
      return;
    }

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.12);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
    this.haptic(20);
  }

  public playNudge(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Soft warm wooden knock (never harsh error buzz)
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.09);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
    this.haptic(10);
  }

  public playToolSelect(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.045);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playItemTest(itemId: ItemId): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (itemId === 'music-box' || itemId === 'walkman') {
      const notes =
        itemId === 'music-box'
          ? [659.25, 783.99, 1046.5, 987.77, 783.99, 1046.5]
          : [261.63, 329.63, 392.0, 493.88, 523.25];
      notes.forEach((n, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = itemId === 'music-box' ? 'sine' : 'triangle';
        const t = now + idx * 0.14;
        osc.frequency.setValueAtTime(n, t);
        g.gain.setValueAtTime(0.09, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.44);
      });
      return;
    }

    if (itemId === 'toaster' || itemId === 'timer') {
      // Bright brass ding!
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      overtone.type = 'sine';
      osc.frequency.setValueAtTime(itemId === 'toaster' ? 1174.66 : 1396.91, now);
      overtone.frequency.setValueAtTime(itemId === 'toaster' ? 2349.32 : 2793.83, now);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(g);
      overtone.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + 0.92);
      overtone.stop(now + 0.92);
      return;
    }

    // Warm click + chord bloom for lamp, radio, camera, robot
    [293.66, 440, 587.33, 739.99].forEach((n, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = itemId === 'robot' ? 'square' : 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(n, t);
      g.gain.setValueAtTime(itemId === 'robot' ? 0.035 : 0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playCompleteFanfare(itemId: ItemId): void {
    this.playItemTest(itemId);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.16;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.095;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
    this.haptic([18, 30, 24, 30, 42]);
  }
}

export const workshopAudio = new WorkshopAudio();
