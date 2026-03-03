/**
 * Web Audio API Sound Generator
 * Generates noise, tones, and binaural beats procedurally - zero file downloads needed.
 */

export type GeneratorType = 'white' | 'brown' | 'pink' | 'purr' | 'binaural' | 'birds';

export class NoiseGenerator {
  private ctx: AudioContext | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private gainNode: GainNode | null = null;
  private _isPlaying = false;
  private _generatorType: GeneratorType | null = null;
  private chirpTimerId: ReturnType<typeof setTimeout> | null = null;

  get isPlaying(): boolean {
    return this._isPlaying;
  }

  private createNoiseBuffer(type: 'white' | 'brown' | 'pink'): AudioBuffer {
    const ctx = this.ctx!;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4; // 4-second buffer (will loop)
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    switch (type) {
      case 'white':
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        break;

      case 'brown': {
        let last = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.02 * white) / 1.02;
          data[i] = last * 3.5;
        }
        break;
      }

      case 'pink': {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }
        break;
      }
    }

    return buffer;
  }

  private playNoise(type: 'white' | 'brown' | 'pink', volume: number): void {
    const buffer = this.createNoiseBuffer(type);
    this.sourceNode = this.ctx!.createBufferSource();
    this.sourceNode.buffer = buffer;
    this.sourceNode.loop = true;
    this.sourceNode.connect(this.gainNode!);
    this.sourceNode.start();
  }

  private playPurr(volume: number): void {
    // Therapeutic purr: 100Hz fundamental (audible on phone speakers)
    // with harmonics at 200Hz and 400Hz to mimic a cat's purr texture
    const frequencies = [100, 200, 400];
    const gains = [1.0, 0.4, 0.15];

    for (let i = 0; i < frequencies.length; i++) {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequencies[i];
      const g = this.ctx!.createGain();
      g.gain.value = gains[i];
      osc.connect(g);
      g.connect(this.gainNode!);
      osc.start();
      this.oscillators.push(osc);
    }
  }

  private playBinaural(volume: number): void {
    // Binaural theta: 200Hz left + 205Hz right = 5Hz perceived beat
    const merger = this.ctx!.createChannelMerger(2);
    merger.connect(this.gainNode!);

    const oscL = this.ctx!.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.value = 200;
    oscL.connect(merger, 0, 0); // Left channel
    oscL.start();
    this.oscillators.push(oscL);

    const oscR = this.ctx!.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.value = 205;
    oscR.connect(merger, 0, 1); // Right channel
    oscR.start();
    this.oscillators.push(oscR);
  }

  private playBirds(): void {
    // Soft pink-noise background — wind through leaves
    const bgBuffer = this.createNoiseBuffer('pink');
    const bgSource = this.ctx!.createBufferSource();
    bgSource.buffer = bgBuffer;
    bgSource.loop = true;
    const bgGain = this.ctx!.createGain();
    bgGain.gain.value = 0.055;
    bgSource.connect(bgGain);
    bgGain.connect(this.gainNode!);
    bgSource.start();
    this.sourceNode = bgSource;

    this.scheduleBirdChirps();
  }

  private scheduleBirdChirps(): void {
    if (!this.ctx || !this.gainNode) return;
    this.createBirdChirp();
    const interval = 450 + Math.random() * 2800; // 0.45–3.25 s between chirps
    this.chirpTimerId = setTimeout(() => this.scheduleBirdChirps(), interval);
  }

  private createBirdChirp(): void {
    if (!this.ctx || !this.gainNode) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Five simulated species, each with distinct frequency + rhythm character
    const species = [
      // Robin-type: 2–3 melodic notes, 2200–3400 Hz
      { notes: 2 + Math.floor(Math.random() * 2), base: 2200 + Math.random() * 400, range: 1100, dur: 0.13, gap: 0.06, vol: 0.34 },
      // Wren-type: rapid trill, 3500–5500 Hz, many short notes
      { notes: 5 + Math.floor(Math.random() * 5), base: 3500 + Math.random() * 600, range: 1700, dur: 0.048, gap: 0.018, vol: 0.26 },
      // Warbler-type: ascending phrase, 2800–5000 Hz
      { notes: 2 + Math.floor(Math.random() * 3), base: 2800 + Math.random() * 500, range: 1900, dur: 0.09, gap: 0.055, vol: 0.30 },
      // Thrush-type: slower flute-like call, 1700–2600 Hz
      { notes: 1 + Math.floor(Math.random() * 2), base: 1700 + Math.random() * 400, range: 800, dur: 0.22, gap: 0.10, vol: 0.32 },
      // Distant high-pitched bird: single faint note, 5500–8000 Hz
      { notes: 1, base: 5500 + Math.random() * 2200, range: 400, dur: 0.07, gap: 0, vol: 0.13 },
    ];

    const { notes, base, range, dur, gap, vol } =
      species[Math.floor(Math.random() * species.length)];

    for (let n = 0; n < notes; n++) {
      const t0 = now + n * (dur + gap);
      // Vary each note slightly in pitch for natural feel
      const freq0 = base + Math.random() * range * 0.25;
      const freqMid = freq0 + (Math.random() - 0.3) * range;
      const freq1 = freq0 + (Math.random() - 0.5) * range * 0.5;

      // Fundamental
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq0, t0);
      osc1.frequency.linearRampToValueAtTime(freqMid, t0 + dur * 0.55);
      osc1.frequency.linearRampToValueAtTime(freq1, t0 + dur);

      // First harmonic (2× freq) — adds woodsy timbre
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq0 * 2, t0);
      osc2.frequency.linearRampToValueAtTime(freqMid * 2, t0 + dur * 0.55);
      osc2.frequency.linearRampToValueAtTime(freq1 * 2, t0 + dur);

      // Gain envelope: fast attack (20 ms), exponential decay
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t0);
      env.gain.linearRampToValueAtTime(vol, t0 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      const harm = ctx.createGain();
      harm.gain.value = 0.22;

      osc1.connect(env);
      osc2.connect(harm);
      harm.connect(env);
      env.connect(this.gainNode!);

      osc1.start(t0); osc1.stop(t0 + dur + 0.02);
      osc2.start(t0); osc2.stop(t0 + dur + 0.02);
    }
  }

  play(type: GeneratorType, volume: number = 0.8): void {
    this.stop();

    this._generatorType = type;
    this.ctx = new AudioContext();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = volume;
    this.gainNode.connect(this.ctx.destination);

    switch (type) {
      case 'white':
      case 'brown':
      case 'pink':
        this.playNoise(type, volume);
        break;
      case 'purr':
        this.playPurr(volume);
        break;
      case 'binaural':
        this.playBinaural(volume);
        break;
      case 'birds':
        this.playBirds();
        break;
    }

    this._isPlaying = true;
  }

  pause(): void {
    if (this.ctx && this._isPlaying) {
      this.ctx.suspend();
      this._isPlaying = false;
      if (this.chirpTimerId !== null) {
        clearTimeout(this.chirpTimerId);
        this.chirpTimerId = null;
      }
    }
  }

  resume(): void {
    if (this.ctx && !this._isPlaying) {
      this.ctx.resume();
      this._isPlaying = true;
      if (this._generatorType === 'birds') {
        this.scheduleBirdChirps();
      }
    }
  }

  setVolume(volume: number): void {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  stop(): void {
    if (this.chirpTimerId !== null) {
      clearTimeout(this.chirpTimerId);
      this.chirpTimerId = null;
    }
    this._generatorType = null;

    for (const osc of this.oscillators) {
      try { osc.stop(); } catch {}
      osc.disconnect();
    }
    this.oscillators = [];

    if (this.sourceNode) {
      try { this.sourceNode.stop(); } catch {}
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this._isPlaying = false;
  }
}

/** Check if a sound URL is a generated noise type */
export function isGeneratedNoise(url: string): boolean {
  return url.startsWith('generate:');
}

/** Extract generator type from URL like 'generate:white' */
export function getNoiseType(url: string): GeneratorType {
  return url.split(':')[1] as GeneratorType;
}
