import Phaser from 'phaser';
import { StageId } from '../data/dishes';
import { SECTION_BUDGETS, store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/SulawesiMusic';
import { uiIcon } from './icons';

export class HudController {
  private game: Phaser.Game;
  private timerInterval: number | null = null;
  private warnedTwenty = false;
  private transitioning = false;

  constructor(game: Phaser.Game) {
    this.game = game;
    this.bindHeaderControls();
    store.subscribe(() => this.syncUI());
    bgm.subscribe(() => this.syncMusicUI());

    window.addEventListener('sulawesi:navigate', (e: Event) => {
      const stage = (e as CustomEvent<{ stage: StageId }>).detail.stage;
      this.navigateToStage(stage);
    });

    window.addEventListener('sulawesi:segment-start', (e: Event) => {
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
    const track = bgm.getCurrentTrack();

    if (soundBtn) {
      soundBtn.innerHTML = sfx.enabled ? `${uiIcon('soundOn', 13)} Sound` : `${uiIcon('soundOff', 13)} Muted`;
    }
    if (bgmPill) {
      bgmPill.classList.toggle('paused', !bgm.isPlaying());
      bgmPill.title = `${track.title} (${track.origin}) — 1 min auto-rotation`;
    }
    if (playBtn) {
      playBtn.innerHTML = bgm.isPlaying() ? `${uiIcon('music', 13)} ${track.title}` : `${uiIcon('pause', 13)} ${track.title}`;
    }
  }

  private bindHeaderControls(): void {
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

    document.getElementById('bgmNextBtn')?.addEventListener('click', () => {
      sfx.enabled = true;
      bgm.nextTrack();
      sfx.tabSwitch();
      this.syncMusicUI();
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
      this.navigateToStage(1);
    });
  }

  public navigateToStage(target: StageId): void {
    if (this.transitioning) return;
    const prev = store.state.currentStage;
    const isForward = target > prev;
    const curtain = document.getElementById('stageCurtain');

    if (target === prev && target !== 2 && target !== 1) return;

    this.transitioning = true;
    sfx.stageTransition(isForward);

    const d = store.getDish();
    const meta =
      target === 1
        ? {
            badge: 'Chapter 1 of 3',
            img: 'assets/kitchen/host-welcome.png',
            alt: 'Sulawesi Cultural Host',
            title: 'Explore Sulawesi',
            sub: 'Discover Sulawesi culinary delights'
          }
        : target === 2
        ? {
            badge: 'Chapter 2 of 3',
            img: 'assets/kitchen/chef-cook.png',
            alt: 'Sulawesi Warung Chef',
            title: 'Enter the Kitchen',
            sub: `Gather ingredients & cook ${d.name}`
          }
        : {
            badge: 'Chapter 3 of 3',
            img: 'assets/kitchen/host-gift.png',
            alt: 'Sulawesi Host Presenting Gift',
            title: 'Tasting & Reward Lounge',
            sub: `Celebrate & claim your ${d.name} gift`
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

    const waitMs = target === prev ? 320 : isForward ? 760 : 460;
    window.setTimeout(() => {
      store.state.currentStage = target;
      store.state.giftClaimedView = false;
      store.notify();

      const sceneKey = target === 1 ? 'ExploreScene' : target === 2 ? 'KitchenScene' : 'RewardScene';
      ['ExploreScene', 'KitchenScene', 'RewardScene'].forEach((k) => {
        if (this.game.scene.isActive(k)) this.game.scene.stop(k);
      });
      this.game.scene.start(sceneKey);

      if (target >= 2 || store.state.hasStarted) {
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
      }, 240);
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

  private formatClock(sec: number): string {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  public syncUI(): void {
    const st = store.state;
    const stageStr = String(st.currentStage);
    document.body.dataset.stage = stageStr;
    const shell = document.getElementById('gameShell');
    const frame = document.getElementById('stageFrame');
    if (shell) shell.dataset.stage = stageStr;
    if (frame) frame.dataset.stage = stageStr;

    ([1, 2, 3] as StageId[]).forEach((n) => {
      const btn = document.getElementById(`navS${n}`);
      const num = document.getElementById(`numS${n}`);
      if (btn) btn.className = 'j-step ' + (st.currentStage === n ? 'active' : st.currentStage > n ? 'done' : '');
      if (num) num.textContent = st.currentStage > n ? '✓' : String(n);
    });

    const secCfg = SECTION_BUDGETS[st.currentStage];
    const clockEl = document.getElementById('timerDisplay');
    const segBadge = document.getElementById('timerSegBadge');
    const msgEl = document.getElementById('pacingGuideMsg');

    if (clockEl) {
      clockEl.innerHTML = `${uiIcon('clock', 13)} ${this.formatClock(st.sectionRemainingSec)}`;
      clockEl.className =
        'timer-clock' +
        (st.timerState === 'ended'
          ? ' ended'
          : st.sectionRemainingSec <= 20
          ? ' urgent'
          : st.sectionRemainingSec <= 45
          ? ' warn'
          : '');
    }

    if (segBadge) {
      segBadge.textContent = st.timerState === 'ended' ? `${secCfg.label} • Time's Up!` : secCfg.label;
    }

    if (msgEl) {
      if (st.timerState === 'ended') {
        if (st.currentStage === 1) {
          const canGo = Boolean(st.selectedDishId);
          msgEl.innerHTML = canGo
            ? `${uiIcon('clock', 13)} <strong>Explore Time (3:00) is up!</strong> Let's head to the kitchen to cook ${store.getDish().name}! <button class="nudge-go-btn" id="nudgeGoNextBtn">Go to Kitchen →</button>`
            : `${uiIcon('clock', 13)} <strong>Explore Time (3:00) is up!</strong> Pick any Sulawesi dish on the map or cards to enter the Kitchen!`;
        } else if (st.currentStage === 2) {
          msgEl.innerHTML = `${uiIcon('clock', 13)} <strong>Kitchen Time (6:00) is up!</strong> Please finish up your dish and proceed to <strong>Reward</strong>!`;
        } else {
          msgEl.innerHTML = `${uiIcon('award', 13)} <strong>3-Minute Gift Lounge session complete!</strong> Click <strong>Restart</strong> to start again from the beginning.`;
        }
        document.getElementById('nudgeGoNextBtn')?.addEventListener('click', () => {
          this.navigateToStage(2);
        });
      } else if (st.timerState === 'running' && st.sectionRemainingSec <= 20 && st.sectionRemainingSec > 0) {
        msgEl.innerHTML =
          st.currentStage < 3
            ? `${uiIcon('clock', 13)} <strong>${st.sectionRemainingSec}s left</strong> in ${secCfg.label} — get ready to move to the next stage!`
            : `${uiIcon('clock', 13)} <strong>${st.sectionRemainingSec}s left</strong> in the Gift Lounge session!`;
      } else {
        msgEl.innerHTML = '';
      }
    }
  }
}
