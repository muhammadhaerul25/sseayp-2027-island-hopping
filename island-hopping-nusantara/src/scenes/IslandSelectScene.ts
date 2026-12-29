import Phaser from 'phaser';
import { ISLANDS, ISLAND_ORDER } from '../islands';
import { IslandId } from '../islands/types';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/RegionalMusic';
import { uiIcon } from '../ui/icons';

export class IslandSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'IslandSelectScene' });
  }

  public create(): void {
    bgm.setNusantaraHub();
    this.renderDom();
  }

  private renderDom(): void {
    const overlay = document.getElementById('domOverlay');
    if (!overlay) return;

    const passport = store.getPassportStats();
    const isOfflineApp =
      window.location.hostname === '127.0.0.1' ||
      window.location.protocol === 'file:' ||
      /Electron/i.test(navigator.userAgent);
    const editionLabel = isOfflineApp ? 'OFFLINE EDITION' : 'INTERACTIVE EDITION';

    const pinsHtml = ISLAND_ORDER.map((id) => {
      const isl = ISLANDS[id];
      const isLive = isl.status === 'live';
      const dishCount = Object.keys(isl.dishes).length;
      const doneCount = store.state.completedByIsland[isl.id]?.size || 0;
      const isMastered = isLive && doneCount >= dishCount && dishCount > 0;
      return `
        <button
          type="button"
          class="arch-pin ${isLive ? 'live' : 'soon'} ${isMastered ? 'mastered' : ''}"
          style="left:${(isl.archipelagoPos.x * 100).toFixed(1)}%; top:${(isl.archipelagoPos.y * 100).toFixed(1)}%;"
          data-pick-island="${isl.id}"
          ${isLive ? '' : 'data-soon="1"'}
          title="${isl.name} — ${isLive ? `${dishCount} dishes ready to play (${doneCount}/${dishCount} cooked)` : 'Coming soon'}"
        >
          <span class="arch-pin-dot" style="background:${isl.accentHex};"></span>
          <span class="arch-pin-label">${isl.shortName}</span>
          ${
            isMastered
              ? `<span class="arch-pin-badge mastered">★ DONE</span>`
              : isLive
              ? `<span class="arch-pin-badge">PLAY</span>`
              : `<span class="arch-pin-badge soon">SOON</span>`
          }
        </button>
      `;
    }).join('');

    const cardsHtml = ISLAND_ORDER.map((id) => {
      const isl = ISLANDS[id];
      const isLive = isl.status === 'live';
      const dishList = Object.values(isl.dishes);
      const doneCount = store.state.completedByIsland[isl.id]?.size || 0;
      const isMastered = isLive && doneCount >= dishList.length && dishList.length > 0;
      return `
        <button
          type="button"
          class="island-card ${isLive ? 'live' : 'soon'} ${isMastered ? 'mastered' : ''}"
          style="border-top: 4px solid ${isl.accentHex};"
          data-pick-island="${isl.id}"
          ${isLive ? '' : 'data-soon="1"'}
        >
          <div class="island-card-top">
            <span class="island-status-pill ${isMastered ? 'mastered' : isLive ? 'live' : 'soon'}">
              ${
                isMastered
                  ? `${uiIcon('award', 11)} ${doneCount}/${dishList.length} Mastered`
                  : isLive
                  ? `${uiIcon('check', 11)} ${doneCount > 0 ? `${doneCount}/${dishList.length} Cooked` : `${dishList.length} Dishes`}`
                  : `${uiIcon('clock', 11)} Coming Soon`
              }
            </span>
            ${
              isl.avatarBasePath
                ? `<span class="island-card-host-wrap">
                    <img src="${isl.avatarBasePath}/host-welcome.png" alt="${isl.hostName} — ${isl.name} Host" class="island-card-avatar" />
                    <span class="island-card-host-name">${isl.hostName}</span>
                  </span>`
                : `<span class="island-card-avatar-placeholder">${uiIcon('compass', 22)}</span>`
            }
          </div>
          <div class="island-card-body">
            <h3>${isl.name}</h3>
            <p>${isl.tagline}</p>
            ${
              isl.heritage
                ? `<div class="island-card-heritage">
                    <img src="${isl.heritage.ribbonPath}" alt="${isl.name} Heritage Pattern" class="island-card-wastra" />
                  </div>`
                : ''
            }
          </div>
          <div class="island-card-cta ${isMastered ? 'mastered' : isLive ? 'live' : 'soon'}">
            ${isMastered ? `Replay ${isl.shortName} ★` : isLive ? `Explore ${isl.shortName} →` : 'Next Chapter'}
          </div>
        </button>
      `;
    }).join('');

    overlay.innerHTML = `
      <div class="nusantara-hub">
        <div class="nusantara-hero-bar">
          <div class="nusantara-hero-left">
            <div class="garuda-diplomatic-lockup" title="Garuda 50 CIPY • 50th SSEAYP 2027">
              <img src="assets/shared/brand/garuda50-mark.png" alt="Garuda 50 Logo" />
            </div>
            <div>
              <span class="badge b-gold">GARUDA 50 • 50th SSEAYP 2027 • ${editionLabel}</span>
              <h2 class="nusantara-title">Dis(h)cover Indonesia: Island Hopping Nusantara</h2>
            </div>
          </div>
          <div class="nusantara-hero-right">
            <button type="button" class="passport-pill clickable" id="openPassportBtn" title="Open your Nusantara Culinary Passport Stamp Book">
              ${uiIcon('award', 14)} <strong>Nusantara Passport:</strong> ${passport.mastered}/${passport.total} Dishes • ${passport.liveIslands}/5 Islands Live <span class="passport-open-hint">Stamps ▾</span>
            </button>
            <p class="nusantara-sub">
              Choose an island on the map or cards below to explore spices, cook step-by-step, and taste authentic Indonesian dishes.
            </p>
          </div>
        </div>

        <div class="archipelago-stage" id="archStage">
          <div class="arch-guide-ribbon">${uiIcon('sparkle', 12)} Select any glowing <strong>PLAY</strong> island on the map or cards below to start your culinary journey</div>
          <div class="archipelago-map-frame" id="archMapFrame">
            <img src="assets/shared/indonesia-map.png" alt="Indonesia Archipelago Culinary Heritage Map" class="archipelago-map-img" />
            ${pinsHtml}
          </div>
          <div class="arch-toast" id="archToast"></div>
        </div>

        <div class="island-cards-row">
          ${cardsHtml}
        </div>
        <div class="passport-modal-backdrop" id="passportModal" aria-hidden="true"></div>
      </div>
    `;

    const openPassportModal = (activeFilter: 'all' | 'nut-free' | 'gluten-free' | 'plant-based' | 'allergen-alert' = 'all') => {
      const modal = document.getElementById('passportModal');
      if (!modal) return;
      const stats = store.getPassportStats();
      const pct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;
      const isAmbassador = stats.mastered >= stats.total && stats.total > 0;

      const matchesFilter = (allergen: string, hasWarn: boolean) => {
        const a = allergen.toLowerCase();
        if (activeFilter === 'nut-free') return a.includes('nut-free') || (!a.includes('peanut') && !a.includes('candlenut') && !a.includes('kenari') && !a.includes('nut'));
        if (activeFilter === 'gluten-free') return a.includes('gluten-free') || a.includes('wheat-free');
        if (activeFilter === 'plant-based') return a.includes('plant-based') || a.includes('vegan');
        if (activeFilter === 'allergen-alert') return hasWarn;
        return true;
      };

      const filterBtns: Array<{ id: typeof activeFilter; label: string }> = [
        { id: 'all', label: 'All 18 Dishes' },
        { id: 'nut-free', label: 'Nut-Free' },
        { id: 'gluten-free', label: 'Gluten/Wheat-Free' },
        { id: 'plant-based', label: 'Plant-Based / Vegan' },
        { id: 'allergen-alert', label: '⚠ Allergen Notes' }
      ];

      const sectionsHtml = ISLAND_ORDER.map((id) => {
        const isl = ISLANDS[id];
        const isLive = isl.status === 'live';
        const doneSet = store.state.completedByIsland[id] || new Set();
        const dishArr = Object.values(isl.dishes).filter((dish) => matchesFilter(dish.allergen, dish.hasWarningAllergen));
        if (activeFilter !== 'all' && dishArr.length === 0) return '';
        return `
          <div class="passport-island-box" style="border-left: 4px solid ${isl.accentHex};">
            <div class="passport-island-head">
              <div style="display:flex; align-items:center; gap:8px;">
                <img src="${isl.avatarBasePath}/host-welcome.png" alt="${isl.hostName}" class="passport-mini-avatar" />
                <div>
                  <div class="passport-island-name">${isl.name} <span style="font-size:10.5px; font-weight:700; color:#175743;">• Host: ${isl.hostName}</span></div>
                  <div class="passport-island-sub">${isLive ? `${doneSet.size}/${Object.keys(isl.dishes).length} Stamps Collected` : 'Coming Soon Chapter'}</div>
                </div>
              </div>
              ${
                isLive
                  ? `<button type="button" class="passport-jump-btn" data-passport-jump="${isl.id}">Visit →</button>`
                  : `<span class="passport-soon-tag">SOON</span>`
              }
            </div>
            ${
              isLive
                ? `<div class="passport-stamps-grid">
                    ${dishArr
                      .map((dish) => {
                        const done = doneSet.has(dish.id);
                        const sc = store.state.scoresByDish[dish.id];
                        return `
                          <div class="passport-stamp ${done ? 'done' : ''}" title="${dish.allergen}">
                            <img src="${dish.iconPath}" alt="${dish.name}" />
                            <div class="passport-stamp-info">
                              <div class="passport-stamp-title">${dish.name}</div>
                              <div class="passport-stamp-meta">${
                                activeFilter !== 'all'
                                  ? dish.allergenShort
                                  : done
                                  ? sc
                                    ? `★ Rank ${sc.rank} • ${sc.totalScore}/100`
                                    : '✓ Mastered'
                                  : 'Not cooked yet'
                              }</div>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
                : ''
            }
          </div>
        `;
      }).join('');

      modal.innerHTML = `
        <div class="passport-modal-card" role="dialog" aria-label="Nusantara Culinary Passport">
          <div class="passport-modal-header">
            <div style="display:flex; align-items:center; gap:10px;">
              <img src="assets/shared/brand/garuda50-mark.png" alt="Garuda 50" style="height:30px; width:auto;" />
              <div>
                <div style="font-size:10px; font-weight:800; color:#D9A441; letter-spacing:0.8px; text-transform:uppercase;">GARUDA 50 • OFFICIAL CULINARY STAMP BOOK</div>
                <h3 style="font-family:var(--font-display); font-size:21px; color:#FFFFFF; line-height:1.1;">Nusantara Culinary Passport</h3>
              </div>
            </div>
            <button type="button" class="passport-close-btn" id="closePassportBtn" aria-label="Close Passport">✕</button>
          </div>

          <div class="passport-progress-strip">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; font-weight:800; color:#123B5D; margin-bottom:5px;">
              <span>${isAmbassador ? '🏆 Grand Nusantara Culinary Ambassador Unlocked!' : `Archipelago Progress: ${stats.mastered} of ${stats.total} Heritage Dishes Cooked`}</span>
              <span>${pct}%</span>
            </div>
            <div class="passport-bar-track"><div class="passport-bar-fill" style="width:${pct}%;"></div></div>
            <div class="passport-diet-filters" role="group" aria-label="Dietary & Allergen Quick Filter" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
              ${filterBtns
                .map(
                  (fb) => `<button type="button" data-diet-filter="${fb.id}" style="padding:4px 10px; border-radius:999px; font-size:10.5px; font-weight:800; cursor:pointer; border:1px solid ${
                    activeFilter === fb.id ? '#123B5D' : '#D5C7AE'
                  }; background:${activeFilter === fb.id ? '#123B5D' : '#FFFDF7'}; color:${
                    activeFilter === fb.id ? '#FFFFFF' : '#4A3A28'
                  };">${fb.label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="passport-modal-body">${sectionsHtml}</div>

          <div class="passport-modal-footer">
            <button type="button" class="ghost-btn" id="resetPassportBtn" style="font-size:11.5px;">${uiIcon('refresh', 12)} Reset Passport (New Participant)</button>
            <button type="button" class="primary-btn emerald" id="donePassportBtn" style="padding:8px 18px; font-size:12px;">Back to Map</button>
          </div>
        </div>
      `;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');

      const closeModal = () => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      };
      document.getElementById('closePassportBtn')?.addEventListener('click', closeModal);
      document.getElementById('donePassportBtn')?.addEventListener('click', closeModal);
      modal.onclick = (e) => {
        if (e.target === modal) closeModal();
      };
      modal.querySelectorAll<HTMLButtonElement>('[data-diet-filter]').forEach((fbtn) => {
        fbtn.addEventListener('click', () => {
          sfx.uiTap();
          openPassportModal(fbtn.dataset.dietFilter as typeof activeFilter);
        });
      });
      document.getElementById('resetPassportBtn')?.addEventListener('click', () => {
        sfx.tabSwitch();
        store.resetAllPassport();
        closeModal();
        this.renderDom();
      });
      modal.querySelectorAll<HTMLButtonElement>('[data-passport-jump]').forEach((jbtn) => {
        jbtn.addEventListener('click', () => {
          const targetId = jbtn.dataset.passportJump as IslandId;
          const isl = ISLANDS[targetId];
          if (!isl || isl.status !== 'live') return;
          sfx.tabSwitch();
          closeModal();
          store.selectIsland(targetId);
          bgm.setIsland(isl);
          window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 1 } }));
        });
      });
    };

    document.getElementById('openPassportBtn')?.addEventListener('click', () => {
      sfx.tabSwitch();
      openPassportModal();
    });

    const showToast = (msg: string) => {
      const el = document.getElementById('archToast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      window.setTimeout(() => el.classList.remove('show'), 2400);
    };

    // Keep map frame locked to exact 1344:612 image aspect ratio so all 5 pins stay pixel-locked on every screen size!
    const stageEl = document.getElementById('archStage');
    const frameEl = document.getElementById('archMapFrame');
    const MAP_RATIO = 1344 / 612;
    const fitMapFrame = () => {
      if (!stageEl || !frameEl) return;
      const sw = stageEl.clientWidth;
      const sh = stageEl.clientHeight;
      if (!sw || !sh) return;
      if (sw / sh > MAP_RATIO) {
        const fh = sh;
        const fw = Math.round(fh * MAP_RATIO);
        frameEl.style.width = `${fw}px`;
        frameEl.style.height = `${fh}px`;
      } else {
        const fw = sw;
        const fh = Math.round(fw / MAP_RATIO);
        frameEl.style.width = `${fw}px`;
        frameEl.style.height = `${fh}px`;
      }
    };
    fitMapFrame();
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(fitMapFrame);
      ro.observe(stageEl);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => ro.disconnect());
    }

    // Bidirectional hover sync between archipelago map pins & island cards
    const setSyncHover = (id: string, active: boolean) => {
      overlay.querySelectorAll<HTMLElement>(`[data-pick-island="${id}"]`).forEach((el) => {
        el.classList.toggle('sync-hover', active);
      });
    };

    overlay.querySelectorAll<HTMLButtonElement>('[data-pick-island]').forEach((btn) => {
      const id = btn.dataset.pickIsland as IslandId;
      btn.addEventListener('mouseenter', () => setSyncHover(id, true));
      btn.addEventListener('mouseleave', () => setSyncHover(id, false));
      btn.addEventListener('click', () => {
        const isl = ISLANDS[id];
        if (!isl) return;
        if (isl.status !== 'live') {
          sfx.uiTap();
          showToast(`${isl.name} is coming soon! Currently playable: Sumatra, Jawa, Kalimantan, Sulawesi & East Indonesia.`);
          return;
        }
        sfx.tabSwitch();
        store.selectIsland(id);
        bgm.setIsland(isl);
        window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 1 } }));
      });
    });
  }
}
