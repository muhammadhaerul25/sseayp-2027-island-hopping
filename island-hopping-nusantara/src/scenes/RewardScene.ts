import Phaser from 'phaser';
import { ISLANDS, ISLAND_ORDER } from '../islands';
import { DishConfig } from '../islands/types';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/RegionalMusic';
import { uiIcon } from '../ui/icons';

export class RewardScene extends Phaser.Scene {
  private confettiEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private unsubscribe?: () => void;
  private resizeTimer?: number;
  private lastSize = { w: 0, h: 0 };
  private giftHostPose: 'host-gift' | 'host-gift-cheer' = 'host-gift';
  private rewardViewMode: 'photo' | 'illustration' = 'photo';

  constructor() {
    super({ key: 'RewardScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.lastSize = { w: width, h: height };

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
      notes.add(item.allergenShort);
    });
    return {
      html: `${uiIcon(isWarn ? 'alert' : 'check', 13)} <strong>${isWarn ? 'Combined Tasting Allergen Summary:' : 'Combined Tasting Safety:'}</strong> ${[...notes].join(' • ')}`,
      isWarn
    };
  }

  private renderDom(): void {
    const overlay = document.getElementById('domOverlay');
    if (!overlay) return;

    const island = store.getIsland();
    const dishes = store.getDishes();
    const dishKeys = Object.keys(dishes);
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
    const nextDish = dishKeys.find((k) => !store.state.claimedRewards.has(k)) || island.defaultDishId;
    const unlockedList = [...store.state.claimedRewards].map((id) => dishes[id]).filter(Boolean);
    const giftItems = unlockedList.length > 0 ? unlockedList : [d];
    const combinedAllergen = this.getCombinedAllergens(giftItems);
    const isGrandMaster = store.state.claimedRewards.size >= dishKeys.length;
    const nextUnfinishedIsland = ISLAND_ORDER.map((id) => ISLANDS[id]).find(
      (isl) =>
        isl.status === 'live' &&
        isl.id !== island.id &&
        (store.state.completedByIsland[isl.id]?.size || 0) < Object.keys(isl.dishes).length
    );

    if (store.state.giftClaimedView) {
      overlay.innerHTML = `
        <div class="gift-finale">
          <div class="reward-brand-crest">
            <img src="assets/shared/brand/garuda50-mark.png" alt="Garuda 50" />
            <span class="badge b-green">${uiIcon('sparkle', 12)} Garuda 50 • ${island.name} Tasting Table</span>
          </div>
          <div class="reward-finale-hero">
            <div class="reward-host-finale-col">
              <img
                src="${island.avatarBasePath}/host-gift-cheer.png"
                alt="${island.hostName} — ${island.name} Culinary Host"
                class="reward-host-finale-img"
                id="finaleHostImg"
                title="Tap ${island.hostName} to celebrate!"
              />
              <div class="host-nameplate">${island.hostName} <span class="host-origin-sep">• ${island.hostOrigin}</span></div>
            </div>
            <div style="text-align:left; max-width:410px;">
              <h2 style="font-family:var(--font-display); font-size:27px; color:var(--spice-brown); line-height:1.12; margin-bottom:6px;">
                Selamat Menikmati! Time to Taste!
              </h2>
              ${
                isGrandMaster
                  ? `<div class="grand-master-banner">${uiIcon('award', 14)} <strong>${island.name} Grand Culinary Master!</strong> All ${dishKeys.length} dishes cooked &amp; ready to taste!</div>`
                  : `<div class="star-stamp">Rank ${score.rank} • ${score.totalScore}/100 • ${starLabel}</div>`
              }
              <p style="font-size:12.5px; color:var(--text-main); line-height:1.42; margin-top:6px;">
                You cooked it—now try the real flavor! Show this screen to <strong>${island.hostName}</strong> (${island.name} host) to taste what you just made:
              </p>
            </div>
          </div>

          <div class="gift-photo-stage">
            ${giftItems
              .map(
                (item) => `
              <div class="gift-card-hero">
                ${
                  item.realPhotoPath
                    ? `<div class="gift-card-media">
                        <img src="${item.realPhotoPath}" alt="Authentic ${item.name}" class="gift-card-photo" />
                        <div class="gift-card-mini-illus" title="Illustrated ${item.name}">
                          <img src="${item.iconPath}" alt="${item.name} illustration" />
                        </div>
                      </div>`
                    : `<img src="${item.iconPath}" alt="${item.name}" />`
                }
                <div style="font-family:var(--font-display); font-size:16px; font-weight:800; color:var(--spice-brown);">${item.name}</div>
                <div style="font-size:10.8px; font-weight:700; color:var(--emerald);">Ready to Taste • ${item.rewardName}</div>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="feedback-box ${combinedAllergen.isWarn ? 'error' : 'success'}" style="max-width:580px; width:100%;">
            ${combinedAllergen.html}
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button class="primary-btn emerald" id="switchIslandFinaleBtn">${uiIcon('compass', 14)} ${
              nextUnfinishedIsland ? `Hop to ${nextUnfinishedIsland.shortName} →` : 'Explore Another Island'
            }</button>
            <button class="primary-btn" id="nextParticipantBtn">${uiIcon('refresh', 14)} Next Participant (Reset)</button>
            <button class="ghost-btn" id="backClaimBtn">← Back to Details</button>
          </div>
        </div>
      `;

      document.getElementById('finaleHostImg')?.addEventListener('click', (e) => {
        const el = e.currentTarget as HTMLImageElement;
        sfx.victory();
        el.src = el.src.includes('host-gift-cheer.png')
          ? `${island.avatarBasePath}/host-gift.png`
          : `${island.avatarBasePath}/host-gift-cheer.png`;
        el.classList.remove('pop');
        void el.offsetWidth;
        el.classList.add('pop');
      });

      document.getElementById('nextParticipantBtn')?.addEventListener('click', () => {
        store.resetSession(true);
        window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 1 } }));
      });
      document.getElementById('switchIslandFinaleBtn')?.addEventListener('click', () => {
        // Preserve Nusantara Culinary Passport stamps when hopping between islands!
        store.state.giftClaimedView = false;
        if (nextUnfinishedIsland) {
          store.selectIsland(nextUnfinishedIsland.id);
          bgm.setIsland(nextUnfinishedIsland);
          window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 1 } }));
        } else {
          window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 0 } }));
        }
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
          <div class="reward-brand-crest">
            <img src="assets/shared/brand/garuda50-mark.png" alt="Garuda 50" />
            <span class="badge b-green">Garuda 50 • Stage 3 of 3 • Complete!</span>
          </div>
          <h2 style="font-family:var(--font-display); font-size:25px; color:var(--spice-brown);">You Cooked ${d.name}!</h2>
          <div class="star-stamp">Rank ${score.rank} (${score.totalScore}/100) • ${starLabel}</div>

          <div class="score-breakdown">
            <span class="score-chip">${uiIcon('target', 12)} Mistakes: ${score.mistakes}</span>
            <span class="score-chip">${uiIcon('sparkle', 12)} Perfects: ${score.perfectHits}</span>
            <span class="score-chip">${uiIcon('flame', 12)} Heat Control: ${score.heatAccuracyPct}%</span>
          </div>

          ${
            d.realPhotoPath
              ? `<div class="dish-view-toggle reward-view-toggle" role="tablist" aria-label="Reward Dish Visual Mode">
                  <button type="button" class="dish-view-btn ${this.rewardViewMode === 'photo' ? 'active' : ''}" data-reward-view="photo" data-sfx="custom" role="tab" aria-selected="${this.rewardViewMode === 'photo'}">
                    ${uiIcon('camera', 12)} Real Dish
                  </button>
                  <button type="button" class="dish-view-btn ${this.rewardViewMode === 'illustration' ? 'active' : ''}" data-reward-view="illustration" data-sfx="custom" role="tab" aria-selected="${this.rewardViewMode === 'illustration'}">
                    ${uiIcon('sparkle', 12)} Illustrated
                  </button>
                </div>`
              : ''
          }

          ${
            d.realPhotoPath && this.rewardViewMode === 'photo'
              ? `<div class="reward-photo-frame">
                  <img src="${d.realPhotoPath}" alt="Authentic ${d.rewardName}" class="reward-photo-img" />
                  <span class="reward-photo-badge">${uiIcon('camera', 11)} Real Dish</span>
                </div>`
              : `<div class="reward-icon-big">
                  <img src="${d.iconPath}" alt="${d.rewardName}"/>
                </div>`
          }

          <div class="reward-claim-box">
            <div style="font-size:10.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; color:var(--turmeric-light);">
              Fresh From Our ${island.name} Kitchen
            </div>
            <div style="font-family:var(--font-display); font-size:18px; font-weight:800; margin-top:2px;">
              Ready to Taste: ${d.rewardName}
            </div>
          </div>

          <div class="feedback-box ${d.hasWarningAllergen ? 'error' : 'success'}" style="width:100%;">
            ${uiIcon(d.hasWarningAllergen ? 'alert' : 'check', 13)} ${d.allergen}
          </div>
        </div>

        <div class="reward-next-col">
          <div>
            <span class="badge b-gold">From Virtual Kitchen to Real Bite</span>
            <h3 style="font-family:var(--font-display); font-size:21px; color:var(--emerald-dark); margin:6px 0 10px 0;">
              Time to Taste What You Cooked!
            </h3>
            <ul class="booth-steps-list">
              <li><strong>1. Click “Let’s Taste It!” Below:</strong> Show your freshly cooked dish to your ${island.name} host and try a real bite at our booth!</li>
              <li><strong>2. Keep Your Recipe Card:</strong> Take the physical recipe card as your guide to cook Indonesian flavors at home.</li>
            </ul>
          </div>

          <div class="reward-host-dock" id="rewardHostDock">
            <button type="button" class="reward-host-btn" id="rewardHostBtn" title="Tap me!">
              <img
                src="${island.avatarBasePath}/${this.giftHostPose}.png"
                alt="${island.name} Culinary Host"
                class="reward-host-img"
                id="rewardHostImg"
              />
            </button>
            <div style="min-width:0; flex:1;">
              <div style="font-size:9.5px; font-weight:800; color:var(--emerald); text-transform:uppercase; letter-spacing:0.4px;">
                ${uiIcon('chef', 11)} ${island.hostName} • Your ${island.name} Host • Tap Avatar!
              </div>
              <div id="rewardHostSpeech" style="font-size:12px; font-weight:700; color:var(--spice-brown); line-height:1.35;">
                Your <strong>${d.name}</strong> looks delicious! Tap “Let’s Taste It!” below and try the real flavor right here at our booth.
              </div>
            </div>
          </div>

          <div class="exchange-card">
            <strong>${uiIcon('chat', 13)} Cross-Cultural Exchange Question:</strong><br/>
            ${d.exchangeQ}
          </div>

          <div style="display:flex; flex-direction:column; gap:8px;">
            <button class="primary-btn emerald" id="claimFinaleBtn" style="width:100%; font-size:14.5px; padding:12px 18px;">
              ${uiIcon('sparkle', 15)} Let’s Taste It! — Enjoy ${d.name}
            </button>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="primary-btn" id="cookAnotherBtn" style="flex:1;">${
                isGrandMaster && nextUnfinishedIsland
                  ? `${uiIcon('compass', 14)} Hop to ${nextUnfinishedIsland.shortName} →`
                  : `${uiIcon('refresh', 14)} Cook Another Dish →`
              }</button>
              <button class="ghost-btn" id="replayDishBtn">${uiIcon('refresh', 13)} Replay</button>
              <button class="home-pill-btn" id="rewardHomeIslandsBtn" title="Return to Indonesia 5-Island Home Map">← All Islands</button>
            </div>
          </div>
        </div>
      </div>
    `;

    overlay.querySelectorAll<HTMLButtonElement>('[data-reward-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.rewardView as 'photo' | 'illustration';
        if (mode && mode !== this.rewardViewMode) {
          sfx.tabSwitch();
          this.rewardViewMode = mode;
          this.renderDom();
        }
      });
    });

    document.getElementById('rewardHostBtn')?.addEventListener('click', () => {
      const btn = document.getElementById('rewardHostBtn');
      const img = document.getElementById('rewardHostImg') as HTMLImageElement | null;
      const spk = document.getElementById('rewardHostSpeech');
      sfx.avatarCheer();
      this.giftHostPose = this.giftHostPose === 'host-gift' ? 'host-gift-cheer' : 'host-gift';
      if (img) img.src = `${island.avatarBasePath}/${this.giftHostPose}.png`;
      if (btn) {
        btn.classList.remove('pop');
        void btn.offsetWidth;
        btn.classList.add('pop');
      }
      if (spk) {
        spk.innerHTML =
          this.giftHostPose === 'host-gift-cheer'
            ? `${uiIcon('sparkle', 13)} Amazing cooking on <strong>${d.name}</strong>! Come try a taste and grab your recipe card too!`
            : `${uiIcon('chef', 13)} Ready to try the real <strong>${d.name}</strong> you just cooked? Tap “Let’s Taste It!” below!`;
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
      if (isGrandMaster && nextUnfinishedIsland) {
        store.selectIsland(nextUnfinishedIsland.id);
        bgm.setIsland(nextUnfinishedIsland);
        window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 1 } }));
      } else {
        store.selectDish(nextDish, false);
        window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 1 } }));
      }
    });

    document.getElementById('replayDishBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 2 } }));
    });
    document.getElementById('rewardHomeIslandsBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 0 } }));
    });
  }
}
