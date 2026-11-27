import { DISHES, DishId, ScoreBreakdown, StageId } from '../data/dishes';

export const TOTAL_SESSION_SEC = 600;

export const SECTION_BUDGETS: Record<StageId, { targetMin: number; endElapsed: number; tip: string }> = {
  1: { targetMin: 3, endElapsed: 180, tip: 'Explore origins & share the Sulawesi story.' },
  2: { targetMin: 4, endElapsed: 420, tip: 'Cook together in the interactive kitchen.' },
  3: { targetMin: 3, endElapsed: 600, tip: 'Claim reward & chat on the exchange prompt.' }
};

export interface AppState {
  currentStage: StageId;
  selectedDishId: DishId;
  isMapZoomed: boolean;
  claimedRewards: Set<DishId>;
  scoresByDish: Partial<Record<DishId, ScoreBreakdown>>;
  giftClaimedView: boolean;
  timerRemainingSec: number;
  timerState: 'idle' | 'running' | 'ended';
}

type Listener = (state: AppState) => void;

class GameStore {
  public state: AppState = {
    currentStage: 1,
    selectedDishId: 'coto',
    isMapZoomed: false,
    claimedRewards: new Set<DishId>(),
    scoresByDish: {},
    giftClaimedView: false,
    timerRemainingSec: TOTAL_SESSION_SEC,
    timerState: 'idle'
  };

  private listeners = new Set<Listener>();

  public subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public notify(): void {
    this.listeners.forEach((fn) => fn(this.state));
  }

  public getDish() {
    return DISHES[this.state.selectedDishId];
  }

  public selectDish(id: DishId, toggleZoomIfSame = false): void {
    if (toggleZoomIfSame && this.state.selectedDishId === id) {
      this.state.isMapZoomed = !this.state.isMapZoomed;
    } else {
      this.state.selectedDishId = id;
      if (toggleZoomIfSame) this.state.isMapZoomed = true;
    }
    this.notify();
  }

  public recordDishCompletion(score: ScoreBreakdown): void {
    this.state.claimedRewards.add(score.dishId);
    this.state.scoresByDish[score.dishId] = score;
    this.notify();
  }

  public resetSession(resetTimer: boolean): void {
    this.state.claimedRewards.clear();
    this.state.scoresByDish = {};
    this.state.selectedDishId = 'coto';
    this.state.isMapZoomed = false;
    this.state.giftClaimedView = false;
    if (resetTimer) {
      this.state.timerRemainingSec = TOTAL_SESSION_SEC;
      this.state.timerState = 'idle';
    }
    this.notify();
  }
}

export const store = new GameStore();
