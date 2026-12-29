import Phaser from 'phaser';
import { ISLANDS, ISLAND_ORDER } from '../islands';
import { IslandId } from '../islands/types';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/RegionalMusic';
import { uiIcon } from '../ui/icons';

const OPENING_TEAM = [
  {
    id: 'elsy',
    name: 'Elsy',
    role: 'MC',
    fullRole: 'Master of Ceremonies',
    origin: 'East Nusa Tenggara',
    avatar: 'assets/shared/team/elsy.png',
    desc: 'Opens the seminar, welcomes ASEAN–Japan youth delegates, and bridges the keynote into Island Hopping Nusantara.'
  },
  {
    id: 'fhiza',
    name: 'Fhiza',
    role: 'Speaker',
    fullRole: 'Keynote Speaker',
    origin: 'East Kalimantan',
    avatar: 'assets/shared/team/fhiza.png',
    desc: 'Presents Indonesia’s gastrodiplomacy, dietary diversity, and indigenous local food wisdom across the archipelago.'
  },
  {
    id: 'fiki',
    name: 'Fiki',
    role: 'Usher & Doc',
    fullRole: 'Usher & Documentation',
    origin: 'East Java',
    avatar: 'assets/shared/team/fiki.png',
    desc: 'Guides delegates into the venue, manages guest flow between sessions, and captures key seminar moments.'
  },
  {
    id: 'ainal',
    name: 'Ainal',
    role: 'Program & Ops',
    fullRole: 'Program & Logistics Lead',
    origin: 'North Sumatra',
    avatar: 'assets/shared/team/ainal.png',
    desc: 'Coordinates seminar operations, stage readiness, and logistics from opening keynote through the island booths.'
  }
] as const;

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
      const doneSet = store.state.completedByIsland[isl.id] || new Set();
      const doneCount = doneSet.size;
      const isMastered = isLive && doneCount >= dishList.length && dishList.length > 0;
      return `
        <button
          type="button"
          class="island-card ${isLive ? 'live' : 'soon'} ${isMastered ? 'mastered' : ''}"
          style="--island-accent: ${isl.accentHex};"
          data-pick-island="${isl.id}"
          ${isLive ? '' : 'data-soon="1"'}
        >
          <div class="island-card-head">
            <h3>${isl.shortName}</h3>
            <span class="island-status-pill ${isMastered ? 'mastered' : isLive ? 'live' : 'soon'}">
              ${
                isMastered
                  ? `${uiIcon('award', 10)} Mastered`
                  : isLive
                  ? `${doneCount > 0 ? `${doneCount}/${dishList.length}` : `${dishList.length} Dishes`}`
                  : 'Soon'
              }
            </span>
          </div>

          <div class="island-card-cols">
            <div class="island-card-col-host">
              ${
                isl.avatarBasePath
                  ? `<div class="island-host-frame">
                      <img src="${isl.avatarBasePath}/host-welcome.png" alt="${isl.hostName} — ${isl.name} Host" class="island-card-avatar" />
                    </div>
                    <span class="island-card-host-name">${isl.hostName}</span>`
                  : `<span class="island-card-avatar-placeholder">${uiIcon('compass', 22)}</span>`
              }
            </div>

            <div class="island-card-col-dishes">
              <ul class="island-dish-bullets">
                ${dishList
                  .map((dish) => {
                    const cooked = doneSet.has(dish.id);
                    return `<li class="${cooked ? 'cooked' : ''}" title="${dish.name}">
                      <span class="dish-bullet-mark">${cooked ? '✓' : ''}</span>
                      <span class="dish-bullet-text">${dish.name}</span>
                    </li>`;
                  })
                  .join('')}
              </ul>
            </div>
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

          <div class="opening-team-dock" aria-label="Opening & Seminar Session Team">
            <div class="opening-team-label">
              <span>PRE-SESSION</span>
              <strong>Opening &amp; Seminar</strong>
            </div>
            <div class="opening-team-row">
              ${OPENING_TEAM.map(
                (m) => `
                <button type="button" class="opening-member-chip" data-open-team="${m.id}" title="${m.name} — ${m.fullRole} (${m.origin})">
                  <span class="opening-avatar-ring">
                    <img src="${m.avatar}" alt="${m.name} — ${m.fullRole}" />
                  </span>
                  <span class="opening-member-meta">
                    <strong>${m.name}</strong>
                    <em>${m.role}</em>
                  </span>
                </button>
              `
              ).join('')}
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
        <div class="passport-modal-backdrop" id="openingTeamModal" aria-hidden="true"></div>
      </div>
    `;

    const openTeamModal = (highlightId?: string) => {
      const modal = document.getElementById('openingTeamModal');
      if (!modal) return;
      modal.innerHTML = `
        <div class="opening-modal-card" role="dialog" aria-label="Opening & Seminar Session">
          <div class="opening-modal-head">
            <div>
              <div style="font-size:9.5px; font-weight:800; color:#F7C957; letter-spacing:0.9px; text-transform:uppercase;">
                BEFORE ISLAND HOPPING • PEER LEARNING SEMINAR
              </div>
              <h3 style="font-family:var(--font-display); font-size:21px; color:#FFFFFF; line-height:1.15;">
                Opening &amp; Main Seminar Session
              </h3>
            </div>
            <button type="button" class="passport-close-btn" id="closeOpeningModalBtn" aria-label="Close">✕</button>
          </div>
          <div class="opening-modal-grid">
            ${OPENING_TEAM.map(
              (m) => `
              <div class="opening-profile-card ${highlightId === m.id ? 'highlighted' : ''}">
                <div class="opening-profile-img-wrap">
                  <img src="${m.avatar}" alt="${m.name} — ${m.fullRole}" />
                </div>
                <span class="badge b-gold" style="font-size:9.5px;">${m.fullRole}</span>
                <div class="opening-profile-name">${m.name}</div>
                <div class="opening-profile-origin">${m.origin}</div>
                <p class="opening-profile-desc">${m.desc}</p>
              </div>
            `
            ).join('')}
          </div>
          <div class="opening-modal-foot">
            <button type="button" class="primary-btn emerald" id="startHoppingFromModalBtn" style="padding:8px 20px; font-size:12.5px;">
              Continue to Island Hopping Map →
            </button>
          </div>
        </div>
      `;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      const close = () => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      };
      document.getElementById('closeOpeningModalBtn')?.addEventListener('click', close);
      document.getElementById('startHoppingFromModalBtn')?.addEventListener('click', close);
      modal.onclick = (e) => {
        if (e.target === modal) close();
      };
    };

    overlay.querySelectorAll<HTMLButtonElement>('[data-open-team]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.tabSwitch();
        openTeamModal(btn.dataset.openTeam);
      });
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
