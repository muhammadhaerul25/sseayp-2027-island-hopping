import { IslandConfig, RegionalTrack } from '../islands/types';
import { sfx } from './SoundManager';

const SEGMENT_DURATION_SEC = 60;
const BASE_VOLUME = 0.24;

/**
 * Pan-Indonesian instrumental & folk playlist for Stage 0 (Nusantara Archipelago Hub).
 * Specific island folk songs activate automatically once the player enters an island.
 * Regional audio tracks sourced from WikiDendang (Wikimedia Indonesia) & Wikimedia Commons (CC BY-SA 4.0 / CC BY 4.0).
 */
const NUSANTARA_HUB_PLAYLIST: RegionalTrack[] = [
  {
    id: 'gending-nyawiji',
    title: 'Gending Nyawiji',
    origin: 'Nusantara Archipelago',
    instruments: 'Traditional Gamelan Ensemble',
    src: 'assets/shared/audio/gending-nyawiji.m4a',
    tempoMs: 410,
    motif: [
      293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63,
      392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 293.66
    ]
  },
  {
    id: 'janger-bali',
    title: 'Janger Nusantara',
    origin: 'Bali • Nusantara Archipelago',
    instruments: 'Traditional Folk Ensemble',
    src: 'assets/shared/audio/janger-bali.m4a',
    tempoMs: 390,
    motif: [
      329.63, 392.0, 493.88, 587.33, 523.25, 493.88, 392.0, 329.63,
      293.66, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63
    ]
  },
  {
    id: 'kicir-kicir',
    title: 'Kicir-Kicir',
    origin: 'Jakarta • Nusantara Hub',
    instruments: 'Betawi Folk Ensemble',
    src: 'assets/shared/audio/kicir-kicir.m4a',
    tempoMs: 365,
    motif: [
      261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 392.0,
      293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 392.0, 329.63
    ]
  }
];

/**
 * Plays a pan-Indonesian Nusantara instrumental ensemble on the Stage 0 Hub,
 * then transitions to authentic bundled .m4a regional tracks (e.g. Sulawesi) or
 * warm polyphonic traditional folk arrangements (Sumatra Saluang/Talempong &
 * Java Suling/Gamelan) when entering a specific island — with zero 404 errors.
 */
class RegionalMusicEngine {
  private currentIslandId = 'nusantara';
  private playlist: RegionalTrack[] = NUSANTARA_HUB_PLAYLIST;
  private trackIndex = 0;
  private playing = false;
  private unlocked = false;
  private audio: HTMLAudioElement | null = null;
  private loadedSrc = '';
  private playGeneration = 0;
  private userVolume = 0.7; // 0..1 slider -> scales max 0.35 (0.7 => ~0.245)
  private switchingSegment = false;

  private getTargetVolume(): number {
    return Math.max(0, Math.min(0.42, this.userVolume * 0.35));
  }

  public getVolume(): number {
    return this.userVolume;
  }

  public setVolume(v: number): void {
    this.userVolume = Math.max(0, Math.min(1, v));
    if (this.audio) {
      this.audio.volume = this.getTargetVolume();
    }
    this.emit();
  }

  public getPlaylist(): RegionalTrack[] {
    return this.playlist;
  }

  public getTrackIndex(): number {
    return this.trackIndex;
  }

  public selectTrack(idx: number): void {
    if (idx < 0 || idx >= this.playlist.length) return;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.unlocked = true;
    this.trackIndex = idx;
    if (sfx.enabled) {
      this.playing = true;
      this.loadAndPlayCurrent(true);
    }
    this.emit();
  }
  private synthTimer: number | null = null;
  private synthStep = 0;
  private synthStartedAt = 0;
  private fadeTimer: number | null = null;
  private roomBusCtx: AudioContext | null = null;
  private roomBusIn: GainNode | null = null;
  private listeners = new Set<() => void>();

  private getAcousticBus(ctx: AudioContext): AudioNode {
    if (this.roomBusCtx === ctx && this.roomBusIn) return this.roomBusIn;
    // Warm Nusantara wooden pavilion room acoustics: dry signal + soft low-passed 165ms slapback reverb
    const input = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.88;

    const delay = ctx.createDelay(0.5);
    delay.delayTime.value = 0.165;
    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 1450;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.24;
    const wet = ctx.createGain();
    wet.gain.value = 0.26;

    input.connect(dry);
    dry.connect(ctx.destination);

    input.connect(delay);
    delay.connect(wetFilter);
    wetFilter.connect(wet);
    wet.connect(ctx.destination);
    wetFilter.connect(feedback);
    feedback.connect(delay);

    this.roomBusCtx = ctx;
    this.roomBusIn = input;
    return input;
  }

  private transitionToPlaylist(restartTime = true): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.stopSynth();
    const el = this.audio;
    if (el && !el.paused && el.volume > 0.03) {
      const startVol = el.volume;
      let step = 0;
      const steps = 4;
      this.fadeTimer = window.setInterval(() => {
        step++;
        if (!el || step >= steps) {
          if (this.fadeTimer !== null) {
            window.clearInterval(this.fadeTimer);
            this.fadeTimer = null;
          }
          if (el) {
            el.pause();
            el.volume = this.getTargetVolume();
          }
          this.loadedSrc = '';
          if (sfx.enabled && (this.playing || this.unlocked)) {
            this.playing = true;
            this.loadAndPlayCurrent(restartTime);
            this.emit();
          }
        } else {
          el.volume = Math.max(0.01, startVol * (1 - step / steps));
        }
      }, 35);
      return;
    }
    if (el) {
      el.pause();
      this.loadedSrc = '';
    }
    if (sfx.enabled && (this.playing || this.unlocked)) {
      this.playing = true;
      this.loadAndPlayCurrent(restartTime);
    }
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn());
  }

  public setNusantaraHub(): void {
    if (this.currentIslandId === 'nusantara') return;
    this.currentIslandId = 'nusantara';
    this.playlist = NUSANTARA_HUB_PLAYLIST;
    this.trackIndex = 0;
    this.transitionToPlaylist(true);
    this.emit();
  }

  public setIsland(island: IslandConfig): void {
    if (!island.playlist.length) return;
    if (this.currentIslandId === island.id && this.playlist[0]?.id === island.playlist[0]?.id) return;
    this.currentIslandId = island.id;
    this.playlist = island.playlist;
    this.trackIndex = 0;
    this.transitionToPlaylist(true);
    this.emit();
  }

  public getCurrentTrack(): RegionalTrack {
    return this.playlist[this.trackIndex] || NUSANTARA_HUB_PLAYLIST[0];
  }

  public isPlaying(): boolean {
    return this.playing && sfx.enabled;
  }

  private stopSynth(): void {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  private playFolkVoice(
    ctx: AudioContext,
    freq: number,
    durSec: number,
    style: 'nusantara' | 'sumatra' | 'java' | 'kalimantan' | 'east-indonesia' | 'default',
    step: number
  ): void {
    const now = ctx.currentTime;

    // Warm low-pass master filter routed through acoustic pavilion reverb bus
    const bus = this.getAcousticBus(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      style === 'nusantara' || style === 'east-indonesia'
        ? 2200
        : style === 'kalimantan'
        ? 2050
        : style === 'java'
        ? 1950
        : 1650,
      now
    );
    filter.Q.setValueAtTime(0.8, now);
    filter.connect(bus);

    // 1. Lead Voice: Bamboo Flute (Suling Bambu / Saluang) with gentle vibrato & soft breath attack
    const leadOsc = ctx.createOscillator();
    const leadGain = ctx.createGain();
    const vibOsc = ctx.createOscillator();
    const vibGain = ctx.createGain();
    leadOsc.type = 'triangle';
    leadOsc.frequency.setValueAtTime(freq, now);
    vibOsc.frequency.setValueAtTime(style === 'sumatra' ? 5.2 : style === 'nusantara' ? 4.8 : 4.4, now);
    vibGain.gain.setValueAtTime(freq * 0.0075, now);
    vibOsc.connect(vibGain);
    vibGain.connect(leadOsc.frequency);

    leadGain.gain.setValueAtTime(0.001, now);
    leadGain.gain.linearRampToValueAtTime(style === 'nusantara' ? 0.095 : 0.11, now + 0.055);
    leadGain.gain.exponentialRampToValueAtTime(0.04, now + durSec * 0.72);
    leadGain.gain.exponentialRampToValueAtTime(0.001, now + durSec);

    leadOsc.connect(leadGain);
    leadGain.connect(filter);
    leadOsc.start(now);
    vibOsc.start(now);
    leadOsc.stop(now + durSec + 0.02);
    vibOsc.stop(now + durSec + 0.02);

    // 1b. Nusantara Hub, Kalimantan (Sape/Panting Lute) & East Indonesia (Sasando) plucked strings
    if (style === 'nusantara' || style === 'east-indonesia' || style === 'kalimantan') {
      // Plucked Sape / Panting / Sasando string harmonic (crisp pluck, warm golden decay)
      const pluck = ctx.createOscillator();
      const pluckGain = ctx.createGain();
      pluck.type = style === 'kalimantan' ? 'triangle' : 'sine';
      const harpFreq = style === 'kalimantan' ? (step % 2 === 0 ? freq : freq * 1.5) : step % 2 === 0 ? freq * 1.5 : freq * 2;
      pluck.frequency.setValueAtTime(harpFreq, now + 0.015);
      pluckGain.gain.setValueAtTime(0.001, now + 0.015);
      pluckGain.gain.linearRampToValueAtTime(
        style === 'kalimantan' ? 0.075 : style === 'east-indonesia' ? 0.068 : 0.052,
        now + 0.026
      );
      pluckGain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 1.15);
      pluck.connect(pluckGain);
      pluckGain.connect(filter);
      pluck.start(now + 0.015);
      pluck.stop(now + durSec * 1.2);

      // Angklung gentle bamboo tremolo shake on every 3rd step (Nusantara)
      if (style === 'nusantara' && step % 3 === 0) {
        for (let k = 0; k < 2; k++) {
          const t0 = now + k * 0.065;
          const ang = ctx.createOscillator();
          const angGain = ctx.createGain();
          ang.type = 'triangle';
          ang.frequency.setValueAtTime(freq * (k === 0 ? 2 : 1.003), t0);
          angGain.gain.setValueAtTime(0.001, t0);
          angGain.gain.linearRampToValueAtTime(0.036, t0 + 0.018);
          angGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
          ang.connect(angGain);
          angGain.connect(filter);
          ang.start(t0);
          ang.stop(t0 + 0.18);
        }
      }
    }

    // 2. Bronze Chime Voice: Gamelan Saron/Bonang (Nusantara / Java) or Talempong (Sumatra)
    if (step % 2 === 0) {
      const bell = ctx.createOscillator();
      const bellOver = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bell.type = 'sine';
      bellOver.type = 'sine';
      const bellFreq = style === 'java' || style === 'nusantara' ? freq * 2 : freq * 1.5;
      bell.frequency.setValueAtTime(bellFreq, now);
      bellOver.frequency.setValueAtTime(bellFreq * 2.756, now); // authentic metallic overtone

      bellGain.gain.setValueAtTime(style === 'nusantara' ? 0.052 : 0.065, now);
      bellGain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 1.35);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.013, now);
      overGain.gain.exponentialRampToValueAtTime(0.0005, now + durSec * 0.55);

      bell.connect(bellGain);
      bellOver.connect(overGain);
      overGain.connect(bellGain);
      bellGain.connect(filter);

      bell.start(now);
      bellOver.start(now);
      bell.stop(now + durSec * 1.4);
      bellOver.stop(now + durSec * 0.6);
    }

    // 3. Soft Kempul / Gong Ageng Bass Drone every 4 beats
    if (step % 4 === 0) {
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(freq * 0.5, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(style === 'nusantara' ? 0.085 : 0.09, now + 0.03);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 2.2);
      bass.connect(bassGain);
      bassGain.connect(filter);
      bass.start(now);
      bass.stop(now + durSec * 2.3);
    }

    // 4. Subtle Gendang / Kendang / Tifa percussive pulse
    if (step % 2 === 1 || (style === 'east-indonesia' && step % 4 === 2)) {
      const drum = ctx.createOscillator();
      const drumGain = ctx.createGain();
      drum.type = 'triangle';
      const startPitch =
        style === 'east-indonesia' ? (step % 2 === 1 ? 185 : 132) : step % 4 === 1 ? 155 : 118;
      drum.frequency.setValueAtTime(startPitch, now);
      drum.frequency.exponentialRampToValueAtTime(style === 'east-indonesia' ? 68 : 58, now + 0.085);
      drumGain.gain.setValueAtTime(
        style === 'east-indonesia' ? 0.062 : style === 'nusantara' ? 0.044 : 0.055,
        now
      );
      drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      drum.connect(drumGain);
      drumGain.connect(ctx.destination);
      drum.start(now);
      drum.stop(now + 0.11);
    }
  }

  private startSynthArrangement(): void {
    this.stopSynth();
    if (!this.playing || !sfx.enabled) return;
    const track = this.getCurrentTrack();
    const style: 'nusantara' | 'sumatra' | 'java' | 'kalimantan' | 'east-indonesia' | 'default' =
      this.currentIslandId === 'nusantara'
        ? 'nusantara'
        : this.currentIslandId === 'sumatra'
        ? 'sumatra'
        : this.currentIslandId === 'java'
        ? 'java'
        : this.currentIslandId === 'kalimantan'
        ? 'kalimantan'
        : this.currentIslandId === 'east-indonesia'
        ? 'east-indonesia'
        : 'default';

    this.synthStep = 0;
    this.synthStartedAt = Date.now();

    const tick = () => {
      if (!this.playing || !sfx.enabled) {
        this.stopSynth();
        return;
      }
      if ((Date.now() - this.synthStartedAt) / 1000 >= SEGMENT_DURATION_SEC) {
        this.nextTrack();
        return;
      }
      const ctx = sfx.getContext();
      if (!ctx) return;
      const freq = track.motif[this.synthStep % track.motif.length];
      if (freq > 0) {
        this.playFolkVoice(ctx, freq, Math.max(0.28, (track.tempoMs / 1000) * 1.15), style, this.synthStep);
      }
      this.synthStep++;
    };

    // Play first note right away so there's zero silence gap on island switch
    tick();
    this.synthTimer = window.setInterval(tick, track.tempoMs);
  }

  private ensureAudio(): HTMLAudioElement {
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'auto';
      el.volume = BASE_VOLUME;
      el.addEventListener('ended', () => {
        if (this.playing && sfx.enabled && !this.switchingSegment) {
          this.switchingSegment = true;
          this.nextTrack();
        }
      });
      el.addEventListener('error', () => {
        if (this.playing && sfx.enabled) {
          this.startSynthArrangement();
        }
      });
      el.addEventListener('timeupdate', () => {
        if (!this.playing || !sfx.enabled || this.switchingSegment) return;
        const t = el.currentTime;
        const targetVol = this.getTargetVolume();
        if (t >= SEGMENT_DURATION_SEC) {
          this.switchingSegment = true;
          this.nextTrack();
        } else if (t >= SEGMENT_DURATION_SEC - 1.5) {
          const fadeOut = Math.max(0.02, ((SEGMENT_DURATION_SEC - t) / 1.5) * targetVol);
          el.volume = fadeOut;
        } else if (t < 1.0) {
          el.volume = Math.min(targetVol, Math.max(0.05, t * targetVol));
        } else {
          el.volume = targetVol;
        }
      });
      this.audio = el;
    }
    return this.audio;
  }

  private loadAndPlayCurrent(restartTime = true): void {
    const track = this.getCurrentTrack();
    this.stopSynth();
    const gen = ++this.playGeneration;

    // If track uses procedural regional arrangement (empty src), play directly with ZERO 404 network error!
    if (!track.src) {
      if (this.audio) this.audio.pause();
      this.startSynthArrangement();
      return;
    }

    const el = this.ensureAudio();
    this.switchingSegment = true;
    if (this.loadedSrc !== track.src) {
      el.pause();
      el.src = track.src;
      this.loadedSrc = track.src;
    }
    if (restartTime) {
      try {
        el.currentTime = 0;
      } catch {}
    }
    el.volume = this.getTargetVolume();
    el.play()
      .then(() => {
        if (gen === this.playGeneration) {
          this.switchingSegment = false;
        }
      })
      .catch((err: unknown) => {
        if (gen !== this.playGeneration) return;
        this.switchingSegment = false;
        const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: string }).name) : '';
        // If browser blocked pre-gesture autoplay, stay quietly armed until first click!
        if (name === 'NotAllowedError') {
          this.playing = false;
          this.emit();
          return;
        }
        if (name === 'AbortError') return;
        if (this.playing && sfx.enabled) {
          this.startSynthArrangement();
        }
      });
  }

  public tryAutoplayOnBoot(): void {
    if (!sfx.enabled || this.playing) return;
    this.playing = true;
    this.loadAndPlayCurrent(false);
    this.emit();
  }

  public startIfAllowed(): void {
    if (!sfx.enabled) return;
    this.unlocked = true;
    if (this.playing) return;
    this.playing = true;
    this.loadAndPlayCurrent(false);
    this.emit();
  }

  public unlockAndStart(): void {
    this.startIfAllowed();
  }

  public pause(): void {
    this.playing = false;
    this.stopSynth();
    if (this.audio) this.audio.pause();
    this.emit();
  }

  public togglePlayPause(): void {
    this.unlocked = true;
    if (this.playing && sfx.enabled) {
      this.pause();
    } else {
      if (!sfx.enabled) sfx.enabled = true;
      this.playing = true;
      this.loadAndPlayCurrent(false);
      this.emit();
    }
  }

  public nextTrack(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.unlocked = true;
    this.trackIndex = (this.trackIndex + 1) % this.playlist.length;
    if (sfx.enabled) {
      this.playing = true;
      this.loadAndPlayCurrent(true);
    }
    this.emit();
  }

  public onGlobalSoundToggle(enabled: boolean): void {
    if (!enabled) {
      this.stopSynth();
      if (this.audio) this.audio.pause();
    } else if (this.playing && this.unlocked) {
      this.loadAndPlayCurrent(false);
    }
    this.emit();
  }
}

export const bgm = new RegionalMusicEngine();
