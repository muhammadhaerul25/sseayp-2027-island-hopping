import { ISLANDS, LIVE_ISLANDS } from '../islands';
import { DishConfig, DishId, IslandConfig, IslandId, ScoreBreakdown, StageId } from '../islands/types';

export const SECTION_BUDGETS: Record<StageId, { sec: number; label: string; tip: string }> = {
  0: { sec: 180, label: 'Nusantara', tip: 'Choose an Indonesian island to explore.' },
  1: { sec: 180, label: 'Explore', tip: 'Explore origins & pick a signature dish.' },
  2: { sec: 360, label: 'Kitchen', tip: 'Cook together in the interactive Warung kitchen.' },
  3: { sec: 180, label: 'Tasting', tip: 'Taste what you cooked & chat on the exchange prompt.' }
};

export interface AppState {
  currentIslandId: IslandId;
  currentStage: StageId;
  hasStarted: boolean;
  selectedDishId: DishId | null;
  isMapZoomed: boolean;
  claimedRewards: Set<DishId>;
  completedByIsland: Record<IslandId, Set<DishId>>;
  scoresByDish: Partial<Record<DishId, ScoreBreakdown>>;
  giftClaimedView: boolean;
  sectionRemainingSec: number;
  timerState: 'idle' | 'running' | 'ended';
}

type Listener = (state: AppState) => void;

const PASSPORT_STORAGE_KEY = 'garuda50_nusantara_passport_v1';

class GameStore {
  public state: AppState = {
    currentIslandId: 'sulawesi',
    currentStage: 0,
    hasStarted: false,
    selectedDishId: null,
    isMapZoomed: false,
    claimedRewards: new Set<DishId>(),
    completedByIsland: {
      sumatra: new Set<DishId>(),
      java: new Set<DishId>(),
      kalimantan: new Set<DishId>(),
      sulawesi: new Set<DishId>(),
      'east-indonesia': new Set<DishId>()
    },
    scoresByDish: {},
    giftClaimedView: false,
    sectionRemainingSec: SECTION_BUDGETS[1].sec,
    timerState: 'idle'
  };

  private listeners = new Set<Listener>();

  constructor() {
    this.loadPassportFromStorage();
  }

  private loadPassportFromStorage(): void {
    try {
      const raw = window.localStorage?.getItem(PASSPORT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        completedByIsland?: Partial<Record<IslandId, DishId[]>>;
        scoresByDish?: Partial<Record<DishId, ScoreBreakdown>>;
      };
      if (parsed.completedByIsland) {
        (Object.keys(this.state.completedByIsland) as IslandId[]).forEach((id) => {
          const arr = parsed.completedByIsland?.[id];
          if (Array.isArray(arr)) {
            const validDishes = ISLANDS[id]?.dishes || {};
            this.state.completedByIsland[id] = new Set(arr.filter((d) => Boolean(validDishes[d])));
          }
        });
      }
      if (parsed.scoresByDish && typeof parsed.scoresByDish === 'object') {
        this.state.scoresByDish = { ...parsed.scoresByDish };
      }
    } catch {
      // Ignore storage access errors in restricted modes
    }
  }

  private savePassportToStorage(): void {
    try {
      const completedSerialized: Record<IslandId, DishId[]> = {
        sumatra: [...this.state.completedByIsland.sumatra],
        java: [...this.state.completedByIsland.java],
        kalimantan: [...this.state.completedByIsland.kalimantan],
        sulawesi: [...this.state.completedByIsland.sulawesi],
        'east-indonesia': [...this.state.completedByIsland['east-indonesia']]
      };
      window.localStorage?.setItem(
        PASSPORT_STORAGE_KEY,
        JSON.stringify({
          completedByIsland: completedSerialized,
          scoresByDish: this.state.scoresByDish
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }

  public subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public notify(): void {
    this.listeners.forEach((fn) => fn(this.state));
  }

  public getIsland(): IslandConfig {
    return ISLANDS[this.state.currentIslandId] || ISLANDS.sulawesi;
  }

  public getDishes(): Record<DishId, DishConfig> {
    return this.getIsland().dishes;
  }

  public getDish(): DishConfig {
    const island = this.getIsland();
    if (this.state.selectedDishId && island.dishes[this.state.selectedDishId]) {
      return island.dishes[this.state.selectedDishId];
    }
    return island.dishes[island.defaultDishId];
  }

  public getPassportStats(): { mastered: number; total: number; liveIslands: number } {
    let mastered = 0;
    let total = 0;
    LIVE_ISLANDS.forEach((isl) => {
      total += Object.keys(isl.dishes).length;
      mastered += this.state.completedByIsland[isl.id]?.size || 0;
    });
    return { mastered, total, liveIslands: LIVE_ISLANDS.length };
  }

  public selectIsland(id: IslandId): void {
    const target = ISLANDS[id];
    if (!target || target.status !== 'live') return;
    this.state.currentIslandId = id;
    // Restore any previously cooked dishes for this island during the same booth session
    this.state.claimedRewards = new Set(this.state.completedByIsland[id] || []);
    this.state.hasStarted = false;
    this.state.selectedDishId = null;
    this.state.isMapZoomed = false;
    this.state.giftClaimedView = false;
    this.state.sectionRemainingSec = SECTION_BUDGETS[1].sec;
    this.state.timerState = 'idle';
    this.notify();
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
    this.state.completedByIsland[this.state.currentIslandId]?.add(score.dishId);
    const prev = this.state.scoresByDish[score.dishId];
    if (!prev || score.totalScore >= prev.totalScore) {
      this.state.scoresByDish[score.dishId] = score;
    }
    this.savePassportToStorage();
    this.notify();
  }

  public resetSession(resetTimer: boolean): void {
    this.state.claimedRewards.clear();
    this.state.completedByIsland[this.state.currentIslandId]?.clear();
    this.state.hasStarted = false;
    this.state.selectedDishId = null;
    this.state.isMapZoomed = false;
    this.state.giftClaimedView = false;
    if (resetTimer) {
      this.state.sectionRemainingSec = SECTION_BUDGETS[1].sec;
      this.state.timerState = 'idle';
    }
    this.savePassportToStorage();
    this.notify();
  }

  public resetAllPassport(): void {
    this.state.claimedRewards.clear();
    (Object.keys(this.state.completedByIsland) as IslandId[]).forEach((id) => {
      this.state.completedByIsland[id].clear();
    });
    this.state.scoresByDish = {};
    this.state.hasStarted = false;
    this.state.selectedDishId = null;
    this.state.isMapZoomed = false;
    this.state.giftClaimedView = false;
    this.state.sectionRemainingSec = SECTION_BUDGETS[1].sec;
    this.state.timerState = 'idle';
    this.savePassportToStorage();
    this.notify();
  }
}

export const store = new GameStore();
