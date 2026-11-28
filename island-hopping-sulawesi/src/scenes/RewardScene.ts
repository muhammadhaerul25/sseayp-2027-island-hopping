import Phaser from 'phaser';
import { DISHES, DishConfig } from '../data/dishes';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { uiIcon } from '../ui/icons';

export class RewardScene extends Phaser.Scene {
  private confettiEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private unsubscribe?: () => void;
  private resizeTimer?: number;
  private lastSize = { w: 0, h: 0 };
  private giftHostPose: 'host-gift' | 'host-gift-cheer' = 'host-gift';

  constructor() {
    super({ key: 'RewardScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.lastSize = { w: width, h: height };

    // GPU Confetti Cannon in Phaser behind the celebration cards
    this.confettiEmitter = this.add.particles(width / 2, -10, 'tex-confetti', {
      x: { min: 40, max: width - 40 },
      speedY: { min: 130, max: 280 },
      speedX: { min: -70, max: 70 },
      rotate: { min: 0, max: 360 },
      scale: { min: 0.45, max: 0.9 },
      tint: [0xd98e04, 0xf7c957, 0x175743, 0xb8522e, 0xfffdf7],
      lifespan: 3400,
      frequency: 90,
      quantity: 2,
      emitting: true
    });

    this.time.delayedCall(2600, () => {
      if (this.confettiEmitter) this.confettiEmitter.stop();
    });

    this.renderDom();

    this.unsubscribe = store.subscribe(() => {
      if (this.scene.isActive('RewardScene')) {
        this.renderDom();
      }
    });

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (Math.abs(gameSize.width - this.lastSize.w) < 6 && Math.abs(gameSize.height - this.lastSize.h) < 6) return;
      if (this.resizeTimer) window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        if (this.scene.isActive('RewardScene')) this.scene.restart();
      }, 90);
    };
    this.scale.on('resize', onResize);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      if (this.resizeTimer) window.clearTimeout(this.resizeTimer);
      if (this.unsubscribe) this.unsubscribe();
    });
  }

  private getCombinedAllergens(items: DishConfig[]): { html: string; isWarn: boolean } {
    if (items.length <= 1) {
      const d = items[0] || store.getDish();
      return { html: d.allergen, isWarn: d.hasWarningAllergen };
    }
    const notes = new Set<string>();
    let isWarn = false;
    items.forEach((item) => {
      if (item.hasWarningAllergen) isWarn = true;
      if (item.id === 'coto') notes.add('Peanuts & Beef Halal (Burasa: Coconut)');
      else if (item.id === 'sarabba') notes.add('Sarabba: Nut-Free / Check sachet');
      else if (item.id === 'kacang') notes.add('Kacang Disko: Peanuts & Wheat/Gluten');
      else if (item.id === 'macoa') notes.add('Coklat Macoa: Nut-Free / Check dairy trace');
    });
    return {
      html: `${uiIcon(isWarn ? 'alert' : 'check', 13)} <strong>${isWarn ? 'Combined Gift Allergen Summary:' : 'Combined Gift Safety:'}</strong> ${[...notes].join(' • ')}`,
      isWarn
    };
  }

  private renderDom(): void {
    const overlay = document.getElementById('domOverlay');
    if (!overlay) return;

    const d = store.getDish();
    const score = store.state.scoresByDish[d.id] || {
      dishId: d.id,
      totalScore: 94,
      stars: 3 as const,
      rank: 'S' as const,
      mistakes: 0,
      perfectHits: 3,
      heatAccuracyPct: 92
    };
    const starLabel = score.stars === 3 ? '★★★ Master Chef!' : score.stars === 2 ? '★★ Great Cook!' : '★ Culinary Explorer';
    const nextDish = (Object.keys(DISHES) as Array<keyof typeof DISHES>).find((k) => !store.state.claimedRewards.has(k)) || 'coto';
    const unlockedList = [...store.state.claimedRewards].map((id) => DISHES[id]).filter(Boolean);
    const giftItems = unlockedList.length > 0 ? unlockedList : [d];
    const combinedAllergen = this.getCombinedAllergens(giftItems);
    const isGrandMaster = store.state.claimedRewards.size >= 4;

    if (store.state.giftClaimedView) {
      overlay.innerHTML = `
        <div class="gift-finale">
          <span class="badge b-green">${uiIcon('gift', 12)} Journey Complete • Sulawesi Booth Gift</span>
          <div class="reward-finale-hero">
            <img
              src="assets/kitchen/host-gift-cheer.png"
              alt="Sulawesi Host Presenting Gift"
              class="reward-host-finale-img"
              id="finaleHostImg"
              title="Tap me to celebrate!"
            />
            <div style="text-align:left; max-width:410px;">
              <h2 style="font-family:var(--font-display); font-size:27px; color:var(--spice-brown); line-height:1.12; margin-bottom:6px;">
                Congratulations! This Is Your Gift!
              </h2>
              ${
                isGrandMaster
                  ? `<div class="grand-master-banner">${uiIcon('award', 14)} <strong>Sulawesi Grand Culinary Master!</strong> All 4 treats unlocked!</div>`
                  : `<div class="star-stamp">Rank ${score.rank} • ${score.totalScore}/100 • ${starLabel}</div>`
              }
              <p style="font-size:12.5px; color:var(--text-main); line-height:1.42; margin-top:6px;">
                Thank you for exploring Sulawesi’s culinary heritage! Show this screen to your host to receive your authentic gift:
              </p>
            </div>
          </div>

          <div class="gift-photo-stage">
            ${giftItems
              .map(
                (item) => `
              <div class="gift-card-hero">
                <img src="${item.iconPath}" alt="${item.name}" />
                <div style="font-family:var(--font-display); font-size:16px; font-weight:800; color:var(--spice-brown);">${item.name}</div>
                <div style="font-size:10.8px; font-weight:700; color:var(--emerald);">1× ${item.rewardName}</div>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="feedback-box ${combinedAllergen.isWarn ? 'error' : 'success'}" style="max-width:580px; width:100%;">
            ${combinedAllergen.html}
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button class="primary-btn emerald" id="nextParticipantBtn">${uiIcon('award', 14)} Done! Start Next Participant →</button>
            <button class="ghost-btn" id="backClaimBtn">← Back to Details</button>
          </div>
        </div>
      `;

      document.getElementById('finaleHostImg')?.addEventListener('click', (e) => {
        const el = e.currentTarget as HTMLImageElement;
        sfx.victory();
        el.src = el.src.includes('host-gift-cheer.png')
          ? 'assets/kitchen/host-gift.png'
          : 'assets/kitchen/host-gift-cheer.png';
        el.classList.remove('pop');
        void el.offsetWidth;
        el.classList.add('pop');
      });

      document.getElementById('nextParticipantBtn')?.addEventListener('click', () => {
        store.resetSession(true);
        window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 1 } }));
      });
      document.getElementById('backClaimBtn')?.addEventListener('click', () => {
        store.state.giftClaimedView = false;
        store.notify();
      });
      return;
    }

    overlay.innerHTML = `
      <div class="stage3-grid">
        <div class="reward-ticket">
          <span class="badge b-green">Stage 3 of 3 • Cooking Complete!</span>
          <h2 style="font-family:var(--font-display); font-size:25px; color:var(--spice-brown);">You Made ${d.name}!</h2>
          <div class="star-stamp">Rank ${score.rank} (${score.totalScore}/100) • ${starLabel}</div>

          <div class="score-breakdown">
            <span class="score-chip">${uiIcon('target', 12)} Mistakes: ${score.mistakes}</span>
            <span class="score-chip">${uiIcon('sparkle', 12)} Perfects: ${score.perfectHits}</span>
            <span class="score-chip">${uiIcon('flame', 12)} Heat Control: ${score.heatAccuracyPct}%</span>
          </div>

          <div class="reward-icon-big">
            <img src="${d.iconPath}" alt="${d.rewardName}"/>
          </div>

          <div class="reward-claim-box">
            <div style="font-size:10.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; color:var(--turmeric-light);">
              Official Sulawesi Booth Reward
            </div>
            <div style="font-family:var(--font-display); font-size:18px; font-weight:800; margin-top:2px;">
              1× ${d.rewardName}
            </div>
          </div>

          <div class="feedback-box ${d.hasWarningAllergen ? 'error' : 'success'}" style="width:100%;">
            ${uiIcon(d.hasWarningAllergen ? 'alert' : 'check', 13)} ${d.allergen}
          </div>
        </div>

        <div class="reward-next-col">
          <div>
            <span class="badge b-gold">Complete Your Booth Experience</span>
            <h3 style="font-family:var(--font-display); font-size:21px; color:var(--emerald-dark); margin:6px 0 10px 0;">
              How to Claim Your Taste Reward
            </h3>
            <ul class="booth-steps-list">
              <li><strong>1. Click “Finished” Below:</strong> Reveal your official gift photo and show it to your Sulawesi host!</li>
              <li><strong>2. Keep Your Recipe Card:</strong> Take the physical recipe card as your guide to cook Indonesian flavors at home.</li>
            </ul>
          </div>

          <div class="reward-host-dock" id="rewardHostDock">
            <button type="button" class="reward-host-btn" id="rewardHostBtn" title="Tap me!">
              <img
                src="assets/kitchen/${this.giftHostPose}.png"
                alt="Sulawesi Host Holding Gift"
                class="reward-host-img"
                id="rewardHostImg"
              />
            </button>
            <div style="min-width:0; flex:1;">
              <div style="font-size:9.5px; font-weight:800; color:var(--emerald); text-transform:uppercase; letter-spacing:0.4px;">
                ${uiIcon('gift', 11)} Your Sulawesi Host • Tap Avatar!
              </div>
              <div id="rewardHostSpeech" style="font-size:12px; font-weight:700; color:var(--spice-brown); line-height:1.35;">
                I’ve prepared your <strong>1× ${d.name}</strong> craft souvenir! Tap “Finished! Claim Your Gift” below when ready.
              </div>
            </div>
          </div>

          <div class="exchange-card">
            <strong>${uiIcon('chat', 13)} Cross-Cultural Exchange Question:</strong><br/>
            ${d.exchangeQ}
          </div>

          <div style="display:flex; flex-direction:column; gap:8px;">
            <button class="primary-btn emerald" id="claimFinaleBtn" style="width:100%; font-size:14.5px; padding:12px 18px;">
              ${uiIcon('gift', 15)} Finished! Claim Your Gift
            </button>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="primary-btn" id="cookAnotherBtn" style="flex:1;">${uiIcon('refresh', 14)} Cook Another Dish →</button>
              <button class="ghost-btn" id="replayDishBtn">${uiIcon('refresh', 13)} Replay ${d.name}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('rewardHostBtn')?.addEventListener('click', () => {
      const btn = document.getElementById('rewardHostBtn');
      const img = document.getElementById('rewardHostImg') as HTMLImageElement | null;
      const spk = document.getElementById('rewardHostSpeech');
      sfx.avatarCheer();
      this.giftHostPose = this.giftHostPose === 'host-gift' ? 'host-gift-cheer' : 'host-gift';
      if (img) img.src = `assets/kitchen/${this.giftHostPose}.png`;
      if (btn) {
        btn.classList.remove('pop');
        void btn.offsetWidth;
        btn.classList.add('pop');
      }
      if (spk) {
        spk.innerHTML =
          this.giftHostPose === 'host-gift-cheer'
            ? `${uiIcon('sparkle', 13)} Amazing cooking on <strong>${d.name}</strong>! Don’t forget to grab your recipe card too!`
            : `${uiIcon('gift', 13)} Ready to receive your <strong>1× ${d.rewardName}</strong>? Press Finished below!`;
      }
    });

    document.getElementById('claimFinaleBtn')?.addEventListener('click', () => {
      store.state.giftClaimedView = true;
      sfx.victory();
      if (this.confettiEmitter) {
        this.confettiEmitter.start();
        this.time.delayedCall(2000, () => this.confettiEmitter.stop());
      }
      store.notify();
    });

    document.querySelectorAll<HTMLElement>('.exchange-card, .reward-icon-big').forEach((card) => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', () => sfx.cardFlip());
    });

    document.getElementById('cookAnotherBtn')?.addEventListener('click', () => {
      store.selectDish(nextDish, false);
      window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 1 } }));
    });

    document.getElementById('replayDishBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 2 } }));
    });
  }
}
