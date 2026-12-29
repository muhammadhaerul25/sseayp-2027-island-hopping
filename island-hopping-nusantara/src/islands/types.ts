export type IslandId = 'sulawesi' | 'sumatra' | 'java' | 'kalimantan' | 'east-indonesia';
export type DishId = string;
export type StageId = 0 | 1 | 2 | 3;

export interface IngredientDef {
  id: string;
  name: string;
  role: string;
  ok: boolean;
  texKey: string;
  imgPath?: string;
}

export interface CookingPhaseDef {
  mode: 'pound' | 'stir' | 'slice' | 'knead' | 'drizzle' | 'bake' | 'steep' | 'finish';
  vessel: 'cobek' | 'mortar' | 'bowl' | 'wok' | 'pot' | 'plate' | 'mug' | 'pack' | 'mold' | 'board' | 'oven' | 'stone';
  tool: 'pestle' | 'spoon' | 'spatula' | 'whisk' | 'strainer' | 'ladle' | 'knife' | 'pin' | 'sieve';
  title: string;
  instruction: string;
  flames?: boolean;
  targetHeat?: number;
  heatTolerance?: number;
  targetLabel?: string;
  heatGuide?: string;
  midHeat?: number;
  midLabel?: string;
  midGuide?: string;
  garnishes?: Array<{ id: string; label: string; color: number }>;
  moldActionLabel?: string;
  moldFinishLabel?: string;
  /** Optional starting color that smoothly transforms into fillColor as cooking progresses 0% -> 100% */
  startFillColor?: number;
  /** Optional authentic culinary milestone labels shown at 0%, 50%, 85% transformation */
  stageCallouts?: [string, string, string];
  fillColor: number;
  particleColors: number[];
  callouts: string[];
  doneTitle: string;
  doneSub: string;
}

export interface DishCallout {
  id: string;
  label: string;
  desc: string;
  dot: { x: number; y: number };
  pill: { x: number; y: number; align: 'left' | 'right' };
}

export interface DishConfig {
  id: DishId;
  category: string;
  name: string;
  taste: string;
  motionType: 'steam' | 'crunch' | 'shimmer';
  rewardName: string;
  origin: string;
  pinLabel: string;
  dot: { x: number; y: number };
  labelOffset: { dx: number; dy: number };
  colorHex: string;
  colorNum: number;
  badgeClass: 'b-terra' | 'b-gold' | 'b-green';
  iconKey: string;
  iconPath: string;
  realPhotoPath?: string;
  story: string;
  themeLink: string;
  allergen: string;
  hasWarningAllergen: boolean;
  allergenShort: string;
  exchangeQ: string;
  callouts: DishCallout[];
  ingredients: IngredientDef[];
  stepsLabel: [string, string, string, string];
  step2: CookingPhaseDef;
  step3: CookingPhaseDef;
  step4: CookingPhaseDef;
  /** Keep ingredient chunks larger (0.76x) during Phase 3 frying (e.g. peanuts, kerupuk) */
  wholeKernelFry?: boolean;
  /** Draw bain-marie water-bath rim under tempering bowl in Phase 3 (e.g. Coklat Macoa) */
  bainMarieRim?: boolean;
}

export interface RegionalTrack {
  id: string;
  title: string;
  origin: string;
  instruments: string;
  src: string;
  motif: number[];
  tempoMs: number;
}

export interface IslandBioHotspot {
  id: string;
  kind: 'flora' | 'fauna';
  name: string;
  latinName: string;
  region: string;
  imagePath: string;
  texKey: string;
  mapPos: { x: number; y: number };
  fact: string;
}

export interface IslandHeritageConfig {
  wastraName: string;
  wastraOrigin: string;
  ribbonPath: string;
  watermarkPath: string;
  wastraFact: string;
  hotspots: IslandBioHotspot[];
}

export interface IslandConfig {
  id: IslandId;
  name: string;
  shortName: string;
  regionTag: string;
  status: 'live' | 'coming_soon';
  tagline: string;
  archipelagoPos: { x: number; y: number }; // 0..1 on Indonesia map
  accentHex: string;
  mapKey: string;
  mapPath: string;
  avatarBasePath: string; // e.g. 'assets/sulawesi/avatars'
  avatarKeyPrefix: string; // e.g. 'sulawesi' -> loads 'sulawesi-chef-guide', etc.
  hostName: string; // e.g. 'Suri', 'Ricky', 'Avillia', 'Haerul', 'Jesica'
  hostOrigin: string; // e.g. 'Bengkulu', 'Banten', 'Central Kalimantan', 'West Sulawesi', 'Papua'
  drawSulawesiProvinces?: boolean;
  defaultDishId: DishId;
  dishes: Record<DishId, DishConfig>;
  playlist: RegionalTrack[];
  heritage?: IslandHeritageConfig;
}

export interface ScoreBreakdown {
  dishId: DishId;
  totalScore: number;
  stars: 1 | 2 | 3;
  rank: 'S' | 'A' | 'B';
  mistakes: number;
  perfectHits: number;
  heatAccuracyPct: number;
}
