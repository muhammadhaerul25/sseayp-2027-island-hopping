import { sfx } from './SoundManager';

export interface SulawesiTrack {
  id: string;
  title: string;
  origin: string;
  instruments: string;
  bpm: number;
  instrumentMode: 'suling_kacapi' | 'kolintang_suling' | 'kacapi_kolintang';
  // Scale: C = Do semitone offsets relative to track root MIDI (0 = Do, 2 = Re, 4 = Mi, 5 = Fa, 7 = Sol, 9 = La, 11 = Si)
  rootMidi: number;
  // Array of [semitoneOffsetOrNullForRest, beats, optionalChordRootSemitone]
  notes: Array<[number | null, number, number?]>;
}

const NOTE_STEP: Record<string, number> = {
  '5.': -5,
  '6.': -3,
  '7.': -1,
  '1': 0,
  '2': 2,
  '3': 4,
  '4': 5,
  '5': 7,
  '6': 9,
  '7': 11,
  "1'": 12,
  "2'": 14,
  "3'": 16,
  "4'": 17,
  "5'": 19,
  '-': -999
};

function seq(tokens: Array<[string, number, string?]>): Array<[number | null, number, number?]> {
  return tokens.map(([n, beats, ch]) => [
    n === '-' ? null : NOTE_STEP[n] ?? 0,
    beats,
    ch && NOTE_STEP[ch] !== undefined ? NOTE_STEP[ch] : undefined
  ]);
}

export const SULAWESI_PLAYLIST: SulawesiTrack[] = [
  {
    id: 'anging-mammiri',
    title: 'Anging Mammiri',
    origin: 'Makassar • South Sulawesi',
    instruments: 'Suling Bambu & Kacapi',
    bpm: 74,
    instrumentMode: 'suling_kacapi',
    rootMidi: 65, // F4 warm flute register
    // Authentic verified melody: 5 . 3 4 | 5 . 1' . | 6 5 4 3 | 2 . . . | 3 . 1 2 | 3 . 5 . | 4 3 2 1 | 2 . . .
    notes: seq([
      // Phrase 1: Ang-ing mam-mi-ri ku-pa-sang
      ['5', 1.5, '1'], ['3', 0.5], ['4', 1], ['5', 1.5, '1'], ["1'", 1.5],
      ['6', 0.5, '4'], ['5', 0.5], ['4', 0.5], ['3', 1, '1'], ['2', 3, '5.'],
      // Phrase 2: Pi-tu-jui ton-ton-gan-na
      ['3', 1.5, '1'], ['1', 0.5], ['2', 1], ['3', 1.5, '1'], ['5', 1.5],
      ['4', 0.5, '4'], ['3', 0.5], ['2', 0.5], ['1', 1, '1'], ['2', 3, '5.'],
      // Phrase 3: Tu-sar-ro-a tak-ka-lup-pa
      ['5', 1.5, '1'], ['3', 0.5], ['4', 1], ['5', 1.5, '1'], ["1'", 1.5],
      ['6', 0.5, '4'], ['5', 0.5], ['4', 0.5], ['3', 1, '1'], ['2', 3, '5.'],
      // Phrase 4: Gentle cadence resolve
      ['3', 1.5, '1'], ['1', 0.5], ['2', 1], ['3', 1.5, '1'], ['2', 0.5], ['1', 1],
      ['7.', 1, '5.'], ['1', 3, '1'], ['-', 2]
    ])
  },
  {
    id: 'o-ina-ni-keke',
    title: 'O Ina Ni Keke',
    origin: 'Minahasa • North Sulawesi',
    instruments: 'Kolintang & Suling',
    bpm: 96,
    instrumentMode: 'kolintang_suling',
    rootMidi: 62, // D4 bright wooden kolintang
    // Authentic verified melody: 5 1' 3' 2' 1' 7 | 5 6 1' 7 6 5 | 4 6 5 4 3 | 5 3 1 2 4 3 2 1
    notes: seq([
      ['5', 0.5, '1'], ["1'", 1], ["3'", 0.5], ["2'", 0.5], ["1'", 0.5], ['7', 1, '5.'],
      ['5', 0.5, '4'], ['6', 1], ["1'", 0.5], ['7', 0.5], ['6', 0.5], ['5', 1, '1'],
      ['4', 0.5, '4'], ['6', 1], ['5', 0.5], ['4', 0.5], ['3', 1.5, '1'],
      ['5', 0.5, '1'], ['3', 0.5], ['1', 0.5], ['2', 0.5, '5.'], ['4', 0.5], ['3', 0.5], ['2', 0.5], ['1', 1.5, '1'],
      // We ane refrain
      ['5', 0.5, '1'], ["1'", 1], ["2'", 0.5], ["1'", 0.5], ['7', 1.5, '5.'],
      ['4', 0.5, '4'], ['6', 1], ["1'", 0.5], ['7', 0.5], ['6', 0.5], ['5', 1, '1'],
      ['4', 0.5, '4'], ['6', 1], ['5', 0.5], ['4', 0.5], ['3', 1.5, '1'],
      ['5', 0.5, '1'], ['3', 0.5], ['1', 0.5], ['2', 0.5, '5.'], ['4', 0.5], ['3', 0.5], ['2', 0.5], ['1', 2, '1']
    ])
  },
  {
    id: 'si-patokaan',
    title: 'Si Patokaan',
    origin: 'North & Central Sulawesi',
    instruments: 'Kacapi & Kolintang',
    bpm: 88,
    instrumentMode: 'kacapi_kolintang',
    rootMidi: 64, // E4 warm ensemble
    // Authentic verified melody: 1 1 1 1 5 5 3 2 1 | 4 3 2 1 7. 6. 7. 1
    notes: seq([
      ['1', 0.5, '1'], ['1', 0.5], ['1', 0.5], ['1', 0.5], ['5', 1, '5.'], ['5', 0.5], ['3', 0.5], ['2', 0.5], ['1', 1.5, '1'],
      ['4', 0.5, '4'], ['3', 0.5], ['2', 0.5], ['1', 0.5], ['7.', 0.5, '5.'], ['6.', 0.5], ['7.', 0.5], ['1', 2.5, '1'],
      ['1', 0.5, '1'], ['1', 0.5], ['1', 0.5], ['1', 0.5], ['5', 1, '5.'], ['5', 0.5], ['3', 0.5], ['2', 0.5], ['1', 1.5, '1'],
      ['4', 0.5, '4'], ['3', 0.5], ['2', 0.5], ['1', 0.5], ['7.', 0.5, '5.'], ['6.', 0.5], ['7.', 0.5], ['1', 2.5, '1'],
      // Refrain: Sako mangemo tanah man jauh
      ['5', 0.5, '1'], ['5', 0.5], ['6', 0.5], ["1'", 1, '4'], ["1'", 1], ['7', 0.5, '5.'], ['6', 0.5], ['5', 0.5], ["1'", 0.5], ['3', 1.5, '1'],
      ['6', 0.5, '4'], ['5', 0.5], ['4', 0.5], ['3', 0.5], ['2', 1, '5.'], ['5', 0.5], ['4', 0.5], ['3', 0.5], ['4', 0.5], ['5', 1.5, '1'],
      ['5', 0.5, '1'], ['5', 0.5], ['6', 0.5], ["1'", 1, '4'], ["1'", 1], ['7', 0.5, '5.'], ["1'", 0.5], ["2'", 0.5], ["1'", 1],
      ['7', 0.5, '5.'], ['6', 0.5], ['7', 0.5], ["1'", 2.5, '1']
    ])
  }
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class SulawesiMusicEngine {
  private trackIndex = 0;
  private stepIndex = 0;
  private loopCount = 0;
  private playing = false;
  private unlocked = false;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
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

  public unlockAndStart(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.playing = true;
    this.startLoop();
    this.emit();
  }

  public togglePlayPause(): void {
    this.unlocked = true;
    if (!sfx.enabled) {
      sfx.enabled = true;
      this.playing = true;
      this.startLoop();
    } else {
      this.playing = !this.playing;
      if (this.playing) this.startLoop();
      else this.stopLoop(false);
    }
    this.emit();
  }

  public nextTrack(): void {
    this.unlocked = true;
    this.trackIndex = (this.trackIndex + 1) % SULAWESI_PLAYLIST.length;
    this.stepIndex = 0;
    this.loopCount = 0;
    if (!this.playing) this.playing = true;
    this.stopLoop(false);
    this.startLoop();
    this.emit();
  }

  public onGlobalSoundToggle(enabled: boolean): void {
    if (!enabled) {
      this.stopLoop(true);
    } else if (this.playing && this.unlocked) {
      this.startLoop();
    }
    this.emit();
  }

  private ensureMaster(ctx: AudioContext): GainNode {
    if (!this.masterGain || this.masterGain.context !== ctx) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.24;
      this.masterGain.connect(ctx.destination);
    }
    return this.masterGain;
  }

  private stopLoop(muteImmediately: boolean): void {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (muteImmediately && this.masterGain) {
      try {
        const ctx = sfx.getContext();
        if (ctx) {
          this.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
        }
      } catch {
        // ignore
      }
    }
  }

  private startLoop(): void {
    if (!this.playing || !sfx.enabled) return;
    const ctx = sfx.getContext();
    if (!ctx) return;

    const master = this.ensureMaster(ctx);
    master.gain.setTargetAtTime(0.24, ctx.currentTime, 0.25);

    if (this.timerId !== null) window.clearTimeout(this.timerId);
    this.scheduleNextStep();
  }

  private scheduleNextStep(): void {
    if (!this.playing || !sfx.enabled) return;
    const ctx = sfx.getContext();
    if (!ctx) return;

    const track = this.getCurrentTrack();
    if (this.stepIndex >= track.notes.length) {
      this.stepIndex = 0;
      this.loopCount++;
      // Automatically cycle to next Sulawesi traditional song after 2 full verses
      if (this.loopCount >= 2) {
        this.trackIndex = (this.trackIndex + 1) % SULAWESI_PLAYLIST.length;
        this.loopCount = 0;
        this.emit();
      }
    }

    const activeTrack = this.getCurrentTrack();
    const [offset, beats, chordOffset] = activeTrack.notes[this.stepIndex];
    this.stepIndex++;

    const beatMs = 60000 / activeTrack.bpm;
    const durSec = Math.max(0.14, (beats * beatMs) / 1000);
    const now = ctx.currentTime + 0.03;

    if (offset !== null) {
      const freq = midiToFreq(activeTrack.rootMidi + offset);
      if (activeTrack.instrumentMode === 'suling_kacapi') {
        this.playSulingNote(ctx, now, freq, durSec * 0.96);
      } else if (activeTrack.instrumentMode === 'kolintang_suling') {
        this.playKolintangNote(ctx, now, freq, Math.min(0.7, durSec));
        if (beats >= 1) this.playSulingNote(ctx, now, freq * 2, durSec * 0.85, 0.045);
      } else {
        this.playKacapiNote(ctx, now, freq * 2, Math.min(0.85, durSec * 1.1), 0.14);
        this.playSulingNote(ctx, now, freq, durSec * 0.92, 0.075);
      }
    }

    // Play warm Kacapi arpeggio & coastal gendang pulse on chord markers
    if (chordOffset !== undefined) {
      const rootMidi = activeTrack.rootMidi - 12 + chordOffset;
      this.playKacapiNote(ctx, now, midiToFreq(rootMidi), 0.72, 0.12);
      this.playKacapiNote(ctx, now + 0.12, midiToFreq(rootMidi + 7), 0.55, 0.08);
      this.playKacapiNote(ctx, now + 0.24, midiToFreq(rootMidi + 12), 0.52, 0.07);
      this.playSoftGendang(ctx, now);
    }

    this.timerId = window.setTimeout(() => this.scheduleNextStep(), Math.round(beats * beatMs));
  }

  private playSulingNote(ctx: AudioContext, start: number, freq: number, dur: number, peak = 0.12): void {
    const master = this.ensureMaster(ctx);
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, start);

    // Subtle natural bamboo flute vibrato
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4.8, start);
    lfoGain.gain.setValueAtTime(3.2, start);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.16, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, start);

    const atk = Math.min(0.08, dur * 0.22);
    const rel = Math.min(0.16, dur * 0.35);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + atk);
    env.gain.setValueAtTime(peak * 0.85, Math.max(start + atk, start + dur - rel));
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.04);

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(master);

    osc.start(start);
    harm.start(start);
    lfo.start(start);
    osc.stop(start + dur + 0.06);
    harm.stop(start + dur + 0.06);
    lfo.stop(start + dur + 0.06);
  }

  private playKacapiNote(ctx: AudioContext, start: number, freq: number, dur: number, peak = 0.13): void {
    const master = this.ensureMaster(ctx);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, start);
    filter.frequency.exponentialRampToValueAtTime(520, start + dur);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private playKolintangNote(ctx: AudioContext, start: number, freq: number, dur: number): void {
    const master = this.ensureMaster(ctx);
    const osc = ctx.createOscillator();
    const woody = ctx.createOscillator();
    const env = ctx.createGain();
    const wEnv = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2, start); // Bright woody octave
    woody.type = 'sine';
    woody.frequency.setValueAtTime(freq * 5.95, start);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.16, start + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.42, dur));

    wEnv.gain.setValueAtTime(0.04, start);
    wEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);

    osc.connect(env);
    woody.connect(wEnv);
    env.connect(master);
    wEnv.connect(master);

    osc.start(start);
    woody.start(start);
    osc.stop(start + dur + 0.03);
    woody.stop(start + 0.07);
  }

  private playSoftGendang(ctx: AudioContext, start: number): void {
    const master = this.ensureMaster(ctx);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, start);
    osc.frequency.exponentialRampToValueAtTime(48, start + 0.11);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.11, start + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + 0.16);
  }
}

export const bgm = new SulawesiMusicEngine();
