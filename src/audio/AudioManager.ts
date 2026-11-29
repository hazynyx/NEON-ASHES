export class AudioManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;
  
  // Continuous audio nodes
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private isEngineRunning: boolean = false;

  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenLfo: OscillatorNode | null = null;
  private sirenLfoGain: GainNode | null = null;
  private isSirenActive: boolean = false;

  // Throttle rapidly retriggered looping SFX (handbrake screech is requested
  // every frame while the key is held).
  private lastTireScreechTime: number = 0;

  constructor() {
    // Lazy initialize on first user interaction
  }

  public init(): void {
    if (this.ctx) return;
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) return;
    this.ctx = new AudioCtxClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.6;
    this.masterGain.connect(this.ctx.destination);
  }

  public setMasterVolume(volume: number): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime);
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 0.6, this.ctx.currentTime);
    }
  }

  private ensureContext(): boolean {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return !!this.ctx && !!this.masterGain;
  }

  // --- Gunshot SFX ---
  public playGunshot(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // Noise burst for gunshot crack
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    // Punch tone
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.6, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain!);

    noise.start(now);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // --- Shotgun Blast & Pump SFX ---
  public playShotgunFire(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // 1. Heavy noise explosive burst
    const bufferSize = ctx.sampleRate * 0.28;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(250, now + 0.25);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.95, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    // 2. Sub-bass concussive punch
    const sub = ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.22);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.85, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    sub.connect(subGain);
    subGain.connect(this.masterGain!);

    noise.start(now);
    sub.start(now);
    sub.stop(now + 0.25);

    // 3. Pump action racking sound (0.35s after shot)
    const pumpTime = now + 0.32;
    [0, 0.12].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 1100 : 750, pumpTime + offset);
      pGain.gain.setValueAtTime(0.35, pumpTime + offset);
      pGain.gain.exponentialRampToValueAtTime(0.001, pumpTime + offset + 0.06);

      osc.connect(pGain);
      pGain.connect(this.masterGain!);
      osc.start(pumpTime + offset);
      osc.stop(pumpTime + offset + 0.06);
    });
  }

  // --- Weapon Reload Click ---
  public playReload(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    [0, 0.25, 0.4].forEach((timeOffset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 1 ? 1200 : 800, now + timeOffset);
      gain.gain.setValueAtTime(0.2, now + timeOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + timeOffset);
      osc.stop(now + timeOffset + 0.06);
    });
  }

  // --- Footsteps ---
  public playFootstep(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(90 + Math.random() * 20, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);

    filter.type = 'lowpass';
    filter.frequency.value = 250;

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // --- Vehicle Engine Sound (Dynamic Pitch & Volume) ---
  public startEngine(): void {
    if (!this.ensureContext() || this.isEngineRunning) return;
    const ctx = this.ctx!;
    this.isEngineRunning = true;

    this.engineOsc = ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.setValueAtTime(45, ctx.currentTime);

    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(350, ctx.currentTime);

    this.engineGain = ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.25, ctx.currentTime);

    this.engineOsc.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain!);

    this.engineOsc.start();
  }

  public updateEngine(speedNormalized: number, throttle: number): void {
    if (!this.isEngineRunning || !this.engineOsc || !this.engineFilter || !this.engineGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const targetFreq = 40 + speedNormalized * 90 + (throttle > 0 ? 30 : 0);
    const targetFilter = 280 + speedNormalized * 800 + (throttle > 0 ? 400 : 0);
    const targetGain = 0.2 + speedNormalized * 0.25 + (throttle > 0 ? 0.15 : 0);

    this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.1);
    this.engineFilter.frequency.setTargetAtTime(targetFilter, now, 0.1);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.1);
  }

  public stopEngine(): void {
    if (!this.isEngineRunning || !this.engineOsc) return;
    try {
      this.engineOsc.stop();
      this.engineOsc.disconnect();
    } catch (_) {}
    this.isEngineRunning = false;
    this.engineOsc = null;
    this.engineGain = null;
    this.engineFilter = null;
  }

  // --- Tire Screech ---
  public playTireScreech(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // Avoid stacking dozens of overlapping noise nodes during a handbrake
    // turn; one screech every 250ms is plenty.
    if (now - this.lastTireScreechTime < 0.25) return;
    this.lastTireScreechTime = now;

    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.value = 5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    noise.start(now);
  }

  // --- Collision Impact ---
  public playCollision(intensity: number = 1.0): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const gainVal = Math.min(0.7, Math.max(0.2, intensity * 0.5));

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.2);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  // --- Door Slam ---
  public playDoorSlam(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  // --- Mission Complete / Fanfare ---
  public playMissionPassed(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const notes = [220, 277.18, 329.63, 440]; // A major arpeggio
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);

      gain.gain.setValueAtTime(0.35, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.6);

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.65);
    });
  }

  // --- Mission Failed / Dissonant Drone ---
  public playMissionFailed(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // Heavy descending minor sequence (D3 -> C#3 -> C3 -> A2)
    const freqs = [146.83, 138.59, 130.81, 110.00];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);

      // Filter high frequencies for dark, muffled cinematic weight
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now + idx * 0.16);

      gain.gain.setValueAtTime(0.38, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.75);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.8);
    });
  }

  // --- UI Click / Interaction ---
  public playUIClick(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(650, now);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  // --- Dialogue Beep ---
  public playDialogueBlip(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320 + Math.random() * 80, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  // --- Radio Squelch & Click SFX ---
  public playRadioClick(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // Short squelch noise burst
    const bufferSize = ctx.sampleRate * 0.04;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.015));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.value = 3;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    // Soft mic click
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.03);
    oscGain.gain.setValueAtTime(0.12, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain!);

    noise.start(now);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // --- GTA-Style WASTED Death SFX ---
  public playWastedSound(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // 1. Deep Sub-Bass Impact Boom
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(85, now);
    subOsc.frequency.exponentialRampToValueAtTime(24, now + 1.2);

    subGain.gain.setValueAtTime(0.8, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain!);
    subOsc.start(now);
    subOsc.stop(now + 1.6);

    // 2. Slow Low-Pass Dull Impact Thud (Noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.4);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + 0.35);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.5, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain!);
    noise.start(now);

    // 3. Eerie High-Pitched Flatline Tinnitus Ring
    const ringOsc = ctx.createOscillator();
    const ringGain = ctx.createGain();
    ringOsc.type = 'sine';
    ringOsc.frequency.setValueAtTime(920, now + 0.1);
    ringOsc.frequency.exponentialRampToValueAtTime(460, now + 2.5);

    ringGain.gain.setValueAtTime(0.001, now);
    ringGain.gain.linearRampToValueAtTime(0.18, now + 0.15);
    ringGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

    ringOsc.connect(ringGain);
    ringGain.connect(this.masterGain!);
    ringOsc.start(now + 0.1);
    ringOsc.stop(now + 2.9);
  }

  // --- Police Siren Wail ---
  public startSiren(): void {
    if (this.isSirenActive || !this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    this.sirenOsc = ctx.createOscillator();
    this.sirenOsc.type = 'sawtooth';
    this.sirenOsc.frequency.setValueAtTime(750, now);

    // LFO wail between ~600 Hz and ~920 Hz
    this.sirenLfo = ctx.createOscillator();
    this.sirenLfo.frequency.setValueAtTime(0.5, now);

    this.sirenLfoGain = ctx.createGain();
    this.sirenLfoGain.gain.setValueAtTime(160, now);

    this.sirenLfo.connect(this.sirenLfoGain);
    this.sirenLfoGain.connect(this.sirenOsc.frequency);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    this.sirenGain = ctx.createGain();
    this.sirenGain.gain.setValueAtTime(0.001, now);
    this.sirenGain.gain.linearRampToValueAtTime(0.25, now + 0.25);

    this.sirenOsc.connect(filter);
    filter.connect(this.sirenGain);
    this.sirenGain.connect(this.masterGain!);

    this.sirenOsc.start(now);
    this.sirenLfo.start(now);
    this.isSirenActive = true;
  }

  public stopSiren(): void {
    if (!this.isSirenActive || !this.sirenGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.sirenGain.gain.linearRampToValueAtTime(0.001, now + 0.4);

    const oldOsc = this.sirenOsc;
    const oldLfo = this.sirenLfo;
    setTimeout(() => {
      try {
        oldOsc?.stop();
        oldOsc?.disconnect();
        oldLfo?.stop();
        oldLfo?.disconnect();
      } catch {}
    }, 450);

    this.sirenOsc = null;
    this.sirenLfo = null;
    this.sirenGain = null;
    this.isSirenActive = false;
  }

  public playLosePolice(): void {
    if (!this.ensureContext() || this.isMuted) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const notes = [392.00, 523.25, 659.25]; // G4, C5, E5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);

      gain.gain.setValueAtTime(0.28, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.45);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.5);
    });
  }
}
