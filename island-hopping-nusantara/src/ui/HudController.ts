import Phaser from 'phaser';
import { StageId } from '../islands/types';
import { SECTION_BUDGETS, store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/RegionalMusic';
import { uiIcon } from './icons';
import { MascotWalker } from './MascotWalker';

export class HudController {
  private game: Phaser.Game;
  private mascotWalker: MascotWalker;
  private timerInterval: number | null = null;
  private warnedTwenty = false;
  private transitioning = false;

  constructor(game: Phaser.Game) {
    this.game = game;
    this.mascotWalker = new MascotWalker();
    this.bindHeaderControls();
    store.subscribe(() => this.syncUI());
    bgm.subscribe(() => this.syncMusicUI());

    window.addEventListener('nusantara:navigate', (e: Event) => {
      const stage = (e as CustomEvent<{ stage: StageId }>).detail.stage;
      this.navigateToStage(stage);
    });

    window.addEventListener('nusantara:segment-start', (e: Event) => {
      const stage = (e as CustomEvent<{ stage: StageId }>).detail.stage;
      this.startSegmentTimer(stage);
    });

    this.syncUI();
    this.syncMusicUI();
  }

  private syncMusicUI(): void {
    const soundBtn = document.getElementById('soundBtn');
    const bgmPill = document.getElementById('bgmPill');
    const playBtn = document.getElementById('bgmPlayBtn');
    const titleEl = document.getElementById('bgmTrackTitle');
    const originEl = document.getElementById('bgmTrackOrigin');
    const volEl = document.getElementById('bgmVolSlider') as HTMLInputElement | null;
    const listEl = document.getElementById('bgmPlaylistList');
    const settingsBtn = document.getElementById('settingsBtn');
    const track = bgm.getCurrentTrack();

    if (soundBtn) {
      soundBtn.classList.toggle('is-muted', !sfx.enabled);
      soundBtn.innerHTML = sfx.enabled ? `${uiIcon('soundOn', 13)} ON` : `${uiIcon('soundOff', 13)} Muted`;
    }
    if (settingsBtn) {
      settingsBtn.classList.toggle('is-muted', !sfx.enabled);
      settingsBtn.title = `Settings • ${track.title} (${bgm.isPlaying() ? 'Playing' : 'Paused'})`;
    }
    if (bgmPill) {
      bgmPill.classList.toggle('paused', !bgm.isPlaying());
    }
    if (titleEl) titleEl.textContent = track.title;
    if (originEl) originEl.textContent = track.origin;
    if (playBtn) {
      playBtn.innerHTML = bgm.isPlaying() ? `${uiIcon('pause', 12)} Pause` : `${uiIcon('music', 12)} Play`;
    }
    if (volEl && document.activeElement !== volEl) {
      volEl.value = String(Math.round(bgm.getVolume() * 100));
    }
    if (listEl) {
      const playlist = bgm.getPlaylist();
      const activeIdx = bgm.getTrackIndex();
      listEl.innerHTML = playlist
        .map(
          (t, i) => `
          <button type="button" class="settings-track-item ${i === activeIdx ? 'active' : ''}" data-pick-track="${i}" data-sfx="custom">
            <span class="st-dot">${i === activeIdx ? '♪' : String(i + 1)}</span>
            <span class="st-name">${t.title}</span>
          </button>`
        )
        .join('');
      listEl.querySelectorAll<HTMLButtonElement>('[data-pick-track]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.pickTrack);
          sfx.enabled = true;
          bgm.selectTrack(idx);
          sfx.tabSwitch();
          this.syncMusicUI();
        });
      });
    }
  }

  private bindHeaderControls(): void {
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsPopover = document.getElementById('settingsPopover');
    const closeSettings = () => {
      if (!settingsPopover || settingsPopover.hidden) return;
      settingsPopover.hidden = true;
      settingsBtn?.setAttribute('aria-expanded', 'false');
      settingsBtn?.classList.remove('active');
    };

    settingsBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!settingsPopover) return;
      const willOpen = settingsPopover.hidden;
      settingsPopover.hidden = !willOpen;
      settingsBtn.setAttribute('aria-expanded', String(willOpen));
      settingsBtn.classList.toggle('active', willOpen);
      if (willOpen) this.syncMusicUI();
      sfx.uiTap();
    });

    settingsPopover?.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => closeSettings());

    document.getElementById('soundBtn')?.addEventListener('click', () => {
      sfx.enabled = !sfx.enabled;
      bgm.onGlobalSoundToggle(sfx.enabled);
      if (sfx.enabled) sfx.tabSwitch();
      this.syncMusicUI();
    });

    document.getElementById('bgmPlayBtn')?.addEventListener('click', () => {
      bgm.togglePlayPause();
      sfx.uiTap();
      this.syncMusicUI();
    });

    document.getElementById('bgmNextBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      sfx.enabled = true;
      bgm.nextTrack();
      sfx.tabSwitch();
      this.syncMusicUI();
      const pill = document.getElementById('bgmPill');
      if (pill) {
        pill.classList.remove('track-flash');
        void pill.offsetWidth;
        pill.classList.add('track-flash');
      }
    });

    const volSlider = document.getElementById('bgmVolSlider') as HTMLInputElement | null;
    volSlider?.addEventListener('input', () => {
      bgm.setVolume(Number(volSlider.value) / 100);
    });

    const goHomeToIslands = () => {
      if (store.state.currentStage === 0) return;
      this.transitioning = false;
      this.stopTimer();
      this.navigateToStage(0);
    };

    document.getElementById('brandHomeBtn')?.addEventListener('click', goHomeToIslands);
    document.getElementById('islandsBtn')?.addEventListener('click', goHomeToIslands);
    document.getElementById('activeIslandBadge')?.addEventListener('click', goHomeToIslands);

    // Clickable completed stepper chapters for intuitive back-navigation
    document.getElementById('navS1')?.addEventListener('click', () => {
      if (store.state.currentStage > 1) this.navigateToStage(1);
    });
    document.getElementById('navS2')?.addEventListener('click', () => {
      if (store.state.currentStage > 2) this.navigateToStage(2);
    });

    // Keyboard shortcuts: M = mute/unmute, F = fullscreen, Esc = step back cleanly
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'm' || e.key === 'M') {
        sfx.enabled = !sfx.enabled;
        bgm.onGlobalSoundToggle(sfx.enabled);
        this.syncMusicUI();
      } else if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      } else if (e.key === 'Escape' && !document.fullscreenElement) {
        const pop = document.getElementById('settingsPopover');
        if (pop && !pop.hidden) {
          pop.hidden = true;
          document.getElementById('settingsBtn')?.classList.remove('active');
          document.getElementById('settingsBtn')?.setAttribute('aria-expanded', 'false');
          return;
        }
        if (store.state.currentStage === 2) this.navigateToStage(1);
        else if (store.state.currentStage === 1) this.navigateToStage(0);
      }
    });

    document.getElementById('fsBtn')?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    document.getElementById('restartAllBtn')?.addEventListener('click', () => {
      this.transitioning = false;
      this.stopTimer();
      store.resetSession(true);
      this.navigateToStage(store.state.currentStage === 0 ? 0 : 1);
    });
  }

  public navigateToStage(target: StageId): void {
    if (this.transitioning) return;
    const prev = store.state.currentStage;
    const isForward = target > prev;
    const curtain = document.getElementById('stageCurtain');

    if (target === prev && target !== 2 && target !== 1 && target !== 0) return;

    this.transitioning = true;
    sfx.stageTransition(isForward);

    const island = store.getIsland();
    const d = store.getDish();
    const meta =
      target === 0
        ? {
            badge: 'Indonesia Archipelago',
            img: `${island.avatarBasePath}/host-wave.png`,
            alt: 'Nusantara Cultural Host',
            title: 'Island Hopping Nusantara',
            sub: 'Choose an Indonesian island to explore'
          }
        : target === 1
        ? {
            badge: 'Chapter 1 of 3',
            img: `${island.avatarBasePath}/host-welcome.png`,
            alt: `${island.hostName} — ${island.name} Cultural Host`,
            title: `Explore ${island.name}`,
            sub: `Hosted by ${island.hostName} (${island.hostOrigin})`
          }
        : target === 2
        ? {
            badge: 'Chapter 2 of 3',
            img: `${island.avatarBasePath}/chef-cook.png`,
            alt: `Chef ${island.hostName} — ${island.name}`,
            title: `Chef ${island.hostName}’s Kitchen`,
            sub: `Gather ingredients & cook ${d.name}`
          }
        : {
            badge: 'Chapter 3 of 3',
            img: `${island.avatarBasePath}/host-gift.png`,
            alt: `${island.hostName} — ${island.name} Culinary Host`,
            title: 'Tasting Lounge',
            sub: `Taste the ${d.name} you cooked with ${island.hostName}!`
          };

    if (curtain) {
      curtain.dataset.to = String(target);
      curtain.innerHTML = `
        <div class="curtain-badge">${meta.badge}</div>
        <div class="curtain-persona-wrap">
          <img src="${meta.img}" alt="${meta.alt}" class="curtain-persona-img" />
        </div>
        <div class="curtain-title">${meta.title}</div>
        <div class="curtain-sub">${meta.sub}</div>
        <div class="curtain-bar-track"><div class="curtain-bar-fill"></div></div>
      `;
      curtain.classList.add('show');
    }

    const waitMs = target === prev ? 300 : isForward ? 680 : 420;
    window.setTimeout(() => {
      store.state.currentStage = target;
      store.state.giftClaimedView = false;
      if (target === 0) {
        bgm.setNusantaraHub();
      } else {
        bgm.setIsland(store.getIsland());
      }
      store.notify();

      const sceneKey =
        target === 0
          ? 'IslandSelectScene'
          : target === 1
          ? 'ExploreScene'
          : target === 2
          ? 'KitchenScene'
          : 'RewardScene';
      ['IslandSelectScene', 'ExploreScene', 'KitchenScene', 'RewardScene'].forEach((k) => {
        if (this.game.scene.isActive(k)) this.game.scene.stop(k);
      });
      this.game.scene.start(sceneKey);

      if (target >= 2 || (target === 1 && store.state.hasStarted)) {
        this.startSegmentTimer(target);
      } else {
        this.stopTimer();
        store.state.sectionRemainingSec = SECTION_BUDGETS[1].sec;
        store.state.timerState = 'idle';
        store.notify();
      }

      window.setTimeout(() => {
        curtain?.classList.remove('show');
        this.transitioning = false;
      }, 220);
    }, waitMs);
  }

  private stopTimer(): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.warnedTwenty = false;
  }

  private startSegmentTimer(stage: StageId): void {
    if (stage === 0) return;
    this.stopTimer();
    store.state.sectionRemainingSec = SECTION_BUDGETS[stage].sec;
    store.state.timerState = 'running';

    this.timerInterval = window.setInterval(() => {
      if (store.state.sectionRemainingSec > 0) {
        store.state.sectionRemainingSec--;
        if (store.state.sectionRemainingSec === 20 && !this.warnedTwenty) {
          this.warnedTwenty = true;
          sfx.tone(720, 0.14, 'triangle', 0.08);
        }
        this.syncUI();
      } else {
        this.onSegmentEnded();
      }
    }, 1000);
    this.syncUI();
  }

  private onSegmentEnded(): void {
    this.stopTimer();
    store.state.timerState = 'ended';
    sfx.phaseDone();
    this.syncUI();
  }

  private syncUI(): void {
    const s = store.state;
    const isHub = s.currentStage === 0;
    document.body.dataset.stage = String(s.currentStage);

    const shell = document.getElementById('gameShell');
    const frame = document.getElementById('stageFrame');
    if (shell) shell.dataset.stage = String(s.currentStage);
    if (frame) frame.dataset.stage = String(s.currentStage);
    this.mascotWalker.sync(s.currentStage, store.getIsland().id);

    const stepper = document.getElementById('journeyStepper');
    const timerHud = document.getElementById('timerHud');
    const islandsBtn = document.getElementById('islandsBtn');
    const restartBtn = document.getElementById('restartAllBtn');
    const windowsGuideBtn = document.getElementById('windowsGuideBtn');
    const isOfflineApp =
      window.location.hostname === '127.0.0.1' ||
      window.location.protocol === 'file:' ||
      /Electron/i.test(navigator.userAgent);
    if (stepper) stepper.style.display = isHub ? 'none' : '';
    if (timerHud) timerHud.style.display = isHub ? 'none' : '';
    if (islandsBtn) islandsBtn.style.display = isHub ? 'none' : '';
    if (restartBtn) restartBtn.style.display = isHub ? 'none' : '';
    if (windowsGuideBtn) windowsGuideBtn.style.display = isOfflineApp || !isHub ? 'none' : '';

    const islandNameEl = document.getElementById('activeIslandName');
    if (islandNameEl) {
      islandNameEl.textContent = store.getIsland().shortName;
    }

    ([1, 2, 3] as const).forEach((num) => {
      const stepEl = document.getElementById(`navS${num}`);
      const numEl = document.getElementById(`numS${num}`);
      if (!stepEl || !numEl) return;
      const isDone = s.currentStage > num;
      const isActive = s.currentStage === num;
      stepEl.classList.toggle('active', isActive);
      stepEl.classList.toggle('done', isDone);
      stepEl.classList.toggle('clickable', isDone);
      numEl.innerHTML = isDone ? uiIcon('check', 11) : String(num);
    });

    const m = Math.floor(s.sectionRemainingSec / 60);
    const sec = s.sectionRemainingSec % 60;
    const display = document.getElementById('timerDisplay');
    const segBadge = document.getElementById('timerSegBadge');
    if (display) {
      display.textContent = `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    }
    if (segBadge) {
      segBadge.textContent = SECTION_BUDGETS[s.currentStage].label;
    }
    if (timerHud) {
      timerHud.classList.toggle('warn', s.timerState === 'running' && s.sectionRemainingSec <= 20 && s.sectionRemainingSec > 0);
      timerHud.classList.toggle('ended', s.timerState === 'ended');
    }

    const nudge = document.getElementById('pacingGuideMsg');
    if (nudge) {
      if (!isHub && s.timerState === 'ended') {
        const island = store.getIsland();
        nudge.classList.add('show');
        nudge.innerHTML =
          s.currentStage === 1
            ? `${uiIcon('clock', 13)} <strong>Explore Time (3:00) is up!</strong> Pick any ${island.name} dish on the map or cards to enter the Kitchen!`
            : s.currentStage === 2
            ? `${uiIcon('clock', 13)} <strong>Kitchen Time (6:00) is up!</strong> Finish your current step to celebrate in the Reward Lounge!`
            : `${uiIcon('clock', 13)} <strong>Tasting Time (3:00) is up!</strong> Enjoy your tasting or tap Islands / Restart for the next participant!`;
      } else {
        nudge.classList.remove('show');
      }
    }
  }
}
