import Phaser from 'phaser';
import { DishId, StageId } from '../data/dishes';
import { SECTION_BUDGETS, TOTAL_SESSION_SEC, store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/SulawesiMusic';

export class HudController {
  private game: Phaser.Game;
  private timerInterval: number | null = null;
  private notifiedMilestones = new Set<number>();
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

    this.syncUI();
    this.syncMusicUI();
  }

  private syncMusicUI(): void {
    const soundBtn = document.getElementById('soundBtn');
    const bgmPill = document.getElementById('bgmPill');
    const playBtn = document.getElementById('bgmPlayBtn');
    const track = bgm.getCurrentTrack();

    if (soundBtn) {
      soundBtn.textContent = sfx.enabled ? '🔊 Sound' : '🔇 Muted';
    }
    if (bgmPill) {
      bgmPill.classList.toggle('paused', !bgm.isPlaying());
      bgmPill.title = `${track.title} (${track.origin}) — ${track.instruments}`;
    }
    if (playBtn) {
      playBtn.textContent = bgm.isPlaying() ? `🎵 ${track.title}` : `⏸ ${track.title}`;
    }
  }

  private bindHeaderControls(): void {
    document.querySelectorAll<HTMLButtonElement>('.j-step[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.go) as StageId;
        this.navigateToStage(target);
      });
    });

    document.getElementById('timerToggleBtn')?.addEventListener('click', () => {
      if (store.state.timerState === 'running') this.endTimer(false);
      else this.startTimer();
    });

    document.getElementById('timerResetBtn')?.addEventListener('click', () => this.resetTimer());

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
      this.resetTimer();
      store.resetSession(true);
      this.navigateToStage(1);
    });

    document.querySelectorAll<HTMLButtonElement>('#treatBadges [data-dish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.dish as DishId;
        store.selectDish(id, false);
        if (store.state.currentStage !== 1) this.navigateToStage(1);
      });
    });
  }

  public navigateToStage(target: StageId): void {
    if (this.transitioning) return;
    const prev = store.state.currentStage;
    const isForward = target > prev;
    const curtain = document.getElementById('stageCurtain');

    if (target === prev && target !== 2) return;

    this.transitioning = true;
    sfx.stageTransition(isForward);

    const d = store.getDish();
    const meta =
      target === 1
        ? { badge: 'Chapter 1 of 3', icon: '🗺️', title: 'Explore Sulawesi', sub: 'Discover island origins & choose your dish' }
        : target === 2
        ? { badge: 'Chapter 2 of 3', icon: '👨‍🍳', title: 'Enter the Kitchen', sub: `Gather ingredients & cook ${d.name}` }
        : { badge: 'Chapter 3 of 3', icon: '🎁', title: 'Tasting & Reward Lounge', sub: `Celebrate & claim your ${d.name} gift` };

    if (curtain) {
      curtain.dataset.to = String(target);
      curtain.innerHTML = `
        <div class="curtain-badge">${meta.badge}</div>
        <div class="curtain-icon">${meta.icon}</div>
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

      window.setTimeout(() => {
        curtain?.classList.remove('show');
        this.transitioning = false;
      }, 240);
    }, waitMs);
  }

  private startTimer(): void {
    if (store.state.timerRemainingSec <= 0) store.state.timerRemainingSec = TOTAL_SESSION_SEC;
    store.state.timerState = 'running';
    if (this.timerInterval !== null) clearInterval(this.timerInterval);
    sfx.tone(640, 0.09, 'triangle', 0.07);
    this.timerInterval = window.setInterval(() => {
      if (store.state.timerRemainingSec > 0) {
        store.state.timerRemainingSec--;
        const elapsed = TOTAL_SESSION_SEC - store.state.timerRemainingSec;
        if ((elapsed === 180 || elapsed === 420) && !this.notifiedMilestones.has(elapsed)) {
          this.notifiedMilestones.add(elapsed);
          sfx.tone(720, 0.12, 'triangle', 0.07);
        }
        this.syncUI();
      } else {
        this.endTimer(true);
      }
    }, 1000);
    this.syncUI();
  }

  private endTimer(autoFinished: boolean): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    store.state.timerState = 'ended';
    if (autoFinished) sfx.victory();
    else sfx.tone(520, 0.12, 'triangle', 0.07);
    this.syncUI();
  }

  private resetTimer(): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    store.state.timerRemainingSec = TOTAL_SESSION_SEC;
    store.state.timerState = 'idle';
    this.notifiedMilestones.clear();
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

    const countEl = document.getElementById('claimedCount');
    if (countEl) countEl.textContent = String(st.claimedRewards.size);

    document.querySelectorAll<HTMLButtonElement>('#treatBadges [data-dish]').forEach((b) => {
      const id = b.dataset.dish as DishId;
      b.classList.toggle('claimed', st.claimedRewards.has(id));
    });

    // Timer & Pacing
    const elapsed = TOTAL_SESSION_SEC - st.timerRemainingSec;
    const secCfg = SECTION_BUDGETS[st.currentStage];
    const clockEl = document.getElementById('timerDisplay');
    const toggleBtn = document.getElementById('timerToggleBtn');
    const resetBtn = document.getElementById('timerResetBtn');
    const badgeEl = document.getElementById('pacingStatusBadge');
    const msgEl = document.getElementById('pacingGuideMsg');
    const barEl = document.getElementById('pacingProgressBar');
    const summarySlot = document.getElementById('sessionSummarySlot');

    if (clockEl) {
      clockEl.textContent = `⏱ ${this.formatClock(st.timerRemainingSec)}`;
      clockEl.className =
        'timer-clock' +
        (st.timerState === 'ended' ? ' ended' : st.timerRemainingSec <= 60 ? ' urgent' : st.timerRemainingSec <= 180 ? ' warn' : '');
    }

    if (toggleBtn) {
      if (st.timerState === 'running') {
        toggleBtn.className = 'timer-action-btn end';
        toggleBtn.textContent = '⏹ End';
      } else {
        toggleBtn.className = 'timer-action-btn start';
        toggleBtn.textContent = st.timerState === 'ended' && st.timerRemainingSec > 0 ? '▶ Resume' : '▶ Start';
      }
    }
    if (resetBtn) resetBtn.style.display = st.timerState === 'running' || elapsed > 0 ? 'inline-flex' : 'none';
    if (barEl) barEl.style.width = `${Math.min(100, Math.round((elapsed / TOTAL_SESSION_SEC) * 100))}%`;

    ([1, 2, 3] as StageId[]).forEach((n) => {
      const seg = document.getElementById(`pSeg${n}`);
      if (seg) seg.className = 'pacing-seg ' + (st.currentStage === n ? 'active' : st.currentStage > n ? 'done' : '');
    });

    if (badgeEl && msgEl) {
      if (st.timerState === 'idle') {
        badgeEl.className = 'pacing-pill';
        badgeEl.textContent = '10m • Ready';
        msgEl.innerHTML = '';
      } else if (st.timerState === 'ended') {
        badgeEl.className = 'pacing-pill ended';
        badgeEl.textContent = st.timerRemainingSec <= 0 ? '10:00 Done' : `Ended • ${this.formatClock(elapsed)}`;
        msgEl.innerHTML = `🎉 <strong>Booth Session Wrapped Up</strong> (${this.formatClock(elapsed)} used).`;
      } else {
        const over = elapsed > secCfg.endElapsed;
        const left = Math.max(0, secCfg.endElapsed - elapsed);
        if (over && st.currentStage < 3) {
          badgeEl.className = 'pacing-pill nudge';
          badgeEl.textContent = `⏰ Next: Stage ${st.currentStage + 1}`;
          msgEl.innerHTML = `⏰ <strong>${this.formatClock(elapsed)} elapsed:</strong> Time to guide guests to <strong>Stage ${st.currentStage + 1}</strong>!`;
        } else {
          badgeEl.className = 'pacing-pill live';
          badgeEl.textContent = `Live • ${this.formatClock(left)} left`;
          msgEl.innerHTML = '';
        }
      }
    }

    if (summarySlot) {
      if (st.timerState === 'ended') {
        summarySlot.innerHTML = `
          <div class="session-wrap-banner">
            <div><strong>📊 Booth Summary:</strong> Used <strong>${this.formatClock(elapsed)}</strong> / 10:00 • Unlocked <strong>${st.claimedRewards.size}/4</strong> treats</div>
            <button class="primary-btn emerald" style="padding:6px 12px; font-size:11.5px;" id="wrapNextGroupBtn">↺ Reset 10m &amp; Next Group</button>
          </div>
        `;
        document.getElementById('wrapNextGroupBtn')?.addEventListener('click', () => {
          this.resetTimer();
          store.resetSession(true);
          this.navigateToStage(1);
        });
      } else {
        summarySlot.innerHTML = '';
      }
    }
  }
}
