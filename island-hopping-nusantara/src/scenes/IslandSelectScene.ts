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
        </div>

        <div class="archipelago-stage" id="archStage">
          <div class="archipelago-map-frame" id="archMapFrame">
            <img src="assets/shared/indonesia-map.png" alt="Indonesia Archipelago Culinary Heritage Map" class="archipelago-map-img" />
            ${pinsHtml}
          </div>
          <div class="arch-toast" id="archToast"></div>
        </div>

        <div class="island-cards-row">
          ${cardsHtml}
        </div>
      </div>
    `;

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
