import { sfx } from './SoundManager';

export interface SulawesiTrack {
  id: string;
  title: string;
  origin: string;
  instruments: string;
  src: string;
}

export const SULAWESI_PLAYLIST: SulawesiTrack[] = [
  {
    id: 'anging-mammiri',
    title: 'Anging Mammiri',
    origin: 'Makassar • Sulawesi Selatan',
    instruments: 'Instrumental',
    src: './audio/anging-mammiri.m4a'
  },
  {
    id: 'litana-mandar',
    title: "Lita'na Mandar",
    origin: 'Mandar • Sulawesi Barat',
    instruments: 'Lagu Daerah Mandar',
    src: './audio/litana-mandar.m4a'
  },
  {
    id: 'indo-logo',
    title: "Indo' Logo",
    origin: 'Bugis • Sulawesi Selatan',
    instruments: 'Instrumental Bugis',
    src: './audio/indo-logo.m4a'
  },
  {
    id: 'tenggang-lopi',
    title: 'Tenggang-Tenggang Lopi',
    origin: 'Mandar • Sulawesi Barat',
    instruments: 'Instrumental Mandar',
    src: './audio/tenggang-lopi.m4a'
  }
];

class SulawesiMusicEngine {
  private trackIndex = 0;
  private playing = false;
  private unlocked = false;
  private audio: HTMLAudioElement | null = null;
  private loadedSrc = '';
  private listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn());
  }

  public getCurrentTrack(): SulawesiTrack {
    return SULAWESI_PLAYLIST[this.trackIndex];
  }

  public isPlaying(): boolean {
    return this.playing && sfx.enabled;
  }

  private ensureAudio(): HTMLAudioElement {
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'auto';
      el.volume = 0.36;
      el.addEventListener('ended', () => {
        if (this.playing && sfx.enabled) {
          this.nextTrack();
        }
      });
      this.audio = el;
    }
    return this.audio;
  }

  private loadAndPlayCurrent(): void {
    if (!this.playing || !sfx.enabled) return;
    const track = this.getCurrentTrack();
    const audio = this.ensureAudio();
    if (this.loadedSrc !== track.src) {
      audio.src = track.src;
      audio.currentTime = 0;
      this.loadedSrc = track.src;
    }
    audio.muted = false;
    audio.play().catch(() => {
      // Wait for next user gesture if autoplay was blocked
    });
  }

  public unlockAndStart(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.playing = true;
    this.loadAndPlayCurrent();
    this.emit();
  }

  public togglePlayPause(): void {
    this.unlocked = true;
    if (!sfx.enabled) {
      sfx.enabled = true;
      this.playing = true;
      this.loadAndPlayCurrent();
    } else {
      this.playing = !this.playing;
      if (this.playing) {
        this.loadAndPlayCurrent();
      } else {
        this.audio?.pause();
      }
    }
    this.emit();
  }

  public nextTrack(): void {
    this.unlocked = true;
    this.trackIndex = (this.trackIndex + 1) % SULAWESI_PLAYLIST.length;
    this.playing = true;
    this.loadedSrc = '';
    this.loadAndPlayCurrent();
    this.emit();
  }

  public onGlobalSoundToggle(enabled: boolean): void {
    if (!enabled) {
      this.audio?.pause();
    } else if (this.playing && this.unlocked) {
      this.loadAndPlayCurrent();
    }
    this.emit();
  }
}

export const bgm = new SulawesiMusicEngine();
