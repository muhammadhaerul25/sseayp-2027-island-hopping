class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled = true;
  private globalBound = false;
  private lastHeatSfxAt = 0;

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
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(860, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.042);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch {
      // ignore
    }
  }

  public tabSwitch(): void {
    this.tone(580, 0.06, 'triangle', 0.11, 0);
    this.tone(820, 0.085, 'sine', 0.095, 0.038);
  }

  public avatarCheer(): void {
    this.tone(660, 0.07, 'triangle', 0.11, 0);
    this.tone(990, 0.11, 'sine', 0.1, 0.045);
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
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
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
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.15);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {
      // ignore
    }
  }

  public dragPickup(): void {
    this.tone(520, 0.055, 'triangle', 0.11);
    this.tone(720, 0.055, 'sine', 0.085, 0.025);
  }

  public pourSplash(): void {
    this.tone(523.25, 0.12, 'sine', 0.12, 0);
    this.tone(659.25, 0.14, 'triangle', 0.11, 0.04);
    this.tone(783.99, 0.17, 'sine', 0.11, 0.08);
  }

  public cardFlip(): void {
    this.tone(640, 0.055, 'triangle', 0.11);
    this.tone(900, 0.065, 'sine', 0.095, 0.03);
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
          'button, [role="tab"], .pick-card, .dish-badge, .j-step, .util-btn, .ghost-btn, .primary-btn, .anatomy-pill, .anatomy-dot, .exchange-card, .host-welcome-figure, .reward-host-finale-img'
        ) as HTMLElement | null;
        if (!interactive) return;
        if (interactive.dataset.sfx === 'custom' || interactive.hasAttribute('disabled')) return;
        this.uiTap();
      },
      { passive: true }
    );
  }

  public tone(freq = 520, dur = 0.09, type: OscillatorType = 'sine', vol = 0.11, delay = 0): void {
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
    const base = 540 + Math.min(combo, 6) * 58;
    this.tone(base, 0.09, 'triangle', 0.14);
    this.tone(base * 1.25, 0.11, 'sine', 0.11, 0.05);
  }

  public pickWrong(): void {
    this.tone(195, 0.16, 'sawtooth', 0.11);
    this.tone(142, 0.17, 'sawtooth', 0.1, 0.08);
  }

  public pound(perfect: boolean): void {
    this.tone(perfect ? 115 : 150, 0.13, 'triangle', perfect ? 0.22 : 0.15);
    if (perfect) {
      this.tone(700, 0.1, 'sine', 0.12, 0.02);
      this.tone(940, 0.12, 'triangle', 0.11, 0.06);
    }
  }

  public sliceChop(combo = 0): void {
    // Crisp knife-on-wood cutting board "shing-tok!"
    const pitch = 260 + Math.min(combo, 8) * 18;
    this.tone(1650 + Math.min(combo, 6) * 80, 0.035, 'triangle', 0.08, 0);
    this.tone(pitch, 0.065, 'triangle', 0.18, 0.012);
    this.tone(130, 0.055, 'sine', 0.14, 0.015);
  }

  public doughKnead(stretch = false): void {
    // Soft tactile dough press / roll squish
    this.tone(stretch ? 210 : 165, 0.09, 'sine', 0.14, 0);
    this.tone(stretch ? 320 : 250, 0.08, 'triangle', 0.09, 0.03);
  }

  public bubblePop(combo = 0): void {
    // Playful fragrant herbal essence bubble pop
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const base = 460 + Math.min(combo, 8) * 45;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.075);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // ignore
    }
  }

  public ovenDing(): void {
    // Crisp warm bakery oven bell "DING!"
    this.tone(1318.5, 0.45, 'sine', 0.15, 0);
    this.tone(2637.0, 0.32, 'sine', 0.07, 0.01);
    this.tone(1975.5, 0.35, 'triangle', 0.06, 0.04);
  }

  public sizzle(heat0to100 = 55): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const len = Math.floor(ctx.sampleRate * 0.13);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1250 + heat0to100 * 20;
      filter.Q.value = 1.3;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08 + (heat0to100 / 100) * 0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  public pourTick(pct: number): void {
    this.tone(380 + pct * 4.0, 0.065, 'sine', 0.1);
  }

  public knobClick(heat0to100 = 50): void {
    // Crisp mechanical gas knob detent "tek!"
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.tone(1150 + heat0to100 * 6, 0.03, 'square', 0.09);
    this.tone(330 + heat0to100 * 2.5, 0.04, 'triangle', 0.11, 0.01);
  }

  public heatAdjust(newHeat: number, prevHeat: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHeatSfxAt < 55) return;
    this.lastHeatSfxAt = nowMs;

    const ctx = this.ensureCtx();
    if (!ctx) return;
    const isUp = newHeat >= prevHeat;
    const baseFreq = isUp ? 520 + newHeat * 5.2 : 440 + newHeat * 3.2;
    this.tone(baseFreq, 0.04, 'triangle', 0.1);
    this.tone(isUp ? baseFreq * 1.35 : baseFreq * 0.8, 0.045, 'sine', 0.075, 0.015);

    // Subtle gas flame rush proportional to flame level
    try {
      const len = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 650 + newHeat * 14;
      filter.Q.value = 1.1;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.045 + (newHeat / 100) * 0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.002, ctx.currentTime + 0.08);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  public stoveOff(): void {
    // Crisp gas valve shutoff thump + short air puff
    this.tone(240, 0.06, 'triangle', 0.14, 0);
    this.tone(110, 0.09, 'sine', 0.15, 0.025);
  }

  public stoveIgnite(): void {
    // Classic Indonesian piezo stove "CETEK! + flame whoosh" ignition
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      // Double spark snap ("ce-tek!")
      this.tone(1900, 0.026, 'square', 0.14, 0);
      this.tone(240, 0.032, 'triangle', 0.16, 0.01);
      this.tone(2250, 0.03, 'square', 0.16, 0.075);
      this.tone(185, 0.05, 'triangle', 0.18, 0.085);

      // Flame ignition whoosh right after spark
      const len = Math.floor(ctx.sampleRate * 0.28);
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
      filter.frequency.value = 1050;
      const gain = ctx.createGain();
      const start = ctx.currentTime + 0.1;
      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.002, start + 0.28);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
    } catch {
      // ignore
    }
  }

  public phaseDone(): void {
    this.tone(620, 0.11, 'triangle', 0.13);
    this.tone(850, 0.18, 'triangle', 0.13, 0.09);
  }

  public stageTransition(forward: boolean): void {
    if (forward) {
      this.tone(520, 0.11, 'triangle', 0.12);
      this.tone(740, 0.16, 'triangle', 0.12, 0.09);
    } else {
      this.tone(560, 0.1, 'sine', 0.11);
      this.tone(420, 0.12, 'sine', 0.11, 0.07);
    }
  }

  public victory(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, 0.2, 'triangle', 0.14, idx * 0.09);
    });
  }
}

export const sfx = new SoundManager();
