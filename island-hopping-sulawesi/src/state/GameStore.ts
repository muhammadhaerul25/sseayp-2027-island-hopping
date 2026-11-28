import { DISHES, DishId, ScoreBreakdown, StageId } from '../data/dishes';

export const SECTION_BUDGETS: Record<StageId, { sec: number; label: string; tip: string }> = {
  1: { sec: 180, label: 'Explore', tip: 'Explore origins & pick a Sulawesi dish.' },
  2: { sec: 360, label: 'Kitchen', tip: 'Cook together in the interactive Warung kitchen.' },
  3: { sec: 180, label: 'Reward', tip: 'Claim reward & chat on the exchange prompt.' }
};

export interface AppState {
  currentStage: StageId;
  hasStarted: boolean;
  selectedDishId: DishId | null;
  isMapZoomed: boolean;
  claimedRewards: Set<DishId>;
  scoresByDish: Partial<Record<DishId, ScoreBreakdown>>;
  giftClaimedView: boolean;
  sectionRemainingSec: number;
  timerState: 'idle' | 'running' | 'ended';
}

type Listener = (state: AppState) => void;

class GameStore {
  public state: AppState = {
    currentStage: 1,
    hasStarted: false,
    selectedDishId: null,
    isMapZoomed: false,
    claimedRewards: new Set<DishId>(),
    scoresByDish: {},
    giftClaimedView: false,
    sectionRemainingSec: SECTION_BUDGETS[1].sec,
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
    return this.state.selectedDishId ? DISHES[this.state.selectedDishId] : DISHES.coto;
  }

  public startExploring(): void {
    this.state.hasStarted = true;
    this.notify();
  }

  public selectDish(id: DishId, toggleZoomIfSame = false): void {
    this.state.hasStarted = true;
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
    this.state.hasStarted = false;
    this.state.selectedDishId = null;
    this.state.isMapZoomed = false;
    this.state.giftClaimedView = false;
    if (resetTimer) {
      this.state.sectionRemainingSec = SECTION_BUDGETS[1].sec;
      this.state.timerState = 'idle';
    }
    this.notify();
  }
}

export const store = new GameStore();
