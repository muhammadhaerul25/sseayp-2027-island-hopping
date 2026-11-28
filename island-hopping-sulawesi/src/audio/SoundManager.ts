class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled = true;
  private globalBound = false;

  public getContext(): AudioContext | null {
    return this.ensureCtx();
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public uiTap(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.032);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    } catch {
      // ignore
    }
  }

  public tabSwitch(): void {
    this.tone(580, 0.055, 'triangle', 0.055, 0);
    this.tone(790, 0.075, 'sine', 0.045, 0.035);
  }

  public zoomIn(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.14);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // ignore
    }
  }

  public zoomOut(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.14);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // ignore
    }
  }

  public dragPickup(): void {
    this.tone(490, 0.045, 'triangle', 0.05);
    this.tone(660, 0.045, 'sine', 0.035, 0.025);
  }

  public pourSplash(): void {
    this.tone(523.25, 0.11, 'sine', 0.06, 0);
    this.tone(659.25, 0.13, 'triangle', 0.055, 0.04);
    this.tone(783.99, 0.15, 'sine', 0.05, 0.08);
  }

  public cardFlip(): void {
    this.tone(620, 0.05, 'triangle', 0.05);
    this.tone(860, 0.06, 'sine', 0.04, 0.03);
  }

  public attachGlobalUiInteractions(onFirstGesture?: () => void): void {
    if (this.globalBound) return;
    this.globalBound = true;

    const unlock = () => {
      this.ensureCtx();
      onFirstGesture?.();
    };
    window.addEventListener('pointerdown', unlock, { once: true, capture: true });
    window.addEventListener('keydown', unlock, { once: true, capture: true });

    document.addEventListener(
      'pointerdown',
      (e) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;
        const interactive = target.closest(
          'button, [role="tab"], .pick-card, .dish-badge, .j-step, .util-btn, .ghost-btn, .primary-btn, .anatomy-pill, .anatomy-dot, .exchange-card'
        ) as HTMLElement | null;
        if (!interactive) return;
        if (interactive.dataset.sfx === 'custom' || interactive.hasAttribute('disabled')) return;
        this.uiTap();
      },
      { passive: true }
    );
  }

  public tone(freq = 520, dur = 0.09, type: OscillatorType = 'sine', vol = 0.07, delay = 0): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    } catch {
      // ignore blocked audio before user gesture
    }
  }

  public pickCorrect(combo: number): void {
    const base = 520 + Math.min(combo, 6) * 55;
    this.tone(base, 0.08, 'triangle', 0.08);
    this.tone(base * 1.25, 0.09, 'sine', 0.05, 0.05);
  }

  public pickWrong(): void {
    this.tone(190, 0.16, 'sawtooth', 0.06);
    this.tone(145, 0.16, 'sawtooth', 0.05, 0.08);
  }

  public pound(perfect: boolean): void {
    this.tone(perfect ? 120 : 155, 0.12, 'triangle', perfect ? 0.15 : 0.09);
    if (perfect) {
      this.tone(680, 0.09, 'sine', 0.07, 0.02);
      this.tone(920, 0.11, 'triangle', 0.06, 0.06);
    }
  }

  public sizzle(heat0to100 = 55): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const len = Math.floor(ctx.sampleRate * 0.11);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1200 + heat0to100 * 18;
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.035 + (heat0to100 / 100) * 0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  public pourTick(pct: number): void {
    this.tone(360 + pct * 3.8, 0.06, 'sine', 0.05);
  }

  public knobClick(heat0to100 = 50): void {
    // Crisp mechanical gas knob detent "tek!"
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.tone(1100 + heat0to100 * 5, 0.025, 'square', 0.045);
    this.tone(320 + heat0to100 * 2, 0.035, 'triangle', 0.05, 0.01);
  }

  public stoveIgnite(): void {
    // Classic Indonesian piezo stove "CETEK! + fssshhh" ignition
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      // Double spark snap ("ce-tek!")
      this.tone(1850, 0.024, 'square', 0.09, 0);
      this.tone(240, 0.03, 'triangle', 0.1, 0.01);
      this.tone(2200, 0.028, 'square', 0.11, 0.075);
      this.tone(180, 0.045, 'triangle', 0.12, 0.085);

      // Soft gas flame whoosh right after spark
      const len = Math.floor(ctx.sampleRate * 0.24);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 950;
      const gain = ctx.createGain();
      const start = ctx.currentTime + 0.1;
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.002, start + 0.24);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
    } catch {
      // ignore
    }
  }

  public phaseDone(): void {
    this.tone(620, 0.1, 'triangle', 0.08);
    this.tone(830, 0.16, 'triangle', 0.08, 0.09);
  }

  public stageTransition(forward: boolean): void {
    if (forward) {
      this.tone(520, 0.1, 'triangle', 0.07);
      this.tone(720, 0.14, 'triangle', 0.07, 0.09);
    } else {
      this.tone(560, 0.09, 'sine', 0.06);
      this.tone(420, 0.11, 'sine', 0.06, 0.07);
    }
  }

  public victory(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, 0.18, 'triangle', 0.08, idx * 0.09);
    });
  }
}

export const sfx = new SoundManager();
