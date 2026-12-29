import Phaser from 'phaser';
import { CookingPhaseDef, DishConfig, IngredientDef, IslandId, ScoreBreakdown } from '../islands/types';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { uiIcon } from '../ui/icons';

interface RegionalKitchenTheme {
  kitchenLabel: string;
  bgTint: number;
  ambientTint: number;
  ambientAlpha: number;
  crateOuter: number;
  crateBorder: number;
  crateInner: number;
  crateTrim: number;
  accentHex: string;
  accentNum: number;
  headerBg: number;
}

const REGIONAL_KITCHEN_THEMES: Record<IslandId, RegionalKitchenTheme> = {
  sumatra: {
    kitchenLabel: 'DAPUR MINANGKABAU • SUMATRA',
    bgTint: 0xffeadc,
    ambientTint: 0xb8522e,
    ambientAlpha: 0.08,
    crateOuter: 0x6b281c,
    crateBorder: 0x42140c,
    crateInner: 0xb86e48,
    crateTrim: 0xd9a441,
    accentHex: '#9E2A2B',
    accentNum: 0x9e2a2b,
    headerBg: 0xfff8f2
  },
  java: {
    kitchenLabel: 'PAWON NUSANTARA • JAWA',
    bgTint: 0xfff4d6,
    ambientTint: 0xc98a28,
    ambientAlpha: 0.07,
    crateOuter: 0x8a5a20,
    crateBorder: 0x57360f,
    crateInner: 0xd19c58,
    crateTrim: 0xc98a28,
    accentHex: '#9C6812',
    accentNum: 0x9c6812,
    headerBg: 0xfffbf0
  },
  kalimantan: {
    kitchenLabel: 'DAPUR BORNEO • KALIMANTAN',
    bgTint: 0xeaf7ef,
    ambientTint: 0x175743,
    ambientAlpha: 0.08,
    crateOuter: 0x1e4d3b,
    crateBorder: 0x102e22,
    crateInner: 0x5c8c75,
    crateTrim: 0xd99b38,
    accentHex: '#175743',
    accentNum: 0x175743,
    headerBg: 0xf4fbf7
  },
  sulawesi: {
    kitchenLabel: 'DAPUR MARITIM • SULAWESI',
    bgTint: 0xebf4fc,
    ambientTint: 0x123b5d,
    ambientAlpha: 0.07,
    crateOuter: 0x163d5c,
    crateBorder: 0x0b2338,
    crateInner: 0x5a84a6,
    crateTrim: 0xd9a441,
    accentHex: '#123B5D',
    accentNum: 0x123b5d,
    headerBg: 0xf5f9fd
  },
  'east-indonesia': {
    kitchenLabel: 'DAPUR TIMUR • NTT • MALUKU • PAPUA',
    bgTint: 0xfbeee6,
    ambientTint: 0x7a2e58,
    ambientAlpha: 0.08,
    crateOuter: 0x5c2747,
    crateBorder: 0x38132a,
    crateInner: 0x996180,
    crateTrim: 0xe09f3e,
    accentHex: '#7A2E58',
    accentNum: 0x7a2e58,
    headerBg: 0xfdf7fa
  }
};

function lerpHexColor(fromHex: number, toHex: number, t: number): number {
  const c = Phaser.Math.Clamp(t, 0, 1);
  const r1 = (fromHex >> 16) & 0xff;
  const g1 = (fromHex >> 8) & 0xff;
  const b1 = fromHex & 0xff;
  const r2 = (toHex >> 16) & 0xff;
  const g2 = (toHex >> 8) & 0xff;
  const b2 = toHex & 0xff;
  const r = Math.round(r1 + (r2 - r1) * c);
  const g = Math.round(g1 + (g2 - g1) * c);
  const b = Math.round(b1 + (b2 - b1) * c);
  return (r << 16) | (g << 8) | b;
}

interface PourSpec {
  kind: 'powder' | 'liquid' | 'drizzle' | 'egg' | 'crystals' | 'kernels' | 'chunks';
  streamColor: number;
  particles: number[];
  dissolves?: boolean;
  tintLiquid?: number;
}

/** Ingredients whose shelf icon sits inside a small bowl, jar, or basket — they tip & pour loose contents into the big vessel! */
const CONTAINER_POUR_SPECS: Record<string, PourSpec> = {
  'ing-flour': { kind: 'powder', streamColor: 0xfffaf0, particles: [0xffffff, 0xf6eedf, 0xede2cc], dissolves: true },
  'ing-sago': { kind: 'powder', streamColor: 0xf7f1e1, particles: [0xfffdf7, 0xf2e7ce, 0xe8d9b8], dissolves: true },
  'ing-fishbone': { kind: 'chunks', streamColor: 0xf2dfc8, particles: [0xf2dfc8, 0xe3ccb0, 0xfffdf7], dissolves: true },
  'ing-eggwater': { kind: 'egg', streamColor: 0xf8c33c, particles: [0xffd24c, 0xfff5d6, 0xf5a623], dissolves: true, tintLiquid: 0xf7e3a3 },
  'ing-coconutmilk': { kind: 'liquid', streamColor: 0xfffdf7, particles: [0xffffff, 0xf7f2e8, 0xede5d5], dissolves: true, tintLiquid: 0xfaf5e8 },
  'ing-sugar': { kind: 'crystals', streamColor: 0xf3e4c2, particles: [0xfffdf7, 0xf3dfb2, 0xe3c380], dissolves: true },
  'ing-seasalt': { kind: 'crystals', streamColor: 0xffffff, particles: [0xffffff, 0xeaf4fa, 0xdce8f0], dissolves: true },
  'ing-honey': { kind: 'drizzle', streamColor: 0xd98a12, particles: [0xf7c957, 0xd98a12, 0xb86b08], dissolves: true, tintLiquid: 0xe6a632 },
  'ing-corn': { kind: 'kernels', streamColor: 0xf5c83b, particles: [0xf7d24c, 0xe5a81c, 0xfff0a6], dissolves: false },
  'ing-peanuts': { kind: 'kernels', streamColor: 0xd99b43, particles: [0xd99b43, 0xb87624, 0xf0c97a], dissolves: false },
  'ing-crab': { kind: 'chunks', streamColor: 0xe85a34, particles: [0xfff6eb, 0xe85a34, 0xf5c8a8], dissolves: false },
  'ing-tunafloss': { kind: 'chunks', streamColor: 0xb86228, particles: [0xc9732e, 0x994a18, 0xe6a149], dissolves: false },
  'ing-baksopaste': { kind: 'chunks', streamColor: 0xc29e7a, particles: [0xc29e7a, 0xd9a86c, 0xfff5df], dissolves: false }
};

interface PantryTile {
  ing: IngredientDef;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  homeX: number;
  homeY: number;
  picked: boolean;
}

interface KitchenResumeState {
  cookStep: 1 | 2 | 3 | 4;
  phaseProgress: number;
  pickedIds: string[];
  shuffledIds?: string[];
  mistakes: number;
  combo: number;
  perfectHits: number;
  arcadeScore: number;
  heatFramesTotal: number;
  heatFramesInZone: number;
  currentHeat: number;
  targetHeatSetting: number;
  stoveOn: boolean;
  dishFinished: boolean;
}

export class KitchenScene extends Phaser.Scene {
  private dish!: DishConfig;
  private shuffledIngredients: IngredientDef[] = [];
  private cookStep: 1 | 2 | 3 | 4 = 1;
  private phaseProgress = 0;
  private pickedIds = new Set<string>();
  private mistakes = 0;
  private combo = 0;
  private perfectHits = 0;
  private arcadeScore = 0;
  private heatFramesTotal = 0;
  private heatFramesInZone = 0;
  private transitioning = false;
  private dishFinished = false;
  private resumeData?: KitchenResumeState;
  private resizeTimer?: number;
  private lastSize = { w: 0, h: 0 };
  private baseWorkbenchX = 840;
  private isNarrowLayout = false;

  // Interactive containers
  private workbenchCenter = { x: 840, y: 315 };
  private vesselContainer!: Phaser.GameObjects.Container;
  private stoveSprite!: Phaser.GameObjects.Image;
  private stoveKnobRing!: Phaser.GameObjects.Arc;
  private stoveKnobHotspot!: Phaser.GameObjects.Zone;
  private vesselGfx!: Phaser.GameObjects.Graphics;
  private vesselSprite!: Phaser.GameObjects.Image;
  private liquidGfx!: Phaser.GameObjects.Graphics;
  private swirlGfx!: Phaser.GameObjects.Graphics;
  private contentsLayer!: Phaser.GameObjects.Container;
  private toolContainer!: Phaser.GameObjects.Container;
  private flamesLayer!: Phaser.GameObjects.Container;
  private flameHalo!: Phaser.GameObjects.Image;
  private flameJets: { outer: Phaser.GameObjects.Triangle; inner: Phaser.GameObjects.Triangle; phase: number }[] = [];
  private swirlGuideRing!: Phaser.GameObjects.Container;
  private dropMagnetRing!: Phaser.GameObjects.Arc;
  private isHoveringDropZone = false;

  // Mini-game specific state
  private pantryTiles: PantryTile[] = [];
  private stepTabs: { bg: Phaser.GameObjects.Graphics; txt: Phaser.GameObjects.Text }[] = [];
  private phaseTitleText!: Phaser.GameObjects.Text;
  private phaseSubText!: Phaser.GameObjects.Text;
  private progressFillRect!: Phaser.GameObjects.Rectangle;
  private progressLabel!: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;
  private chefSprite!: Phaser.GameObjects.Image;
  private chefDialogTxt!: Phaser.GameObjects.Text;
  private lastChefMood = 'chef-guide';

  // Rhythm Ring (pound)
  private rhythmGroup!: Phaser.GameObjects.Container;
  private rhythmRing!: Phaser.GameObjects.Arc;
  private rhythmScale = 1.8;

  // Angular Stir + Stove Heat Control
  private isDraggingArena = false;
  private lastPointerAngle: number | null = null;
  private stirAccum = 0;
  private toolOrbitAngle = 0;
  private swirlRotation = 0;
  private sizzleCooldown = 0;
  private stoveOn = false;
  private targetHeatSetting = 32;

  // Interactive Chocolate Mold Cavities (Coklat Macoa Phase 4)
  private moldGroup!: Phaser.GameObjects.Container;
  private moldCellsFilled: boolean[] = Array(6).fill(false);
  private moldCellVisuals: Array<{
    cx: number;
    cy: number;
    ring: Phaser.GameObjects.Rectangle;
    choco: Phaser.GameObjects.Graphics;
    gloss: Phaser.GameObjects.Graphics;
    slotIdx: number;
  }> = [];
  private currentHeat = 18;
  private heatGaugeGroup!: Phaser.GameObjects.Container;
  private heatNeedle!: Phaser.GameObjects.Rectangle;
  private heatZoneRect!: Phaser.GameObjects.Rectangle;
  private heatStatusTxt!: Phaser.GameObjects.Text;
  private heatNumTxt!: Phaser.GameObjects.Text;

  // Hold-to-Pour / Swipe / Multi-Stage Finish Mechanics
  private isHoldingPour = false;
  private pourLevel = 0;
  private pourCompletedStage = false;
  private heatMidAnnounced = false;
  private poundTargetIdx = 0;
  private poundReticle!: Phaser.GameObjects.Arc;
  private garnishGroup!: Phaser.GameObjects.Container;
  private garnishesPlaced: boolean[] = [false, false, false];
  private garnishVisuals: Array<{ cx: number; cy: number; chip: Phaser.GameObjects.Container; idx: number }> = [];
  private moldPolishSweeps = 0;
  private lastSwipeDir: -1 | 1 | 0 = 0;
  private packDrainCount = 0;
  private isMovingVessel = false;
  private vesselDragStart = { x: 0, y: 0 };
  private vesselMovedDist = 0;
  private pourGroup!: Phaser.GameObjects.Container;
  private pourFillRect!: Phaser.GameObjects.Rectangle;
  private pourStatusTxt!: Phaser.GameObjects.Text;
  private pourCueTxt!: Phaser.GameObjects.Text;
  private pourStreamGfx!: Phaser.GameObjects.Graphics;
  private pourPlatingImg?: Phaser.GameObjects.Image;
  private lastSwipeX: number | null = null;
  private swipeAccum = 0;
  private finishHero?: Phaser.GameObjects.Image;

  // Regional Kitchen Mechanics Layer (slice, knead, drizzle, bake, steep)
  private mechanicLayer!: Phaser.GameObjects.Container;
  private sliceCount = 0;
  private sliceLogGfx?: Phaser.GameObjects.Graphics;
  private sliceGuideLine?: Phaser.GameObjects.Graphics;
  private sliceGuideX = -46;
  private sliceGuideDir = 1;
  private sliceStackLayer?: Phaser.GameObjects.Container;
  private sliceSwipeStartY: number | null = null;

  private kneadStrokes = 0;
  private doughContainer?: Phaser.GameObjects.Container;
  private doughGfx?: Phaser.GameObjects.Graphics;
  private lastKneadDir: -1 | 1 | 0 = 0;

  private drizzleGfx?: Phaser.GameObjects.Graphics;
  private drizzleLastPt: { x: number; y: number } | null = null;
  private drizzleDist = 0;
  private drizzleStrokes = 0;

  private bakeCookies: Array<{ body: Phaser.GameObjects.Arc; edge: Phaser.GameObjects.Arc; cx: number; cy: number }> = [];
  private bakeProgressFloat = 0;
  private bakeRotations = 0;

  private steepBubbles: Array<{ node: Phaser.GameObjects.Container; vx: number; vy: number; life: number }> = [];
  private steepSpawnTimer = 0;
  private steepPops = 0;
  private lastStageMilestone = 0;

  // Particle emitters
  private spiceEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private bubbleEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private lastHudKey = '';

  // Ceremony overlay inside Phaser
  private ceremonyLayer!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'KitchenScene' });
  }

  public init(data?: KitchenResumeState): void {
    this.resumeData = data && data.cookStep ? data : undefined;
  }

  public create(): void {
    this.dish = store.getDish();
    this.cookStep = this.resumeData?.cookStep ?? 1;
    this.phaseProgress = this.resumeData?.phaseProgress ?? 0;
    this.pickedIds = new Set(this.resumeData?.pickedIds ?? []);
    this.mistakes = this.resumeData?.mistakes ?? 0;
    this.combo = this.resumeData?.combo ?? 0;
    this.perfectHits = this.resumeData?.perfectHits ?? 0;
    this.arcadeScore = this.resumeData?.arcadeScore ?? 0;
    this.heatFramesTotal = this.resumeData?.heatFramesTotal ?? 0;
    this.heatFramesInZone = this.resumeData?.heatFramesInZone ?? 0;
    this.transitioning = false;
    this.dishFinished = this.resumeData?.dishFinished ?? false;
    this.stoveOn = this.resumeData?.stoveOn ?? false;
    this.targetHeatSetting = this.resumeData?.targetHeatSetting ?? 32;
    this.currentHeat = this.resumeData?.currentHeat ?? 18;
    this.lastHudKey = '';
    this.finishHero = undefined;
    this.pantryTiles = [];

    // Randomize pantry shelf tile order per session (preserving order on resize)
    if (this.resumeData?.shuffledIds?.length === this.dish.ingredients.length) {
      const byId = new Map(this.dish.ingredients.map((i) => [i.id, i]));
      this.shuffledIngredients = this.resumeData.shuffledIds
        .map((id) => byId.get(id))
        .filter((i): i is IngredientDef => Boolean(i));
    } else {
      const arr = [...this.dish.ingredients];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      this.shuffledIngredients = arr;
    }

    const { width, height } = this.scale;
    this.lastSize = { w: width, h: height };
    this.isNarrowLayout = width < 860;
    this.baseWorkbenchX = this.isNarrowLayout ? width * 0.5 : width * 0.728;
    this.workbenchCenter = this.isNarrowLayout
      ? { x: width * 0.5, y: height * 0.58 }
      : { x: this.baseWorkbenchX, y: height * 0.50 };

    this.drawWorkbenchPanels(width, height, this.isNarrowLayout);
    this.createParticles();
    this.buildWorkbenchCenter();
    this.buildMiniGameWidgets();
    this.buildPantryShelf(width, height, this.isNarrowLayout);
    this.setupInputs();

    this.ceremonyLayer = this.add.container(0, 0).setDepth(50);

    // Restore already-picked ingredient chips if resuming from resize
    if (this.pickedIds.size > 0) {
      this.dish.ingredients.forEach((ing) => {
        if (this.pickedIds.has(ing.id)) this.addIngredientChipToVessel(ing);
      });
    }

    if (this.dishFinished) {
      this.enterPhase(this.cookStep, true);
      this.finishDishVisualOnly();
    } else {
      this.enterPhase(this.cookStep, true);
    }
    this.renderDomHud(true);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (Math.abs(gameSize.width - this.lastSize.w) < 6 && Math.abs(gameSize.height - this.lastSize.h) < 6) return;
      if (this.resizeTimer) window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        if (!this.scene.isActive('KitchenScene')) return;
        const snapshot: KitchenResumeState = {
          cookStep: this.cookStep,
          phaseProgress: this.phaseProgress,
          pickedIds: [...this.pickedIds],
          shuffledIds: this.shuffledIngredients.map((i) => i.id),
          mistakes: this.mistakes,
          combo: this.combo,
          perfectHits: this.perfectHits,
          arcadeScore: this.arcadeScore,
          heatFramesTotal: this.heatFramesTotal,
          heatFramesInZone: this.heatFramesInZone,
          currentHeat: this.currentHeat,
          targetHeatSetting: this.targetHeatSetting,
          stoveOn: this.stoveOn,
          dishFinished: this.dishFinished
        };
        this.scene.restart(snapshot);
      }, 90);
    };
    this.scale.on('resize', onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      if (this.resizeTimer) window.clearTimeout(this.resizeTimer);
    });
  }

  private drawWorkbenchPanels(width: number, height: number, isNarrow: boolean): void {
    const island = store.getIsland();
    const theme = REGIONAL_KITCHEN_THEMES[island.id] || REGIONAL_KITCHEN_THEMES.sulawesi;

    // Full-bleed illustrated kitchen backdrop with subtle regional lighting nuance
    const bgImg = this.add.image(width / 2, height / 2, 'kitchen-bg').setDepth(0);
    const coverScale = Math.max(width / (bgImg.width || 1280), height / (bgImg.height || 720));
    bgImg.setScale(coverScale);
    bgImg.setTint(theme.bgTint);

    // Subtle regional atmospheric warmth wash so every island's dapur has its own distinct mood
    this.add.rectangle(width / 2, height / 2, width, height, theme.ambientTint, theme.ambientAlpha).setDepth(1);

    const g = this.add.graphics().setDepth(2);
    if (!isNarrow) {
      const leftX = 20;
      const leftW = width * 0.44;
      const crateTop = 166;
      const crateH = height - crateTop - 52;

      // Expressive Chef Host + Order Speech Bubble on top-left tiled wall (above spice crate)
      const bubbleX = leftX + 114;
      const bubbleW = leftW - 114;
      g.fillStyle(0x2a1a0e, 0.14);
      g.fillRoundedRect(bubbleX + 3, 62, bubbleW, 92, 16);
      g.fillStyle(theme.headerBg, 0.97);
      g.lineStyle(2, theme.accentNum, 1);
      g.fillRoundedRect(bubbleX, 58, bubbleW, 92, 16);
      g.strokeRoundedRect(bubbleX, 58, bubbleW, 92, 16);
      // Bubble pointer tail toward Chef
      g.fillTriangle(bubbleX + 2, 98, bubbleX - 12, 108, bubbleX + 2, 118);

      const chefHostName = island.hostName;
      this.add
        .text(bubbleX + 14, 67, `${theme.kitchenLabel} • CHEF ${chefHostName.toUpperCase()}`, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '9.5px',
          fontStyle: 'bold',
          color: theme.accentHex
        })
        .setResolution(2)
        .setDepth(5);

      this.chefDialogTxt = this.add
        .text(bubbleX + 14, 85, `Hi, I’m ${chefHostName}! Welcome to the ${island.name} Kitchen!`, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '11.6px',
          fontStyle: 'bold',
          color: '#3B2518',
          wordWrap: { width: bubbleW - 26 }
        })
        .setResolution(2)
        .setDepth(5);

      this.chefSprite = this.add.image(leftX + 54, 104, `${island.avatarKeyPrefix}-chef-guide`).setDepth(4);
      this.chefSprite.setScale(106 / (this.chefSprite.height || 240));
      this.lastChefMood = 'chef-guide';

      // Crisp Character Nameplate Pill under Chef Avatar
      const tagW = Math.max(66, chefHostName.length * 7.4 + 22);
      const tagBg = this.add.graphics().setDepth(6);
      tagBg.fillStyle(theme.accentNum, 0.96);
      tagBg.lineStyle(1.5, theme.crateTrim, 1);
      tagBg.fillRoundedRect(leftX + 54 - tagW / 2, 146, tagW, 19, 9.5);
      tagBg.strokeRoundedRect(leftX + 54 - tagW / 2, 146, tagW, 19, 9.5);
      this.add
        .text(leftX + 54, 155.5, chefHostName, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#FFFDF7'
        })
        .setResolution(2)
        .setOrigin(0.5)
        .setDepth(7);

      // Continuous subtle idle breathing / sway so the Chef feels alive
      this.tweens.add({
        targets: this.chefSprite,
        y: { from: 104, to: 101 },
        angle: { from: -1.4, to: 1.4 },
        duration: 1450,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      // Make Chef clickable for playful poses & live cooking encouragement!
      this.chefSprite.setInteractive({ useHandCursor: true });
      this.chefSprite.on('pointerdown', () => {
        sfx.avatarCheer();
        const moods = ['chef-happy', 'chef-cook', 'chef-guide', 'chef-oops'] as const;
        type Mood = (typeof moods)[number];
        const curIdx = moods.indexOf(this.lastChefMood as Mood);
        const nextMood: Mood = moods[(curIdx + 1) % moods.length];
        const tips: Record<Mood, string> = {
          'chef-happy': `Keep it up! You’re on track for a 3-star ${this.dish.name}!`,
          'chef-cook': `Cook with heart to bring out those authentic ${island.name} spices!`,
          'chef-guide': `Follow the step bar on the top right to finish ${this.dish.name}.`,
          'chef-oops': 'Careful not to overcook or spill—timing is everything!'
        };
        this.setChefReaction(nextMood, tips[nextMood]);
      });

      // Left Countertop: Regional Woodwork Compartmented Spice Tray ("Kotak Bumbu Daerah")
      g.fillStyle(0x2a180d, 0.22);
      g.fillRoundedRect(leftX + 4, crateTop + 6, leftW, crateH, 18);
      g.fillStyle(theme.crateOuter, 1);
      g.lineStyle(2.5, theme.crateBorder, 1);
      g.fillRoundedRect(leftX, crateTop, leftW, crateH, 18);
      g.strokeRoundedRect(leftX, crateTop, leftW, crateH, 18);
      // Subtle gold accent hairline along top lip of spice box
      g.lineStyle(1.5, theme.crateTrim, 0.75);
      g.lineBetween(leftX + 18, crateTop + 3, leftX + leftW - 18, crateTop + 3);
      // Inner recessed wooden tray floor
      g.fillStyle(theme.crateInner, 0.92);
      g.lineStyle(1.5, theme.crateBorder, 1);
      g.fillRoundedRect(leftX + 10, crateTop + 10, leftW - 20, crateH - 42, 12);
      g.strokeRoundedRect(leftX + 10, crateTop + 10, leftW - 20, crateH - 42, 12);

      // Right Countertop: Clean frosted header banner with regional accent strip
      const rx = width * 0.475;
      const rw = width * 0.505;
      g.fillStyle(0x2a180d, 0.14);
      g.fillRoundedRect(rx + 2, 60, rw, 108, 16);
      g.fillStyle(theme.headerBg, 0.94);
      g.lineStyle(2, theme.crateTrim, 1);
      g.fillRoundedRect(rx, 56, rw, 108, 16);
      g.strokeRoundedRect(rx, 56, rw, 108, 16);
      g.fillStyle(theme.accentNum, 0.92);
      g.fillRoundedRect(rx + 14, 56, rw - 28, 4, 2);
    } else {
      g.fillStyle(0xfffaf0, 0.92);
      g.lineStyle(2, 0xc89b6e, 1);
      g.fillRoundedRect(12, 48, width - 24, 108, 14);
      g.strokeRoundedRect(12, 48, width - 24, 108, 14);

      this.chefSprite = this.add.image(44, 108, `${store.getIsland().avatarKeyPrefix}-chef-guide`).setDepth(4).setVisible(false);
      this.chefDialogTxt = this.add.text(0, 0, '').setVisible(false);
    }

    // 4-step kitchen bar above workbench
    this.stepTabs = [];
    const barX = isNarrow ? 20 : width * 0.495;
    const barW = isNarrow ? width - 40 : width * 0.465;
    const tabW = (barW - 18) / 4;
    this.dish.stepsLabel.forEach((lbl, idx) => {
      const tx = barX + idx * (tabW + 6) + tabW / 2;
      const ty = isNarrow ? 70 : 80;
      const bg = this.add.graphics().setDepth(4);
      const txt = this.add
        .text(tx, ty, `${idx + 1}. ${lbl}`, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: isNarrow ? '8.5px' : '10.5px',
          fontStyle: 'bold',
          color: '#5F5044',
          align: 'center',
          wordWrap: isNarrow ? { width: tabW - 4 } : undefined
        })
        .setResolution(2)
        .setOrigin(0.5)
        .setDepth(5);
      this.stepTabs.push({ bg, txt });
    });

    this.phaseTitleText = this.add
      .text(this.workbenchCenter.x, isNarrow ? 104 : 116, '', {
        fontFamily: 'Playfair Display, serif',
        fontSize: isNarrow ? '17px' : '20.5px',
        fontStyle: 'bold',
        color: '#4B2E1E'
      })
      .setResolution(2)
      .setOrigin(0.5)
      .setDepth(5);

    this.phaseSubText = this.add
      .text(this.workbenchCenter.x, isNarrow ? 132 : 142, '', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: isNarrow ? '10.5px' : '11.5px',
        fontStyle: 'bold',
        color: '#B8522E',
        align: 'center',
        wordWrap: { width: isNarrow ? width - 44 : width * 0.45 }
      })
      .setResolution(2)
      .setOrigin(0.5)
      .setDepth(5);

    // Wood-framed progress meter pill on lower right counter
    const meterW = Math.min(340, isNarrow ? width - 76 : width * 0.35);
    const meterY = isNarrow ? height - 110 : height - 100;
    const meterCard = this.add.graphics().setDepth(3);
    meterCard.fillStyle(0xfffaf0, 0.92);
    meterCard.lineStyle(1.5, 0xc89b6e, 1);
    meterCard.fillRoundedRect(this.workbenchCenter.x - meterW / 2 - 14, meterY - 16, meterW + 28, 46, 14);
    meterCard.strokeRoundedRect(this.workbenchCenter.x - meterW / 2 - 14, meterY - 16, meterW + 28, 46, 14);

    const meterBg = this.add.graphics().setDepth(4);
    meterBg.fillStyle(0xdfd0b2, 1);
    meterBg.lineStyle(1.5, 0xb89c70, 1);
    meterBg.fillRoundedRect(this.workbenchCenter.x - meterW / 2, meterY - 7, meterW, 14, 7);
    meterBg.strokeRoundedRect(this.workbenchCenter.x - meterW / 2, meterY - 7, meterW, 14, 7);

    this.progressFillRect = this.add
      .rectangle(this.workbenchCenter.x - meterW / 2 + 2, meterY, 0, 10, 0x123b5d)
      .setOrigin(0, 0.5)
      .setDepth(5);
    this.progressFillRect.setData('maxW', meterW - 4);

    this.progressLabel = this.add
      .text(this.workbenchCenter.x, meterY + 17, '0%', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#123B5D'
      })
      .setOrigin(0.5)
      .setDepth(5);

    // Feedback toast bar inside bottom lip of the teakwood spice crate (parchment pill backdrop for crisp legibility)
    const toastX = isNarrow ? width * 0.5 : 20 + (width * 0.44) / 2;
    const toastY = height - 70;
    const toastPillW = isNarrow ? width - 48 : width * 0.44 - 28;
    const toastPill = this.add.graphics().setDepth(4);
    toastPill.fillStyle(0xfffaf0, 0.95);
    toastPill.lineStyle(1.5, 0xc89b6e, 1);
    toastPill.fillRoundedRect(toastX - toastPillW / 2, toastY - 12, toastPillW, 24, 12);
    toastPill.strokeRoundedRect(toastX - toastPillW / 2, toastY - 12, toastPillW, 24, 12);

    this.toastText = this.add
      .text(toastX, toastY, '', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#0F3D2E',
        align: 'center',
        wordWrap: { width: toastPillW - 20 }
      })
      .setResolution(2)
      .setOrigin(0.5)
      .setDepth(5);
  }

  private setChefReaction(
    mood: 'chef-guide' | 'chef-happy' | 'chef-cook' | 'chef-oops',
    dialogue: string
  ): void {
    if (this.chefDialogTxt && this.chefDialogTxt.visible) {
      this.chefDialogTxt.setText(dialogue);
    }
    if (!this.chefSprite || !this.chefSprite.visible) return;
    if (mood !== this.lastChefMood) {
      this.lastChefMood = mood;
      this.chefSprite.setTexture(`${store.getIsland().avatarKeyPrefix}-${mood}`);
      const baseScale = 112 / (this.chefSprite.height || 240);
      this.tweens.killTweensOf(this.chefSprite);
      this.chefSprite.setScale(baseScale);
      this.tweens.add({
        targets: this.chefSprite,
        scaleX: { from: baseScale * 1.14, to: baseScale },
        scaleY: { from: baseScale * 0.9, to: baseScale },
        duration: 240,
        ease: 'Back.easeOut'
      });
    }
  }

  private addArcadeScore(pts: number, label = ''): void {
    if (pts <= 0) return;
    this.arcadeScore += pts;
    const tx = this.workbenchCenter.x + (Math.random() - 0.5) * 44;
    const ty = this.workbenchCenter.y - 98;
    const pop = this.add
      .text(tx, ty, label ? `+${pts} ${label}` : `+${pts} pts`, {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#F7C957',
        stroke: '#4B2E1E',
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(45);
    this.tweens.add({
      targets: pop,
      y: ty - 28,
      alpha: 0,
      scale: 1.15,
      duration: 680,
      ease: 'Cubic.easeOut',
      onComplete: () => pop.destroy()
    });
    const scoreBadge = document.getElementById('hudScoreVal');
    if (scoreBadge) {
      scoreBadge.textContent = `⭐ ${this.arcadeScore.toLocaleString()} pts`;
    }
  }

  private createParticles(): void {
    this.spiceEmitter = this.add.particles(0, 0, 'tex-particle', {
      speed: { min: 70, max: 210 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 520,
      gravityY: 220,
      emitting: false
    });
    this.spiceEmitter.setDepth(30);

    this.steamEmitter = this.add.particles(this.workbenchCenter.x, this.workbenchCenter.y - 40, 'tex-steam', {
      x: { min: -52, max: 52 },
      y: { min: -10, max: 10 },
      speedY: { min: -62, max: -28 },
      speedX: { min: -14, max: 14 },
      scale: { start: 0.45, end: 1.2 },
      alpha: { start: 0.48, end: 0 },
      lifespan: 1350,
      frequency: 170,
      emitting: false
    });
    this.steamEmitter.setDepth(25);

    this.bubbleEmitter = this.add.particles(this.workbenchCenter.x, this.workbenchCenter.y - 14, 'tex-bubble', {
      x: { min: -44, max: 44 },
      y: { min: -8, max: 8 },
      speedY: { min: -26, max: -10 },
      scale: { start: 0.25, end: 0.72 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 680,
      frequency: 190,
      emitting: false
    });
    this.bubbleEmitter.setDepth(24);
  }

  private buildWorkbenchCenter(): void {
    this.vesselContainer = this.add.container(this.workbenchCenter.x, this.workbenchCenter.y);

    // 3D-shaded Indonesian tabletop single-burner gas stove beneath heated vessels
    this.stoveSprite = this.add.image(0, 52, 'eq-stove').setVisible(false);
    this.stoveSprite.setScale(242 / (this.stoveSprite.width || 464));

    // Radial heat glow on stove surface directly beneath wok + dual-layer animated flame tongues peeking around belly
    this.flameHalo = this.add.image(0, 32, 'tex-flame-halo').setAlpha(0).setVisible(false);
    this.flameHalo.setScale(0.95);

    this.flamesLayer = this.add.container(0, 36).setVisible(false);
    this.flameJets = [];
    const jetAngles = [0.22, 0.52, 0.78, 1.05, 1.32, 1.57, 1.82, 2.09, 2.36, 2.62, 2.92];
    jetAngles.forEach((ang, i) => {
      const fx = Math.cos(ang) * 52;
      const fy = Math.sin(ang) * 14;
      const outer = this.add.triangle(fx, fy, 0, 22, 9, 0, 18, 22, 0x1d8cff).setOrigin(0.5, 1);
      const inner = this.add.triangle(fx, fy, 0, 14, 5, 0, 10, 14, 0xffaa2b).setOrigin(0.5, 1);
      const lean = Math.cos(ang) * 0.36;
      outer.setRotation(lean);
      inner.setRotation(lean);
      this.flamesLayer.add([outer, inner]);
      this.flameJets.push({ outer, inner, phase: i * 0.65 });
    });

    // Pulsing glow ring & clickable hotspot on the physical stove knob ("Cetek!" right on the stove too)
    this.stoveKnobRing = this.add.circle(-54, 88, 17, 0xf7c957, 0.16).setStrokeStyle(2.5, 0xf7c957, 0.95).setVisible(false);
    this.tweens.add({
      targets: this.stoveKnobRing,
      scale: { from: 0.88, to: 1.32 },
      alpha: { from: 0.95, to: 0.25 },
      duration: 760,
      yoyo: true,
      repeat: -1
    });
    this.stoveKnobHotspot = this.add.zone(-54, 88, 44, 44).setInteractive({ useHandCursor: true }).setVisible(false);
    this.stoveKnobHotspot.on('pointerdown', () => this.toggleStovePower());

    this.vesselGfx = this.add.graphics();
    this.vesselSprite = this.add.image(0, 4, 'eq-wok').setVisible(false);
    this.liquidGfx = this.add.graphics();
    this.mechanicLayer = this.add.container(0, 0);
    this.moldGroup = this.add.container(0, 0).setVisible(false);
    this.garnishGroup = this.add.container(0, 0).setVisible(false);
    this.poundReticle = this.add.circle(-32, -8, 17, 0xf7c957, 0.14).setStrokeStyle(2.5, 0xd98e04, 0.92).setVisible(false);
    this.swirlGfx = this.add.graphics();
    this.pourStreamGfx = this.add.graphics();
    this.contentsLayer = this.add.container(0, -10);
    this.toolContainer = this.add.container(0, -56);

    // Intuitive circular swirl hint arrow for stir phase
    this.swirlGuideRing = this.add.container(0, -14).setVisible(false);
    const guideGfx = this.add.graphics();
    guideGfx.lineStyle(2.5, 0x175743, 0.45);
    guideGfx.strokeEllipse(0, 0, 124, 48);
    const arrowTxt = this.add
      .text(0, -58, '↻ Swirl in circles', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: '#0F3D2E',
        backgroundColor: '#E4F5EC',
        padding: { x: 7, y: 2 }
      })
      .setOrigin(0.5);
    this.swirlGuideRing.add([guideGfx, arrowTxt]);

    // Pulsing golden drop-magnet halo when dragging an ingredient near the vessel in Phase 1
    this.dropMagnetRing = this.add.circle(0, -6, 78, 0xf7c957, 0.12).setStrokeStyle(3, 0xf7c957, 0.92).setVisible(false);
    this.isHoveringDropZone = false;

    this.vesselContainer.setDepth(18);
    this.vesselContainer.add([
      this.stoveSprite,
      this.flameHalo,
      this.stoveKnobRing,
      this.stoveKnobHotspot,
      this.vesselGfx,
      this.vesselSprite,
      this.liquidGfx,
      this.moldGroup,
      this.garnishGroup,
      this.poundReticle,
      this.swirlGfx,
      this.flamesLayer,
      this.contentsLayer,
      this.mechanicLayer,
      this.pourStreamGfx,
      this.dropMagnetRing,
      this.swirlGuideRing,
      this.toolContainer
    ]);

    // Make arena interactive for tap, swirl, and hold-pour (below spice containers in depth during Phase 1)
    const hitArea = this.add.zone(this.workbenchCenter.x, this.workbenchCenter.y - 10, 270, 210).setDepth(10).setInteractive({ useHandCursor: true });
    hitArea.setData('arenaHit', true);
    hitArea.on('pointerdown', (ptr: Phaser.Input.Pointer) => this.handleArenaPointerDown(ptr));
    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => this.handleGlobalPointerMove(ptr));
    this.input.on('pointerup', () => this.handleGlobalPointerUp());
  }

  private buildMiniGameWidgets(): void {
    // 1. Rhythm Timing Ring (for pound mode)
    this.rhythmGroup = this.add.container(this.workbenchCenter.x, this.workbenchCenter.y - 10).setDepth(28);
    const targetRing = this.add.circle(0, 0, 48, 0x175743, 0.08).setStrokeStyle(4, 0x2c9b76, 0.9);
    this.rhythmRing = this.add.circle(0, 0, 48, 0xd98e04, 0).setStrokeStyle(4, 0xf7c957, 1);
    const hintLbl = this.add
      .text(0, 74, 'TAP ON GREEN RING!', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#0F3D2E',
        backgroundColor: '#E4F5EC',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5);
    this.rhythmGroup.add([targetRing, this.rhythmRing, hintLbl]);
    this.rhythmGroup.setVisible(false);

    // 2. Live Interactive Vertical Recipe Thermometer (clickable & draggable to set heat)
    const gx = this.isNarrowLayout ? this.workbenchCenter.x + 132 : this.scale.width * 0.778;
    const gy = this.workbenchCenter.y;
    this.heatGaugeGroup = this.add.container(gx, gy).setDepth(28);
    const gBg = this.add.rectangle(0, 0, 48, 200, 0xfffdf7, 0.96).setStrokeStyle(1.5, 0xd5af86);
    const trackBg = this.add.rectangle(0, 4, 22, 148, 0xede3cf).setStrokeStyle(1.5, 0xbfa982);
    this.heatZoneRect = this.add.rectangle(0, 4, 20, 48, 0x2c9b76, 0.48).setStrokeStyle(1, 0x175743, 0.7);
    this.heatNeedle = this.add.rectangle(0, 4, 30, 6, 0xb8522e).setStrokeStyle(1.5, 0xfffdf7);
    this.heatStatusTxt = this.add
      .text(0, -83, 'OFF', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '9.5px',
        fontStyle: 'bold',
        color: '#5F5044'
      })
      .setResolution(2)
      .setOrigin(0.5);
    this.heatNumTxt = this.add
      .text(0, 88, '18°', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#4B2E1E'
      })
      .setResolution(2)
      .setOrigin(0.5);

    const gaugeHit = this.add.zone(0, 0, 52, 204).setInteractive({ useHandCursor: true });
    let draggingGauge = false;
    const applyGaugePointer = (ptr: Phaser.Input.Pointer, playSound: boolean) => {
      const cfg = this.getActivePhaseCfg();
      if (!cfg?.flames || this.transitioning || this.dishFinished) return;
      const localY = ptr.y - this.heatGaugeGroup.y;
      if (localY < -73) {
        if (this.stoveOn) this.turnOffStove();
        else this.igniteStove();
        return;
      }
      const heatVal = ((78 - localY) / 148) * 100;
      this.setStoveHeat(heatVal, playSound);
    };
    gaugeHit.on('pointerover', () => gBg.setStrokeStyle(2, 0xb8522e));
    gaugeHit.on('pointerout', () => {
      draggingGauge = false;
      gBg.setStrokeStyle(1.5, 0xd5af86);
    });
    gaugeHit.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      draggingGauge = true;
      applyGaugePointer(ptr, true);
    });
    gaugeHit.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (draggingGauge && ptr.isDown) {
        applyGaugePointer(ptr, true);
      }
    });
    gaugeHit.on('pointerup', () => {
      draggingGauge = false;
    });

    this.heatGaugeGroup.add([gBg, trackBg, this.heatZoneRect, this.heatNeedle, this.heatStatusTxt, this.heatNumTxt, gaugeHit]);
    this.heatGaugeGroup.setVisible(false);

    // 3. Hold-to-Pour Precision Gauge (Step 4 plate/mug)
    const pourX = this.isNarrowLayout ? this.workbenchCenter.x + 132 : this.scale.width * 0.895;
    this.pourGroup = this.add.container(pourX, this.workbenchCenter.y).setDepth(28);
    const pCard = this.add.rectangle(0, 0, 74, 212, 0xfffdf7, 0.96).setStrokeStyle(1.5, 0xd5af86);
    const pTrack = this.add.rectangle(-10, 4, 22, 148, 0xede3cf).setStrokeStyle(1.5, 0xbfa982);
    // Gold sweet spot covers 74%..97% of 148px track (top -70..bottom +78)
    const pSweet = this.add.rectangle(-10, -49, 20, 34, 0xf7c957, 0.82).setStrokeStyle(1.5, 0xd98e04);
    this.pourFillRect = this.add.rectangle(-10, 77, 18, 2, 0x175743).setOrigin(0.5, 1);
    const pLbl = this.add
      .text(0, -86, 'TARGET FILL', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#4B2E1E'
      })
      .setOrigin(0.5);
    const pArrow = this.add
      .text(18, -49, '◀ GOLD', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '8.5px',
        fontStyle: 'bold',
        color: '#B8522E'
      })
      .setOrigin(0.5);
    this.pourStatusTxt = this.add
      .text(0, 91, 'HOLD', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '9.5px',
        fontStyle: 'bold',
        color: '#175743'
      })
      .setOrigin(0.5);
    this.pourGroup.add([pCard, pTrack, pSweet, this.pourFillRect, pLbl, pArrow, this.pourStatusTxt]);
    this.pourGroup.setVisible(false);

    // Clear floating pour hint directly beneath vessel on Step 4 plate/mug
    this.pourCueTxt = this.add
      .text(this.workbenchCenter.x, this.workbenchCenter.y + 84, '', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '11.5px',
        fontStyle: 'bold',
        color: '#0F3D2E',
        backgroundColor: '#E4F5EC',
        padding: { x: 10, y: 4 }
      })
      .setOrigin(0.5)
      .setDepth(29)
      .setVisible(false);
  }

  private buildPantryShelf(width: number, height: number, isNarrow: boolean): void {
    const panelW = isNarrow ? width - 24 : width * 0.44;
    const panelH = isNarrow ? Math.min(240, Math.max(198, height - 355)) : height - 270;
    const panelX = isNarrow ? 12 : 20;
    const panelY = isNarrow ? 164 : 178;
    const colGap = Math.min(182, Math.floor((panelW - (isNarrow ? 16 : 36)) / 3));
    const rowGap = Math.min(144, Math.floor((panelH - (isNarrow ? 6 : 16)) / 3));
    const tileW = Math.min(164, colGap - (isNarrow ? 8 : 14));
    const tileH = Math.min(126, rowGap - (isNarrow ? 6 : 14));
    const startX = panelX + panelW / 2 - colGap;
    const startY = panelY + panelH / 2 - rowGap;

    this.shuffledIngredients.forEach((ing, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const hx = startX + col * colGap;
      const hy = startY + row * rowGap;

      const c = this.add.container(hx, hy).setDepth(15);
      const bg = this.add.graphics();
      c.setData('w', tileW);
      c.setData('h', tileH);
      this.paintPantryBg(bg, false, false, tileW, tileH);

      const icon = this.add.image(0, -tileH * 0.16, ing.texKey);
      const maxDim = Math.max(icon.width, icon.height) || 64;
      icon.setScale(Math.min(46, tileH * 0.46) / maxDim);

      const name = this.add
        .text(0, tileH * 0.2, ing.name, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#4B2E1E',
          align: 'center',
          wordWrap: { width: tileW - 10 }
        })
        .setOrigin(0.5);

      const role = this.add
        .text(0, tileH * 0.36, ing.role, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '9.5px',
          color: '#5F5044'
        })
        .setOrigin(0.5);

      c.add([bg, icon, name, role]);
      c.setSize(tileW, tileH);
      c.setInteractive({ useHandCursor: true, draggable: true });
      this.input.setDraggable(c);

      let draggedDist = 0;
      c.on('dragstart', () => {
        if (this.cookStep !== 1 || this.transitioning) return;
        draggedDist = 0;
        sfx.dragPickup();
        c.setDepth(45);
        this.tweens.add({ targets: c, scale: 1.08, duration: 90 });
      });

      c.on('drag', (_ptr: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (this.cookStep !== 1 || this.transitioning) return;
        draggedDist += Math.hypot(dragX - c.x, dragY - c.y);
        c.setPosition(dragX, dragY);
        const distToBowl = Math.hypot(dragX - this.workbenchCenter.x, dragY - this.workbenchCenter.y);
        const inZone = distToBowl < 205;
        if (inZone !== this.isHoveringDropZone) {
          this.isHoveringDropZone = inZone;
          this.dropMagnetRing.setVisible(inZone);
          const baseScale = this.isNarrowLayout ? 0.62 : 1;
          this.tweens.add({
            targets: this.vesselContainer,
            scale: inZone ? baseScale * 1.05 : baseScale,
            duration: 110,
            ease: 'Quad.easeOut'
          });
        }
      });

      c.on('dragend', () => {
        if (this.cookStep !== 1 || this.transitioning) return;
        c.setDepth(15);
        if (this.isHoveringDropZone) {
          this.isHoveringDropZone = false;
          this.dropMagnetRing.setVisible(false);
          const baseScale = this.isNarrowLayout ? 0.62 : 1;
          this.tweens.add({ targets: this.vesselContainer, scale: baseScale, duration: 120 });
        }
        const distToBowl = Math.hypot(c.x - this.workbenchCenter.x, c.y - this.workbenchCenter.y);
        if (distToBowl < 205 || draggedDist < 12) {
          this.attemptPickIngredient(ing, tile);
        } else {
          sfx.uiTap();
          this.tweens.add({ targets: c, x: hx, y: hy, scale: 1, duration: 220, ease: 'Back.easeOut' });
        }
      });

      const tile: PantryTile = { ing, container: c, bg, homeX: hx, homeY: hy, picked: this.pickedIds.has(ing.id) };
      if (tile.picked) {
        this.paintPantryBg(bg, true, false, tileW, tileH);
        c.disableInteractive();
      }
      this.pantryTiles.push(tile);
    });
  }

  private paintPantryBg(bg: Phaser.GameObjects.Graphics, picked: boolean, wrong: boolean, w = 128, h = 92): void {
    bg.clear();
    // Recessed ceramic spice compartment with subtle drop shadow inside wooden crate
    bg.fillStyle(0x4b2e1e, 0.22);
    bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 3, w, h, 14);
    bg.fillStyle(picked ? 0xe4f5ec : wrong ? 0xfbeae3 : 0xfffaf1, 1);
    bg.lineStyle(2, picked ? 0x175743 : wrong ? 0xb8522e : 0xdfcba8, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
  }

  private attemptPickIngredient(ing: IngredientDef, tile: PantryTile): void {
    if (tile.picked) {
      this.tweens.add({ targets: tile.container, x: tile.homeX, y: tile.homeY, scale: 1, duration: 180 });
      return;
    }

    if (ing.ok) {
      tile.picked = true;
      this.pickedIds.add(ing.id);
      this.combo++;
      sfx.pickCorrect(this.combo);
      const tw = (tile.container.getData('w') as number) || 128;
      const th = (tile.container.getData('h') as number) || 92;
      this.paintPantryBg(tile.bg, true, false, tw, th);
      tile.container.disableInteractive();

      this.tweens.add({ targets: tile.container, x: tile.homeX, y: tile.homeY, scale: 0.96, duration: 180 });

      const pourSpec = CONTAINER_POUR_SPECS[ing.texKey];
      const flyer = this.add.image(tile.container.x, tile.container.y, ing.texKey).setDepth(48);
      const flyerScale = 46 / (Math.max(flyer.width, flyer.height) || 64);
      flyer.setScale(flyerScale);

      if (pourSpec) {
        // Realistic tip-and-pour: small bowl/jar hovers above the big vessel rim, tilts to pour loose contents, then lifts away!
        const pourX = this.workbenchCenter.x + 38;
        const pourY = this.workbenchCenter.y - 78;
        this.tweens.add({
          targets: flyer,
          x: pourX,
          y: pourY,
          scale: flyerScale * 1.12,
          duration: 240,
          ease: 'Cubic.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: flyer,
              angle: -66,
              x: pourX - 10,
              y: pourY + 4,
              duration: 170,
              ease: 'Back.easeOut',
              onComplete: () => {
                // Animated falling pour stream / sprinkle directly from the tilted lip into the vessel!
                const stream = this.add.graphics().setDepth(47);
                const lipX = pourX - 24;
                const lipY = pourY + 12;
                const landX = this.workbenchCenter.x + (Math.random() - 0.5) * 32;
                const landY = this.workbenchCenter.y - 10;

                if (pourSpec.kind === 'liquid' || pourSpec.kind === 'drizzle' || pourSpec.kind === 'egg') {
                  sfx.pourTick(0.65);
                  stream.lineStyle(pourSpec.kind === 'drizzle' ? 6 : 9, pourSpec.streamColor, 0.92);
                  stream.lineBetween(lipX, lipY, landX, landY);
                  stream.lineStyle(3, 0xffffff, 0.55);
                  stream.lineBetween(lipX - 2, lipY, landX - 2, landY);
                } else {
                  sfx.pourTick(0.42);
                  for (let k = 0; k < 14; k++) {
                    const t = k / 14;
                    const px = Phaser.Math.Linear(lipX, landX, t) + (Math.random() - 0.5) * (10 + t * 18);
                    const py = Phaser.Math.Linear(lipY, landY, t) + (Math.random() - 0.5) * 8;
                    const col = pourSpec.particles[k % pourSpec.particles.length];
                    stream.fillStyle(col, 0.92);
                    stream.fillCircle(px, py, pourSpec.kind === 'powder' ? 4.2 : 3.2);
                  }
                }

                // Expanding splash / dust ripple inside the vessel + loose ingredient lands!
                const ripple = this.add
                  .ellipse(landX, landY + 2, 26, 12, pourSpec.streamColor, 0.22)
                  .setStrokeStyle(2.5, pourSpec.streamColor, 0.85)
                  .setDepth(26);
                this.tweens.add({
                  targets: ripple,
                  scaleX: 2.3,
                  scaleY: 2.0,
                  alpha: 0,
                  duration: 340,
                  ease: 'Cubic.easeOut',
                  onComplete: () => ripple.destroy()
                });

                if (pourSpec.tintLiquid != null) {
                  this.liquidGfx.fillStyle(pourSpec.tintLiquid, 0.26);
                  this.liquidGfx.fillEllipse(0, -2, 118, 42);
                }

                this.addIngredientChipToVessel(ing);
                const baseScale = this.isNarrowLayout ? 0.62 : 1;
                this.tweens.add({
                  targets: this.vesselContainer,
                  scaleY: baseScale * 0.93,
                  scaleX: baseScale * 1.05,
                  duration: 95,
                  yoyo: true
                });
                this.spiceEmitter.setParticleTint(pourSpec.particles);
                this.spiceEmitter.explode(14, landX, landY - 4);

                this.time.delayedCall(150, () => {
                  this.tweens.add({
                    targets: stream,
                    alpha: 0,
                    duration: 130,
                    onComplete: () => stream.destroy()
                  });
                  // Empty small bowl lifts away and vanishes cleanly (never left inside the big pot!)
                  this.tweens.add({
                    targets: flyer,
                    angle: 0,
                    y: pourY - 34,
                    alpha: 0,
                    scale: flyerScale * 0.65,
                    duration: 200,
                    ease: 'Cubic.easeIn',
                    onComplete: () => flyer.destroy()
                  });
                });
              }
            });
          }
        });
      } else {
        // Whole raw ingredient (no bowl): arcs & tumbles directly into the big vessel!
        this.tweens.add({
          targets: flyer,
          x: this.workbenchCenter.x + (Math.random() - 0.5) * 44,
          y: this.workbenchCenter.y - 16,
          scale: flyerScale * 0.82,
          rotation: 0.55,
          duration: 360,
          ease: 'Cubic.easeInOut',
          onComplete: () => {
            const landX = flyer.x;
            const landY = flyer.y;
            flyer.destroy();
            const ripple = this.add
              .ellipse(landX, landY + 8, 22, 10, 0xf7c957, 0.16)
              .setStrokeStyle(2, 0xf7c957, 0.8)
              .setDepth(26);
            this.tweens.add({
              targets: ripple,
              scaleX: 2.1,
              scaleY: 1.9,
              alpha: 0,
              duration: 300,
              onComplete: () => ripple.destroy()
            });
            this.addIngredientChipToVessel(ing);
            const baseScale = this.isNarrowLayout ? 0.62 : 1;
            this.tweens.add({
              targets: this.vesselContainer,
              scaleY: baseScale * 0.93,
              scaleX: baseScale * 1.05,
              duration: 90,
              yoyo: true
            });
            this.spiceEmitter.setParticleTint([0xd98e04, 0x175743, 0xfffdf7]);
            this.spiceEmitter.explode(10, landX, landY);
          }
        });
      }

      const reqTotal = this.dish.ingredients.filter((i) => i.ok).length;
      this.phaseProgress = Math.round((this.pickedIds.size / reqTotal) * 100);
      this.updateProgressBar();
      const pickPts = 100 + Math.max(0, this.combo - 1) * 25;
      this.addArcadeScore(pickPts, this.combo >= 2 ? `x${this.combo}` : '');
      this.spawnCallout(
        this.combo >= 2 ? `${ing.name}! x${this.combo} COMBO` : `✓ ${ing.name}`,
        this.workbenchCenter.x,
        this.workbenchCenter.y - 75,
        '#175743'
      );

      if (this.pickedIds.size >= reqTotal) {
        this.pantryTiles.forEach((t) => t.container.disableInteractive());
        this.setChefReaction('chef-happy', `Awesome! All ${reqTotal} ingredients for ${this.dish.name} are ready!`);
        this.toastText.setText(`★ All ${reqTotal} authentic ingredients ready!`);
        this.toastText.setColor('#0F3D2E');
        this.time.delayedCall(pourSpec ? 700 : 460, () => this.completeCurrentPhase());
      } else {
        this.setChefReaction(
          this.combo >= 3 ? 'chef-happy' : 'chef-guide',
          `Nice, ${ing.name} added! Only ${reqTotal - this.pickedIds.size} more to go.`
        );
        this.toastText.setText(`✓ Added ${ing.name} (${ing.role}) — ${reqTotal - this.pickedIds.size} left!`);
        this.toastText.setColor('#0F3D2E');
      }
      this.renderDomHud();
    } else {
      this.mistakes++;
      this.combo = 0;
      sfx.pickWrong();
      this.cameras.main.shake(140, 0.004);
      const tw = (tile.container.getData('w') as number) || 128;
      const th = (tile.container.getData('h') as number) || 92;
      this.paintPantryBg(tile.bg, false, true, tw, th);
      this.tweens.add({
        targets: tile.container,
        x: tile.homeX,
        y: tile.homeY,
        scale: 1,
        duration: 280,
        ease: 'Back.easeOut',
        onComplete: () => this.paintPantryBg(tile.bg, false, false, tw, th)
      });
      this.setChefReaction('chef-oops', `Oops! ${ing.name} does not belong in ${this.dish.name}. Check the spices!`);
      this.spawnCallout('✗ Wrong Spice!', this.workbenchCenter.x, this.workbenchCenter.y - 75, '#B8522E');
      this.toastText.setText(`Oops! ${ing.name} isn't in ${this.dish.name}. Check your Recipe Card!`);
      this.toastText.setColor('#8F2D12');
      this.renderDomHud();
    }
  }

  /** Builds a crisp, appetizing LOOSE ingredient graphic (no bowl, jar, or basket!) for container-based spices once poured into the big vessel */
  private createLooseIngredientGraphic(texKey: string): Phaser.GameObjects.Container | null {
    if (!CONTAINER_POUR_SPECS[texKey]) return null;
    const g = this.add.graphics();
    const wrap = this.add.container(0, 0, [g]);

    if (texKey === 'ing-flour' || texKey === 'ing-sago') {
      const base = texKey === 'ing-flour' ? 0xfffdf9 : 0xf7efe0;
      const shade = texKey === 'ing-flour' ? 0xebe3d3 : 0xe5d6ba;
      g.fillStyle(shade, 0.92);
      g.fillEllipse(0, 8, 52, 22);
      g.fillStyle(base, 0.98);
      g.fillEllipse(-4, 4, 42, 20);
      g.fillEllipse(8, 5, 32, 16);
      g.fillCircle(-2, -1, 14);
      g.fillCircle(7, 1, 11);
      // Fine dusted powder flecks around mound
      g.fillStyle(0xffffff, 0.9);
      [[-24, 10, 2.2], [24, 9, 2], [-16, 15, 1.8], [18, 14, 2.4], [0, -8, 2]].forEach(([x, y, r]) =>
        g.fillCircle(x, y, r)
      );
    } else if (texKey === 'ing-fishbone') {
      // Creamy minced Spanish mackerel paste dollop (no bowl)
      g.fillStyle(0xd9c2a8, 0.95);
      g.fillEllipse(0, 6, 48, 24);
      g.fillStyle(0xf2e2ce, 0.98);
      g.fillEllipse(-3, 2, 40, 20);
      g.fillEllipse(5, -2, 26, 13);
      g.lineStyle(1.6, 0xc7ad91, 0.75);
      g.strokeEllipse(-2, 1, 24, 10);
      g.fillStyle(0xfffdf7, 0.65);
      g.fillEllipse(-8, -3, 12, 4);
    } else if (texKey === 'ing-eggwater') {
      // Glossy translucent egg white puddle + plump 3D golden egg yolk!
      g.fillStyle(0xfff9ea, 0.78);
      g.lineStyle(1.5, 0xe8d9b5, 0.7);
      g.fillEllipse(0, 4, 52, 28);
      g.strokeEllipse(0, 4, 52, 28);
      g.fillStyle(0xe69517, 1);
      g.fillCircle(0, 2, 13);
      g.fillStyle(0xffbe2e, 1);
      g.fillCircle(-1, 0.5, 11.5);
      g.fillStyle(0xfff5c2, 0.9);
      g.fillEllipse(-4.5, -3.5, 6.5, 3.6);
    } else if (texKey === 'ing-coconutmilk') {
      // Silky creamy coconut milk pool + swirl ripples
      g.fillStyle(0xf2ead9, 0.82);
      g.fillEllipse(0, 5, 56, 26);
      g.fillStyle(0xfffdf7, 0.94);
      g.fillEllipse(-2, 3, 46, 20);
      g.lineStyle(2, 0xe5d8bd, 0.75);
      g.beginPath();
      g.arc(0, 3, 14, 0.3, Math.PI * 1.45);
      g.strokePath();
      g.fillStyle(0xffffff, 0.9);
      g.fillEllipse(-10, -2, 12, 4);
    } else if (texKey === 'ing-sugar') {
      // Sparkling golden cane sugar pile + 2 tiny raw sugar cubes
      g.fillStyle(0xe6cfa0, 0.92);
      g.fillEllipse(0, 8, 46, 20);
      g.fillStyle(0xf7ebd0, 0.98);
      g.fillEllipse(0, 4, 38, 16);
      // Little sugar cubes
      g.fillStyle(0xfff9eb, 1);
      g.lineStyle(1.2, 0xd4b67c, 0.9);
      g.fillRoundedRect(-12, -8, 11, 10, 2);
      g.strokeRoundedRect(-12, -8, 11, 10, 2);
      g.fillRoundedRect(2, -6, 10, 9, 2);
      g.strokeRoundedRect(2, -6, 10, 9, 2);
      // Sparkling crystals
      g.fillStyle(0xffffff, 0.95);
      [[-18, 8], [16, 7], [-5, 9], [8, 11], [14, -2]].forEach(([x, y]) => g.fillCircle(x, y, 1.8));
    } else if (texKey === 'ing-seasalt') {
      // Crisp white sea-salt flakes & crystal diamonds
      g.fillStyle(0xe5edf2, 0.9);
      g.fillEllipse(0, 7, 44, 18);
      g.fillStyle(0xffffff, 0.98);
      g.lineStyle(1, 0xcbd9e3, 0.85);
      [[-10, 2, 7], [4, 0, 8], [-2, -5, 7], [12, 5, 6], [-15, 7, 5.5], [1, 7, 6.5]].forEach(([x, y, s]) => {
        g.fillRoundedRect(x - s / 2, y - s / 2, s, s, 1.5);
        g.strokeRoundedRect(x - s / 2, y - s / 2, s, s, 1.5);
      });
    } else if (texKey === 'ing-honey') {
      // Glossy amber wild honey swirl pool
      g.fillStyle(0xb86606, 0.88);
      g.fillEllipse(0, 5, 48, 24);
      g.fillStyle(0xe69517, 0.95);
      g.fillEllipse(-1, 3, 40, 19);
      g.fillStyle(0xffc947, 0.82);
      g.fillEllipse(-4, 0, 24, 10);
      g.fillStyle(0xfff7d6, 0.9);
      g.fillEllipse(-8, -2, 10, 3.5);
    } else if (texKey === 'ing-corn') {
      // Plump scattered golden-yellow corn kernels
      const kernels: Array<[number, number, number]> = [
        [-14, 4, 0.2], [-4, -3, -0.15], [7, -2, 0.3], [15, 5, -0.2],
        [-9, 9, 0.1], [2, 6, -0.25], [11, 10, 0.25], [-18, -1, -0.3], [0, -8, 0.05]
      ];
      kernels.forEach(([x, y]) => {
        g.fillStyle(0xd99b14, 1);
        g.fillEllipse(x, y + 1.5, 11, 8.5);
        g.fillStyle(0xfad448, 1);
        g.fillEllipse(x, y, 10, 7.5);
        g.fillStyle(0xfff4b8, 0.85);
        g.fillEllipse(x - 2, y - 1.5, 4, 2.2);
      });
    } else if (texKey === 'ing-peanuts') {
      // Loose roasted golden peanut kernels (no basket!)
      const nuts: Array<[number, number]> = [
        [-15, 3], [-5, -4], [7, -3], [16, 4], [-9, 9], [3, 6], [12, 10], [-1, -9]
      ];
      nuts.forEach(([x, y]) => {
        g.fillStyle(0x9e5f1a, 1);
        g.fillEllipse(x, y + 1.5, 13, 8.5);
        g.fillStyle(0xd99841, 1);
        g.fillEllipse(x, y, 12, 7.5);
        g.fillStyle(0xf2cb82, 0.75);
        g.fillEllipse(x - 2, y - 1.5, 5, 2.5);
      });
    } else if (texKey === 'ing-crab') {
      // Sweet flaked white crab meat + vibrant red crab claw (no bowl!)
      g.fillStyle(0xf5e9dc, 0.96);
      g.fillEllipse(-6, 5, 34, 18);
      g.fillStyle(0xfffdf9, 0.98);
      g.fillEllipse(-8, 2, 26, 13);
      // Bright cooked red crab claw
      g.fillStyle(0xc93818, 1);
      g.fillEllipse(10, 2, 22, 15);
      g.fillStyle(0xe85a34, 1);
      g.fillEllipse(9, 0, 18, 11);
      g.fillTriangle(16, -4, 26, -9, 21, 1);
      g.fillTriangle(16, 4, 25, 8, 21, 1);
      g.fillStyle(0xffb899, 0.75);
      g.fillEllipse(6, -2.5, 7, 3);
    } else if (texKey === 'ing-tunafloss') {
      // Fluffy golden-mahogany shredded tuna floss mound + kaffir lime leaf (no bowl!)
      g.fillStyle(0x8f4314, 0.95);
      g.fillEllipse(0, 7, 48, 22);
      g.fillStyle(0xc26925, 0.98);
      g.fillEllipse(0, 2, 42, 20);
      g.lineStyle(1.4, 0xe8a44a, 0.85);
      for (let s = -14; s <= 14; s += 5) {
        g.lineBetween(s - 4, 5, s + 5, -3 + (s % 2) * 2);
      }
      g.fillStyle(0x2a854a, 1);
      g.fillEllipse(4, -7, 13, 6.5);
    } else if (texKey === 'ing-baksopaste') {
      // Bouncy bakso meatballs + golden fried tofu wedge (no bowl!)
      // Tofu cube
      g.fillStyle(0xd99b38, 1);
      g.lineStyle(1.5, 0x996216, 0.9);
      g.fillRoundedRect(4, -5, 19, 17, 4);
      g.strokeRoundedRect(4, -5, 19, 17, 4);
      g.fillStyle(0xf7dc9c, 0.85);
      g.fillRoundedRect(7, -2, 13, 10, 2);
      // Two bouncy meatballs
      [[-11, 2, 12], [2, 8, 10.5]].forEach(([x, y, r]) => {
        g.fillStyle(0x8c7058, 1);
        g.fillCircle(x, y + 1.5, r);
        g.fillStyle(0xb5977c, 1);
        g.fillCircle(x, y, r - 0.8);
        g.fillStyle(0xdecab6, 0.6);
        g.fillEllipse(x - 3, y - 3.5, r * 0.65, r * 0.35);
      });
    }

    return wrap;
  }

  private addIngredientChipToVessel(ing: IngredientDef): void {
    const idx = this.contentsLayer.length;
    // Arrange ingredients across an inviting, well-spaced arc inside the 3D basin (center first, ring around)
    const slotPositions: Array<[number, number, number]> = [
      [0, -2, 0.04],
      [-48, 4, -0.14],
      [48, 2, 0.14],
      [-26, -13, -0.08],
      [28, -14, 0.1],
      [0, 12, 0.02],
      [-58, -6, -0.16],
      [58, -7, 0.16]
    ];
    const [sx, sy, rot] = slotPositions[idx % slotPositions.length];
    const bx = sx + (Math.random() - 0.5) * 6;
    const by = sy + (Math.random() - 0.5) * 4;

    const itemContainer = this.add.container(bx, by);
    const pourSpec = CONTAINER_POUR_SPECS[ing.texKey];
    itemContainer.setData('homeY', by);
    itemContainer.setData('orbitR', Math.hypot(bx, by));
    itemContainer.setData('orbitA', Math.atan2(by, bx));
    itemContainer.setData('dissolves', Boolean(pourSpec?.dissolves));

    const shadow = this.add.ellipse(0, 14, 42, 13, 0x1e1610, 0.28);
    const glow = this.add.circle(0, 0, 26, 0xf7c957, 0).setStrokeStyle(2.5, 0xf7c957, 0);

    // Use bowl-free loose food graphic for container ingredients; use raw sprite for whole spices!
    const looseVisual = this.createLooseIngredientGraphic(ing.texKey);
    let visual: Phaser.GameObjects.Container | Phaser.GameObjects.Image;
    if (looseVisual) {
      visual = looseVisual;
      visual.setRotation(rot * 0.5);
    } else {
      const chip = this.add.image(0, -2, ing.texKey);
      const maxDim = Math.max(chip.width, chip.height) || 64;
      chip.setScale(50 / maxDim);
      chip.setRotation(rot);
      visual = chip;
    }

    itemContainer.add([shadow, glow, visual]);
    itemContainer.setSize(56, 48);
    itemContainer.setInteractive({ useHandCursor: true });

    // Bouncy landing impact inside the stone/ceramic basin
    itemContainer.setScale(0.35);
    this.tweens.add({
      targets: itemContainer,
      scale: 1,
      duration: 360,
      ease: 'Back.easeOut'
    });

    // Subtle continuous living idle float so ingredients feel fresh & tactile
    this.tweens.add({
      targets: visual,
      y: { from: visual.y, to: visual.y - 3 },
      rotation: { from: visual.rotation - 0.04, to: visual.rotation + 0.04 },
      duration: 1450 + (idx % 4) * 210,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    itemContainer.on('pointerover', () => {
      if (this.transitioning || this.dishFinished) return;
      this.contentsLayer.bringToTop(itemContainer);
      glow.setStrokeStyle(2.5, 0xf7c957, 0.92).setFillStyle(0xf7c957, 0.16);
      this.tweens.add({ targets: itemContainer, scale: 1.22, duration: 140, ease: 'Back.easeOut' });
      this.spawnCallout(`🌿 ${ing.name} (${ing.role})`, this.workbenchCenter.x + bx, this.workbenchCenter.y - 52 + by, '#175743');
    });

    itemContainer.on('pointerout', () => {
      glow.setStrokeStyle(2.5, 0xf7c957, 0).setFillStyle(0xf7c957, 0);
      this.tweens.add({ targets: itemContainer, scale: 1, duration: 140, ease: 'Cubic.easeOut' });
    });

    itemContainer.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.cookStep !== 1) {
        this.handleArenaPointerDown(ptr);
        return;
      }
      sfx.dragPickup();
      this.tweens.add({
        targets: itemContainer,
        scale: { from: 1.32, to: 1.12 },
        angle: { from: -9, to: 9 },
        duration: 130,
        yoyo: true,
        ease: 'Cubic.easeOut',
        onComplete: () => itemContainer.setAngle(0)
      });
      this.spiceEmitter.setParticleTint(pourSpec ? pourSpec.particles : [0xf7c957, 0x175743, 0xfffdf7]);
      this.spiceEmitter.explode(9, this.workbenchCenter.x + bx, this.workbenchCenter.y - 12 + by);
      this.toastText.setText(`🌿 ${ing.name}: ${ing.role} — fresh inside your ${this.dish.step2.vessel}!`);
      this.toastText.setColor('#0F3D2E');
    });

    this.contentsLayer.add(itemContainer);
  }

  private setupInputs(): void {
    // Full keyboard accessibility: Space/Enter (ignite, pound, pour, nudge), Up/Down (stove heat), Left/Right (swipe drain/polish)
    const triggerPrimaryKey = () => {
      if (this.transitioning || this.dishFinished) return;
      const cfg = this.getActivePhaseCfg();
      if (!cfg) return;
      if (cfg.flames && !this.stoveOn) {
        this.igniteStove();
        return;
      }
      if (cfg.mode === 'pound') this.executePoundHit();
      else if (cfg.mode === 'finish' && (cfg.vessel === 'plate' || cfg.vessel === 'mug') && !this.pourCompletedStage) {
        this.isHoldingPour = true;
      } else {
        this.nudgeActionFallback();
      }
    };
    const releasePrimaryKey = () => {
      if (this.isHoldingPour) this.releasePour();
    };
    const triggerDirectionalSwipe = (dir: -1 | 1) => {
      if (this.transitioning || this.dishFinished) return;
      const cfg = this.getActivePhaseCfg();
      if (!cfg || cfg.mode !== 'finish') return;
      if (cfg.vessel === 'pack') {
        this.triggerPackShake(dir, 14);
      } else if (cfg.vessel === 'mold' && this.moldCellsFilled.filter(Boolean).length >= 6) {
        this.advanceMoldPolish(1);
      }
    };

    this.input.keyboard?.on('keydown-SPACE', triggerPrimaryKey);
    this.input.keyboard?.on('keyup-SPACE', releasePrimaryKey);
    this.input.keyboard?.on('keydown-ENTER', triggerPrimaryKey);
    this.input.keyboard?.on('keyup-ENTER', releasePrimaryKey);
    this.input.keyboard?.on('keydown-UP', () => this.nudgeHeat(12));
    this.input.keyboard?.on('keydown-DOWN', () => this.nudgeHeat(-12));
    this.input.keyboard?.on('keydown-LEFT', () => triggerDirectionalSwipe(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => triggerDirectionalSwipe(1));
  }

  private getActivePhaseCfg(): CookingPhaseDef | null {
    if (this.cookStep === 2) return this.dish.step2;
    if (this.cookStep === 3) return this.dish.step3;
    if (this.cookStep === 4) return this.dish.step4;
    return null;
  }

  private refreshStepTabs(step: 1 | 2 | 3 | 4): void {
    this.stepTabs.forEach((tab, idx) => {
      const n = idx + 1;
      const done = n < step || this.dishFinished;
      const curr = n === step && !this.dishFinished;
      tab.bg.clear();
      tab.bg.fillStyle(done ? 0x123b5d : curr ? 0xf7c957 : 0xf1e9d8, 1);
      tab.bg.lineStyle(1.5, curr ? 0xd71920 : done ? 0x0b2740 : 0xe3d5bc, 1);
      const lbl = this.dish.stepsLabel[idx];
      tab.txt.setText(done ? `✓ ${n}. ${lbl}` : `${n}. ${lbl}`);
      const b = tab.txt.getBounds();
      const w = Math.max(92, b.width + 16);
      tab.bg.fillRoundedRect(tab.txt.x - w / 2, tab.txt.y - 14, w, 28, 8);
      tab.bg.strokeRoundedRect(tab.txt.x - w / 2, tab.txt.y - 14, w, 28, 8);
      tab.txt.setColor(done ? '#FFFDF7' : curr ? '#4B2E1E' : '#5F5044');
    });
  }

  private enterPhase(step: 1 | 2 | 3 | 4, skipBanner = false): void {
    this.cookStep = step;
    this.phaseProgress = this.resumeData && skipBanner ? this.resumeData.phaseProgress : 0;
    this.isDraggingArena = false;
    this.isHoldingPour = false;
    this.pourLevel = 0;

    this.refreshStepTabs(step);

    const cfg = this.getActivePhaseCfg();
    const useStoveLayout = Boolean(cfg?.flames && !this.isNarrowLayout && !this.dishFinished);
    this.workbenchCenter.x = useStoveLayout ? this.scale.width * 0.622 : this.baseWorkbenchX;
    this.workbenchCenter.y = this.isNarrowLayout
      ? step === 1
        ? Math.max(442, this.scale.height - 172)
        : Math.max(300, this.scale.height * 0.48)
      : this.scale.height * 0.5;
    this.vesselContainer.setScale(this.isNarrowLayout && step === 1 ? 0.62 : 1);
    this.vesselContainer.setPosition(this.workbenchCenter.x, this.workbenchCenter.y);
    this.rhythmGroup.setPosition(this.workbenchCenter.x, this.workbenchCenter.y - 10);
    this.steamEmitter.setPosition(this.workbenchCenter.x, this.workbenchCenter.y - 44);
    this.bubbleEmitter.setPosition(this.workbenchCenter.x, this.workbenchCenter.y - 14);
    this.children.list.forEach((obj) => {
      if (obj instanceof Phaser.GameObjects.Zone && obj.getData('arenaHit')) {
        obj.setPosition(this.workbenchCenter.x, this.workbenchCenter.y - 10);
      }
    });

    this.rhythmGroup.setVisible(false);
    this.heatGaugeGroup.setVisible(false);
    this.pourGroup.setVisible(false);
    this.moldGroup.setVisible(false);
    this.moldGroup.removeAll(true);
    this.moldCellVisuals = [];
    this.garnishGroup.setVisible(false);
    this.garnishGroup.removeAll(true);
    this.garnishVisuals = [];
    this.poundReticle.setVisible(false);
    this.tweens.killTweensOf(this.poundReticle);
    this.heatMidAnnounced = Boolean(this.phaseProgress >= 50 && cfg?.midHeat != null);
    this.pourCompletedStage = false;
    this.moldPolishSweeps = 0;
    this.lastSwipeDir = 0;
    this.packDrainCount = 0;
    this.isMovingVessel = false;
    this.vesselMovedDist = 0;
    this.poundTargetIdx = 0;
    this.pourCueTxt.setVisible(false);
    this.swirlGuideRing.setVisible(false);
    this.swirlGfx.clear();
    this.pourStreamGfx.clear();
    this.pourPlatingImg = undefined;
    this.contentsLayer.setVisible(true);
    this.mechanicLayer.removeAll(true);
    this.sliceCount = 0;
    this.sliceLogGfx = undefined;
    this.sliceGuideLine = undefined;
    this.sliceStackLayer = undefined;
    this.sliceSwipeStartY = null;
    this.kneadStrokes = 0;
    this.doughContainer = undefined;
    this.doughGfx = undefined;
    this.lastKneadDir = 0;
    this.drizzleGfx = undefined;
    this.drizzleLastPt = null;
    this.drizzleDist = 0;
    this.drizzleStrokes = 0;
    this.bakeCookies = [];
    this.bakeProgressFloat = 0;
    this.bakeRotations = 0;
    this.steepBubbles = [];
    this.steepSpawnTimer = 0;
    this.steepPops = 0;
    this.lastStageMilestone = 0;
    this.steamEmitter.stop();
    this.bubbleEmitter.stop();

    if (step === 1) {
      this.stoveOn = false;
      this.pantryTiles.forEach((t) => t.container.setVisible(true));
      this.phaseTitleText.setText('Gather Authentic Ingredients');
      this.phaseSubText.setText('Step 1: Drag or tap spices into the bowl — you can move the vessel on the mat too!');
      const gatherVessel = this.dish.step2.vessel === 'board' ? 'bowl' : this.dish.step2.vessel;
      this.drawVessel(gatherVessel, 0xeadac0, false);
      this.toolContainer.setVisible(false);
      this.flamesLayer.setVisible(false);
      this.flameHalo.setVisible(false);
      this.stoveSprite.setVisible(false);
      this.stoveKnobRing.setVisible(false);
      this.stoveKnobHotspot.setVisible(false);
      this.setChefReaction('chef-guide', `Let’s gather the authentic ingredients for ${this.dish.name}! Pick from the wooden box.`);
      this.toastText.setText(`Drag or tap the ${this.dish.ingredients.filter((i) => i.ok).length} authentic ingredients!`);
    } else if (cfg) {
      // Lock pantry tiles visually after Phase 1 (hide on narrow screens for a clean workbench)
      this.pantryTiles.forEach((t) => {
        t.container.disableInteractive();
        t.container.setVisible(!this.isNarrowLayout);
        t.container.setAlpha(t.picked ? 0.92 : 0.25);
      });

      const isResumingStove = Boolean(this.resumeData && skipBanner);
      if (cfg.flames && !isResumingStove) {
        this.stoveOn = false;
        this.targetHeatSetting = 32;
        this.currentHeat = 18;
      }

      this.phaseTitleText.setText(cfg.title);
      this.phaseSubText.setText(
        cfg.flames && !this.stoveOn
          ? `Step 1: Click the Stove Knob ("Click!") → Step 2: Set ${cfg.targetLabel || 'Heat'} → Step 3: Swirl!`
          : cfg.instruction
      );

      this.drawVessel(cfg.vessel, cfg.fillColor, Boolean(cfg.flames));
      this.drawTool(cfg.tool);
      this.toolContainer.setVisible(true);
      this.toolContainer.setPosition(0, -56).setRotation(0);

      if (step === 3) {
        // Kacang Disko peanuts remain crisp whole coated kernels (0.76x), while ground pastes & bruised roots steep finer (0.46x)
        const isWholeKernel = Boolean(this.dish.wholeKernelFry);
        this.contentsLayer.list.forEach((child) => {
          (child as Phaser.GameObjects.Container)
            .setScale(isWholeKernel ? 0.76 : 0.46)
            .setAlpha(isWholeKernel ? 0.92 : 0.56);
        });
      }

      if (cfg.mode === 'pound') {
        this.rhythmGroup.setVisible(true);
        this.rhythmScale = 1.75;
        this.poundReticle.setPosition(-32, -8).setScale(1).setVisible(true);
        this.tweens.add({ targets: this.poundReticle, scale: { from: 0.9, to: 1.18 }, duration: 540, yoyo: true, repeat: -1 });
        this.setChefReaction(
          'chef-cook',
          cfg.vessel === 'stone'
            ? 'Flatten the hot roasted corn on the volcanic Batu Titi stone when the ring hits green!'
            : 'Aim at the glowing target & pound smoothly when the ring hits green!'
        );
      } else if (cfg.mode === 'slice') {
        this.initSliceBoard(cfg);
        this.setChefReaction('chef-cook', `Swipe DOWN or tap briskly to slice crisp paper-thin ${this.dish.name} wafers!`);
      } else if (cfg.mode === 'knead') {
        this.initKneadBoard(cfg);
        this.setChefReaction('chef-cook', `Drag LEFT ↔ RIGHT (or tap) to knead & shape smooth ${this.dish.name} dough!`);
      } else if (cfg.mode === 'drizzle') {
        this.initDrizzleWok(cfg);
        const activeHeat = this.getActiveHeatTarget(cfg);
        this.setChefReaction(
          cfg.flames && !this.stoveOn ? 'chef-guide' : 'chef-cook',
          cfg.flames && !this.stoveOn
            ? `Ignite the burner, dial to ${activeHeat.targetLabel}, then weave golden lacy threads across the hot oil!`
            : `Trace loops across the wok to weave crispy golden ${this.dish.name} threads!`
        );
      } else if (cfg.mode === 'bake') {
        this.initBakeTray(cfg);
        const activeHeat = this.getActiveHeatTarget(cfg);
        this.setChefReaction(
          cfg.flames && !this.stoveOn ? 'chef-guide' : 'chef-cook',
          cfg.flames && !this.stoveOn
            ? `Turn ON the oven heat, set to ${activeHeat.targetLabel}, and watch the cookies rise & turn golden!`
            : `Hold ${activeHeat.targetLabel} and tap the tray to rotate for an even golden bake!`
        );
      } else if (cfg.mode === 'steep') {
        this.initSteepPot(cfg);
        const activeHeat = this.getActiveHeatTarget(cfg);
        this.setChefReaction(
          cfg.flames && !this.stoveOn ? 'chef-guide' : 'chef-cook',
          cfg.flames && !this.stoveOn
            ? `Ignite the burner to ${activeHeat.targetLabel}, then pop the rising herbal aroma bubbles!`
            : `Keep gentle ${activeHeat.targetLabel} and pop the glowing aroma bubbles to infuse ${this.dish.name}!`
        );
      } else if (cfg.mode === 'stir') {
        const activeHeat = this.getActiveHeatTarget(cfg);
        this.swirlGuideRing.setVisible(!cfg.flames || this.stoveOn);
        this.swirlGuideRing.setAlpha(1);
        this.setChefReaction(
          cfg.flames && !this.stoveOn ? 'chef-guide' : 'chef-cook',
          cfg.flames && !this.stoveOn
            ? `Ignite the burner, dial to ${activeHeat.targetLabel}, and swirl smoothly in circles!`
            : `Keep swirling in circles and hold the heat inside ${activeHeat.targetLabel}!`
        );
      } else if (cfg.mode === 'finish') {
        this.setChefReaction(
          'chef-guide',
          cfg.vessel === 'plate' || cfg.vessel === 'mug'
            ? 'First, HOLD to pour into the Golden Zone — then add the 3 final garnishes!'
            : cfg.vessel === 'pack'
            ? 'Swipe rapidly LEFT ↔ RIGHT across the basket to shake off excess oil!'
            : `Click or swipe each tray slot (${cfg.moldActionLabel || 'Pour Mold Slot'}), then finish ${this.dish.name}!`
        );
      }

      if (cfg.flames && cfg.targetHeat != null) {
        const activeHeat = this.getActiveHeatTarget(cfg);
        this.heatGaugeGroup.setVisible(true);
        const zoneY = 78 - ((activeHeat.targetHeat / 100) * 148);
        const zoneH = (activeHeat.tol * 2 / 100) * 148;
        this.heatZoneRect.setPosition(0, zoneY).setSize(18, zoneH);
        this.flamesLayer.setVisible(this.stoveOn);
        this.flameHalo.setVisible(this.stoveOn);
        if (this.stoveOn) {
          this.steamEmitter.start();
          this.bubbleEmitter.start();
        }
      }
      if (cfg.mode === 'finish') {
        // Clean serving dish — no raw unchopped bulbs left inside final plating!
        this.contentsLayer.removeAll(true);
        this.contentsLayer.setRotation(0);
        if (cfg.vessel === 'plate' || cfg.vessel === 'mug') {
          this.toolContainer.setPosition(-28, -60).setRotation(0.12);
          const preview = this.add.image(0, -4, this.dish.iconKey);
          preview.setScale(132 / (Math.max(preview.width, preview.height) || 120));
          preview.setAlpha(this.phaseProgress >= 50 ? 0.96 : 0.32);
          this.contentsLayer.add(preview);
          this.pourPlatingImg = preview;

          if (this.phaseProgress >= 50 && cfg.garnishes?.length) {
            this.pourCompletedStage = true;
            this.initFinishGarnishes(cfg.garnishes);
            this.pourCueTxt.setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 88);
            this.pourCueTxt
              .setText(`Step 2/2: TAP all ${cfg.garnishes.length} garnishes to plate!`)
              .setColor('#0F3D2E')
              .setBackgroundColor('#E4F5EC')
              .setVisible(true);
          } else {
            this.pourGroup.setVisible(true);
            this.pourFillRect.setDisplaySize(18, 2);
            this.pourFillRect.setFillStyle(0x175743);
            this.pourStatusTxt.setText('0%').setColor('#175743');

            this.pourCueTxt.setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84);
            this.pourCueTxt
              .setText('Step 1/2: HOLD button (or bowl) → Release in GOLD ZONE!')
              .setColor('#0F3D2E')
              .setBackgroundColor('#E4F5EC')
              .setVisible(true);
          }
          this.toastText.setText(cfg.instruction);
          this.toastText.setColor('#0F3D2E');
        } else if (cfg.vessel === 'mold') {
          this.toolContainer.setPosition(-57, -62).setRotation(-0.18);
          this.initMoldCells(cfg.fillColor);
          const prefilled = this.moldCellsFilled.filter(Boolean).length;
          const actLbl = cfg.moldActionLabel || 'Fill Mold Slot';
          const finLbl = cfg.moldFinishLabel || 'Polish & Chill Gloss';
          this.pourCueTxt.setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84);
          this.pourCueTxt
            .setText(
              prefilled < 6
                ? `Step 1/2: CLICK or SWIPE each slot — ${actLbl} (${prefilled}/6)`
                : `Step 2/2: SWIPE LEFT ↔ RIGHT — ${finLbl}!`
            )
            .setColor('#0F3D2E')
            .setBackgroundColor('#E4F5EC')
            .setVisible(true);
          this.toastText.setText(cfg.instruction);
          this.toastText.setColor('#0F3D2E');
        } else if (cfg.vessel === 'pack') {
          for (let p = 0; p < 12; p++) {
            const ang = (p / 12) * Math.PI * 2;
            const dot = this.add.ellipse(Math.cos(ang) * (18 + (p % 3) * 14), Math.sin(ang) * (8 + (p % 2) * 8) + 6, 13, 9, p % 2 === 0 ? 0xd98e04 : 0xe5a224);
            dot.setStrokeStyle(1, 0x8c5b1a, 0.85);
            this.contentsLayer.add(dot);
          }
          this.pourCueTxt.setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84);
          this.pourCueTxt
            .setText('SWIPE BACK & FORTH LEFT ↔ RIGHT across the basket to drain oil!')
            .setColor('#0F3D2E')
            .setBackgroundColor('#E4F5EC')
            .setVisible(true);
          this.toastText.setText(cfg.instruction);
          this.toastText.setColor('#0F3D2E');
        } else {
          this.toastText.setText(cfg.instruction);
          this.toastText.setColor('#0F3D2E');
        }
      }

      this.tweens.add({
        targets: this.vesselContainer,
        scale: { from: 0.84, to: 1 },
        duration: 420,
        ease: 'Back.easeOut'
      });

      if (!skipBanner) {
        this.showPhaseIntroBanner(step, cfg);
      }
    }

    this.updateProgressBar();
    this.renderDomHud(true);
  }

  private showPhaseIntroBanner(step: number, cfg: CookingPhaseDef): void {
    const { width, height } = this.scale;
    this.ceremonyLayer.removeAll(true);

    const scrim = this.add.rectangle(width / 2, height / 2, width, height, 0x2a1810, 0.55).setInteractive();
    const card = this.add.graphics();
    card.fillStyle(0xfffdf7, 1);
    card.lineStyle(3, 0xd98e04, 1);
    card.fillRoundedRect(width / 2 - 200, height / 2 - 105, 400, 210, 20);
    card.strokeRoundedRect(width / 2 - 200, height / 2 - 105, 400, 210, 20);

    const kTxt = this.add
      .text(width / 2, height / 2 - 68, `PHASE ${step} OF 4`, {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#123B5D',
        backgroundColor: '#EEF4F9',
        padding: { x: 10, y: 4 }
      })
      .setOrigin(0.5);

    const tTxt = this.add
      .text(width / 2, height / 2 - 24, cfg.title, {
        fontFamily: 'Playfair Display, serif',
        fontSize: '23px',
        fontStyle: 'bold',
        color: '#123B5D'
      })
      .setOrigin(0.5);

    const sTxt = this.add
      .text(width / 2, height / 2 + 24, cfg.instruction, {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '12.5px',
        color: '#4B5563',
        align: 'center',
        wordWrap: { width: 340 }
      })
      .setOrigin(0.5);

    const cta = this.add
      .text(width / 2, height / 2 + 72, 'Tap to Start Now →', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#FFFDF7',
        backgroundColor: '#D71920',
        padding: { x: 16, y: 7 }
      })
      .setResolution(2)
      .setOrigin(0.5);

    this.ceremonyLayer.add([scrim, card, kTxt, tTxt, sTxt, cta]);
    this.ceremonyLayer.setAlpha(0);
    this.tweens.add({ targets: this.ceremonyLayer, alpha: 1, duration: 240 });

    const dismiss = (fromUser = false) => {
      if (fromUser) sfx.tabSwitch();
      this.tweens.add({
        targets: this.ceremonyLayer,
        alpha: 0,
        duration: 220,
        onComplete: () => this.ceremonyLayer.removeAll(true)
      });
    };
    scrim.once('pointerdown', () => dismiss(true));
    this.time.delayedCall(1650, () => {
      if (this.ceremonyLayer.list.length) dismiss(false);
    });
  }

  private drawVessel(vessel: CookingPhaseDef['vessel'], fillColor: number, flames: boolean): void {
    const g = this.vesselGfx;
    const liq = this.liquidGfx;
    g.clear();
    liq.clear();

    // Stove visibility under heated cookware
    this.stoveSprite.setVisible(flames);
    this.stoveKnobHotspot.setVisible(flames);
    this.stoveKnobRing.setVisible(flames && !this.stoveOn);
    this.flamesLayer.setVisible(flames && this.stoveOn);
    this.flameHalo.setVisible(flames && this.stoveOn);

    // Keep cookware silhouettes crisp & natural (png cookware already includes grounded shadow)
    if (!flames && vessel !== 'cobek' && vessel !== 'mortar' && vessel !== 'bowl' && vessel !== 'wok' && vessel !== 'pot') {
      g.fillStyle(0x2a2018, 0.16);
      g.fillEllipse(0, 62, 198, 36);
    }

    if (vessel === 'board') {
      // Butcher-block wooden cutting & dough-kneading board
      this.vesselSprite.setVisible(false);
      g.fillStyle(0x5c3618, 1);
      g.fillRoundedRect(-114, -36, 228, 100, 18);
      g.fillStyle(0xc9965c, 1);
      g.lineStyle(2.5, 0x7a4a21, 1);
      g.fillRoundedRect(-114, -44, 228, 98, 18);
      g.strokeRoundedRect(-114, -44, 228, 98, 18);
      // Wood plank grain stripes
      g.lineStyle(1.2, 0xa8753e, 0.45);
      for (let y = -28; y <= 38; y += 14) {
        g.lineBetween(-102, y, 86, y);
      }
      // Thumb handle cutout on right edge
      g.fillStyle(0x6e431f, 0.9);
      g.fillCircle(96, 5, 9);
      g.lineStyle(1.5, 0xead4b2, 0.5);
      g.strokeCircle(96, 5, 9);
    } else if (vessel === 'stone') {
      // Authentic Flores volcanic Batu Titi flat pounding anvil stone
      this.vesselSprite.setVisible(false);
      g.fillStyle(0x2e2a28, 1);
      g.fillEllipse(0, 14, 232, 108);
      g.fillStyle(0x524b47, 1);
      g.lineStyle(3, 0x2c2725, 1);
      g.fillEllipse(0, 4, 226, 98);
      g.strokeEllipse(0, 4, 226, 98);
      // Flat top anvil surface with subtle volcanic grain speckles
      g.fillStyle(0x6b635e, 0.9);
      g.fillEllipse(0, 0, 194, 76);
      g.fillStyle(0x3d3734, 0.45);
      [-56, -24, 18, 52, -38, 34].forEach((sx, idx) => {
        g.fillCircle(sx, (idx % 2 === 0 ? -14 : 16), 2.5 + (idx % 3));
      });
    } else if (vessel === 'oven') {
      // Artisan dark-steel baking sheet lined with warm parchment paper
      this.vesselSprite.setVisible(false);
      const oy = flames ? -8 : 2;
      g.fillStyle(0x3a4046, 1);
      g.lineStyle(3, 0x22272b, 1);
      g.fillRoundedRect(-108, oy - 42, 216, 104, 14);
      g.strokeRoundedRect(-108, oy - 42, 216, 104, 14);
      g.fillStyle(0x555e66, 1);
      g.fillRoundedRect(-104, oy - 38, 208, 96, 10);
      // Warm cream baking parchment sheet
      g.fillStyle(0xf9f0dc, 0.96);
      g.lineStyle(1.5, 0xd9c5a0, 1);
      g.fillRoundedRect(-94, oy - 30, 188, 80, 6);
      g.strokeRoundedRect(-94, oy - 30, 188, 80, 6);
    } else if (vessel === 'cobek' || vessel === 'mortar') {
      this.vesselSprite.setTexture('eq-cobek').setVisible(true).setPosition(0, 6);
      this.vesselSprite.setScale(268 / (this.vesselSprite.width || 414));
      // Only show crushed bumbu paste tint once pounding starts (Phase 2+), keep dry stone crisp in Phase 1!
      if (this.cookStep >= 2) {
        liq.fillStyle(fillColor, 0.42);
        liq.fillEllipse(0, -1, 146, 56);
        liq.fillStyle(0xfffdf7, 0.1);
        liq.fillEllipse(-22, -9, 48, 12);
      }
    } else if (vessel === 'wok') {
      this.vesselSprite.setTexture('eq-wok').setVisible(true).setPosition(0, flames ? -4 : 6);
      this.vesselSprite.setScale(244 / (this.vesselSprite.width || 433));
      const ly = flames ? -12 : -2;
      const activeCfg = this.getActivePhaseCfg();
      const baseColor = activeCfg?.startFillColor ?? fillColor;
      liq.fillStyle(baseColor, this.cookStep === 1 ? 0.25 : 0.88);
      liq.fillEllipse(0, ly, 146, 52);
      liq.fillStyle(0xfffdf7, 0.22);
      liq.fillEllipse(-24, ly - 10, 52, 12);
    } else if (vessel === 'pot') {
      // Dedicated brushed stainless-steel boiling pot (panci rebus) with side handles — distinct from ceramic serving bowls
      this.vesselSprite.setVisible(false);
      const py = flames ? -6 : 4;
      // Left & right insulated loop handles
      g.lineStyle(5, 0x3b444b, 1);
      g.strokeRoundedRect(-102, py - 24, 24, 26, 8);
      g.strokeRoundedRect(78, py - 24, 24, 26, 8);
      // Brushed steel lower cylinder body
      g.fillStyle(0x9ca5ad, 1);
      g.fillRoundedRect(-84, py - 24, 168, 72, { tl: 6, tr: 6, bl: 32, br: 32 });
      g.fillStyle(0xbac3cb, 0.55);
      g.fillRoundedRect(-76, py - 18, 52, 58, { tl: 4, tr: 4, bl: 24, br: 6 });
      g.lineStyle(3, 0x5c666e, 1);
      g.strokeRoundedRect(-84, py - 24, 168, 72, { tl: 6, tr: 6, bl: 32, br: 32 });
      // Metallic top rim & dark interior well
      g.fillStyle(0xd5dde3, 1);
      g.fillEllipse(0, py - 24, 168, 56);
      g.lineStyle(2.5, 0x6f7982, 1);
      g.strokeEllipse(0, py - 24, 168, 56);
      g.fillStyle(0x3a2a1e, 0.92);
      g.fillEllipse(0, py - 22, 148, 44);
      if (this.cookStep >= 2 || flames) {
        const activeCfg = this.getActivePhaseCfg();
        const baseColor = activeCfg?.startFillColor ?? fillColor;
        liq.fillStyle(baseColor, 0.9);
        liq.fillEllipse(0, py - 20, 142, 40);
        liq.fillStyle(0xfffdf7, 0.24);
        liq.fillEllipse(-22, py - 28, 48, 10);
      }
    } else if (vessel === 'bowl') {
      if (flames && this.dish.bainMarieRim) {
        // Bain-marie double-boiler outer stainless water-bath ring beneath the tempering bowl
        g.lineStyle(4, 0x7a848d, 1);
        g.fillStyle(0xb0b9c2, 0.95);
        g.fillEllipse(0, 10, 214, 78);
        g.strokeEllipse(0, 10, 214, 78);
        g.fillStyle(0x7fc4d8, 0.42);
        g.fillEllipse(0, 6, 194, 66);
      }
      this.vesselSprite.setTexture('eq-bowl').setVisible(true).setPosition(0, flames ? -6 : 6);
      this.vesselSprite.setScale(228 / (this.vesselSprite.width || 411));
      const ly = flames ? -14 : -2;
      if (this.cookStep >= 2 || flames) {
        liq.fillStyle(fillColor, 0.86);
        liq.fillEllipse(0, ly, 134, 48);
        liq.fillStyle(0xfffdf7, 0.22);
        liq.fillEllipse(-20, ly - 9, 44, 10);
      }
    } else {
      this.vesselSprite.setVisible(false);
      if (vessel === 'mug') {
        g.lineStyle(10, 0x0f3d2e, 1);
        g.strokeCircle(60, 12, 22);
        g.fillStyle(0x175743, 1);
        g.fillRoundedRect(-58, -32, 116, 92, 20);
        // 3D vertical sheen on ceramic mug
        g.fillStyle(0x277a5e, 0.55);
        g.fillRoundedRect(-44, -22, 24, 72, 10);
        g.fillStyle(0xfffdf7, 1);
        g.fillEllipse(0, -32, 116, 32);
        liq.fillStyle(fillColor, 0.94);
        liq.fillEllipse(0, -30, 102, 24);
        liq.fillStyle(0xfffdf7, 0.25);
        liq.fillEllipse(-16, -34, 38, 8);
      } else if (vessel === 'mold') {
        g.fillStyle(0x76695e, 1);
        g.lineStyle(3, 0x4b4037, 1);
        g.fillRoundedRect(-100, -30, 200, 110, 16);
        g.strokeRoundedRect(-100, -30, 200, 110, 16);
        g.fillStyle(0x9a8b7d, 1);
        g.fillRoundedRect(-100, -38, 200, 104, 16);
        g.strokeRoundedRect(-100, -38, 200, 104, 16);
        for (let c = 0; c < 3; c++) {
          for (let r = 0; r < 2; r++) {
            const rx = -80 + c * 56;
            const ry = -24 + r * 42;
            // Recessed empty mold cavity shadow + base well (filled interactively per slot!)
            g.fillStyle(0x4a4037, 1);
            g.fillRoundedRect(rx, ry, 46, 32, 6);
            g.fillStyle(0x63574d, 1);
            g.fillRoundedRect(rx + 2, ry + 5, 42, 25, 5);
            g.lineStyle(1.5, 0x3b322b, 0.85);
            g.strokeRoundedRect(rx, ry, 46, 32, 6);
          }
        }
      } else if (vessel === 'pack') {
        g.fillStyle(0xc99c58, 1);
        g.lineStyle(4, 0x8c5b1a, 1);
        g.fillEllipse(0, 10, 184, 92);
        g.strokeEllipse(0, 10, 184, 92);
        g.fillStyle(0xf5e5c4, 1);
        g.fillEllipse(0, 6, 158, 72);
        liq.fillStyle(fillColor, 0.88);
        liq.fillEllipse(0, 6, 140, 58);
        liq.fillStyle(0xfffdf7, 0.24);
        liq.fillEllipse(-24, -4, 46, 12);
      } else if (vessel === 'plate') {
        // Woven ceramic platter + glossy clay bowl
        g.fillStyle(0xf5ecda, 1);
        g.lineStyle(3, 0xd4be96, 1);
        g.fillEllipse(0, 18, 214, 100);
        g.strokeEllipse(0, 18, 214, 100);
        g.fillStyle(0xdfd0b2, 1);
        g.fillEllipse(0, 18, 164, 70);
        g.fillStyle(0x8c4b27, 1);
        g.fillEllipse(0, 10, 148, 60);
        g.fillStyle(0xfffdf7, 1);
        g.lineStyle(3, 0xb8522e, 1);
        g.fillEllipse(0, 2, 148, 56);
        g.strokeEllipse(0, 2, 148, 56);
        liq.fillStyle(fillColor, 0.92);
        liq.fillEllipse(0, 2, 128, 44);
        liq.fillStyle(0xfffdf7, 0.25);
        liq.fillEllipse(-22, -5, 42, 10);
      }
    }
  }

  private drawTool(tool: CookingPhaseDef['tool']): void {
    this.toolContainer.removeAll(true);
    const g = this.add.graphics();
    if (tool === 'knife') {
      // Gleaming stainless-steel chef slicing knife with wooden grip
      g.fillStyle(0x5c3416, 1);
      g.fillRoundedRect(-6, -46, 12, 24, 5);
      g.fillStyle(0xd9a441, 1);
      g.fillCircle(0, -39, 2);
      g.fillCircle(0, -29, 2);
      g.fillStyle(0xd8e0e6, 1);
      g.lineStyle(1.8, 0x6b7780, 1);
      g.beginPath();
      g.moveTo(-4, -22);
      g.lineTo(10, -22);
      g.lineTo(8, 22);
      g.lineTo(-7, 14);
      g.closePath();
      g.fillPath();
      g.strokePath();
      g.lineStyle(1.5, 0xffffff, 0.85);
      g.lineBetween(-4, -16, -5, 11);
    } else if (tool === 'pin') {
      // Hardwood rolling pin for dough kneading & shaping
      g.fillStyle(0x7a4b22, 1);
      g.fillRoundedRect(-44, -6, 88, 12, 6);
      g.fillStyle(0xd6a66c, 1);
      g.lineStyle(2, 0x855325, 1);
      g.fillRoundedRect(-28, -11, 56, 22, 8);
      g.strokeRoundedRect(-28, -11, 56, 22, 8);
      g.fillStyle(0xf2d3a2, 0.6);
      g.fillRoundedRect(-22, -7, 44, 6, 3);
    } else if (tool === 'sieve') {
      // Traditional perforated coconut-shell ladle (tempurung kelapa) for lacy Kue Rambut drizzle
      g.fillStyle(0x7a4a21, 1);
      g.fillRoundedRect(-3.5, -48, 7, 36, 3);
      g.fillStyle(0x6e3f1c, 1);
      g.lineStyle(2, 0x3b1f0b, 1);
      g.fillEllipse(0, -4, 34, 24);
      g.strokeEllipse(0, -4, 34, 24);
      g.fillStyle(0xf7c957, 0.9);
      [-8, 0, 8].forEach((hx) => g.fillCircle(hx, 3, 2.2));
    } else if (tool === 'pestle') {
      // Shaded volcanic stone ulekan with curved grip & specular edge
      g.fillStyle(0x494038, 1);
      g.fillRoundedRect(-9, -34, 18, 58, 9);
      g.fillStyle(0x7d7065, 1);
      g.fillRoundedRect(-7, -36, 14, 54, 7);
      g.fillStyle(0xa89b8e, 0.55);
      g.fillRoundedRect(-4, -30, 4, 40, 2);
      g.fillStyle(0x594e45, 1);
      g.lineStyle(2, 0x3b332c, 1);
      g.fillEllipse(0, 22, 26, 18);
      g.strokeEllipse(0, 22, 26, 18);
    } else if (tool === 'spatula') {
      g.fillStyle(0x7d461d, 1);
      g.fillRoundedRect(-5, -42, 10, 46, 5);
      g.fillStyle(0xb87333, 1);
      g.fillRoundedRect(-3, -40, 6, 40, 3);
      g.fillStyle(0xd99e4b, 1);
      g.lineStyle(2, 0x8c5b1a, 1);
      g.fillRoundedRect(-15, 2, 30, 24, 6);
      g.strokeRoundedRect(-15, 2, 30, 24, 6);
    } else if (tool === 'whisk') {
      g.fillStyle(0x0f3d2e, 1);
      g.fillRoundedRect(-6, -42, 12, 32, 6);
      g.fillStyle(0x1f6e55, 1);
      g.fillRoundedRect(-4, -39, 6, 26, 3);
      g.lineStyle(2.5, 0x9aa0a6, 1);
      g.strokeEllipse(0, 10, 26, 34);
      g.strokeEllipse(0, 10, 14, 34);
    } else if (tool === 'strainer') {
      g.fillStyle(0x9a3d1e, 1);
      g.fillRoundedRect(-5, -42, 10, 34, 5);
      g.lineStyle(3.5, 0x6b5c50, 1);
      g.fillStyle(0xfffdf7, 0.58);
      g.fillCircle(0, 8, 22);
      g.strokeCircle(0, 8, 22);
      g.lineStyle(1, 0xb0a090, 0.7);
      g.lineBetween(-14, 8, 14, 8);
      g.lineBetween(0, -6, 0, 22);
    } else if (tool === 'ladle') {
      // Dedicated stainless-steel soup ladle (centong kuah) holding broth/drink from step4
      g.fillStyle(0x3a2618, 1);
      g.fillRoundedRect(-4, -46, 8, 16, 4);
      g.fillStyle(0xa8b2ba, 1);
      g.fillRoundedRect(-2.5, -32, 5, 32, 2);
      g.fillStyle(0xcbd3da, 1);
      g.fillEllipse(0, 12, 34, 24);
      g.lineStyle(2.5, 0x6e7880, 1);
      g.strokeEllipse(0, 12, 34, 24);
      g.fillStyle(this.dish.step4.fillColor, 0.92);
      g.fillEllipse(0, 11, 26, 16);
      g.fillStyle(0xfffdf7, 0.26);
      g.fillEllipse(-5, 8, 10, 4);
    } else {
      g.fillStyle(0x6b4310, 1);
      g.fillRoundedRect(-5, -42, 10, 44, 5);
      g.fillStyle(0x9c641e, 1);
      g.fillRoundedRect(-3, -40, 5, 38, 2);
      g.fillStyle(0xc97b2e, 1);
      g.lineStyle(2, 0x7d461d, 1);
      g.fillCircle(0, 10, 17);
      g.strokeCircle(0, 10, 17);
      g.fillStyle(0xffe07d, 0.92);
      g.fillEllipse(0, 6, 22, 8);
    }
    this.toolContainer.add(g);
  }

  private moveVesselCenter(nx: number, ny: number): void {
    const { width, height } = this.scale;
    const cfg = this.getActivePhaseCfg();
    let minX: number;
    let maxX: number;
    let minY: number;
    let maxY: number;

    if (this.isNarrowLayout) {
      minX = 78;
      maxX = width - 78;
      if (this.cookStep === 1) {
        minY = Math.max(428, height - 188);
        maxY = height - 138;
      } else {
        minY = 225;
        maxY = height - 148;
      }
    } else {
      minX = cfg?.flames ? width * 0.54 : width * 0.54;
      maxX = cfg?.flames ? width * 0.69 : width * 0.88;
      minY = 225;
      maxY = height - 150;
    }

    const cx = Phaser.Math.Clamp(nx, minX, maxX);
    const cy = Phaser.Math.Clamp(ny, minY, maxY);
    this.workbenchCenter.x = cx;
    this.workbenchCenter.y = cy;

    this.vesselContainer.setPosition(cx, cy);
    this.rhythmGroup.setPosition(cx, cy - 10);
    this.steamEmitter.setPosition(cx, cy - 44);
    this.bubbleEmitter.setPosition(cx, cy - 14);
    this.pourCueTxt.setPosition(cx, cy + 84);
    this.children.list.forEach((obj) => {
      if (obj instanceof Phaser.GameObjects.Zone && obj.getData('arenaHit')) {
        obj.setPosition(cx, cy - 10);
      }
    });
  }

  private handleArenaPointerDown(ptr: Phaser.Input.Pointer): void {
    if (this.transitioning || this.dishFinished) return;

    if (this.cookStep === 1) {
      this.isMovingVessel = true;
      this.vesselMovedDist = 0;
      this.vesselDragStart = { x: ptr.x - this.workbenchCenter.x, y: ptr.y - this.workbenchCenter.y };
      sfx.dragPickup();
      const baseScale = this.isNarrowLayout ? 0.62 : 1;
      this.tweens.add({ targets: this.vesselContainer, scale: baseScale * 1.04, duration: 90, ease: 'Quad.easeOut' });
      return;
    }

    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;

    if (cfg.mode === 'pound') {
      this.isMovingVessel = true;
      this.vesselMovedDist = 0;
      this.vesselDragStart = { x: ptr.x - this.workbenchCenter.x, y: ptr.y - this.workbenchCenter.y };
    } else if (cfg.mode === 'slice') {
      this.sliceSwipeStartY = ptr.y;
      this.executeSliceChop();
    } else if (cfg.mode === 'knead') {
      this.lastSwipeX = ptr.x;
      this.swipeAccum = 0;
      this.executeKneadStroke(this.lastKneadDir === 1 ? -1 : 1);
    } else if (cfg.mode === 'drizzle') {
      this.isDraggingArena = true;
      const lx = Phaser.Math.Clamp(ptr.x - this.workbenchCenter.x, -64, 64);
      const ly = Phaser.Math.Clamp(ptr.y - this.workbenchCenter.y, -32, 16);
      this.drizzleLastPt = { x: lx, y: ly };
      this.advanceDrizzle(lx, ly, true);
    } else if (cfg.mode === 'bake') {
      this.rotateBakeTray();
    } else if (cfg.mode === 'steep') {
      if (!this.tryPopSteepBubbleAt(ptr.x, ptr.y)) {
        this.popNextSteepBubble();
      }
    } else if (cfg.mode === 'stir') {
      this.isDraggingArena = true;
      this.lastPointerAngle = Math.atan2(ptr.y - this.workbenchCenter.y, ptr.x - this.workbenchCenter.x);
      this.stirAccum = 0;
      this.advanceStir(3);
    } else if (cfg.mode === 'finish') {
      if (cfg.vessel === 'plate' || cfg.vessel === 'mug') {
        if (!this.pourCompletedStage) {
          this.isHoldingPour = true;
        } else {
          const gIdx = this.findGarnishAt(ptr.x, ptr.y);
          if (gIdx >= 0 && !this.garnishesPlaced[gIdx]) {
            this.placeGarnish(gIdx);
          } else {
            this.placeNextGarnish();
          }
        }
      } else if (cfg.vessel === 'mold') {
        if (this.moldCellsFilled.filter(Boolean).length < 6) {
          const slot = this.findMoldSlotAt(ptr.x, ptr.y);
          if (slot >= 0 && !this.moldCellsFilled[slot]) {
            this.pourMoldCell(slot);
          } else {
            this.pourNextEmptyMoldCell();
          }
        } else {
          this.lastSwipeX = ptr.x;
          this.swipeAccum = 0;
          this.advanceMoldPolish(1);
        }
      } else {
        this.lastSwipeX = ptr.x;
        this.swipeAccum = 0;
        this.triggerPackShake(this.lastSwipeDir === 1 ? -1 : 1, 7);
      }
    }
  }

  private handleGlobalPointerMove(ptr: Phaser.Input.Pointer): void {
    if (this.transitioning || this.dishFinished) return;

    // Freely reposition vessel on workbench mat during Phase 1 or Phase 2 drag
    if (this.isMovingVessel && ptr.isDown) {
      const dx = ptr.x - ptr.prevPosition.x;
      const dy = ptr.y - ptr.prevPosition.y;
      this.vesselMovedDist += Math.hypot(dx, dy);
      if (this.cookStep === 1 || this.vesselMovedDist >= 10) {
        this.moveVesselCenter(ptr.x - this.vesselDragStart.x, ptr.y - this.vesselDragStart.y);
        this.vesselContainer.setAngle(Phaser.Math.Clamp(dx * 0.45, -5.5, 5.5));
      }
      return;
    }

    if (this.cookStep <= 1) {
      const dist = Math.hypot(ptr.x - this.workbenchCenter.x, ptr.y - this.workbenchCenter.y);
      if (dist < 130) {
        this.vesselContainer.setAngle(Phaser.Math.Clamp((ptr.x - this.workbenchCenter.x) * 0.025, -2.5, 2.5));
      } else if (this.vesselContainer.angle !== 0) {
        this.vesselContainer.setAngle(0);
      }
      return;
    }

    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;

    if (cfg.mode === 'slice' && ptr.isDown && this.sliceSwipeStartY !== null) {
      if (Math.abs(ptr.y - this.sliceSwipeStartY) >= 48) {
        this.sliceSwipeStartY = ptr.y;
        this.executeSliceChop();
      }
      return;
    } else if (cfg.mode === 'knead' && ptr.isDown) {
      if (this.lastSwipeX === null) this.lastSwipeX = ptr.x;
      const dx = ptr.x - this.lastSwipeX;
      this.lastSwipeX = ptr.x;
      this.toolContainer.setPosition(Phaser.Math.Clamp(ptr.x - this.workbenchCenter.x, -56, 56), -22);
      if (Math.abs(dx) >= 18) {
        const dir: -1 | 1 = dx > 0 ? 1 : -1;
        if (dir !== this.lastKneadDir) {
          this.executeKneadStroke(dir);
          this.swipeAccum = 0;
          return;
        }
      }
      this.swipeAccum += Math.abs(dx);
      if (this.swipeAccum >= 52) {
        this.swipeAccum = 0;
        this.executeKneadStroke(dx >= 0 ? 1 : -1);
      }
      return;
    } else if (cfg.mode === 'drizzle' && this.isDraggingArena && ptr.isDown) {
      const lx = Phaser.Math.Clamp(ptr.x - this.workbenchCenter.x, -62, 62);
      const ly = Phaser.Math.Clamp(ptr.y - this.workbenchCenter.y, -28, 12);
      this.advanceDrizzle(lx, ly, false);
      return;
    } else if (cfg.mode === 'stir' && this.isDraggingArena && this.lastPointerAngle !== null) {
      const ang = Math.atan2(ptr.y - this.workbenchCenter.y, ptr.x - this.workbenchCenter.x);
      let diff = ang - this.lastPointerAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.lastPointerAngle = ang;

      this.toolOrbitAngle = ang;
      this.toolContainer.setPosition(Math.cos(ang) * 44, -46 + Math.sin(ang) * 14);
      this.toolContainer.setRotation(Math.cos(ang) * 0.25);

      this.stirAccum += Math.abs(diff);
      if (this.stirAccum >= 0.55) {
        this.stirAccum = 0;
        this.advanceStir(5);
      }
    } else if (cfg.mode === 'finish' && cfg.vessel === 'mold') {
      const filledTotal = this.moldCellsFilled.filter(Boolean).length;
      if (filledTotal < 6) {
        const hoverSlot = this.findMoldSlotAt(ptr.x, ptr.y);
        this.moldCellVisuals.forEach((cell) => {
          if (this.moldCellsFilled[cell.slotIdx]) return;
          if (cell.slotIdx === hoverSlot) {
            cell.ring.setStrokeStyle(2.5, 0xf7c957, 1).setFillStyle(0xf7c957, 0.24);
          } else {
            cell.ring.setStrokeStyle(2, 0xd98e04, 0.78).setFillStyle(0xf7c957, 0.1);
          }
        });
        if (ptr.isDown && hoverSlot >= 0 && !this.moldCellsFilled[hoverSlot]) {
          this.pourMoldCell(hoverSlot);
        }
      } else if (ptr.isDown) {
        if (this.lastSwipeX === null) this.lastSwipeX = ptr.x;
        const deltaX = ptr.x - this.lastSwipeX;
        this.lastSwipeX = ptr.x;
        this.swipeAccum += Math.abs(deltaX);
        this.toolContainer.setPosition(Phaser.Math.Clamp(ptr.x - this.workbenchCenter.x, -76, 76), -44);
        this.toolContainer.setRotation(Phaser.Math.Clamp(deltaX * 0.02, -0.35, 0.35));
        if (this.swipeAccum >= 52) {
          this.swipeAccum = 0;
          this.advanceMoldPolish(1);
        }
      }
    } else if (cfg.mode === 'finish' && ptr.isDown && cfg.vessel === 'pack') {
      if (this.lastSwipeX === null) this.lastSwipeX = ptr.x;
      const deltaX = ptr.x - this.lastSwipeX;
      this.lastSwipeX = ptr.x;
      this.toolContainer.setPosition(Phaser.Math.Clamp(ptr.x - this.workbenchCenter.x, -56, 56), -46);
      this.vesselContainer.setPosition(
        this.workbenchCenter.x + Phaser.Math.Clamp((ptr.x - this.workbenchCenter.x) * 0.32, -26, 26),
        this.workbenchCenter.y
      );
      if (Math.abs(deltaX) >= 16) {
        const dir: -1 | 1 = deltaX > 0 ? 1 : -1;
        if (dir !== this.lastSwipeDir) {
          this.triggerPackShake(dir, 9);
          this.swipeAccum = 0;
          return;
        }
      }
      this.swipeAccum += Math.abs(deltaX);
      if (this.swipeAccum >= 56) {
        this.swipeAccum = 0;
        this.triggerPackShake(deltaX >= 0 ? 1 : -1, 6);
      }
    }
  }

  private handleGlobalPointerUp(): void {
    if (this.isMovingVessel) {
      this.isMovingVessel = false;
      const cfg = this.getActivePhaseCfg();
      const baseScale = this.cookStep === 1 && this.isNarrowLayout ? 0.62 : 1;
      this.tweens.add({ targets: this.vesselContainer, angle: 0, scale: baseScale, duration: 180, ease: 'Back.easeOut' });
      if ((this.cookStep === 2 || this.cookStep === 3) && cfg?.mode === 'pound' && this.vesselMovedDist < 10) {
        this.executePoundHit();
      } else if (this.vesselMovedDist >= 10) {
        sfx.pourTick(0.25);
      }
      this.vesselMovedDist = 0;
    }
    this.isDraggingArena = false;
    this.lastPointerAngle = null;
    this.lastSwipeX = null;
    this.sliceSwipeStartY = null;
    this.drizzleLastPt = null;
    if (this.isHoldingPour) {
      this.releasePour();
    }
  }

  public toggleStovePower(): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg?.flames || this.transitioning || this.dishFinished) return;
    if (!this.stoveOn) this.igniteStove();
    else this.turnOffStove();
  }

  public igniteStove(): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg?.flames || this.stoveOn) return;
    this.stoveOn = true;
    this.targetHeatSetting = 34;
    this.currentHeat = Math.max(this.currentHeat, 30);
    sfx.stoveIgnite();

    this.flamesLayer.setVisible(true);
    this.flameHalo.setVisible(true);
    this.stoveKnobRing.setVisible(false);
    this.steamEmitter.start();
    this.bubbleEmitter.start();
    if (cfg.mode === 'stir') {
      this.swirlGuideRing.setVisible(this.phaseProgress < 20);
    }

    // Spark burst over burner ring
    this.spiceEmitter.setParticleTint([0x54baff, 0xfffdf7, 0xf7c957]);
    this.spiceEmitter.explode(14, this.workbenchCenter.x, this.workbenchCenter.y + 18);

    this.phaseSubText.setText(cfg.instruction);
    this.setChefReaction('chef-cook', `Burner is lit! Set heat to ${cfg.targetLabel || 'Target Heat'} and stir.`);
    this.spawnCallout('★ CLICK! Burner Lit!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#175743');
    this.toastText.setText(`Burner ignited! Now dial to ${cfg.targetLabel || 'Target Heat'} and swirl the vessel.`);
    this.toastText.setColor('#0F3D2E');
    this.renderDomHud(true);
  }

  public turnOffStove(): void {
    const cfg = this.getActivePhaseCfg();
    this.stoveOn = false;
    this.targetHeatSetting = 16;
    sfx.stoveOff();
    this.flamesLayer.setVisible(false);
    this.flameHalo.setVisible(false);
    this.stoveKnobRing.setVisible(Boolean(cfg?.flames));
    this.steamEmitter.stop();
    this.bubbleEmitter.stop();
    if (cfg?.flames) {
      this.setChefReaction('chef-guide', 'Burner turned off. Click the stove knob again whenever you’re ready!');
      this.phaseSubText.setText(`Step 1: Click the Stove Knob ("Click!") → Step 2: Set ${cfg.targetLabel || 'Heat'} → Step 3: Swirl!`);
    }
    this.renderDomHud(true);
  }

  public setStoveHeat(val: number, playClick = true): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg?.flames) return;
    const clamped = Phaser.Math.Clamp(Math.round(val), 18, 96);
    const prev = this.targetHeatSetting;
    const justIgnited = !this.stoveOn;
    if (justIgnited) {
      this.igniteStove();
    }
    this.targetHeatSetting = clamped;
    if (playClick && !justIgnited) {
      sfx.heatAdjust(clamped, prev);
    }
    this.syncStoveDomState();
  }

  public nudgeHeat(delta: number): void {
    if (!this.stoveOn && delta > 0) {
      this.igniteStove();
      return;
    }
    if (!this.stoveOn) return;
    this.setStoveHeat(this.targetHeatSetting + delta, true);
  }

  public nudgeActionFallback(): void {
    if (this.cookStep === 1 || this.transitioning || this.dishFinished) return;
    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;
    if (cfg.flames && !this.stoveOn) {
      this.igniteStove();
      return;
    }
    if (cfg.mode === 'pound') this.executePoundHit();
    else if (cfg.mode === 'slice') this.executeSliceChop();
    else if (cfg.mode === 'knead') this.executeKneadStroke(this.lastKneadDir === 1 ? -1 : 1);
    else if (cfg.mode === 'drizzle') {
      const a = this.drizzleStrokes * 1.15;
      this.advanceDrizzle(Math.cos(a) * 42, -10 + Math.sin(a * 2) * 14, true);
    } else if (cfg.mode === 'bake') this.rotateBakeTray();
    else if (cfg.mode === 'steep') this.popNextSteepBubble();
    else if (cfg.mode === 'stir') this.advanceStir(6);
    else if (cfg.vessel === 'plate' || cfg.vessel === 'mug') {
      if (this.pourCompletedStage) this.placeNextGarnish();
    } else if (cfg.vessel === 'mold') {
      if (this.moldCellsFilled.filter(Boolean).length < 6) this.pourNextEmptyMoldCell();
      else this.advanceMoldPolish(1);
    } else if (cfg.vessel === 'pack') {
      this.triggerPackShake(this.lastSwipeDir === 1 ? -1 : 1, 7);
    } else this.advanceFinishAction(14);
  }

  private getActiveHeatTarget(cfg?: CookingPhaseDef | null): {
    targetHeat: number;
    targetLabel: string;
    heatGuide: string;
    tol: number;
    isStage2: boolean;
  } {
    const isStage2 = Boolean(cfg?.midHeat != null && this.phaseProgress >= 50);
    return {
      targetHeat: isStage2 ? (cfg!.midHeat as number) : (cfg?.targetHeat ?? 55),
      targetLabel: isStage2 ? (cfg?.midLabel || 'Stage 2 Heat') : (cfg?.targetLabel || 'Med Heat'),
      heatGuide: isStage2 ? (cfg?.midGuide || cfg?.heatGuide || '') : (cfg?.heatGuide || ''),
      tol: cfg?.heatTolerance ?? 16,
      isStage2
    };
  }

  private executePoundHit(): void {
    const cfg = this.getActivePhaseCfg() || this.dish.step2;
    const diff = Math.abs(this.rhythmScale - 1.0);
    const isPerfect = diff <= 0.28;
    if (isPerfect) {
      this.perfectHits++;
      this.combo++;
    } else {
      this.combo = 0;
    }

    sfx.pound(isPerfect);
    this.cameras.main.shake(90, isPerfect ? 0.004 : 0.002);

    const poundOffsets = [-32, 0, 32];
    const tx = poundOffsets[this.poundTargetIdx % poundOffsets.length];

    // Pestle slams into the targeted spice cluster inside the mortar
    this.tweens.killTweensOf(this.toolContainer);
    this.toolContainer.setPosition(tx, -54);
    this.tweens.add({
      targets: this.toolContainer,
      y: -18,
      scaleY: 1.08,
      duration: 95,
      yoyo: true,
      ease: 'Cubic.easeIn'
    });
    this.tweens.add({
      targets: this.vesselContainer,
      scaleX: 1.06,
      scaleY: 0.91,
      duration: 100,
      yoyo: true
    });

    // Advance target reticle to the next spice spot
    this.poundTargetIdx = (this.poundTargetIdx + 1) % poundOffsets.length;
    this.tweens.add({
      targets: this.poundReticle,
      x: poundOffsets[this.poundTargetIdx],
      duration: 180,
      ease: 'Cubic.easeOut'
    });

    const inc = isPerfect ? 14 : 7;
    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    const crushRatio = this.phaseProgress / 100;

    // Bounce & flatten spice chunks into creamy ground paste inside the vessel
    this.contentsLayer.list.forEach((child, i) => {
      const container = child as Phaser.GameObjects.Container;
      const baseY = (container.getData('homeY') as number) ?? container.y;
      const baseScale = Math.max(0.52, 1 - crushRatio * 0.46);
      container.y = baseY;
      this.tweens.add({
        targets: container,
        y: baseY - 10 - (i % 2) * 3,
        scale: baseScale + 0.14,
        duration: 85,
        yoyo: true,
        ease: 'Cubic.easeOut',
        onComplete: () => container.setScale(baseScale)
      });
    });

    // Gradually expand rich ground spice paste pool in the cobek/mortar — or flattened golden corn flakes on Batu Titi stone!
    if (cfg.vessel === 'stone') {
      const flake = this.add.ellipse(tx + (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 16, 15, 9, isPerfect ? 0xf7c957 : 0xe3b23c);
      flake.setStrokeStyle(1, 0x8c5b1a, 0.85);
      flake.setRotation((Math.random() - 0.5) * 0.9);
      this.mechanicLayer.add(flake);
      this.tweens.add({ targets: flake, scaleX: { from: 0.4, to: 1.1 }, scaleY: { from: 1.5, to: 0.72 }, duration: 180, ease: 'Back.easeOut' });
    } else if (crushRatio > 0.12) {
      const pasteW = 48 + crushRatio * 84;
      const pasteH = 20 + crushRatio * 28;
      this.liquidGfx.fillStyle(cfg.fillColor, 0.25 + crushRatio * 0.52);
      this.liquidGfx.fillEllipse(0, -2, pasteW, pasteH);
      this.liquidGfx.fillStyle(0xfffdf7, 0.14);
      this.liquidGfx.fillEllipse(-12, -5, pasteW * 0.45, pasteH * 0.35);
    }

    // Expanding shockwave at the active spot
    const wave = this.add.circle(this.workbenchCenter.x + tx, this.workbenchCenter.y - 10, 28, 0xd98e04, 0).setStrokeStyle(3, isPerfect ? 0x2c9b76 : 0xd98e04, 0.95);
    this.tweens.add({
      targets: wave,
      scale: 2.1,
      alpha: 0,
      duration: 360,
      onComplete: () => wave.destroy()
    });

    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(isPerfect ? 13 : 6, this.workbenchCenter.x + tx, this.workbenchCenter.y - 12);

    this.updateProgressBar();
    this.addArcadeScore(isPerfect ? 150 : 75, isPerfect ? 'PERFECT!' : '');
    const stageText =
      this.phaseProgress < 35
        ? 'Coarse crush started! Keep pounding on the glowing green ring!'
        : this.phaseProgress < 75
        ? 'Spice oils releasing nicely! Crush across all clusters!'
        : 'Almost silky smooth! Finish the final aromatic pounds!';
    this.setChefReaction(isPerfect ? 'chef-happy' : 'chef-cook', stageText);
    this.toastText.setText(stageText);

    this.spawnCallout(
      isPerfect ? `★ PERFECT! +${inc}%` : `GOOD +${inc}%`,
      this.workbenchCenter.x + tx,
      this.workbenchCenter.y - 78,
      isPerfect ? '#175743' : '#D98E04'
    );

    if (this.phaseProgress >= 100) {
      this.completeCurrentPhase();
    }
  }

  private advanceStir(baseInc: number): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;

    if (cfg.flames && !this.stoveOn) {
      sfx.pickWrong();
      this.tweens.add({ targets: this.vesselContainer, x: this.workbenchCenter.x + 5, duration: 55, yoyo: true, repeat: 1 });
      this.setChefReaction('chef-oops', 'Burner is still OFF! Click Turn ON on the stove panel first!');
      this.spawnCallout('TURN ON BURNER FIRST!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#B8522E');
      this.toastText.setText('Burner is OFF! Click Turn ON first to ignite the flame.');
      this.toastText.setColor('#8F2D12');
      return;
    }

    this.toolOrbitAngle += 0.9;
    this.toolContainer.setPosition(Math.cos(this.toolOrbitAngle) * 38, -46 + Math.sin(this.toolOrbitAngle) * 12);
    this.swirlRotation += 0.55;

    // Animated glossy concentric swirl ripples inside the cooking liquid
    this.swirlGfx.clear();
    const sy = cfg.flames ? -12 : -2;
    this.swirlGfx.lineStyle(2.5, 0xfffdf7, 0.45);
    this.swirlGfx.beginPath();
    this.swirlGfx.arc(0, sy, 36, this.swirlRotation, this.swirlRotation + Math.PI * 1.15);
    this.swirlGfx.strokePath();
    this.swirlGfx.lineStyle(2, 0xf7c957, 0.4);
    this.swirlGfx.beginPath();
    this.swirlGfx.arc(0, sy, 22, -this.swirlRotation * 1.2, -this.swirlRotation * 1.2 + Math.PI * 0.95);
    this.swirlGfx.strokePath();

    // Physically orbit & progressively emulsify/blend loose ingredients inside the swirling vessel!
    const blendRatio = this.phaseProgress / 100;
    this.contentsLayer.list.forEach((child, i) => {
      const item = child as Phaser.GameObjects.Container;
      const baseR = (item.getData('orbitR') as number) ?? 26;
      const baseA = (item.getData('orbitA') as number) ?? i * 1.1;
      const dissolves = Boolean(item.getData('dissolves'));
      const ang = baseA + this.swirlRotation * (0.55 + (i % 3) * 0.12);
      const shrinkR = Math.max(8, baseR * (1 - blendRatio * (dissolves ? 0.45 : 0.18)));
      item.setPosition(Math.cos(ang) * shrinkR, Math.sin(ang) * (shrinkR * 0.38));
      item.setRotation(Math.sin(ang) * 0.25);
      if (dissolves) {
        item.setAlpha(Math.max(0.18, 0.96 - blendRatio * 0.78));
        item.setScale(Math.max(0.45, 1 - blendRatio * 0.5));
      }
    });

    const activeHeat = this.getActiveHeatTarget(cfg);
    let mult = 1.0;
    let inSweetSpot = true;
    if (cfg.flames && cfg.targetHeat != null) {
      inSweetSpot = Math.abs(this.currentHeat - activeHeat.targetHeat) <= activeHeat.tol;
      mult = inSweetSpot ? 1.45 : 0.45;
    }

    if (this.sizzleCooldown <= 0) {
      sfx.sizzle(this.currentHeat);
      this.sizzleCooldown = 120;
    }

    const inc = Math.max(1, Math.round(baseInc * mult));
    const prevBucket = Math.floor(this.phaseProgress / 25);
    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    const newBucket = Math.floor(this.phaseProgress / 25);
    if (this.phaseProgress >= 18) this.swirlGuideRing.setVisible(false);

    // Smooth real-time culinary color transformation (e.g., Rendang white santan -> golden kalio -> dark caramelized dedak!)
    if (cfg.startFillColor != null) {
      this.updateLiveLiquidColor(cfg);
    }

    // Non-heated Kacang batter toss builds visible crispy golden glaze in bowl
    if (!cfg.flames && cfg.vessel === 'bowl') {
      const coat = this.phaseProgress / 100;
      this.liquidGfx.fillStyle(cfg.fillColor, 0.14 + coat * 0.45);
      this.liquidGfx.fillEllipse(0, 6, 86 + coat * 46, 34 + coat * 20);
    }

    // Dynamic mid-cook temperature shift at 50%!
    if (cfg.flames && cfg.midHeat != null && this.phaseProgress >= 50 && !this.heatMidAnnounced) {
      this.heatMidAnnounced = true;
      const newZoneY = 78 - (cfg.midHeat / 100) * 148;
      this.tweens.add({ targets: this.heatZoneRect, y: newZoneY, duration: 400, ease: 'Cubic.easeOut' });
      sfx.knobClick(cfg.midHeat);
      sfx.tone(720, 0.14, 'triangle', 0.1);
      this.spawnCallout(`CHANGE HEAT → ${cfg.midLabel || 'NEW ZONE'}!`, this.workbenchCenter.x, this.workbenchCenter.y - 84, '#0F3D2E');
      this.toastText.setText(cfg.midGuide || `Halfway cooked! Now adjust burner to ${cfg.midLabel}!`);
      this.toastText.setColor('#0F3D2E');
      this.setChefReaction('chef-guide', cfg.midGuide || `Great! Now shift flame to ${cfg.midLabel} and keep swirling!`);
      this.renderDomHud(true);
    } else if (inSweetSpot) {
      this.setChefReaction('chef-cook', `Aroma rising! Keep swirling smoothly at ${activeHeat.targetLabel}!`);
    } else if (cfg.flames) {
      this.setChefReaction(
        'chef-oops',
        this.currentHeat < activeHeat.targetHeat
          ? `Flame is too low! Turn it up to ${activeHeat.targetLabel}!`
          : `Flame is too high! Turn it down to ${activeHeat.targetLabel}!`
      );
    }

    this.addArcadeScore(inSweetSpot ? 75 : 30);
    this.tweens.add({ targets: this.vesselContainer, angle: { from: -2, to: 2 }, duration: 90, yoyo: true });
    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(inSweetSpot ? 7 : 3, this.workbenchCenter.x, this.workbenchCenter.y - 12);

    if (newBucket > prevBucket || this.phaseProgress === 100) {
      const word = inSweetSpot
        ? cfg.callouts[newBucket % cfg.callouts.length]
        : this.currentHeat < activeHeat.targetHeat
        ? '▲ BOOST HEAT!'
        : '▼ LOWER HEAT!';
      this.spawnCallout(word, this.workbenchCenter.x, this.workbenchCenter.y - 78, inSweetSpot ? '#175743' : '#B8522E');
    }

    this.updateProgressBar();
    this.syncStoveDomState();
    if (this.phaseProgress >= 100) {
      this.completeCurrentPhase();
    }
  }

  private releasePour(): void {
    this.isHoldingPour = false;
    this.pourStreamGfx.clear();
    this.toolContainer.setRotation(0.12);
    const cfg = this.dish.step4;
    const hitSweet = this.pourLevel >= 74 && this.pourLevel <= 97;
    if (hitSweet) {
      this.perfectHits++;
      sfx.pourSplash();
      this.addArcadeScore(220, 'PERFECT!');
      this.spiceEmitter.setParticleTint(cfg.particleColors);
      this.spiceEmitter.explode(14, this.workbenchCenter.x, this.workbenchCenter.y - 10);

      if (cfg.garnishes && cfg.garnishes.length > 0) {
        const isMug = cfg.vessel === 'mug';
        const isSpoonPlate = cfg.vessel === 'plate' && cfg.tool === 'spoon';
        const vesselNoun = isMug ? 'mug' : isSpoonPlate ? 'plate' : 'bowl';
        const actionDone = isMug ? 'Poured cleanly!' : isSpoonPlate ? 'Plated cleanly!' : 'Broth poured cleanly!';
        const reactionPrefix = isSpoonPlate ? 'Spot-on plating!' : 'Spot-on pour!';

        this.pourCompletedStage = true;
        this.pourGroup.setVisible(false);
        this.phaseProgress = 50;
        this.updateProgressBar();
        this.initFinishGarnishes(cfg.garnishes);
        this.pourCueTxt.setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 88);
        this.pourCueTxt
          .setText(`Step 2/2: TAP all ${cfg.garnishes.length} garnishes around the ${vesselNoun} (0/${cfg.garnishes.length})`)
          .setColor('#0F3D2E')
          .setBackgroundColor('#E4F5EC')
          .setVisible(true);
        this.toastText.setText(`${actionDone} Now tap all ${cfg.garnishes.length} garnishes to finish ${this.dish.name}!`);
        this.setChefReaction('chef-happy', `${reactionPrefix} Now place the ${cfg.garnishes.length} traditional garnishes!`);
        this.spawnCallout(isSpoonPlate ? '★ PLATED! ADD GARNISH!' : '★ POUR SET! ADD GARNISH!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#175743');
        this.renderDomHud(true);
      } else {
        this.phaseProgress = 100;
        this.updateProgressBar();
        this.pourCueTxt.setVisible(false);
        this.pourStatusTxt.setText('PERFECT! ★').setColor('#0F3D2E');
        this.setChefReaction('chef-happy', `Perfection! Your ${this.dish.name} looks balanced and mouthwatering!`);
        this.spawnCallout('★ PERFECT FINISH!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#175743');
        this.completeCurrentPhase();
      }
    } else if (this.pourLevel > 97) {
      this.pourLevel = 28;
      this.pourFillRect.setDisplaySize(18, Math.max(2, (28 / 100) * 148));
      this.pourFillRect.setFillStyle(0x175743);
      if (this.pourPlatingImg) this.pourPlatingImg.setAlpha(0.45);
      this.pourStatusTxt.setText('SPILLED!').setColor('#B8522E');
      this.pourCueTxt.setText('Overflowed! HOLD again and release inside the Gold Zone').setColor('#8F2D12').setBackgroundColor('#FBE9E2');
      sfx.pickWrong();
      this.setChefReaction('chef-oops', 'Oops, it spilled! Hold gently and release right inside the Gold Zone!');
      this.spawnCallout('✗ SPILLED! Try again', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#B8522E');
    } else {
      this.phaseProgress = Math.max(this.phaseProgress, Math.round((this.pourLevel / 100) * 44));
      this.updateProgressBar();
      this.pourStatusTxt.setText(`${Math.round(this.pourLevel)}%`).setColor('#175743');
      this.setChefReaction('chef-guide', 'Almost there! Hold a little longer to reach the Gold Zone!');
      this.pourCueTxt
        .setText(`Keep HOLDING (+${Math.max(1, Math.round(76 - this.pourLevel))}%) to reach the GOLD ZONE!`)
        .setColor('#8A5800')
        .setBackgroundColor('#FDF6E4');
      this.spawnCallout('Hold to Gold Zone!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#D98E04');
    }
  }

  private initFinishGarnishes(garnishes: Array<{ id: string; label: string; color: number }>): void {
    this.garnishGroup.removeAll(true);
    this.garnishGroup.setVisible(true);
    this.garnishesPlaced = garnishes.map(() => false);
    this.garnishVisuals = [];

    const positions = [
      { cx: -102, cy: -50 },
      { cx: 102, cy: -50 },
      { cx: 0, cy: 52 }
    ];

    garnishes.forEach((gItem, idx) => {
      const pos = positions[idx % positions.length];
      const chip = this.add.container(pos.cx, pos.cy);
      const pill = this.add.graphics();
      pill.fillStyle(0xfffdf7, 0.98);
      pill.lineStyle(2.5, gItem.color, 1);
      pill.fillRoundedRect(-52, -16, 104, 32, 16);
      pill.strokeRoundedRect(-52, -16, 104, 32, 16);
      const dot = this.add.circle(-35, 0, 6.5, gItem.color, 1);
      const txt = this.add
        .text(8, 0, gItem.label, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#2B180D'
        })
        .setOrigin(0.5);
      txt.setResolution(2);
      chip.add([pill, dot, txt]);

      this.tweens.add({
        targets: chip,
        y: pos.cy - 4,
        duration: 720,
        delay: idx * 110,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.garnishGroup.add(chip);
      this.garnishVisuals.push({ cx: pos.cx, cy: pos.cy, chip, idx });
    });
  }

  private findGarnishAt(pointerX: number, pointerY: number): number {
    const lx = pointerX - this.workbenchCenter.x;
    const ly = pointerY - this.workbenchCenter.y;
    for (let i = 0; i < this.garnishVisuals.length; i++) {
      const g = this.garnishVisuals[i];
      if (!this.garnishesPlaced[g.idx] && Math.abs(lx - g.cx) <= 56 && Math.abs(ly - g.cy) <= 22) {
        return g.idx;
      }
    }
    return -1;
  }

  private placeNextGarnish(): void {
    const nextIdx = this.garnishesPlaced.findIndex((p) => !p);
    if (nextIdx >= 0) this.placeGarnish(nextIdx);
  }

  private placeGarnish(idx: number): void {
    if (this.transitioning || this.dishFinished || idx < 0 || idx >= this.garnishesPlaced.length || this.garnishesPlaced[idx]) return;
    const gVisual = this.garnishVisuals[idx];
    const gDef = this.dish.step4.garnishes?.[idx];
    if (!gVisual || !gDef) return;

    this.garnishesPlaced[idx] = true;
    const placedCount = this.garnishesPlaced.filter(Boolean).length;
    const totalCount = this.garnishesPlaced.length;

    this.tweens.killTweensOf(gVisual.chip);
    this.tweens.add({
      targets: gVisual.chip,
      x: (idx - 1) * 16,
      y: -8,
      scale: 0.45,
      alpha: 0,
      duration: 280,
      ease: 'Back.easeIn'
    });

    sfx.pickCorrect(placedCount);
    this.time.delayedCall(120, () => sfx.pourSplash());
    this.tweens.add({ targets: this.vesselContainer, scaleY: 0.96, scaleX: 1.03, duration: 80, yoyo: true });
    this.spiceEmitter.setParticleTint([gDef.color, 0xf7c957, 0xfffdf7]);
    this.spiceEmitter.explode(10, this.workbenchCenter.x, this.workbenchCenter.y - 6);
    this.addArcadeScore(140);
    this.spawnCallout(`+ ${gDef.label.toUpperCase()}!`, this.workbenchCenter.x, this.workbenchCenter.y - 72, '#175743');

    this.phaseProgress = Math.min(100, 50 + Math.round((placedCount / totalCount) * 50));
    this.updateProgressBar();
    this.pourCueTxt.setText(
      placedCount < totalCount
        ? `Step 2/2: TAP remaining garnishes (${placedCount}/${totalCount} placed)`
        : 'All garnishes plated neatly!'
    );
    this.toastText.setText(
      placedCount < totalCount
        ? `Added ${gDef.label}! Place the remaining ${totalCount - placedCount} garnish${totalCount - placedCount === 1 ? '' : 'es'}.`
        : `Beautifully plated with all ${totalCount} ${store.getIsland().name} garnishes!`
    );
    this.setChefReaction(
      placedCount === totalCount ? 'chef-happy' : 'chef-cook',
      placedCount === totalCount ? 'Looks restaurant-worthy! Ready to serve!' : `Lovely! Add ${totalCount - placedCount} more garnish!`
    );
    this.renderDomHud(true);

    if (placedCount >= totalCount) {
      this.time.delayedCall(340, () => this.completeCurrentPhase());
    }
  }

  private triggerPackShake(dir: -1 | 1, inc: number): void {
    const cfg = this.dish.step4;
    if (this.transitioning || this.dishFinished || cfg.vessel !== 'pack') return;

    this.lastSwipeDir = dir;
    this.packDrainCount++;

    sfx.pourTick(this.phaseProgress / 100);
    sfx.tone(440 + this.packDrainCount * 22, 0.065, 'triangle', 0.08);
    this.tweens.killTweensOf(this.vesselContainer);
    this.tweens.add({
      targets: this.vesselContainer,
      x: this.workbenchCenter.x + dir * 13,
      angle: dir * 3.5,
      duration: 85,
      yoyo: true,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.vesselContainer.setPosition(this.workbenchCenter.x, this.workbenchCenter.y).setAngle(0);
      }
    });

    // Bounce crunchy peanuts inside the strainer basket & drop tiny golden oil droplets down
    this.contentsLayer.list.forEach((child, i) => {
      const dot = child as Phaser.GameObjects.Ellipse;
      this.tweens.add({
        targets: dot,
        y: dot.y - 9 - (i % 3) * 3,
        duration: 85,
        yoyo: true,
        ease: 'Quad.easeOut'
      });
    });
    for (let d = 0; d < 2; d++) {
      const oilDrop = this.add.circle(this.workbenchCenter.x + (Math.random() - 0.5) * 70, this.workbenchCenter.y + 18, 3.2, 0xf7c957, 0.85).setDepth(22);
      this.tweens.add({
        targets: oilDrop,
        y: oilDrop.y + 42,
        alpha: 0,
        duration: 280,
        onComplete: () => oilDrop.destroy()
      });
    }

    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(6, this.workbenchCenter.x + dir * 18, this.workbenchCenter.y - 12);
    this.addArcadeScore(95);

    const prevBucket = Math.floor(this.phaseProgress / 34);
    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    const newBucket = Math.floor(this.phaseProgress / 34);
    if (newBucket > prevBucket || this.phaseProgress >= 100) {
      this.spawnCallout(dir > 0 ? 'TOSS RIGHT!' : 'TOSS LEFT!', this.workbenchCenter.x, this.workbenchCenter.y - 76, '#175743');
    }

    this.pourCueTxt.setText(
      this.phaseProgress < 100
        ? `SWIPE BACK & FORTH LEFT ↔ RIGHT (${this.phaseProgress}% drained)`
        : `Excess oil drained! Crispy ${this.dish.name} sealed!`
    );
    this.setChefReaction(
      this.phaseProgress >= 100 ? 'chef-happy' : 'chef-cook',
      this.phaseProgress < 45
        ? 'Great rhythm! Shake briskly Left ↔ Right to toss off cooking oil!'
        : this.phaseProgress < 85
        ? 'Hear that crisp rattle! Keep tossing Left ↔ Right!'
        : 'Light, dry, and super crunchy! Almost sealed!'
    );

    this.updateProgressBar();
    this.renderDomHud(true);
    if (this.phaseProgress >= 100) {
      this.time.delayedCall(220, () => this.completeCurrentPhase());
    }
  }

  private initMoldCells(fillColor: number): void {
    this.moldGroup.removeAll(true);
    this.moldGroup.setVisible(true);
    this.moldCellVisuals = [];

    const restoredFilledCount = this.phaseProgress > 0 ? Math.min(5, Math.round((this.phaseProgress / 100) * 6)) : 0;
    this.moldCellsFilled = Array.from({ length: 6 }, (_, i) => i < restoredFilledCount);

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const slotIdx = r * 3 + c;
        const cx = -80 + c * 56 + 23;
        const cy = -24 + r * 42 + 16;
        const isFilled = this.moldCellsFilled[slotIdx];

        const ring = this.add
          .rectangle(cx, cy, 48, 34, 0xf7c957, isFilled ? 0 : 0.1)
          .setStrokeStyle(2, 0xd98e04, isFilled ? 0 : 0.78);
        if (!isFilled) {
          this.tweens.add({
            targets: ring,
            alpha: { from: 0.95, to: 0.35 },
            duration: 780,
            delay: slotIdx * 90,
            yoyo: true,
            repeat: -1
          });
        } else {
          ring.setAlpha(0);
        }

        const choco = this.add.graphics().setPosition(cx, cy);
        choco.fillStyle(fillColor, 1);
        choco.fillRoundedRect(-23, -16, 46, 32, 6);
        choco.fillStyle(0x6d422a, 0.7);
        choco.fillRoundedRect(-21, -14, 42, 10, 4);
        choco.lineStyle(1.5, 0x2b180d, 0.85);
        choco.strokeRoundedRect(-23, -16, 46, 32, 6);
        choco.setScale(isFilled ? 1 : 0.01).setAlpha(isFilled ? 1 : 0);

        const gloss = this.add.graphics().setPosition(cx, cy);
        gloss.fillStyle(0xfffdf7, 0.34);
        gloss.fillRoundedRect(-18, -12, 28, 5, 2.5);
        gloss.fillStyle(0xfffdf7, 0.16);
        gloss.fillRoundedRect(12, -12, 6, 5, 2);
        gloss.setAlpha(isFilled ? 1 : 0);

        this.moldGroup.add([ring, choco, gloss]);
        this.moldCellVisuals.push({ cx, cy, ring, choco, gloss, slotIdx });
      }
    }
  }

  private findMoldSlotAt(pointerX: number, pointerY: number): number {
    const lx = pointerX - this.workbenchCenter.x;
    const ly = pointerY - this.workbenchCenter.y;
    for (let i = 0; i < this.moldCellVisuals.length; i++) {
      const { cx, cy, slotIdx } = this.moldCellVisuals[i];
      if (Math.abs(lx - cx) <= 27 && Math.abs(ly - cy) <= 20) {
        return slotIdx;
      }
    }
    return -1;
  }

  private pourNextEmptyMoldCell(): void {
    const nextIdx = this.moldCellsFilled.findIndex((filled) => !filled);
    if (nextIdx >= 0) this.pourMoldCell(nextIdx);
  }

  private pourMoldCell(idx: number): void {
    if (this.transitioning || this.dishFinished || idx < 0 || idx >= 6 || this.moldCellsFilled[idx]) return;
    const cfg = this.dish.step4;
    if (cfg.vessel !== 'mold') return;

    const cell = this.moldCellVisuals[idx];
    if (!cell) return;

    this.moldCellsFilled[idx] = true;
    const filledCount = this.moldCellsFilled.filter(Boolean).length;

    // Fade out target highlight on this cavity
    this.tweens.killTweensOf(cell.ring);
    this.tweens.add({ targets: cell.ring, alpha: 0, scale: 1.08, duration: 160 });

    // Glide wooden spoon over this exact cavity & tilt to pour
    this.tweens.killTweensOf(this.toolContainer);
    this.tweens.add({
      targets: this.toolContainer,
      x: cell.cx,
      y: cell.cy - 54,
      rotation: -0.34,
      duration: 130,
      ease: 'Cubic.easeOut'
    });

    // Animated falling melted cacao ribbon + droplet into the cavity
    const streamGfx = this.add.graphics();
    const dropDot = this.add.circle(cell.cx, cell.cy - 40, 6.5, cfg.fillColor, 1);
    dropDot.setStrokeStyle(1.5, 0x9c5b2e, 0.95);
    this.moldGroup.add([streamGfx, dropDot]);

    const streamAnim = { t: 0 };
    this.tweens.add({
      targets: streamAnim,
      t: 1,
      duration: 320,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        streamGfx.clear();
        const p = streamAnim.t;
        const topY = p < 0.55 ? cell.cy - 44 : Phaser.Math.Linear(cell.cy - 44, cell.cy, (p - 0.55) / 0.45);
        const botY = p < 0.55 ? Phaser.Math.Linear(cell.cy - 34, cell.cy + 2, p / 0.55) : cell.cy + 2;
        if (botY - topY > 2) {
          streamGfx.lineStyle(9, cfg.fillColor, 0.96);
          streamGfx.lineBetween(cell.cx, topY, cell.cx, botY);
          streamGfx.lineStyle(3, 0x9c5b2e, 0.9);
          streamGfx.lineBetween(cell.cx - 1.5, topY + 2, cell.cx - 1.5, botY - 2);
        }
        dropDot.setPosition(cell.cx, Math.min(cell.cy, botY));
        dropDot.setAlpha(p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1);
      },
      onComplete: () => {
        streamGfx.destroy();
        dropDot.destroy();
      }
    });

    // Melted puddle spreads to fill the mold cavity, then cools with satin cocoa gloss
    cell.choco.setScale(0.24).setAlpha(0.95);
    this.tweens.add({
      targets: cell.choco,
      scale: 1,
      alpha: 1,
      delay: 120,
      duration: 250,
      ease: 'Back.easeOut'
    });
    cell.gloss.setAlpha(0);
    this.tweens.add({
      targets: cell.gloss,
      alpha: 1,
      delay: 280,
      duration: 210,
      ease: 'Sine.easeOut'
    });

    sfx.pourTick(filledCount / 6);
    this.time.delayedCall(110, () => sfx.pourSplash());
    this.tweens.add({ targets: this.vesselContainer, scaleY: 0.97, scaleX: 1.02, duration: 75, yoyo: true });
    this.spiceEmitter.setParticleTint([0x4b2e1e, 0xd98e04, 0xfffdf7]);
    this.spiceEmitter.explode(9, this.workbenchCenter.x + cell.cx, this.workbenchCenter.y + cell.cy);
    this.addArcadeScore(120);
    this.spawnCallout(
      filledCount === 6 ? 'ALL 6 MOLDED!' : `FILLED ${filledCount}/6!`,
      this.workbenchCenter.x + cell.cx,
      this.workbenchCenter.y + cell.cy - 22,
      '#6A3D22'
    );

    const actLbl = cfg?.moldActionLabel || 'Fill Mold Slot';
    const finLbl = cfg?.moldFinishLabel || 'Polish & Chill Gloss';
    this.phaseProgress = Math.min(75, Math.round((filledCount / 6) * 75));
    this.updateProgressBar();
    this.pourCueTxt.setText(
      filledCount < 6
        ? `Step 1/2: CLICK or SWIPE each slot — ${actLbl} (${filledCount}/6)`
        : `Step 2/2: SWIPE LEFT ↔ RIGHT — ${finLbl}! (0/4)`
    );
    this.toastText.setText(
      filledCount < 6
        ? `${actLbl} ${filledCount} of 6 complete for ${this.dish.name}!`
        : `All 6 slots filled! Now swipe Left ↔ Right to ${finLbl.toLowerCase()}!`
    );
    this.setChefReaction(
      'chef-cook',
      filledCount < 6
        ? `Nice work! Complete the remaining ${6 - filledCount} ${this.dish.name} slot${6 - filledCount === 1 ? '' : 's'}!`
        : `Great! Now sweep Left ↔ Right 4 times to ${finLbl.toLowerCase()}!`
    );
    if (filledCount >= 6) {
      this.drawTool('spatula');
    }
    this.renderDomHud(true);
  }

  private advanceMoldPolish(stepInc: number): void {
    if (this.transitioning || this.dishFinished || this.moldCellsFilled.filter(Boolean).length < 6) return;
    const cfg = this.getActivePhaseCfg();
    const finLbl = cfg?.moldFinishLabel || 'Polish & Chill Gloss';
    this.moldPolishSweeps = Math.min(4, this.moldPolishSweeps + stepInc);
    this.phaseProgress = Math.min(100, 75 + Math.round((this.moldPolishSweeps / 4) * 25));
    this.updateProgressBar();

    sfx.pourTick(0.75 + this.moldPolishSweeps * 0.06);
    sfx.tone(620 + this.moldPolishSweeps * 55, 0.08, 'sine', 0.08);
    this.spiceEmitter.setParticleTint([0xfffdf7, 0xd98e04, 0x175743]);
    this.spiceEmitter.explode(10, this.workbenchCenter.x, this.workbenchCenter.y - 6);
    this.addArcadeScore(115);

    this.moldCellVisuals.forEach((cell, i) => {
      this.tweens.add({
        targets: cell.gloss,
        alpha: { from: 0.3, to: 1 },
        scaleX: { from: 0.9, to: 1.08 },
        duration: 180,
        delay: i * 25,
        yoyo: true
      });
    });

    this.spawnCallout(
      this.moldPolishSweeps >= 4 ? 'FINISHED!' : `${finLbl.toUpperCase()} ${this.moldPolishSweeps}/4`,
      this.workbenchCenter.x,
      this.workbenchCenter.y - 76,
      '#123B5D'
    );
    this.pourCueTxt.setText(
      this.moldPolishSweeps < 4
        ? `Step 2/2: SWIPE LEFT ↔ RIGHT — ${finLbl} (${this.moldPolishSweeps}/4)`
        : `All 6 ${this.dish.name} pieces finished & ready!`
    );
    this.toastText.setText(
      this.moldPolishSweeps < 4
        ? `${finLbl} sweep ${this.moldPolishSweeps} of 4 — keep going!`
        : `All 6 ${this.dish.name} pieces beautifully crafted & ready to serve!`
    );
    this.setChefReaction(
      this.moldPolishSweeps >= 4 ? 'chef-happy' : 'chef-cook',
      this.moldPolishSweeps >= 4 ? `Perfection! ${this.dish.name} is beautifully finished!` : `Keep sweeping Left ↔ Right (${4 - this.moldPolishSweeps} left)!`
    );
    this.renderDomHud(true);

    if (this.moldPolishSweeps >= 4) {
      this.time.delayedCall(340, () => this.completeCurrentPhase());
    }
  }

  private advanceFinishAction(inc: number): void {
    const cfg = this.dish.step4;
    sfx.tone(540 + this.phaseProgress * 2.4, 0.08, 'triangle', 0.07);
    this.tweens.add({ targets: this.vesselContainer, x: this.workbenchCenter.x + 7, duration: 60, yoyo: true, repeat: 1 });
    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(7, this.workbenchCenter.x, this.workbenchCenter.y - 12);
    this.addArcadeScore(110);
    this.setChefReaction('chef-cook', 'Looking great! Keep plating & packing neatly!');

    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    this.updateProgressBar();
    if (this.phaseProgress >= 100) {
      this.completeCurrentPhase();
    }
  }

  private updateLiveLiquidColor(cfg: CookingPhaseDef): void {
    const startCol = cfg.startFillColor ?? cfg.fillColor;
    const ratio = Phaser.Math.Clamp(this.phaseProgress / 100, 0, 1);
    const curCol = lerpHexColor(startCol, cfg.fillColor, ratio);
    this.liquidGfx.clear();
    if (cfg.vessel === 'pot') {
      const py = cfg.flames ? -6 : 4;
      this.liquidGfx.fillStyle(curCol, 0.92);
      this.liquidGfx.fillEllipse(0, py - 20, 142, 40);
      this.liquidGfx.fillStyle(0xfffdf7, 0.24);
      this.liquidGfx.fillEllipse(-22, py - 28, 48, 10);
    } else if (cfg.vessel === 'wok') {
      const ly = cfg.flames ? -12 : -2;
      this.liquidGfx.fillStyle(curCol, 0.9);
      this.liquidGfx.fillEllipse(0, ly, 146, 52);
      this.liquidGfx.fillStyle(0xfffdf7, 0.22);
      this.liquidGfx.fillEllipse(-24, ly - 10, 52, 12);
    }

    if (cfg.stageCallouts) {
      const milestone = this.phaseProgress >= 85 ? 2 : this.phaseProgress >= 48 ? 1 : 0;
      if (milestone > this.lastStageMilestone) {
        this.lastStageMilestone = milestone;
        const msg = cfg.stageCallouts[milestone];
        this.spawnCallout(msg, this.workbenchCenter.x, this.workbenchCenter.y - 84, '#0F3D2E');
        this.toastText.setText(msg);
        this.toastText.setColor('#0F3D2E');
      }
    }
  }

  // ── MECHANIC 1: PRECISION SLICING (Keripik Pisang, Keripik Keladi) ──
  private initSliceBoard(cfg: CookingPhaseDef): void {
    this.mechanicLayer.removeAll(true);
    this.contentsLayer.setVisible(false);
    this.sliceCount = 0;
    this.sliceGuideX = -46;
    this.sliceGuideDir = 1;

    this.sliceLogGfx = this.add.graphics();
    this.sliceStackLayer = this.add.container(58, 6);
    this.sliceGuideLine = this.add.graphics();
    this.mechanicLayer.add([this.sliceLogGfx, this.sliceStackLayer, this.sliceGuideLine]);
    this.redrawSliceLog(cfg);

    this.toolContainer.setPosition(-16, -42).setRotation(-0.18);
    this.pourCueTxt
      .setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84)
      .setText('SWIPE DOWN or TAP to slice crisp wafer-thin chips (0/8)')
      .setColor('#0F3D2E')
      .setBackgroundColor('#E4F5EC')
      .setVisible(true);
  }

  private redrawSliceLog(cfg: CookingPhaseDef): void {
    if (!this.sliceLogGfx) return;
    this.sliceLogGfx.clear();
    const remainRatio = Math.max(0.12, 1 - this.sliceCount / 8);
    const logW = Math.round(112 * remainRatio);
    const isTaro = this.dish.id === 'keripikkeladi';
    const outerCol = isTaro ? 0x8e6b8e : 0xe3b838;
    const innerCol = isTaro ? 0xf2e4f2 : 0xfff3b8;
    const edgeCol = isTaro ? 0x5c3e5e : 0xa37818;

    this.sliceLogGfx.fillStyle(outerCol, 1);
    this.sliceLogGfx.lineStyle(2.5, edgeCol, 1);
    this.sliceLogGfx.fillRoundedRect(-82, -16, logW, 38, 16);
    this.sliceLogGfx.strokeRoundedRect(-82, -16, logW, 38, 16);
    // Cut cross-section face on the right end
    this.sliceLogGfx.fillStyle(innerCol, 1);
    this.sliceLogGfx.fillEllipse(-82 + logW - 4, 3, 18, 34);
    this.sliceLogGfx.lineStyle(1.5, edgeCol, 0.85);
    this.sliceLogGfx.strokeEllipse(-82 + logW - 4, 3, 18, 34);
    if (isTaro) {
      this.sliceLogGfx.fillStyle(0x7c4a82, 0.65);
      [-5, 2, 8].forEach((dy, i) => this.sliceLogGfx!.fillCircle(-82 + logW - 4 + (i - 1) * 2, dy, 1.8));
    } else {
      this.sliceLogGfx.fillStyle(cfg.fillColor, 0.45);
      this.sliceLogGfx.fillCircle(-82 + logW - 4, 3, 5);
    }
  }

  private executeSliceChop(): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg || cfg.mode !== 'slice' || this.transitioning || this.dishFinished) return;

    this.sliceCount = Math.min(8, this.sliceCount + 1);
    this.combo++;
    sfx.sliceChop(this.combo);

    const cutX = -82 + Math.max(14, Math.round(112 * (1 - (this.sliceCount - 1) / 8)));
    this.tweens.killTweensOf(this.toolContainer);
    this.toolContainer.setPosition(cutX, -48).setRotation(-0.22);
    this.tweens.add({
      targets: this.toolContainer,
      y: -8,
      rotation: 0.14,
      duration: 85,
      yoyo: true,
      ease: 'Cubic.easeIn'
    });
    this.tweens.add({ targets: this.vesselContainer, scaleY: 0.96, scaleX: 1.02, duration: 75, yoyo: true });

    // Drop a freshly cut wafer into the neat side stack
    if (this.sliceStackLayer) {
      const isTaro = this.dish.id === 'keripikkeladi';
      const chip = this.add.ellipse(
        (this.sliceCount % 3 - 1) * 10,
        14 - this.sliceCount * 3.5,
        30,
        16,
        isTaro ? 0xf5e8f7 : 0xfff2a8
      );
      chip.setStrokeStyle(1.8, isTaro ? 0x7c4a82 : 0xc99624, 0.95);
      chip.setScale(0.4);
      this.sliceStackLayer.add(chip);
      this.tweens.add({ targets: chip, scale: 1, duration: 180, ease: 'Back.easeOut' });
    }

    this.redrawSliceLog(cfg);
    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(8, this.workbenchCenter.x + cutX, this.workbenchCenter.y);
    this.addArcadeScore(130, this.sliceCount === 8 ? 'CRISP!' : '');

    this.phaseProgress = Math.min(100, Math.round((this.sliceCount / 8) * 100));
    this.updateProgressBar();
    const word = cfg.callouts[(this.sliceCount - 1) % cfg.callouts.length];
    this.spawnCallout(`${word} (${this.sliceCount}/8)`, this.workbenchCenter.x, this.workbenchCenter.y - 76, '#175743');
    this.pourCueTxt.setText(
      this.sliceCount < 8
        ? `SWIPE DOWN or TAP to slice thin wafers (${this.sliceCount}/8)`
        : `All 8 uniform ${this.dish.name} wafers sliced!`
    );
    this.setChefReaction(
      this.sliceCount >= 8 ? 'chef-happy' : 'chef-cook',
      this.sliceCount >= 8 ? 'Paper-thin and even! Ready for crispy frying!' : `Crisp chop! ${8 - this.sliceCount} more slices to go!`
    );
    this.renderDomHud(true);

    if (this.sliceCount >= 8) {
      this.contentsLayer.setVisible(true);
      this.time.delayedCall(260, () => this.completeCurrentPhase());
    }
  }

  // ── MECHANIC 2: DOUGH KNEAD & SHAPE (Kerupuk Tulang Ikan, Amplang, Sagu Cookies) ──
  private initKneadBoard(cfg: CookingPhaseDef): void {
    this.mechanicLayer.removeAll(true);
    this.contentsLayer.setVisible(false);
    this.kneadStrokes = 0;
    this.lastKneadDir = 0;

    this.doughContainer = this.add.container(0, 4);
    this.doughGfx = this.add.graphics();
    this.doughContainer.add(this.doughGfx);
    this.mechanicLayer.add(this.doughContainer);
    this.redrawDough(cfg);

    this.toolContainer.setPosition(0, -34).setRotation(0);
    this.pourCueTxt
      .setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84)
      .setText('DRAG LEFT ↔ RIGHT (or tap) to knead & shape dough (0/10)')
      .setColor('#0F3D2E')
      .setBackgroundColor('#E4F5EC')
      .setVisible(true);
  }

  private redrawDough(cfg: CookingPhaseDef): void {
    if (!this.doughGfx) return;
    this.doughGfx.clear();
    const t = this.kneadStrokes / 10;
    // Dough transforms from lumpy mound into sleek rolled cylinder / smooth dough log
    const w = 104 + t * 44;
    const h = 64 - t * 18;
    const doughCol = lerpHexColor(0xf7efe0, cfg.fillColor, 0.35 + t * 0.55);
    this.doughGfx.fillStyle(doughCol, 1);
    this.doughGfx.lineStyle(2.5, 0x9c7b52, 0.9);
    this.doughGfx.fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(28, h / 2));
    this.doughGfx.strokeRoundedRect(-w / 2, -h / 2, w, h, Math.min(28, h / 2));
    // Soft highlight & flour dusting
    this.doughGfx.fillStyle(0xffffff, 0.35);
    this.doughGfx.fillEllipse(-w * 0.14, -h * 0.2, w * 0.45, h * 0.26);
    // Show nugget division marks near completion for Amplang / Sagu
    if (t >= 0.7) {
      this.doughGfx.lineStyle(2, 0x8c6840, 0.55);
      [-w * 0.25, 0, w * 0.25].forEach((mx) => {
        this.doughGfx!.lineBetween(mx, -h * 0.38, mx, h * 0.38);
      });
    }
  }

  private executeKneadStroke(dir: -1 | 1): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg || cfg.mode !== 'knead' || this.transitioning || this.dishFinished) return;

    this.lastKneadDir = dir;
    this.kneadStrokes = Math.min(10, this.kneadStrokes + 1);
    sfx.doughKnead(dir > 0);

    if (this.doughContainer) {
      this.tweens.killTweensOf(this.doughContainer);
      this.tweens.add({
        targets: this.doughContainer,
        scaleX: 1.2,
        scaleY: 0.78,
        x: dir * 10,
        duration: 110,
        yoyo: true,
        ease: 'Sine.easeOut',
        onComplete: () => this.doughContainer?.setPosition(0, 4).setScale(1)
      });
    }
    this.tweens.killTweensOf(this.toolContainer);
    this.tweens.add({
      targets: this.toolContainer,
      x: dir * 32,
      y: -14,
      duration: 115,
      yoyo: true,
      ease: 'Quad.easeOut'
    });

    this.redrawDough(cfg);
    this.spiceEmitter.setParticleTint([0xfffdf7, ...cfg.particleColors]);
    this.spiceEmitter.explode(7, this.workbenchCenter.x + dir * 20, this.workbenchCenter.y);
    this.addArcadeScore(110);

    this.phaseProgress = Math.min(100, Math.round((this.kneadStrokes / 10) * 100));
    this.updateProgressBar();
    if (this.kneadStrokes % 2 === 0 || this.kneadStrokes === 10) {
      const word = cfg.callouts[Math.floor((this.kneadStrokes - 1) / 2) % cfg.callouts.length];
      this.spawnCallout(word, this.workbenchCenter.x, this.workbenchCenter.y - 76, '#175743');
    }
    this.pourCueTxt.setText(
      this.kneadStrokes < 10
        ? `DRAG LEFT ↔ RIGHT (or tap) to knead smooth dough (${this.kneadStrokes}/10)`
        : `Smooth, elastic ${this.dish.name} dough ready!`
    );
    this.setChefReaction(
      this.kneadStrokes >= 10 ? 'chef-happy' : 'chef-cook',
      this.kneadStrokes < 5
        ? 'Keep kneading back and forth until the starch & flavors bind smoothly!'
        : this.kneadStrokes < 10
        ? 'Lovely elasticity! Almost shaped and ready!'
        : 'Silky smooth dough — ready for the next cooking step!'
    );
    this.renderDomHud(true);

    if (this.kneadStrokes >= 10) {
      this.contentsLayer.setVisible(true);
      this.time.delayedCall(260, () => this.completeCurrentPhase());
    }
  }

  // ── MECHANIC 3: GOLDEN LACY THREAD DRIZZLE-WEAVE (Kue Rambut) ──
  private initDrizzleWok(_cfg: CookingPhaseDef): void {
    this.mechanicLayer.removeAll(true);
    this.contentsLayer.setVisible(false);
    this.drizzleGfx = this.add.graphics();
    this.mechanicLayer.add(this.drizzleGfx);
    this.drizzleLastPt = null;
    this.drizzleDist = 0;
    this.drizzleStrokes = 0;

    this.pourCueTxt
      .setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84)
      .setText('Ignite oil, then DRAG LOOPS over the wok to weave golden threads!')
      .setColor('#0F3D2E')
      .setBackgroundColor('#E4F5EC')
      .setVisible(true);
  }

  private advanceDrizzle(lx: number, ly: number, fromTap: boolean): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg || cfg.mode !== 'drizzle' || this.transitioning || this.dishFinished) return;

    if (cfg.flames && !this.stoveOn) {
      sfx.pickWrong();
      this.setChefReaction('chef-oops', 'Heat the oil first! Click Turn ON on the stove panel!');
      this.spawnCallout('TURN ON BURNER FIRST!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#B8522E');
      return;
    }

    const activeHeat = this.getActiveHeatTarget(cfg);
    const inZone = !cfg.flames || Math.abs(this.currentHeat - activeHeat.targetHeat) <= activeHeat.tol;
    this.toolContainer.setPosition(lx, ly - 44).setRotation(Phaser.Math.Clamp(lx * 0.004, -0.25, 0.25));

    if (this.drizzleGfx) {
      const prev = this.drizzleLastPt || { x: lx - 14, y: ly };
      const dist = Math.hypot(lx - prev.x, ly - prev.y);
      if (fromTap || dist >= 6) {
        const strandCol = inZone ? 0xf2b73b : 0xc97b28;
        this.drizzleGfx.lineStyle(3.2, strandCol, 0.92);
        this.drizzleGfx.beginPath();
        this.drizzleGfx.moveTo(prev.x, prev.y);
        this.drizzleGfx.lineTo(lx, ly);
        this.drizzleGfx.strokePath();
        // Fine inner caramel thread highlight
        this.drizzleGfx.lineStyle(1.4, 0xffe69c, 0.78);
        this.drizzleGfx.lineBetween(prev.x, prev.y - 1.5, lx, ly - 1.5);
        this.drizzleLastPt = { x: lx, y: ly };
        this.drizzleDist += fromTap ? 28 : dist;
      }
    }

    if (this.drizzleDist >= 26) {
      this.drizzleDist = 0;
      this.drizzleStrokes++;
      if (this.sizzleCooldown <= 0) {
        sfx.sizzle(this.currentHeat);
        this.sizzleCooldown = 120;
      }
      const inc = inZone ? 7 : 3;
      this.phaseProgress = Math.min(100, this.phaseProgress + inc);
      this.updateProgressBar();
      this.spiceEmitter.setParticleTint(cfg.particleColors);
      this.spiceEmitter.explode(inZone ? 6 : 3, this.workbenchCenter.x + lx, this.workbenchCenter.y + ly);
      this.addArcadeScore(inZone ? 85 : 35);
      if (this.drizzleStrokes % 3 === 0 || this.phaseProgress >= 100) {
        const word = inZone ? cfg.callouts[this.drizzleStrokes % cfg.callouts.length] : 'ADJUST HEAT!';
        this.spawnCallout(word, this.workbenchCenter.x, this.workbenchCenter.y - 78, inZone ? '#175743' : '#B8522E');
      }
      this.pourCueTxt.setText(`Weaving golden Kue Rambut lace... (${this.phaseProgress}%)`);
      this.syncStoveDomState();
      if (this.phaseProgress >= 100) {
        this.contentsLayer.setVisible(true);
        this.completeCurrentPhase();
      }
    }
  }

  // ── MECHANIC 4: ARTISAN OVEN BAKING (Sagu Cookies) ──
  private initBakeTray(_cfg: CookingPhaseDef): void {
    this.mechanicLayer.removeAll(true);
    this.contentsLayer.setVisible(false);
    this.bakeCookies = [];
    this.bakeProgressFloat = this.phaseProgress;
    this.bakeRotations = 0;

    const oy = -8;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const cx = -56 + c * 56;
        const cy = oy - 10 + r * 38;
        const edge = this.add.circle(cx, cy, 17, 0xe8d9be, 1).setStrokeStyle(1.5, 0xcab38b, 0.9);
        const body = this.add.circle(cx, cy, 13, 0xf7efe0, 1);
        this.mechanicLayer.add([edge, body]);
        this.bakeCookies.push({ body, edge, cx, cy });
      }
    }
    this.toolContainer.setVisible(false);
    this.pourCueTxt
      .setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84)
      .setText('Turn ON oven heat, hold Warm Bake zone & tap tray to rotate evenly!')
      .setColor('#0F3D2E')
      .setBackgroundColor('#E4F5EC')
      .setVisible(true);
  }

  private updateBakeVisuals(): void {
    const t = Phaser.Math.Clamp(this.phaseProgress / 100, 0, 1);
    const edgeCol = lerpHexColor(0xe8d9be, 0xb8742a, t);
    const bodyCol = lerpHexColor(0xf7efe0, 0xe5b869, t);
    const scale = 1 + t * 0.2;
    this.bakeCookies.forEach((ck) => {
      ck.edge.setFillStyle(edgeCol, 1).setScale(scale);
      ck.body.setFillStyle(bodyCol, 1).setScale(scale);
    });
  }

  private rotateBakeTray(): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg || cfg.mode !== 'bake' || this.transitioning || this.dishFinished) return;
    if (cfg.flames && !this.stoveOn) {
      sfx.pickWrong();
      this.setChefReaction('chef-oops', 'Oven heat is OFF! Click Turn ON first!');
      this.spawnCallout('TURN ON OVEN FIRST!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#B8522E');
      return;
    }
    const activeHeat = this.getActiveHeatTarget(cfg);
    const inZone = Math.abs(this.currentHeat - activeHeat.targetHeat) <= activeHeat.tol;
    this.bakeRotations++;
    sfx.tabSwitch();
    this.tweens.add({ targets: this.vesselContainer, angle: { from: -3.5, to: 3.5 }, duration: 110, yoyo: true });
    const boost = inZone ? 14 : 5;
    this.bakeProgressFloat = Math.min(100, this.bakeProgressFloat + boost);
    this.phaseProgress = Math.round(this.bakeProgressFloat);
    this.updateBakeVisuals();
    this.updateProgressBar();
    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(inZone ? 10 : 4, this.workbenchCenter.x, this.workbenchCenter.y - 8);
    this.addArcadeScore(inZone ? 120 : 45, inZone ? 'EVEN BAKE!' : '');
    this.spawnCallout(
      inZone ? cfg.callouts[this.bakeRotations % cfg.callouts.length] : 'CHECK OVEN HEAT!',
      this.workbenchCenter.x,
      this.workbenchCenter.y - 78,
      inZone ? '#175743' : '#B8522E'
    );
    this.syncStoveDomState();
    if (this.phaseProgress >= 100) {
      sfx.ovenDing();
      this.contentsLayer.setVisible(true);
      this.completeCurrentPhase();
    }
  }

  // ── MECHANIC 5: HERBAL INFUSION STEEP & AROMA BUBBLE POP (Teh Bajakah, Jamu, Sarabba) ──
  private initSteepPot(cfg: CookingPhaseDef): void {
    this.mechanicLayer.removeAll(true);
    this.steepBubbles = [];
    this.steepSpawnTimer = 0;
    this.steepPops = 0;
    this.updateLiveLiquidColor(cfg);
    this.pourCueTxt
      .setPosition(this.workbenchCenter.x, this.workbenchCenter.y + 84)
      .setText('Ignite gentle simmer & POP rising aroma bubbles to infuse!')
      .setColor('#0F3D2E')
      .setBackgroundColor('#E4F5EC')
      .setVisible(true);
  }

  private spawnSteepBubble(cfg: CookingPhaseDef): void {
    if (this.steepBubbles.length >= 4) return;
    const bx = (Math.random() - 0.5) * 104;
    const by = -18 + (Math.random() - 0.5) * 20;
    const col = cfg.particleColors[this.steepPops % cfg.particleColors.length] || 0xf7c957;

    const node = this.add.container(bx, by);
    const outer = this.add.circle(0, 0, 16, col, 0.32).setStrokeStyle(2.5, 0xfffdf7, 0.92);
    const core = this.add.circle(-4, -5, 4.5, 0xffffff, 0.72);
    node.add([outer, core]);
    node.setScale(0.2);
    this.tweens.add({ targets: node, scale: 1, duration: 220, ease: 'Back.easeOut' });
    this.mechanicLayer.add(node);
    this.steepBubbles.push({ node, vx: (Math.random() - 0.5) * 14, vy: -14 - Math.random() * 10, life: 3600 });
  }

  private tryPopSteepBubbleAt(ptrX: number, ptrY: number): boolean {
    const lx = ptrX - this.workbenchCenter.x;
    const ly = ptrY - this.workbenchCenter.y;
    for (let i = this.steepBubbles.length - 1; i >= 0; i--) {
      const b = this.steepBubbles[i];
      if (Math.hypot(lx - b.node.x, ly - b.node.y) <= 28) {
        this.popSteepBubbleIndex(i);
        return true;
      }
    }
    return false;
  }

  private popNextSteepBubble(): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg || cfg.mode !== 'steep') return;
    if (cfg.flames && !this.stoveOn) {
      sfx.pickWrong();
      this.setChefReaction('chef-oops', 'Burner is OFF! Click Turn ON to start steeping!');
      this.spawnCallout('TURN ON BURNER FIRST!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#B8522E');
      return;
    }
    if (this.steepBubbles.length > 0) {
      this.popSteepBubbleIndex(0);
    } else {
      this.spawnSteepBubble(cfg);
      if (this.steepBubbles.length > 0) this.popSteepBubbleIndex(0);
    }
  }

  private popSteepBubbleIndex(index: number): void {
    const cfg = this.getActivePhaseCfg();
    const b = this.steepBubbles[index];
    if (!cfg || !b || this.transitioning || this.dishFinished) return;

    this.steepBubbles.splice(index, 1);
    const bx = b.node.x;
    const by = b.node.y;
    b.node.destroy();

    const activeHeat = this.getActiveHeatTarget(cfg);
    const inZone = !cfg.flames || Math.abs(this.currentHeat - activeHeat.targetHeat) <= activeHeat.tol;
    this.steepPops++;
    sfx.bubblePop(this.steepPops);

    this.tweens.killTweensOf(this.toolContainer);
    this.tweens.add({ targets: this.toolContainer, x: bx * 0.5, y: -44, rotation: bx * 0.005, duration: 120, yoyo: true });

    const ring = this.add.circle(this.workbenchCenter.x + bx, this.workbenchCenter.y + by, 14, 0xf7c957, 0).setStrokeStyle(2.5, 0xfffdf7, 0.95).setDepth(32);
    this.tweens.add({ targets: ring, scale: 2.1, alpha: 0, duration: 280, onComplete: () => ring.destroy() });

    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(inZone ? 10 : 5, this.workbenchCenter.x + bx, this.workbenchCenter.y + by);
    this.addArcadeScore(inZone ? 115 : 50, inZone ? 'AROMA!' : '');

    const inc = inZone ? 13 : 6;
    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    this.updateLiveLiquidColor(cfg);
    this.updateProgressBar();

    const word = inZone ? cfg.callouts[this.steepPops % cfg.callouts.length] : 'ADJUST SIMMER!';
    this.spawnCallout(word, this.workbenchCenter.x + bx, this.workbenchCenter.y + by - 24, inZone ? '#175743' : '#B8522E');
    this.pourCueTxt.setText(
      this.phaseProgress < 100
        ? `Infusing herbal essence... POP rising bubbles (${this.phaseProgress}%)`
        : `Rich aromatic ${this.dish.name} infusion complete!`
    );
    this.syncStoveDomState();
    if (this.phaseProgress >= 100) {
      this.completeCurrentPhase();
    }
  }

  private updateProgressBar(): void {
    const maxW = (this.progressFillRect.getData('maxW') as number) || 300;
    this.progressFillRect.width = Math.max(4, (this.phaseProgress / 100) * maxW);
    this.progressLabel.setText(`${this.phaseProgress}%`);
  }

  private spawnCallout(text: string, x: number, y: number, color: string): void {
    const t = this.add
      .text(x + (Math.random() - 0.5) * 32, y, text, {
        fontFamily: 'Playfair Display, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#FFFDF7',
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(42);
    this.tweens.add({
      targets: t,
      y: y - 34,
      alpha: 0,
      scale: 1.12,
      duration: 780,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy()
    });
  }

  private completeCurrentPhase(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.isDraggingArena = false;
    this.isHoldingPour = false;
    sfx.phaseDone();

    const cfg = this.getActivePhaseCfg();
    const title = this.cookStep === 1 ? 'Ingredients Gathered!' : cfg?.doneTitle || 'Phase Complete!';
    const sub = this.cookStep === 1 ? `All ${this.dish.name} ingredients prepped` : cfg?.doneSub || '';

    const { width, height } = this.scale;
    this.ceremonyLayer.removeAll(true);
    const scrim = this.add.rectangle(width / 2, height / 2, width, height, 0x175743, 0.88);
    const badge = this.add
      .text(width / 2, height / 2 - 58, `✓ PHASE ${this.cookStep} OF 4 COMPLETE`, {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#F7C957'
      })
      .setOrigin(0.5);
    const hTxt = this.add
      .text(width / 2, height / 2 - 14, title, {
        fontFamily: 'Playfair Display, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#FFFDF7'
      })
      .setOrigin(0.5);
    const sTxt = this.add
      .text(width / 2, height / 2 + 24, sub, {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '13px',
        color: '#DCEEE5'
      })
      .setOrigin(0.5);

    this.ceremonyLayer.add([scrim, badge, hTxt, sTxt]);
    this.ceremonyLayer.setAlpha(0);
    this.tweens.add({ targets: this.ceremonyLayer, alpha: 1, duration: 240 });

    this.time.delayedCall(1450, () => {
      this.tweens.add({
        targets: this.ceremonyLayer,
        alpha: 0,
        duration: 280,
        onComplete: () => {
          this.ceremonyLayer.removeAll(true);
          this.transitioning = false;
          if (this.cookStep < 4) {
            this.enterPhase((this.cookStep + 1) as 2 | 3 | 4, false);
          } else {
            this.finishDish();
          }
        }
      });
    });
  }

  private finishDish(): void {
    this.dishFinished = true;
    const heatAcc = this.heatFramesTotal > 0 ? Math.round((this.heatFramesInZone / this.heatFramesTotal) * 100) : 92;
    const rawScore = 78 - this.mistakes * 7 + Math.min(12, this.perfectHits * 4) + Math.round((heatAcc - 50) * 0.2);
    const totalScore = Phaser.Math.Clamp(rawScore, 65, 100);
    const stars: 1 | 2 | 3 = this.mistakes === 0 && totalScore >= 85 ? 3 : this.mistakes <= 2 ? 2 : 1;
    const rank: 'S' | 'A' | 'B' = totalScore >= 90 ? 'S' : totalScore >= 78 ? 'A' : 'B';

    const score: ScoreBreakdown = {
      dishId: this.dish.id,
      totalScore,
      stars,
      rank,
      mistakes: this.mistakes,
      perfectHits: this.perfectHits,
      heatAccuracyPct: heatAcc
    };

    store.recordDishCompletion(score);
    sfx.victory();
    this.finishDishVisualOnly();

    // Launch warm non-tinted geometric sparkles around completed dish (avoids canvas tint bugs)
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const star = this.add.circle(this.workbenchCenter.x, this.workbenchCenter.y - 12, 4.5, i % 2 === 0 ? 0xf7c957 : 0x2c9b76).setDepth(35);
      this.tweens.add({
        targets: star,
        x: this.workbenchCenter.x + Math.cos(ang) * (75 + Math.random() * 45),
        y: this.workbenchCenter.y - 12 + Math.sin(ang) * (55 + Math.random() * 35),
        scale: 0,
        alpha: 0,
        duration: 750,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy()
      });
    }
  }

  private finishDishVisualOnly(): void {
    this.refreshStepTabs(4);
    this.rhythmGroup.setVisible(false);
    this.heatGaugeGroup.setVisible(false);
    this.pourGroup.setVisible(false);
    this.moldGroup.setVisible(false);
    this.moldGroup.removeAll(true);
    this.moldCellVisuals = [];
    this.garnishGroup.setVisible(false);
    this.garnishGroup.removeAll(true);
    this.garnishVisuals = [];
    this.poundReticle.setVisible(false);
    this.pourCueTxt.setVisible(false);
    this.toolContainer.setVisible(false);
    this.flamesLayer.setVisible(false);
    this.flameHalo.setVisible(false);
    this.stoveSprite.setVisible(false);
    this.stoveKnobRing.setVisible(false);
    this.stoveKnobHotspot.setVisible(false);
    this.vesselSprite.setVisible(false);
    this.swirlGuideRing.setVisible(false);
    this.liquidGfx.clear();
    this.swirlGfx.clear();
    this.pourStreamGfx.clear();
    this.mechanicLayer.removeAll(true);
    this.steepBubbles = [];
    this.bakeCookies = [];
    this.contentsLayer.setVisible(true);
    this.bubbleEmitter.stop();

    this.workbenchCenter.x = this.baseWorkbenchX;
    this.vesselContainer.setPosition(this.workbenchCenter.x, this.workbenchCenter.y);

    const score = store.state.scoresByDish[this.dish.id];
    this.contentsLayer.removeAll(true);
    this.contentsLayer.setRotation(0);
    this.vesselGfx.clear();

    const glow = this.add.image(0, -24, 'tex-glow').setScale(1.65);
    this.tweens.add({ targets: glow, rotation: Math.PI * 2, duration: 7000, repeat: -1 });
    const hero = this.add.image(0, -24, this.dish.iconKey);
    const heroScale = 148 / (Math.max(hero.width, hero.height) || 120);
    hero.setScale(heroScale);
    this.finishHero = hero;

    // Animated 3D-feel floating + slight parallax tilt on finished dish
    this.tweens.add({
      targets: hero,
      y: { from: -29, to: -19 },
      scaleX: { from: heroScale, to: heroScale * 1.04 },
      scaleY: { from: heroScale, to: heroScale * 0.98 },
      angle: { from: -1.4, to: 1.4 },
      duration: 1850,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    if (this.dish.motionType === 'steam') {
      this.steamEmitter.setPosition(this.workbenchCenter.x, this.workbenchCenter.y - 60);
      this.steamEmitter.start();
    } else {
      this.steamEmitter.stop();
    }

    this.contentsLayer.add([glow, hero]);

    const starsTxt = score ? '★'.repeat(score.stars) : '★★★';
    this.setChefReaction('chef-happy', `Bravo! ${this.dish.name} is freshly cooked — time to taste it!`);
    this.phaseTitleText.setText(`✓ Cooking Complete! ${this.dish.name} is Ready!`);
    this.phaseSubText.setText(
      score ? `${starsTxt} Rank ${score.rank} • Quality Score ${score.totalScore}/100` : 'All 4 Kitchen Steps Complete!'
    );
    this.phaseSubText.setColor('#175743');
    this.toastText.setText(`★ Delicious! ${this.dish.name} is freshly cooked — tap Ready to Taste!`);
    this.toastText.setColor('#0F3D2E');
    this.phaseProgress = 100;
    this.updateProgressBar();
    this.renderDomHud(true);
  }

  public hintNextPantry(): void {
    if (this.cookStep !== 1 || this.transitioning) return;
    const next = this.pantryTiles.find((t) => t.ing.ok && !t.picked);
    if (!next) return;
    sfx.tone(720, 0.08, 'sine', 0.07);
    this.tweens.add({ targets: next.container, scale: 1.12, y: next.homeY - 6, duration: 180, yoyo: true, repeat: 2 });
    this.toastText.setText(`💡 Recipe Hint: Look for ${next.ing.name} (${next.ing.role})!`);
    this.toastText.setColor('#8A5800');
  }

  public update(time: number, delta: number): void {
    if (this.sizzleCooldown > 0) this.sizzleCooldown -= delta;

    // Gentle clean golden star sparkles around finished dish (zero dark tint artifacts)
    if (this.dishFinished && this.finishHero && Math.random() < 0.035) {
      const sx = this.workbenchCenter.x + (Math.random() - 0.5) * 140;
      const sy = this.workbenchCenter.y - 26 + (Math.random() - 0.5) * 65;
      const dot = this.add.circle(sx, sy, 3.5, 0xf7c957).setDepth(35);
      this.tweens.add({
        targets: dot,
        y: sy - 18,
        scale: 0,
        alpha: 0,
        duration: 620,
        onComplete: () => dot.destroy()
      });
    }

    if (this.transitioning || this.dishFinished || this.ceremonyLayer.list.length > 0) return;

    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;

    // Rhythm Ring Shrink Loop (Phase 2/3 pound)
    if (cfg.mode === 'pound') {
      this.rhythmScale -= delta * 0.00105;
      if (this.rhythmScale < 0.45) this.rhythmScale = 1.8;
      this.rhythmRing.setScale(this.rhythmScale);
      const inGreen = Math.abs(this.rhythmScale - 1.0) <= 0.28;
      this.rhythmRing.setStrokeStyle(4, inGreen ? 0x2c9b76 : 0xf7c957, 1);
    }

    // Precision Slicing oscillating guide line (Keripik Pisang / Keladi)
    if (cfg.mode === 'slice' && this.sliceGuideLine) {
      const cutX = -82 + Math.max(14, Math.round(112 * (1 - this.sliceCount / 8)));
      this.sliceGuideX += this.sliceGuideDir * delta * 0.035;
      if (Math.abs(this.sliceGuideX - cutX) > 10) this.sliceGuideDir *= -1;
      const gx = Phaser.Math.Clamp(cutX, -68, 30);
      this.sliceGuideLine.clear();
      this.sliceGuideLine.lineStyle(2.5, 0x2c9b76, 0.65 + Math.sin(time * 0.01) * 0.25);
      for (let y = -28; y <= 30; y += 10) {
        this.sliceGuideLine.lineBetween(gx, y, gx, y + 5);
      }
    }

    // Artisan Oven Baking auto-rise & browning while heat stays in target zone
    if (cfg.mode === 'bake' && cfg.flames && this.stoveOn) {
      const activeHeat = this.getActiveHeatTarget(cfg);
      const inZone = Math.abs(this.currentHeat - activeHeat.targetHeat) <= activeHeat.tol;
      const rate = inZone ? 0.011 : 0.0025;
      this.bakeProgressFloat = Math.min(100, this.bakeProgressFloat + delta * rate);
      const rounded = Math.round(this.bakeProgressFloat);
      if (rounded !== this.phaseProgress) {
        this.phaseProgress = rounded;
        this.updateBakeVisuals();
        this.updateProgressBar();
        this.pourCueTxt.setText(
          inZone
            ? `Baking golden & crisp (${this.phaseProgress}%) — tap tray to rotate!`
            : `Adjust oven to ${activeHeat.targetLabel} (${this.phaseProgress}%)`
        );
        if (this.phaseProgress >= 100) {
          sfx.ovenDing();
          this.contentsLayer.setVisible(true);
          this.completeCurrentPhase();
          return;
        }
      }
    }

    // Herbal Infusion Steeping floating aroma bubbles
    if (cfg.mode === 'steep' && (!cfg.flames || this.stoveOn)) {
      this.steepSpawnTimer += delta;
      if (this.steepSpawnTimer >= 920) {
        this.steepSpawnTimer = 0;
        this.spawnSteepBubble(cfg);
      }
      for (let i = this.steepBubbles.length - 1; i >= 0; i--) {
        const b = this.steepBubbles[i];
        b.life -= delta;
        b.node.x += (b.vx * delta) / 1000;
        b.node.y += (b.vy * delta) / 1000;
        if (b.life <= 0 || b.node.y < -76) {
          b.node.destroy();
          this.steepBubbles.splice(i, 1);
        }
      }
    }

    // Live Stove Flame Animation, Thermal Glide & Gauge Update
    if (cfg.flames && cfg.targetHeat != null) {
      const targetTemp = this.stoveOn ? this.targetHeatSetting : 18;
      this.currentHeat += (targetTemp - this.currentHeat) * Math.min(1, delta * 0.0065);
      if (this.stoveOn) {
        // Tiny simmer flicker so thermometer feels live
        this.currentHeat = Phaser.Math.Clamp(this.currentHeat + Math.sin(time * 0.008) * 0.04, 18, 98);
      }

      const needleY = 78 - (this.currentHeat / 100) * 148;
      this.heatNeedle.setY(needleY);

      const activeHeat = this.getActiveHeatTarget(cfg);
      const diff = this.currentHeat - activeHeat.targetHeat;
      const inZone = this.stoveOn && Math.abs(diff) <= activeHeat.tol;
      this.heatFramesTotal++;
      if (inZone) this.heatFramesInZone++;

      this.heatStatusTxt.setText(!this.stoveOn ? 'OFF' : inZone ? '✓ OK!' : diff < 0 ? 'COOL' : 'HOT');
      this.heatStatusTxt.setColor(!this.stoveOn ? '#5F5044' : inZone ? '#0F3D2E' : '#B8522E');
      this.heatNumTxt.setText(`${Math.round(this.currentHeat)}°`);

      if (this.stoveOn) {
        const power = 0.52 + (this.currentHeat / 100) * 0.9;
        this.flameHalo.setAlpha(0.35 + (this.currentHeat / 100) * 0.6);
        this.flameHalo.setScale(0.75 + (this.currentHeat / 100) * 0.55 + Math.sin(time * 0.014) * 0.04);
        this.flameJets.forEach((jet) => {
          const flick = Math.sin(time * 0.02 + jet.phase) * 0.16;
          jet.outer.setScale(0.82 + (this.currentHeat / 100) * 0.45, power + flick);
          jet.inner.setScale(0.75 + (this.currentHeat / 100) * 0.4, (power + flick) * 0.92);
        });
        this.bubbleEmitter.frequency = Math.max(70, Math.round(340 - this.currentHeat * 2.5));
      }

      this.syncStoveDomState();
    }

    // Hold-to-Pour Fill Loop with live tilting ladle & pouring liquid ribbon
    if (this.isHoldingPour && cfg.mode === 'finish' && !this.pourCompletedStage) {
      this.pourLevel = Math.min(100, this.pourLevel + delta * 0.036);
      const fillH = Math.max(2, (this.pourLevel / 100) * 148);
      this.pourFillRect.setDisplaySize(18, fillH);
      const inGold = this.pourLevel >= 74 && this.pourLevel <= 97;
      this.pourFillRect.setFillStyle(inGold ? 0xd98e04 : this.pourLevel > 97 ? 0xb8522e : 0x175743);

      // Animate ladle tilt + continuous golden broth/santan ribbon pouring into bowl
      this.toolContainer.setPosition(-24, -54);
      this.toolContainer.setRotation(0.58 + Math.sin(time * 0.015) * 0.04);
      this.pourStreamGfx.clear();
      const wobble = Math.sin(time * 0.025) * 2.5;
      this.pourStreamGfx.lineStyle(8, cfg.fillColor, 0.92);
      this.pourStreamGfx.beginPath();
      this.pourStreamGfx.moveTo(-10, -42);
      this.pourStreamGfx.lineTo(wobble, -2);
      this.pourStreamGfx.strokePath();
      this.pourStreamGfx.lineStyle(3, 0xffe07d, 0.72);
      this.pourStreamGfx.beginPath();
      this.pourStreamGfx.moveTo(-10, -42);
      this.pourStreamGfx.lineTo(wobble, -2);
      this.pourStreamGfx.strokePath();
      this.pourStreamGfx.lineStyle(2, 0xfffdf7, 0.55);
      this.pourStreamGfx.strokeEllipse(0, -2, 24 + Math.sin(time * 0.03) * 8, 9);

      if (this.pourPlatingImg) {
        this.pourPlatingImg.setAlpha(0.3 + (this.pourLevel / 100) * 0.7);
      }

      if (inGold) {
        this.pourStatusTxt.setText('RELEASE! ★').setColor('#D98E04');
        this.pourCueTxt.setText('★ IN GOLD ZONE! RELEASE NOW!').setColor('#0F3D2E').setBackgroundColor('#D6F5E3');
      } else {
        this.pourStatusTxt.setText(`${Math.round(this.pourLevel)}%`).setColor('#175743');
        this.pourCueTxt.setText('Pouring... keep HOLDING until the Gold Zone!').setColor('#4B2E1E').setBackgroundColor('#FDF6E4');
      }

      if (Math.random() < 0.12) sfx.pourTick(this.pourLevel);
      if (this.pourLevel >= 100) {
        this.releasePour();
      }
    }
  }

  private getStoveKnobAngle(): number {
    if (!this.stoveOn) return -115;
    return -60 + ((this.targetHeatSetting - 18) / (96 - 18)) * 125;
  }

  private syncStoveDomState(): void {
    const cfg = this.getActivePhaseCfg();
    if (!cfg?.flames || this.dishFinished) return;

    const ridge = document.getElementById('stoveKnobRidge');
    const knobBtn = document.getElementById('stoveKnobBtn');
    const pwrOffBtn = document.getElementById('stovePowerOffBtn');
    const pwrOnBtn = document.getElementById('stovePowerOnBtn');
    const heatSection = document.getElementById('stoveHeatSection');
    const dock = document.getElementById('stoveControlDock');
    const slider = document.getElementById('stoveHeatSlider') as HTMLInputElement | null;
    const badge = document.getElementById('stoveZoneBadge');
    const step1 = document.getElementById('stoveStep1');
    const step2 = document.getElementById('stoveStep2');
    const step3 = document.getElementById('stoveStep3');

    if (ridge) ridge.style.transform = `rotate(${this.getStoveKnobAngle().toFixed(1)}deg)`;
    if (knobBtn) {
      knobBtn.classList.toggle('is-on', this.stoveOn);
      knobBtn.classList.toggle('needs-ignite', !this.stoveOn);
    }
    if (pwrOffBtn) pwrOffBtn.classList.toggle('active', !this.stoveOn);
    if (pwrOnBtn) {
      pwrOnBtn.classList.toggle('active', this.stoveOn);
      pwrOnBtn.classList.toggle('needs-ignite', !this.stoveOn);
      pwrOnBtn.innerHTML = this.stoveOn ? `${uiIcon('flame', 11)} ON` : `${uiIcon('flame', 11)} Turn ON`;
    }
    if (heatSection) heatSection.classList.toggle('is-off', !this.stoveOn);
    if (dock) dock.classList.toggle('needs-ignite', !this.stoveOn);
    if (slider && document.activeElement !== slider) {
      slider.value = String(this.stoveOn ? this.targetHeatSetting : 18);
    }

    const activeHeat = this.getActiveHeatTarget(cfg);
    const diff = this.currentHeat - activeHeat.targetHeat;
    const inZone = this.stoveOn && Math.abs(diff) <= activeHeat.tol;

    if (badge) {
      if (!this.stoveOn) {
        badge.className = 'stove-zone-badge off';
        badge.innerHTML = `${uiIcon('power', 12)} OFF — Click Turn ON first`;
      } else if (inZone) {
        badge.className = 'stove-zone-badge ok';
        badge.innerHTML = `${uiIcon('check', 12)} SWEET SPOT! (${Math.round(this.currentHeat)}°)`;
      } else if (diff < 0) {
        badge.className = 'stove-zone-badge cool';
        badge.innerHTML = `${uiIcon('snowflake', 12)} Too Low (${Math.round(this.currentHeat)}°) → Turn Up`;
      } else {
        badge.className = 'stove-zone-badge hot';
        badge.innerHTML = `${uiIcon('flame', 12)} Too High (${Math.round(this.currentHeat)}°) → Turn Down`;
      }
    }

    if (step1) {
      step1.className = `stove-step-row ${this.stoveOn ? 'done' : 'active'}`;
      step1.textContent = this.stoveOn ? '✓ 1. Burner is ON' : '1. Turn Burner ON';
    }
    if (step2) {
      step2.className = `stove-step-row ${!this.stoveOn ? '' : inZone ? 'done' : 'active'}`;
      step2.textContent = inZone ? `✓ 2. ${activeHeat.targetLabel} matched` : `2. Set Heat to ${activeHeat.targetLabel}`;
    }
    if (step3) {
      step3.className = `stove-step-row ${this.phaseProgress >= 100 ? 'done' : inZone ? 'active' : ''}`;
      const step3Verb =
        cfg.mode === 'drizzle'
          ? 'Weave golden threads'
          : cfg.mode === 'bake'
          ? 'Bake & rotate tray'
          : cfg.mode === 'steep'
          ? 'Pop herbal bubbles'
          : 'Swirl in circles';
      step3.textContent = `3. ${step3Verb} (${this.phaseProgress}%)`;
    }

    // Highlight closest preset pill
    document.querySelectorAll<HTMLButtonElement>('[data-heat-preset]').forEach((b) => {
      const p = b.dataset.heatPreset;
      const isLow = p === 'low' && this.stoveOn && this.targetHeatSetting < 44;
      const isMed = p === 'med' && this.stoveOn && this.targetHeatSetting >= 44 && this.targetHeatSetting < 69;
      const isHigh = p === 'high' && this.stoveOn && this.targetHeatSetting >= 69;
      b.classList.toggle('active', isLow || isMed || isHigh);
    });
  }

  private renderDomHud(force = false): void {
    const overlay = document.getElementById('domOverlay');
    if (!overlay) return;
    const cfg = this.getActivePhaseCfg();
    const reqTotal = this.dish.ingredients.filter((i) => i.ok).length;
    const activeHeat = this.getActiveHeatTarget(cfg);

    const moldCount = this.moldCellsFilled.filter(Boolean).length;
    const garnishCount = this.garnishesPlaced.filter(Boolean).length;
    const garnishTotal = cfg?.garnishes?.length ?? 3;
    const hudKey = `${this.cookStep}|${this.dishFinished}|${this.pickedIds.size}|${this.mistakes}|${this.combo}|${this.stoveOn}|${activeHeat.isStage2}|${this.pourCompletedStage}|${moldCount}|${this.moldPolishSweeps}|${garnishCount}|${this.packDrainCount}`;
    if (!force && hudKey === this.lastHudKey) {
      this.syncStoveDomState();
      return;
    }
    this.lastHudKey = hudKey;

    let actionBtnText = `Cook ${this.dish.name}`;
    if (this.dishFinished) actionBtnText = `${uiIcon('sparkle', 14)} Ready to Taste ${this.dish.name} →`;
    else if (this.cookStep === 1) actionBtnText = `Picked ${this.pickedIds.size} / ${reqTotal}`;
    else if (cfg?.flames && !this.stoveOn) actionBtnText = `${uiIcon('power', 14)} Click Turn ON to Ignite`;
    else if (cfg?.mode === 'pound') actionBtnText = `${uiIcon('touch', 14)} ${cfg.vessel === 'stone' ? 'Flatten Corn on Green Ring!' : 'Pound Target on Green Ring!'} (Space)`;
    else if (cfg?.mode === 'slice') actionBtnText = `${uiIcon('touch', 14)} Slice Thin Wafer (${this.sliceCount}/8) • Space`;
    else if (cfg?.mode === 'knead') actionBtnText = `${uiIcon('touch', 14)} Knead & Shape Dough (${this.kneadStrokes}/10) • Space`;
    else if (cfg?.mode === 'drizzle') actionBtnText = `${uiIcon('touch', 14)} Weave Golden Threads (${this.phaseProgress}%)`;
    else if (cfg?.mode === 'bake') actionBtnText = `${uiIcon('touch', 14)} Rotate Baking Tray (${this.phaseProgress}%)`;
    else if (cfg?.mode === 'steep') actionBtnText = `${uiIcon('touch', 14)} Pop Herbal Aroma Bubble (${this.phaseProgress}%)`;
    else if (cfg?.mode === 'stir') actionBtnText = `${uiIcon('refresh', 14)} Swirl Vessel in Circles (or Tap)`;
    else if (cfg?.vessel === 'plate' || cfg?.vessel === 'mug') {
      actionBtnText = !this.pourCompletedStage
        ? `${uiIcon('touch', 14)} HOLD to Pour → Release in Gold Zone`
        : `${uiIcon('touch', 14)} Place Garnish (${garnishCount}/${garnishTotal})`;
    } else if (cfg?.vessel === 'mold') {
      actionBtnText =
        moldCount < 6
          ? `${uiIcon('touch', 14)} ${cfg.moldActionLabel || 'Pour Mold Slot'} (${moldCount}/6)`
          : `${uiIcon('touch', 14)} ${cfg.moldFinishLabel || 'Polish & Chill Gloss'} (${this.moldPolishSweeps}/4)`;
    } else if (cfg?.vessel === 'pack') {
      actionBtnText = `${uiIcon('touch', 14)} Swipe Left ↔ Right (${this.phaseProgress}%)`;
    } else actionBtnText = `${uiIcon('touch', 14)} Swipe / Tap to Finish!`;

    const targetHeat = activeHeat.targetHeat;
    const targetPreset = targetHeat < 44 ? 'low' : targetHeat < 69 ? 'med' : 'high';
    const stoveDockHtml =
      cfg?.flames && !this.dishFinished
        ? `
      <div class="stove-control-dock ${!this.stoveOn ? 'needs-ignite' : ''}" id="stoveControlDock">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-size:10.5px; font-weight:800; color:var(--spice-brown); text-transform:uppercase; letter-spacing:0.4px;">${uiIcon('flame', 12)} Stove Control</span>
          <span style="font-size:10px; font-weight:800; color:var(--emerald); white-space:nowrap;">${activeHeat.isStage2 ? 'Part 2 • ' : ''}${activeHeat.targetLabel}</span>
        </div>

        <div class="stove-checklist">
          <div class="stove-step-row ${this.stoveOn ? 'done' : 'active'}" id="stoveStep1">
            ${this.stoveOn ? '✓ 1. Burner is ON' : '1. Turn Burner ON'}
          </div>
          <div class="stove-step-row" id="stoveStep2">2. Set Heat to ${activeHeat.targetLabel}</div>
          <div class="stove-step-row" id="stoveStep3">3. Swirl in circles (${this.phaseProgress}%)</div>
        </div>

        <div class="stove-dial-stage">
          <!-- Line 1: Clear Power Switch (OFF / ON) + Rotary Knob -->
          <div class="stove-power-row">
            <button
              type="button"
              class="stove-knob-btn ${this.stoveOn ? 'is-on' : 'needs-ignite'}"
              id="stoveKnobBtn"
              data-sfx="custom"
              title="${this.stoveOn ? 'Click to turn burner OFF' : 'Click to turn burner ON'}"
            >
              <div class="stove-knob-ridge" id="stoveKnobRidge" style="transform:rotate(${this.getStoveKnobAngle().toFixed(1)}deg);"></div>
            </button>

            <div class="stove-power-switch" role="group" aria-label="Burner Power">
              <button type="button" class="stove-pwr-btn off-btn ${!this.stoveOn ? 'active' : ''}" id="stovePowerOffBtn" data-sfx="custom">
                OFF
              </button>
              <button type="button" class="stove-pwr-btn on-btn ${this.stoveOn ? 'active' : 'needs-ignite'}" id="stovePowerOnBtn" data-sfx="custom">
                ${this.stoveOn ? `${uiIcon('flame', 11)} ON` : `${uiIcon('flame', 11)} Turn ON`}
              </button>
            </div>
          </div>

          <!-- Line 2: Heat Level Controls Underneath -->
          <div class="stove-heat-section ${!this.stoveOn ? 'is-off' : ''}" id="stoveHeatSection">
            <div class="stove-heat-header">
              <span>${uiIcon('thermometer', 11)} Heat Level</span>
              <span style="color:var(--emerald);">${activeHeat.targetLabel}</span>
            </div>

            <div class="stove-presets">
              <button type="button" class="stove-preset-btn ${targetPreset === 'low' ? 'target-hint' : ''}" data-heat-preset="low" data-sfx="custom">
                ${uiIcon('snowflake', 11)} LOW
              </button>
              <button type="button" class="stove-preset-btn ${targetPreset === 'med' ? 'target-hint' : ''}" data-heat-preset="med" data-sfx="custom">
                ${uiIcon('flame', 11)} MED
              </button>
              <button type="button" class="stove-preset-btn ${targetPreset === 'high' ? 'target-hint' : ''}" data-heat-preset="high" data-sfx="custom">
                ${uiIcon('flameHigh', 11)} HIGH
              </button>
            </div>

            <input
              type="range"
              min="18"
              max="96"
              value="${this.stoveOn ? this.targetHeatSetting : 18}"
              class="stove-slider"
              id="stoveHeatSlider"
              aria-label="Adjust stove flame level"
            />
          </div>
        </div>

        <div class="stove-zone-badge off" id="stoveZoneBadge">${uiIcon('power', 12)} OFF — Click Turn ON first</div>

        ${activeHeat.heatGuide ? `<div class="stove-recipe-guide" ${activeHeat.isStage2 ? 'style="background:#E4F5EC; border-color:#2C9B76;"' : ''}><strong>${uiIcon('bulb', 12)} Guide:</strong> ${activeHeat.heatGuide}</div>` : ''}
      </div>
    `
        : '';

    const completeDockHtml = this.dishFinished
      ? `
      <div class="kitchen-complete-dock">
        <div class="complete-done-stamp">${uiIcon('check', 13)} ALL 4/4 STEPS COMPLETE • READY TO SERVE!</div>
        <button class="primary-btn emerald complete-claim-cta" id="kCenterClaimBtn">
          ${uiIcon('sparkle', 15)} Ready to Taste ${this.dish.name} →
        </button>
      </div>
    `
      : '';

    overlay.innerHTML = `
      <div class="kitchen-hud-top">
        <div class="kitchen-pill" style="${this.dishFinished ? 'background:#E4F5EC; border-color:#2C9B76; color:#0F3D2E;' : ''}">
          ${this.dishFinished ? `${uiIcon('check', 13)} ${this.dish.name} • Cooking Complete!` : `${uiIcon('chef', 13)} ${this.dish.name} • Phase ${this.cookStep}/4`}
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <div class="kitchen-pill" id="hudScoreVal" style="background:#FFF8E1; border-color:#D98E04; color:#8A5800;">★ ${this.arcadeScore.toLocaleString()} pts</div>
          ${this.combo >= 2 ? `<div class="kitchen-pill" style="background:#FDF6E4; color:#8A5800;">${uiIcon('flame', 12)} ${this.combo}x Combo</div>` : ''}
          <div class="kitchen-pill" style="color:${this.mistakes === 0 ? '#0F3D2E' : '#8A5800'};">
            ${this.mistakes === 0 ? '★★★ Master Pace' : `${this.mistakes} Mistake(s)`}
          </div>
        </div>
      </div>

      ${stoveDockHtml}
      ${completeDockHtml}

      <div class="kitchen-hud-bottom">
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="home-pill-btn" id="kHomeIslandsBtn" title="Return to Indonesia 5-Island Home Map">← All Islands</button>
          <button class="ghost-btn" id="kBackBtn">← Dish Map</button>
          ${this.cookStep === 1 && !this.dishFinished ? `<button class="ghost-btn" id="kHintBtn">${uiIcon('bulb', 13)} Hint</button>` : ''}
        </div>

        ${
          this.dishFinished
            ? ''
            : `<button class="primary-btn" id="kActionBtn" data-sfx="custom" ${this.cookStep === 1 ? 'disabled' : ''}>
                ${actionBtnText}
              </button>`
        }
      </div>
    `;

    document.getElementById('kHomeIslandsBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 0 } }));
    });
    document.getElementById('kBackBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 1 } }));
    });
    document.getElementById('kHintBtn')?.addEventListener('click', () => this.hintNextPantry());

    // Stove DOM event bindings
    document.getElementById('stoveKnobBtn')?.addEventListener('click', () => this.toggleStovePower());
    document.getElementById('stovePowerOffBtn')?.addEventListener('click', () => {
      if (this.stoveOn) this.turnOffStove();
      else sfx.uiTap();
    });
    document.getElementById('stovePowerOnBtn')?.addEventListener('click', () => {
      if (!this.stoveOn) this.igniteStove();
      else sfx.uiTap();
    });
    overlay.querySelectorAll<HTMLButtonElement>('[data-heat-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.heatPreset;
        if (p === 'low') this.setStoveHeat(32, true);
        else if (p === 'med') this.setStoveHeat(55, true);
        else if (p === 'high') this.setStoveHeat(82, true);
      });
    });
    const sliderEl = document.getElementById('stoveHeatSlider') as HTMLInputElement | null;
    if (sliderEl) {
      sliderEl.addEventListener('input', () => {
        this.setStoveHeat(Number(sliderEl.value), true);
      });
      sliderEl.addEventListener('change', () => {
        sfx.knobClick(Number(sliderEl.value));
      });
    }
    if (cfg?.flames) this.syncStoveDomState();

    document.getElementById('kCenterClaimBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 3 } }));
    });

    const actBtn = document.getElementById('kActionBtn');
    if (actBtn) {
      if (this.dishFinished) {
        actBtn.addEventListener('click', () => {
          window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 3 } }));
        });
      } else if (cfg?.mode === 'finish' && (cfg.vessel === 'plate' || cfg.vessel === 'mug') && !this.pourCompletedStage) {
        actBtn.addEventListener('pointerdown', () => {
          if (!this.transitioning) this.isHoldingPour = true;
        });
        actBtn.addEventListener('pointerup', () => {
          if (this.isHoldingPour) this.releasePour();
        });
      } else if (this.cookStep >= 2) {
        actBtn.addEventListener('click', () => this.nudgeActionFallback());
      }
    }
  }
}
