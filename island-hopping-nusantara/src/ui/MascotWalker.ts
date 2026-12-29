import { IslandId, StageId } from '../islands/types';
import { sfx } from '../audio/SoundManager';

interface MascotProfile {
  key: string;
  name: string;
  latin: string;
  imgPath: string;
  naturalFacing: 'left' | 'right';
  gait: 'walk' | 'fly' | 'hop';
  speedPx: number;
  heightPx: number;
  fact: string;
}

interface FloraProfile {
  name: string;
  latin: string;
  imgPath: string;
  heightPx: number;
  fact: string;
}

const MASCOT_BY_KEY: Record<'home' | IslandId, MascotProfile> = {
  home: {
    key: 'home',
    name: 'Elang Jawa (Garuda)',
    latin: 'Nisaetus bartelsi',
    imgPath: 'assets/shared/mascots/garuda-flying.png',
    naturalFacing: 'left',
    gait: 'fly',
    speedPx: 46,
    heightPx: 42,
    fact: 'Indonesia’s national crest inspiration — soaring across the Nusantara archipelago!'
  },
  sumatra: {
    key: 'sumatra',
    name: 'Harimau Sumatera',
    latin: 'Panthera tigris sumatrae',
    imgPath: 'assets/sumatra/heritage/fauna-harimau.png',
    naturalFacing: 'left',
    gait: 'walk',
    speedPx: 36,
    heightPx: 40,
    fact: 'Sumatra’s proud highland forest guardian, roaming the same fertile slopes that grow Rendang spices.'
  },
  java: {
    key: 'java',
    name: 'Badak Jawa',
    latin: 'Rhinoceros sondaicus',
    imgPath: 'assets/java/heritage/fauna-badak.png',
    naturalFacing: 'left',
    gait: 'walk',
    speedPx: 26,
    heightPx: 38,
    fact: 'Protected exclusively in Ujung Kulon, Banten — one of Earth’s rarest endemic wildlife treasures.'
  },
  kalimantan: {
    key: 'kalimantan',
    name: 'Enggang Badak',
    latin: 'Buceros rhinoceros',
    imgPath: 'assets/shared/mascots/enggang-flying.png',
    naturalFacing: 'right',
    gait: 'fly',
    speedPx: 48,
    heightPx: 44,
    fact: 'Sacred Dayak emblem of unity gliding above Borneo’s ancient rainforest canopy.'
  },
  sulawesi: {
    key: 'sulawesi',
    name: 'Burung Maleo',
    latin: 'Macrocephalon maleo',
    imgPath: 'assets/sulawesi/heritage/fauna-maleo.png',
    naturalFacing: 'left',
    gait: 'hop',
    speedPx: 34,
    heightPx: 40,
    fact: 'Sulawesi’s iconic Wallacea bird that incubates its eggs in warm volcanic sands!'
  },
  'east-indonesia': {
    key: 'east-indonesia',
    name: 'Komodo',
    latin: 'Varanus komodoensis',
    imgPath: 'assets/east-indonesia/heritage/fauna-komodo.png',
    naturalFacing: 'right',
    gait: 'walk',
    speedPx: 28,
    heightPx: 36,
    fact: 'The world’s largest living lizard — UNESCO World Heritage guardian of Flores & Komodo, NTT.'
  }
};

const FLORA_BY_KEY: Record<'home' | IslandId, FloraProfile[]> = {
  home: [
    {
      name: 'Rafflesia arnoldii',
      latin: 'Padma Raksasa',
      imgPath: 'assets/sumatra/heritage/flora-rafflesia.png',
      heightPx: 36,
      fact: 'Earth’s largest single flower blooming in Sumatra’s rainforests — symbol of Indonesia’s botanical wonder.'
    },
    {
      name: 'Edelweiss Jawa',
      latin: 'Anaphalis javanica',
      imgPath: 'assets/java/heritage/flora-edelweiss.png',
      heightPx: 38,
      fact: 'Java’s “Eternal Flower” thriving high on volcanic ridges above highland spice valleys.'
    },
    {
      name: 'Anggrek Hitam',
      latin: 'Coelogyne pandurata',
      imgPath: 'assets/kalimantan/heritage/flora-anggrek-hitam.png',
      heightPx: 38,
      fact: 'Borneo’s rare emerald-and-obsidian orchid flourishing along Kalimantan’s forest rivers.'
    }
  ],
  sumatra: [
    {
      name: 'Rafflesia arnoldii',
      latin: 'Padma Raksasa • Sumatra',
      imgPath: 'assets/sumatra/heritage/flora-rafflesia.png',
      heightPx: 38,
      fact: 'The world’s largest individual bloom, native to Bengkulu and Sumatra’s misty highland forests.'
    }
  ],
  java: [
    {
      name: 'Edelweiss Jawa',
      latin: 'Anaphalis javanica',
      imgPath: 'assets/java/heritage/flora-edelweiss.png',
      heightPx: 40,
      fact: 'Known as Bunga Abadi, blooming atop Java’s volcanic peaks above Bandung and Central Java’s Jamu valleys.'
    }
  ],
  kalimantan: [
    {
      name: 'Anggrek Hitam',
      latin: 'Coelogyne pandurata',
      imgPath: 'assets/kalimantan/heritage/flora-anggrek-hitam.png',
      heightPx: 40,
      fact: 'East Kalimantan’s provincial floral mascot — famed for its striking dark-marked lip and lush scent.'
    }
  ],
  sulawesi: [
    {
      name: 'Pohon Lontar',
      latin: 'Borassus flabellifer',
      imgPath: 'assets/sulawesi/heritage/flora-lontar.png',
      heightPx: 44,
      fact: 'Sulawesi’s iconic multi-use palm yielding sweet sap, traditional manuscripts, and woven crafts.'
    }
  ],
  'east-indonesia': [
    {
      name: 'Bunga Flamboyan',
      latin: 'Delonix regia • NTT',
      imgPath: 'assets/east-indonesia/heritage/flora-flamboyan.png',
      heightPx: 40,
      fact: 'Fiery crimson blossoms crowning Kupang and Flores streets across East Nusa Tenggara.'
    },
    {
      name: 'Cengkeh & Pala',
      latin: 'Maluku Spice Islands',
      imgPath: 'assets/east-indonesia/heritage/flora-cengkeh-pala.png',
      heightPx: 38,
      fact: 'Endemic clove and nutmeg botanicals of Maluku that shaped centuries of maritime spice diplomacy.'
    },
    {
      name: 'Anggrek Papua',
      latin: 'Dendrobium lasianthera',
      imgPath: 'assets/east-indonesia/heritage/flora-anggrek-papua.png',
      heightPx: 40,
      fact: 'Vibrant tropical orchid blooming across Papua’s emerald rainforest canopies.'
    }
  ]
};

interface ActiveFloraSlot {
  slotIdx: number;
  btn: HTMLButtonElement;
  stem: HTMLSpanElement;
  img: HTMLImageElement;
  profile: FloraProfile;
  xPct: number;
  cycleTimer: number | null;
  phase: 'sprout' | 'bloom' | 'recede';
}

/**
 * Google Colab-style playful roaming fauna mascot + living sprouting/blooming flora garden
 * along the top header ledge. Fauna walks/hops/flies while endemic island flora visibly
 * sprouts from tiny shoots, grows tall, sways in full bloom, and regrows in new spots.
 */
export class MascotWalker {
  private trackEl: HTMLElement | null;
  private floraLayerEl: HTMLDivElement | null = null;
  private runnerEl: HTMLButtonElement | null = null;
  private flipEl: HTMLSpanElement | null = null;
  private imgEl: HTMLImageElement | null = null;
  private bubbleEl: HTMLDivElement | null = null;

  private activeKey: 'home' | IslandId | null = null;
  private profile: MascotProfile = MASCOT_BY_KEY.home;
  private floraSlots: ActiveFloraSlot[] = [];
  private floraCursor = 0;

  private x = 180;
  private dir: 1 | -1 = 1;
  private pauseUntil = 0;
  private nextPauseAt = 0;
  private lastTs = 0;
  private rafId: number | null = null;
  private bubbleTimer: number | null = null;

  constructor() {
    this.trackEl = document.getElementById('mascotTrack');
    if (!this.trackEl) return;

    this.floraLayerEl = document.createElement('div');
    this.floraLayerEl.className = 'flora-garden-layer';

    this.runnerEl = document.createElement('button');
    this.runnerEl.type = 'button';
    this.runnerEl.className = 'colab-mascot';
    this.runnerEl.setAttribute('data-sfx', 'custom');

    this.flipEl = document.createElement('span');
    this.flipEl.className = 'colab-mascot-flip';

    this.imgEl = document.createElement('img');
    this.imgEl.className = 'colab-mascot-img';
    this.imgEl.draggable = false;
    this.flipEl.appendChild(this.imgEl);
    this.runnerEl.appendChild(this.flipEl);

    this.bubbleEl = document.createElement('div');
    this.bubbleEl.className = 'mascot-bubble';
    this.bubbleEl.setAttribute('aria-live', 'polite');

    this.trackEl.appendChild(this.floraLayerEl);
    this.trackEl.appendChild(this.runnerEl);
    this.trackEl.appendChild(this.bubbleEl);

    this.runnerEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.onMascotTapped();
    });

    this.nextPauseAt = performance.now() + 6500;
    this.startLoop();
  }

  public sync(stage: StageId, islandId: IslandId): void {
    if (!this.trackEl || !this.runnerEl || !this.imgEl) return;
    const nextKey: 'home' | IslandId = stage === 0 ? 'home' : islandId;
    if (this.activeKey === nextKey) return;

    this.activeKey = nextKey;
    this.profile = MASCOT_BY_KEY[nextKey] || MASCOT_BY_KEY.home;
    this.imgEl.src = this.profile.imgPath;
    this.imgEl.alt = this.profile.name;
    this.imgEl.style.height = `${this.profile.heightPx}px`;

    this.runnerEl.title = `${this.profile.name} (${this.profile.latin}) — Click to say hi!`;
    this.runnerEl.classList.remove('gait-walk', 'gait-fly', 'gait-hop');
    this.runnerEl.classList.add(`gait-${this.profile.gait}`);

    this.hideBubble();

    // Gentle entrance pop when island mascot swaps
    this.runnerEl.classList.remove('mascot-jump');
    void this.runnerEl.offsetWidth;
    this.runnerEl.classList.add('mascot-jump');

    this.applyFlip();
    this.rebuildFloraGarden(nextKey);
  }

  private clearFloraGarden(): void {
    this.floraSlots.forEach((slot) => {
      if (slot.cycleTimer !== null) window.clearTimeout(slot.cycleTimer);
      slot.btn.remove();
    });
    this.floraSlots = [];
    if (this.floraLayerEl) this.floraLayerEl.innerHTML = '';
  }

  private rebuildFloraGarden(key: 'home' | IslandId): void {
    this.clearFloraGarden();
    if (!this.floraLayerEl) return;

    const list = FLORA_BY_KEY[key] || FLORA_BY_KEY.home;
    this.floraCursor = 0;

    // 2 balanced living growth zones along the ledge (left-center & right-center)
    const zones = [
      { minPct: 18, maxPct: 36, initialDelayMs: 350 },
      { minPct: 62, maxPct: 80, initialDelayMs: 2600 }
    ];

    zones.forEach((zone, slotIdx) => {
      const floraProfile = list[this.floraCursor % list.length];
      this.floraCursor++;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'colab-flora phase-seed';
      btn.setAttribute('data-sfx', 'custom');

      const stem = document.createElement('span');
      stem.className = 'colab-flora-sprout';

      const img = document.createElement('img');
      img.className = 'colab-flora-img';
      img.draggable = false;

      btn.appendChild(stem);
      btn.appendChild(img);
      this.floraLayerEl!.appendChild(btn);

      const xPct = zone.minPct + Math.random() * (zone.maxPct - zone.minPct);
      const slot: ActiveFloraSlot = {
        slotIdx,
        btn,
        stem,
        img,
        profile: floraProfile,
        xPct,
        cycleTimer: null,
        phase: 'sprout'
      };

      this.applyFloraProfile(slot, floraProfile, xPct);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onFloraTapped(slot);
      });

      this.floraSlots.push(slot);
      slot.cycleTimer = window.setTimeout(() => {
        this.runFloraLifecycle(slot, key, zone.minPct, zone.maxPct);
      }, zone.initialDelayMs);
    });
  }

  private applyFloraProfile(slot: ActiveFloraSlot, prof: FloraProfile, xPct: number): void {
    slot.profile = prof;
    slot.xPct = xPct;
    slot.img.src = prof.imgPath;
    slot.img.alt = prof.name;
    slot.img.style.height = `${prof.heightPx}px`;
    slot.btn.style.left = `${xPct.toFixed(1)}%`;
    slot.btn.title = `${prof.name} (${prof.latin}) — Click to bloom!`;
  }

  private runFloraLifecycle(slot: ActiveFloraSlot, key: 'home' | IslandId, minPct: number, maxPct: number): void {
    if (this.activeKey !== key) return;

    // 1. Sprout from tiny shoot -> grow tall
    slot.phase = 'sprout';
    slot.btn.classList.remove('phase-seed', 'phase-bloom', 'phase-recede');
    void slot.btn.offsetWidth;
    slot.btn.classList.add('phase-sprout');

    // 2. Full bloom & gentle breeze sway after 2.0s growth
    slot.cycleTimer = window.setTimeout(() => {
      if (this.activeKey !== key) return;
      slot.phase = 'bloom';
      slot.btn.classList.remove('phase-sprout');
      slot.btn.classList.add('phase-bloom');

      // 3. Stay in lush bloom for 11-14s, then gently tuck down & sprout anew in a fresh spot
      const bloomHoldMs = 11000 + Math.round(Math.random() * 3500);
      slot.cycleTimer = window.setTimeout(() => {
        if (this.activeKey !== key) return;
        slot.phase = 'recede';
        slot.btn.classList.remove('phase-bloom');
        slot.btn.classList.add('phase-recede');

        slot.cycleTimer = window.setTimeout(() => {
          if (this.activeKey !== key) return;
          const list = FLORA_BY_KEY[key] || FLORA_BY_KEY.home;
          const nextProf = list[this.floraCursor % list.length];
          this.floraCursor++;
          const nextPct = minPct + Math.random() * (maxPct - minPct);
          this.applyFloraProfile(slot, nextProf, nextPct);
          this.runFloraLifecycle(slot, key, minPct, maxPct);
        }, 1200);
      }, bloomHoldMs);
    }, 2000);
  }

  private onFloraTapped(slot: ActiveFloraSlot): void {
    if (!this.bubbleEl || !this.trackEl) return;
    sfx.tabSwitch();

    // Playful bloom burst + petal pop animation
    slot.btn.classList.remove('flora-pop');
    void slot.btn.offsetWidth;
    slot.btn.classList.add('flora-pop');

    const trackW = this.trackEl.clientWidth || 1000;
    const floraPx = (slot.xPct / 100) * trackW;
    const clampedLeft = Math.max(155, Math.min(trackW - 155, floraPx));

    this.bubbleEl.innerHTML = `<strong>${slot.profile.name}</strong> <em>(${slot.profile.latin})</em> — ${slot.profile.fact}`;
    this.bubbleEl.style.left = `${clampedLeft}px`;
    this.bubbleEl.classList.add('show');

    if (this.bubbleTimer !== null) window.clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.hideBubble(), 4000);
  }

  private applyFlip(): void {
    if (!this.flipEl) return;
    const needsFlip =
      (this.profile.naturalFacing === 'left' && this.dir === 1) ||
      (this.profile.naturalFacing === 'right' && this.dir === -1);
    this.flipEl.style.transform = needsFlip ? 'scaleX(-1)' : 'scaleX(1)';
  }

  private onMascotTapped(): void {
    if (!this.runnerEl || !this.bubbleEl || !this.trackEl) return;
    sfx.avatarCheer();

    this.runnerEl.classList.remove('mascot-jump');
    void this.runnerEl.offsetWidth;
    this.runnerEl.classList.add('mascot-jump');
    this.pauseUntil = performance.now() + 2600;

    this.bubbleEl.innerHTML = `<strong>${this.profile.name}</strong> <em>(${this.profile.latin})</em> — ${this.profile.fact}`;
    const trackW = this.trackEl.clientWidth || 1000;
    const clampedLeft = Math.max(155, Math.min(trackW - 155, this.x + 24));
    this.bubbleEl.style.left = `${clampedLeft}px`;
    this.bubbleEl.classList.add('show');

    if (this.bubbleTimer !== null) window.clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.hideBubble(), 4000);
  }

  private hideBubble(): void {
    if (this.bubbleEl) this.bubbleEl.classList.remove('show');
    if (this.bubbleTimer !== null) {
      window.clearTimeout(this.bubbleTimer);
      this.bubbleTimer = null;
    }
  }

  private startLoop(): void {
    const tick = (now: number) => {
      if (!this.lastTs) this.lastTs = now;
      const dt = Math.min(0.06, (now - this.lastTs) / 1000);
      this.lastTs = now;

      if (this.trackEl && this.runnerEl) {
        const trackW = this.trackEl.clientWidth;
        const maxX = Math.max(60, trackW - 84);

        if (now < this.pauseUntil) {
          this.runnerEl.classList.add('is-paused');
        } else {
          this.runnerEl.classList.remove('is-paused');
          this.x += this.dir * this.profile.speedPx * dt;

          if (this.x >= maxX) {
            this.x = maxX;
            this.dir = -1;
            this.applyFlip();
            if (this.profile.gait !== 'fly') this.pauseUntil = now + 1100;
          } else if (this.x <= 12) {
            this.x = 12;
            this.dir = 1;
            this.applyFlip();
            if (this.profile.gait !== 'fly') this.pauseUntil = now + 1100;
          }

          // Natural Colab-style occasional curious pause for land mascots
          if (this.profile.gait !== 'fly' && now >= this.nextPauseAt) {
            this.pauseUntil = now + 1800 + Math.random() * 1400;
            this.nextPauseAt = this.pauseUntil + 6500 + Math.random() * 5500;
            if (Math.random() < 0.35) {
              this.dir = this.dir === 1 ? -1 : 1;
              this.applyFlip();
            }
          }

          this.runnerEl.style.transform = `translate3d(${this.x.toFixed(1)}px, 0, 0)`;

          // Subtle playful rustle when roaming fauna walks right past a blooming flora!
          if (trackW > 200) {
            this.floraSlots.forEach((slot) => {
              if (slot.phase !== 'bloom') return;
              const floraX = (slot.xPct / 100) * trackW;
              if (Math.abs(this.x + 22 - floraX) < 18 && !slot.btn.classList.contains('flora-rustle')) {
                slot.btn.classList.add('flora-rustle');
                window.setTimeout(() => slot.btn.classList.remove('flora-rustle'), 520);
              }
            });
          }
        }
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    this.clearFloraGarden();
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
  }
}
