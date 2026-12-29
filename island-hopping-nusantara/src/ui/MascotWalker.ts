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

const MASCOT_BY_KEY: Record<'home' | IslandId, MascotProfile> = {
  home: {
    key: 'home',
    name: 'Elang Jawa (Garuda)',
    latin: 'Nisaetus bartelsi',
    imgPath: 'assets/shared/mascots/garuda-flying.png',
    naturalFacing: 'left',
    gait: 'fly',
    speedPx: 44,
    heightPx: 30,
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
    heightPx: 30,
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
    heightPx: 28,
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
    heightPx: 32,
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
    heightPx: 30,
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
    heightPx: 26,
    fact: 'The world’s largest living lizard — UNESCO World Heritage guardian of Flores & Komodo, NTT.'
  }
};

/**
 * Google Colab-style playful roaming fauna mascot along the top header ledge.
 * Automatically transforms to match the active island (or soaring Garuda on Home)
 * without ever cluttering the culinary maps or blocking UI controls.
 */
export class MascotWalker {
  private trackEl: HTMLElement | null;
  private runnerEl: HTMLButtonElement | null = null;
  private flipEl: HTMLSpanElement | null = null;
  private imgEl: HTMLImageElement | null = null;
  private bubbleEl: HTMLDivElement | null = null;

  private activeKey: 'home' | IslandId | null = null;
  private profile: MascotProfile = MASCOT_BY_KEY.home;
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

    // Hide any stale speech bubble from previous island
    this.hideBubble();

    // Gentle entrance pop when island mascot swaps
    this.runnerEl.classList.remove('mascot-jump');
    void this.runnerEl.offsetWidth;
    this.runnerEl.classList.add('mascot-jump');

    this.applyFlip();
  }

  private applyFlip(): void {
    if (!this.flipEl) return;
    // Flip horizontally when moving opposite to the sprite's natural facing
    const needsFlip =
      (this.profile.naturalFacing === 'left' && this.dir === 1) ||
      (this.profile.naturalFacing === 'right' && this.dir === -1);
    this.flipEl.style.transform = needsFlip ? 'scaleX(-1)' : 'scaleX(1)';
  }

  private onMascotTapped(): void {
    if (!this.runnerEl || !this.bubbleEl || !this.trackEl) return;
    sfx.avatarCheer();

    // Playful jump animation + brief happy pause
    this.runnerEl.classList.remove('mascot-jump');
    void this.runnerEl.offsetWidth;
    this.runnerEl.classList.add('mascot-jump');
    this.pauseUntil = performance.now() + 2600;

    // Show crisp mini conservation tooltip right under the mascot
    this.bubbleEl.innerHTML = `<strong>${this.profile.name}</strong> <em>(${this.profile.latin})</em> — ${this.profile.fact}`;
    const trackW = this.trackEl.clientWidth || 1000;
    const clampedLeft = Math.max(150, Math.min(trackW - 150, this.x + 22));
    this.bubbleEl.style.left = `${clampedLeft}px`;
    this.bubbleEl.classList.add('show');

    if (this.bubbleTimer !== null) window.clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.hideBubble(), 3800);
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
        const maxX = Math.max(60, trackW - 72);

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
        }
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
  }
}
