/**
 * Ambient Audio Engine - 用 Web Audio API 合成环境音
 * 不依赖外部音频文件，全部通过振荡器 + 滤波 + 噪音实时生成
 */

export type SoundType =
  | 'rain' | 'waves' | 'forest' | 'cafe' | 'fire' | 'wind'
  | 'thunder' | 'stream' | 'bowl' | 'bells' | 'birds' | 'piano';

interface ActiveSound {
  ctx: AudioContext;
  masterGain: GainNode;
  stopFns: (() => void)[];
  intervals: number[];
  timeouts: number[];
}

export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sounds: Map<SoundType, ActiveSound> = new Map();
  private volumes: Map<SoundType, number> = new Map();

  private ensureContext() {
    if (!this.ctx) {
      const Ctx = (window.AudioContext || (window as any).webkitAudioContext);
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return { ctx: this.ctx, masterGain: this.masterGain! };
  }

  // Create looping noise buffer (white/pink/brown)
  private makeNoiseBuffer(ctx: AudioContext, color: 'white' | 'pink' | 'brown', seconds = 2) {
    const bufferSize = seconds * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    if (color === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1);
      }
    } else if (color === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = (b0 + b1 + b2 + white * 0.05) * 0.3;
      }
    } else {
      let last = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (last + 0.02 * white) / 1.02;
        last = output[i];
        output[i] *= 3.5;
      }
    }
    return noiseBuffer;
  }

  // Generate a noise-based ambience and register it to activeSound
  private generateNoiseAmbience(
    active: ActiveSound,
    config: {
      noiseColor: 'white' | 'pink' | 'brown';
      filterType: BiquadFilterType;
      filterFreq: number;
      filterQ?: number;
      volume?: number;
      // LFO modulation
      lfoRate?: number;
      lfoDepth?: number;
      lfoTarget?: 'gain' | 'filter';
    }
  ) {
    const { ctx, masterGain } = active;

    const buffer = this.makeNoiseBuffer(ctx, config.noiseColor);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = config.filterType;
    filter.frequency.value = config.filterFreq;
    filter.Q.value = config.filterQ ?? 0.7;

    const gain = ctx.createGain();
    gain.gain.value = config.volume ?? 0.5;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start();
    active.stopFns.push(() => { try { noise.stop(); } catch {} });

    // LFO
    if (config.lfoRate && config.lfoDepth) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = config.lfoRate;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = config.lfoDepth;
      lfo.connect(lfoGain);
      if (config.lfoTarget === 'filter') {
        lfoGain.connect(filter.frequency);
      } else {
        lfoGain.connect(gain.gain);
      }
      lfo.start();
      active.stopFns.push(() => { try { lfo.stop(); } catch {} });
    }
  }

  // ----- Sound generators: each populates active sound with nodes -----

  private generateWaves(active: ActiveSound) {
    const { ctx, masterGain } = active;

    const buffer = this.makeNoiseBuffer(ctx, 'pink');
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    const gain = ctx.createGain();
    gain.gain.value = 0.6;

    // LFO on gain (wave surges)
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.3;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    // LFO on filter (shifts as waves come closer)
    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.08;
    const lfo2Gain = ctx.createGain();
    lfo2Gain.gain.value = 200;
    lfo2.connect(lfo2Gain);
    lfo2Gain.connect(filter.frequency);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    noise.start();
    lfo.start();
    lfo2.start();

    active.stopFns.push(() => {
      try { noise.stop(); lfo.stop(); lfo2.stop(); } catch {}
    });
  }

  private generateBowl(active: ActiveSound) {
    const { ctx, masterGain } = active;
    const freqs = [180, 270, 360, 540];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 2;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const g = ctx.createGain();
      g.gain.value = 0.25 / freqs.length;

      osc.connect(g);
      g.connect(masterGain);
      osc.start();
      lfo.start();

      active.stopFns.push(() => {
        try { osc.stop(); lfo.stop(); } catch {}
      });
    });
  }

  private generateBells(active: ActiveSound) {
    const { ctx, masterGain } = active;

    const playBell = () => {
      const now = ctx.currentTime;
      const freqs = [880, 1318.51, 1567.98];
      freqs.forEach(f => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.1, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 3);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 3.1);
      });
    };

    const interval = window.setInterval(playBell, 4500);
    active.intervals.push(interval);
    playBell();
  }

  private generatePiano(active: ActiveSound) {
    const { ctx, masterGain } = active;
    const notes = [261.63, 329.63, 392.0, 440, 523.25];
    let noteIdx = 0;

    const playNote = () => {
      const now = ctx.currentTime;
      const freq = notes[noteIdx % notes.length];
      noteIdx++;

      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.value = freq;
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = freq * 2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

      const g2 = ctx.createGain();
      g2.gain.value = 0.35;

      osc1.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.6);
      osc2.stop(now + 2.6);
    };

    const interval = window.setInterval(playNote, 1800);
    active.intervals.push(interval);
    playNote();
  }

  private generateBirds(active: ActiveSound) {
    const { ctx, masterGain } = active;
    const playChirp = () => {
      const now = ctx.currentTime;
      const baseFreq = 1200 + Math.random() * 2000;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.linearRampToValueAtTime(baseFreq * (0.7 + Math.random() * 0.6), now + 0.15);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.02);
      g.gain.linearRampToValueAtTime(0, now + 0.3);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.35);
    };

    const interval = window.setInterval(() => {
      playChirp();
      const t1 = window.setTimeout(playChirp, 150);
      const t2 = window.setTimeout(playChirp, 320);
      active.timeouts.push(t1, t2);
    }, 2500 + Math.random() * 1500);
    active.intervals.push(interval);
    playChirp();
  }

  private generateThunder(active: ActiveSound) {
    const { ctx, masterGain } = active;

    // Background rain
    this.generateNoiseAmbience(active, {
      noiseColor: 'pink',
      filterType: 'lowpass',
      filterFreq: 600,
      volume: 0.4,
      lfoRate: 0.1,
      lfoDepth: 0.1,
      lfoTarget: 'gain',
    });

    const playThunder = () => {
      const now = ctx.currentTime;
      const bufSize = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lb0 = 0, lb1 = 0, lb2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        lb0 = 0.99886 * lb0 + white * 0.0555179;
        lb1 = 0.99332 * lb1 + white * 0.0750759;
        lb2 = 0.96900 * lb2 + white * 0.1538520;
        data[i] = (lb0 + lb1 + lb2 + white * 0.05) * 0.3;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(120, now);
      lp.frequency.linearRampToValueAtTime(50, now + 3.5);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.6, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
      src.connect(lp);
      lp.connect(gain);
      gain.connect(masterGain);
      src.start(now);
      src.stop(now + 4);
    };

    const interval = window.setInterval(playThunder, 7500 + Math.random() * 5000);
    active.intervals.push(interval);
  }

  // ----- Main API -----

  toggle(type: SoundType, volume = 0.5): boolean {
    const { ctx } = this.ensureContext();

    // Stop if already active
    if (this.sounds.has(type)) {
      this.stop(type);
      return false;
    }

    // Create a per-sound master gain
    const masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(this.masterGain!);

    const active: ActiveSound = {
      ctx,
      masterGain,
      stopFns: [],
      intervals: [],
      timeouts: [],
    };

    this.volumes.set(type, volume);

    switch (type) {
      case 'rain':
        this.generateNoiseAmbience(active, {
          noiseColor: 'pink',
          filterType: 'lowpass',
          filterFreq: 800,
          volume: 0.55,
          lfoRate: 0.08,
          lfoDepth: 0.15,
          lfoTarget: 'gain',
        });
        // Add high-frequency splatter for "drops on leaves"
        this.generateNoiseAmbience(active, {
          noiseColor: 'white',
          filterType: 'highpass',
          filterFreq: 2500,
          volume: 0.15,
        });
        break;
      case 'forest':
        this.generateNoiseAmbience(active, {
          noiseColor: 'pink',
          filterType: 'lowpass',
          filterFreq: 1200,
          volume: 0.45,
          lfoRate: 0.1,
          lfoDepth: 0.1,
          lfoTarget: 'gain',
        });
        // Some gentle wind-like noise
        this.generateNoiseAmbience(active, {
          noiseColor: 'brown',
          filterType: 'bandpass',
          filterFreq: 400,
          volume: 0.2,
          lfoRate: 0.2,
          lfoDepth: 100,
          lfoTarget: 'filter',
        });
        break;
      case 'wind':
        this.generateNoiseAmbience(active, {
          noiseColor: 'brown',
          filterType: 'bandpass',
          filterFreq: 500,
          volume: 0.5,
          lfoRate: 0.15,
          lfoDepth: 150,
          lfoTarget: 'filter',
        });
        break;
      case 'waves':
        this.generateWaves(active);
        break;
      case 'cafe':
        this.generateNoiseAmbience(active, {
          noiseColor: 'brown',
          filterType: 'bandpass',
          filterFreq: 450,
          filterQ: 0.8,
          volume: 0.5,
          lfoRate: 0.3,
          lfoDepth: 0.1,
          lfoTarget: 'gain',
        });
        // Higher freq "chatter" layer
        this.generateNoiseAmbience(active, {
          noiseColor: 'pink',
          filterType: 'bandpass',
          filterFreq: 1500,
          volume: 0.15,
          lfoRate: 0.5,
          lfoDepth: 0.05,
          lfoTarget: 'gain',
        });
        break;
      case 'fire':
        this.generateNoiseAmbience(active, {
          noiseColor: 'brown',
          filterType: 'bandpass',
          filterFreq: 1500,
          volume: 0.55,
          lfoRate: 0.4,
          lfoDepth: 0.2,
          lfoTarget: 'gain',
        });
        // Crackling
        this.generateNoiseAmbience(active, {
          noiseColor: 'white',
          filterType: 'highpass',
          filterFreq: 3000,
          volume: 0.1,
          lfoRate: 0.6,
          lfoDepth: 0.05,
          lfoTarget: 'gain',
        });
        break;
      case 'stream':
        this.generateNoiseAmbience(active, {
          noiseColor: 'white',
          filterType: 'highpass',
          filterFreq: 1000,
          volume: 0.45,
          lfoRate: 0.5,
          lfoDepth: 0.15,
          lfoTarget: 'gain',
        });
        this.generateNoiseAmbience(active, {
          noiseColor: 'pink',
          filterType: 'bandpass',
          filterFreq: 800,
          volume: 0.2,
          lfoRate: 0.3,
          lfoDepth: 0.1,
          lfoTarget: 'gain',
        });
        break;
      case 'thunder':
        this.generateThunder(active);
        break;
      case 'bowl':
        this.generateBowl(active);
        break;
      case 'bells':
        this.generateBells(active);
        break;
      case 'birds':
        this.generateBirds(active);
        break;
      case 'piano':
        this.generatePiano(active);
        break;
    }

    this.sounds.set(type, active);
    return true;
  }

  setVolume(type: SoundType, volume: number) {
    this.volumes.set(type, volume);
    const sound = this.sounds.get(type);
    if (sound) {
      // Use setTargetAtTime for smooth transition
      const now = sound.ctx.currentTime;
      try {
        sound.masterGain.gain.cancelScheduledValues(now);
        sound.masterGain.gain.setValueAtTime(sound.masterGain.gain.value, now);
        sound.masterGain.gain.linearRampToValueAtTime(volume, now + 0.05);
      } catch {}
    }
  }

  stop(type: SoundType) {
    const sound = this.sounds.get(type);
    if (!sound) return;

    // Stop intervals and timeouts
    sound.intervals.forEach(i => window.clearInterval(i));
    sound.timeouts.forEach(t => window.clearTimeout(t));

    // Stop individual nodes
    sound.stopFns.forEach(fn => {
      try { fn(); } catch {}
    });

    // Fade out then disconnect
    const now = sound.ctx.currentTime;
    try {
      sound.masterGain.gain.cancelScheduledValues(now);
      sound.masterGain.gain.setValueAtTime(sound.masterGain.gain.value, now);
      sound.masterGain.gain.linearRampToValueAtTime(0, now + 0.1);
    } catch {}

    // Disconnect after fade
    setTimeout(() => {
      try { sound.masterGain.disconnect(); } catch {}
    }, 200);

    this.sounds.delete(type);
  }

  stopAll() {
    const types = Array.from(this.sounds.keys());
    types.forEach(t => this.stop(t));
  }

  destroy() {
    this.stopAll();
    if (this.ctx) {
      try { this.ctx.close(); } catch {}
      this.ctx = null;
      this.masterGain = null;
    }
  }

  isActive(type: SoundType): boolean {
    return this.sounds.has(type);
  }

  getActiveCount(): number {
    return this.sounds.size;
  }
}
