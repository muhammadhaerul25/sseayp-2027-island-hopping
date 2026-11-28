import Phaser from 'phaser';
import { CookingPhaseDef, DishConfig, IngredientDef, ScoreBreakdown } from '../data/dishes';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';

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
  mistakes: number;
  combo: number;
  perfectHits: number;
  heatFramesTotal: number;
  heatFramesInZone: number;
  currentHeat: number;
  dishFinished: boolean;
}

export class KitchenScene extends Phaser.Scene {
  private dish!: DishConfig;
  private cookStep: 1 | 2 | 3 | 4 = 1;
  private phaseProgress = 0;
  private pickedIds = new Set<string>();
  private mistakes = 0;
  private combo = 0;
  private perfectHits = 0;
  private heatFramesTotal = 0;
  private heatFramesInZone = 0;
  private transitioning = false;
  private dishFinished = false;
  private resumeData?: KitchenResumeState;
  private resizeTimer?: number;
  private lastSize = { w: 0, h: 0 };

  // Interactive containers
  private workbenchCenter = { x: 840, y: 315 };
  private vesselContainer!: Phaser.GameObjects.Container;
  private vesselGfx!: Phaser.GameObjects.Graphics;
  private contentsLayer!: Phaser.GameObjects.Container;
  private toolContainer!: Phaser.GameObjects.Container;
  private flamesLayer!: Phaser.GameObjects.Container;

  // Mini-game specific state
  private pantryTiles: PantryTile[] = [];
  private stepTabs: { bg: Phaser.GameObjects.Graphics; txt: Phaser.GameObjects.Text }[] = [];
  private phaseTitleText!: Phaser.GameObjects.Text;
  private phaseSubText!: Phaser.GameObjects.Text;
  private progressFillRect!: Phaser.GameObjects.Rectangle;
  private progressLabel!: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;

  // Rhythm Ring (pound)
  private rhythmGroup!: Phaser.GameObjects.Container;
  private rhythmRing!: Phaser.GameObjects.Arc;
  private rhythmScale = 1.8;

  // Angular Stir + Heat Gauge (stir)
  private isDraggingArena = false;
  private lastPointerAngle: number | null = null;
  private stirAccum = 0;
  private toolOrbitAngle = 0;
  private sizzleCooldown = 0;
  private currentHeat = 52;
  private heatGaugeGroup!: Phaser.GameObjects.Container;
  private heatNeedle!: Phaser.GameObjects.Rectangle;
  private heatZoneRect!: Phaser.GameObjects.Rectangle;
  private heatStatusTxt!: Phaser.GameObjects.Text;

  // Hold-to-Pour / Swipe (finish)
  private isHoldingPour = false;
  private pourLevel = 0;
  private pourGroup!: Phaser.GameObjects.Container;
  private pourFillRect!: Phaser.GameObjects.Rectangle;
  private lastSwipeX: number | null = null;
  private swipeAccum = 0;

  // Particle emitters
  private spiceEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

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
    this.heatFramesTotal = this.resumeData?.heatFramesTotal ?? 0;
    this.heatFramesInZone = this.resumeData?.heatFramesInZone ?? 0;
    this.transitioning = false;
    this.dishFinished = this.resumeData?.dishFinished ?? false;
    this.currentHeat = this.resumeData?.currentHeat ?? 52;
    this.pantryTiles = [];

    const { width, height } = this.scale;
    this.lastSize = { w: width, h: height };
    const isNarrow = width < 860;
    this.workbenchCenter = isNarrow ? { x: width * 0.5, y: height * 0.58 } : { x: width * 0.728, y: height * 0.51 };

    this.drawWorkbenchPanels(width, height, isNarrow);
    this.createParticles();
    this.buildWorkbenchCenter();
    this.buildMiniGameWidgets();
    this.buildPantryShelf(width, height, isNarrow);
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
    this.renderDomHud();

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (Math.abs(gameSize.width - this.lastSize.w) < 6 && Math.abs(gameSize.height - this.lastSize.h) < 6) return;
      if (this.resizeTimer) window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        if (!this.scene.isActive('KitchenScene')) return;
        const snapshot: KitchenResumeState = {
          cookStep: this.cookStep,
          phaseProgress: this.phaseProgress,
          pickedIds: [...this.pickedIds],
          mistakes: this.mistakes,
          combo: this.combo,
          perfectHits: this.perfectHits,
          heatFramesTotal: this.heatFramesTotal,
          heatFramesInZone: this.heatFramesInZone,
          currentHeat: this.currentHeat,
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
    const g = this.add.graphics();
    if (!isNarrow) {
      // Left Pantry / Recipe Panel
      g.fillStyle(0xfffbf3, 0.96);
      g.lineStyle(2, 0xd5af86, 1);
      g.fillRoundedRect(20, 56, width * 0.44, height - 112, 18);
      g.strokeRoundedRect(20, 56, width * 0.44, height - 112, 18);

      // Right Active Kitchen Counter
      const rx = width * 0.475;
      const rw = width * 0.505;
      g.fillStyle(0xfff9ec, 0.97);
      g.lineStyle(2, 0xd5af86, 1);
      g.fillRoundedRect(rx, 56, rw, height - 112, 18);
      g.strokeRoundedRect(rx, 56, rw, height - 112, 18);
    } else {
      g.fillStyle(0xfffbf3, 0.96);
      g.lineStyle(2, 0xd5af86, 1);
      g.fillRoundedRect(14, 52, width - 28, height - 104, 16);
      g.strokeRoundedRect(14, 52, width - 28, height - 104, 16);
    }

    // 4-step kitchen bar above workbench
    this.stepTabs = [];
    const barX = isNarrow ? 26 : width * 0.495;
    const barW = isNarrow ? width - 52 : width * 0.465;
    const tabW = (barW - 18) / 4;
    this.dish.stepsLabel.forEach((lbl, idx) => {
      const tx = barX + idx * (tabW + 6) + tabW / 2;
      const ty = 82;
      const bg = this.add.graphics();
      const txt = this.add
        .text(tx, ty, `${idx + 1}. ${lbl}`, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#5F5044'
        })
        .setOrigin(0.5);
      this.stepTabs.push({ bg, txt });
    });

    this.phaseTitleText = this.add
      .text(this.workbenchCenter.x, 120, '', {
        fontFamily: 'Playfair Display, serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#4B2E1E'
      })
      .setOrigin(0.5);

    this.phaseSubText = this.add
      .text(this.workbenchCenter.x, 146, '', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#B8522E',
        align: 'center',
        wordWrap: { width: isNarrow ? width - 64 : width * 0.43 }
      })
      .setOrigin(0.5);

    // Progress meter at bottom of workbench
    const meterW = Math.min(340, isNarrow ? width - 90 : width * 0.35);
    const meterY = height - 104;
    const meterBg = this.add.graphics();
    meterBg.fillStyle(0xdfd0b2, 1);
    meterBg.lineStyle(1.5, 0xc8b48e, 1);
    meterBg.fillRoundedRect(this.workbenchCenter.x - meterW / 2, meterY - 8, meterW, 16, 8);
    meterBg.strokeRoundedRect(this.workbenchCenter.x - meterW / 2, meterY - 8, meterW, 16, 8);

    this.progressFillRect = this.add
      .rectangle(this.workbenchCenter.x - meterW / 2 + 2, meterY, 0, 12, 0x175743)
      .setOrigin(0, 0.5);
    this.progressFillRect.setData('maxW', meterW - 4);

    this.progressLabel = this.add
      .text(this.workbenchCenter.x, meterY + 20, '0%', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#175743'
      })
      .setOrigin(0.5);

    // Feedback toast inside left panel bottom
    const toastX = isNarrow ? width * 0.5 : 20 + (width * 0.44) / 2;
    const toastY = height - 86;
    this.toastText = this.add
      .text(toastX, toastY, '', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#4B2E1E',
        align: 'center',
        wordWrap: { width: isNarrow ? width - 70 : width * 0.39 }
      })
      .setOrigin(0.5);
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
      x: { min: -55, max: 55 },
      y: { min: -10, max: 10 },
      speedY: { min: -55, max: -25 },
      speedX: { min: -12, max: 12 },
      scale: { start: 0.45, end: 1.15 },
      alpha: { start: 0.45, end: 0 },
      lifespan: 1300,
      frequency: 180,
      emitting: false
    });
    this.steamEmitter.setDepth(25);
  }

  private buildWorkbenchCenter(): void {
    this.vesselContainer = this.add.container(this.workbenchCenter.x, this.workbenchCenter.y);
    this.flamesLayer = this.add.container(0, 74);
    this.vesselGfx = this.add.graphics();
    this.contentsLayer = this.add.container(0, -14);
    this.toolContainer = this.add.container(0, -56);

    // Build 5 animated flame triangles inside flamesLayer
    const burner = this.add.rectangle(0, 4, 130, 10, 0x332e2b).setOrigin(0.5);
    this.flamesLayer.add(burner);
    [-44, -22, 0, 22, 44].forEach((fx, idx) => {
      const outer = this.add.triangle(fx, -4, 0, 18, 8, 0, 16, 18, 0xff6b2b).setOrigin(0.5, 1);
      const inner = this.add.triangle(fx, -4, 0, 11, 4.5, 0, 9, 11, 0xffe066).setOrigin(0.5, 1);
      this.tweens.add({
        targets: [outer, inner],
        scaleY: { from: 0.85, to: 1.2 },
        duration: 210 + idx * 30,
        yoyo: true,
        repeat: -1
      });
      this.flamesLayer.add([outer, inner]);
    });
    this.flamesLayer.setVisible(false);

    this.vesselContainer.add([this.flamesLayer, this.vesselGfx, this.contentsLayer, this.toolContainer]);

    // Make arena interactive for tap, swirl, and hold-pour
    const hitArea = this.add.zone(this.workbenchCenter.x, this.workbenchCenter.y, 290, 230).setInteractive({ useHandCursor: true });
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
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#0F3D2E',
        backgroundColor: '#E4F5EC',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5);
    this.rhythmGroup.add([targetRing, this.rhythmRing, hintLbl]);
    this.rhythmGroup.setVisible(false);

    // 2. Live Stove Heat Gauge (right of vessel on flame steps)
    const rightPanelW = this.scale.width < 860 ? this.scale.width - 28 : this.scale.width * 0.505;
    const gaugeOffset = Math.min(182, rightPanelW * 0.34);
    const gx = this.workbenchCenter.x + gaugeOffset;
    const gy = this.workbenchCenter.y;
    this.heatGaugeGroup = this.add.container(gx, gy).setDepth(28);
    const trackBg = this.add.rectangle(0, 0, 22, 160, 0xede3cf).setStrokeStyle(1.5, 0xbfa982);
    this.heatZoneRect = this.add.rectangle(0, 0, 20, 48, 0x2c9b76, 0.45);
    this.heatNeedle = this.add.rectangle(0, 0, 30, 6, 0xb8522e).setStrokeStyle(1.5, 0xfffdf7);
    this.heatStatusTxt = this.add
      .text(0, -96, 'HEAT', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: '#4B2E1E'
      })
      .setOrigin(0.5);

    const upBtn = this.createMiniButton(0, 102, '🔥 +', 0xb8522e, () => this.nudgeHeat(14));
    const dnBtn = this.createMiniButton(0, 130, '❄️ -', 0x175743, () => this.nudgeHeat(-14));

    this.heatGaugeGroup.add([trackBg, this.heatZoneRect, this.heatNeedle, this.heatStatusTxt, upBtn, dnBtn]);
    this.heatGaugeGroup.setVisible(false);

    // 3. Hold-to-Pour Precision Gauge (Step 4 plate/mug)
    this.pourGroup = this.add.container(this.workbenchCenter.x + gaugeOffset, this.workbenchCenter.y).setDepth(28);
    const pTrack = this.add.rectangle(0, 0, 24, 160, 0xede3cf).setStrokeStyle(1.5, 0xbfa982);
    const pSweet = this.add.rectangle(0, -56, 22, 30, 0xf7c957, 0.72).setStrokeStyle(1.5, 0xd98e04);
    this.pourFillRect = this.add.rectangle(0, 78, 18, 2, 0x175743).setOrigin(0.5, 1);
    const pLbl = this.add
      .text(0, -96, 'HOLD\nPOUR', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#4B2E1E',
        align: 'center'
      })
      .setOrigin(0.5);
    this.pourGroup.add([pTrack, pSweet, this.pourFillRect, pLbl]);
    this.pourGroup.setVisible(false);
  }

  private createMiniButton(
    x: number,
    y: number,
    label: string,
    color: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, 52, 24, color).setStrokeStyle(1.5, 0xfffdf7);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FFFDF7'
      })
      .setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(52, 24);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
      onClick();
      this.tweens.add({ targets: c, scale: 0.9, duration: 70, yoyo: true });
    });
    return c;
  }

  private buildPantryShelf(width: number, height: number, isNarrow: boolean): void {
    const panelW = isNarrow ? width - 28 : width * 0.44;
    const panelH = height - 112;
    const panelX = isNarrow ? 14 : 20;
    const panelY = 56;
    const colGap = Math.min(165, Math.floor((panelW - 30) / 3));
    const rowGap = Math.min(126, Math.floor((panelH - 60) / 3));
    const tileW = Math.min(142, colGap - 14);
    const tileH = Math.min(100, rowGap - 14);
    const startX = panelX + panelW / 2 - colGap;
    const startY = panelY + Math.max(66, (panelH - rowGap * 2 - 42) / 2);

    this.dish.ingredients.forEach((ing, idx) => {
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
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#4B2E1E',
          align: 'center',
          wordWrap: { width: tileW - 10 }
        })
        .setOrigin(0.5);

      const role = this.add
        .text(0, tileH * 0.36, ing.role, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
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
        c.setDepth(45);
        this.tweens.add({ targets: c, scale: 1.08, duration: 90 });
      });

      c.on('drag', (_ptr: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (this.cookStep !== 1 || this.transitioning) return;
        draggedDist += Math.hypot(dragX - c.x, dragY - c.y);
        c.setPosition(dragX, dragY);
      });

      c.on('dragend', () => {
        if (this.cookStep !== 1 || this.transitioning) return;
        c.setDepth(15);
        const distToBowl = Math.hypot(c.x - this.workbenchCenter.x, c.y - this.workbenchCenter.y);
        if (distToBowl < 185 || draggedDist < 12) {
          this.attemptPickIngredient(ing, tile);
        } else {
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
    bg.fillStyle(picked ? 0xedf4f0 : wrong ? 0xfbf0ea : 0xfffdf8, 1);
    bg.lineStyle(2, picked ? 0x175743 : wrong ? 0xb8522e : 0xe3d5bc, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 13);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 13);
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

      // Arc fly clone into vessel
      const flyer = this.add.image(tile.container.x, tile.container.y, ing.texKey).setDepth(48);
      flyer.setScale(44 / (Math.max(flyer.width, flyer.height) || 64));
      this.tweens.add({ targets: tile.container, x: tile.homeX, y: tile.homeY, scale: 0.96, duration: 180 });

      this.tweens.add({
        targets: flyer,
        x: this.workbenchCenter.x + (Math.random() - 0.5) * 44,
        y: this.workbenchCenter.y - 16,
        scale: 0.36,
        rotation: 0.5,
        duration: 380,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          flyer.destroy();
          this.addIngredientChipToVessel(ing);
          this.tweens.add({ targets: this.vesselContainer, scaleY: 0.93, scaleX: 1.05, duration: 90, yoyo: true });
          this.spiceEmitter.setParticleTint([0xd98e04, 0x175743, 0xfffdf7]);
          this.spiceEmitter.explode(10, this.workbenchCenter.x, this.workbenchCenter.y - 12);
        }
      });

      const reqTotal = this.dish.ingredients.filter((i) => i.ok).length;
      this.phaseProgress = Math.round((this.pickedIds.size / reqTotal) * 100);
      this.updateProgressBar();
      this.spawnCallout(
        this.combo >= 2 ? `${ing.name}! x${this.combo} COMBO` : `✓ ${ing.name}`,
        this.workbenchCenter.x,
        this.workbenchCenter.y - 75,
        '#175743'
      );

      if (this.pickedIds.size >= reqTotal) {
        this.toastText.setText(`🎉 All ${reqTotal} authentic ingredients ready!`);
        this.toastText.setColor('#0F3D2E');
        this.completeCurrentPhase();
      } else {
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
      this.spawnCallout('✗ Wrong Spice!', this.workbenchCenter.x, this.workbenchCenter.y - 75, '#B8522E');
      this.toastText.setText(`Oops! ${ing.name} isn't in ${this.dish.name}. Check your Recipe Card!`);
      this.toastText.setColor('#8F2D12');
      this.renderDomHud();
    }
  }

  private addIngredientChipToVessel(ing: IngredientDef): void {
    const chip = this.add.image((Math.random() - 0.5) * 76, (Math.random() - 0.5) * 18, ing.texKey);
    const maxDim = Math.max(chip.width, chip.height) || 64;
    chip.setScale(26 / maxDim);
    this.contentsLayer.add(chip);
  }

  private setupInputs(): void {
    // Keyboard shortcuts (Space for rhythm/pour, Up/Down for heat)
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.transitioning || this.dishFinished) return;
      const cfg = this.getActivePhaseCfg();
      if (!cfg) return;
      if (cfg.mode === 'pound') this.executePoundHit();
      else if (cfg.mode === 'finish' && (cfg.vessel === 'plate' || cfg.vessel === 'mug')) {
        this.isHoldingPour = true;
      } else {
        this.nudgeActionFallback();
      }
    });
    this.input.keyboard?.on('keyup-SPACE', () => {
      if (this.isHoldingPour) this.releasePour();
    });
    this.input.keyboard?.on('keydown-UP', () => this.nudgeHeat(12));
    this.input.keyboard?.on('keydown-DOWN', () => this.nudgeHeat(-12));
  }

  private getActivePhaseCfg(): CookingPhaseDef | null {
    if (this.cookStep === 2) return this.dish.step2;
    if (this.cookStep === 3) return this.dish.step3;
    if (this.cookStep === 4) return this.dish.step4;
    return null;
  }

  private enterPhase(step: 1 | 2 | 3 | 4, skipBanner = false): void {
    this.cookStep = step;
    this.phaseProgress = step === 1 ? 0 : 0;
    this.isDraggingArena = false;
    this.isHoldingPour = false;
    this.pourLevel = 0;

    // Update step tabs
    this.stepTabs.forEach((tab, idx) => {
      const n = idx + 1;
      const done = n < step || this.dishFinished;
      const curr = n === step && !this.dishFinished;
      tab.bg.clear();
      tab.bg.fillStyle(done ? 0x175743 : curr ? 0xf7c957 : 0xf1e9d8, 1);
      tab.bg.lineStyle(1.5, curr ? 0xb8522e : done ? 0x0f3d2e : 0xe3d5bc, 1);
      const b = tab.txt.getBounds();
      const w = Math.max(92, b.width + 18);
      tab.bg.fillRoundedRect(tab.txt.x - w / 2, tab.txt.y - 14, w, 28, 8);
      tab.bg.strokeRoundedRect(tab.txt.x - w / 2, tab.txt.y - 14, w, 28, 8);
      tab.txt.setColor(done ? '#FFFDF7' : curr ? '#4B2E1E' : '#5F5044');
    });

    const cfg = this.getActivePhaseCfg();
    this.rhythmGroup.setVisible(false);
    this.heatGaugeGroup.setVisible(false);
    this.pourGroup.setVisible(false);
    this.steamEmitter.stop();

    if (step === 1) {
      this.phaseTitleText.setText('Gather Authentic Ingredients');
      this.phaseSubText.setText('Drag spices from the pantry into the bowl (or tap to toss)!');
      this.drawVessel(this.dish.step2.vessel, 0xeadac0, false);
      this.toolContainer.setVisible(false);
      this.flamesLayer.setVisible(false);
      this.toastText.setText(`Drag or tap the ${this.dish.ingredients.filter((i) => i.ok).length} authentic ingredients!`);
    } else if (cfg) {
      // Lock pantry tiles visually after Phase 1
      this.pantryTiles.forEach((t) => {
        t.container.disableInteractive();
        t.container.setAlpha(t.picked ? 0.92 : 0.25);
      });

      this.phaseTitleText.setText(cfg.title);
      this.phaseSubText.setText(cfg.instruction);
      this.drawVessel(cfg.vessel, cfg.fillColor, !!cfg.flames);
      this.drawTool(cfg.tool);
      this.toolContainer.setVisible(true);
      this.flamesLayer.setVisible(!!cfg.flames);

      if (cfg.mode === 'pound') {
        this.rhythmGroup.setVisible(true);
        this.rhythmScale = 1.75;
      }
      if (cfg.flames && cfg.targetHeat != null) {
        this.currentHeat = 48;
        this.heatGaugeGroup.setVisible(true);
        const zoneY = 76 - ((cfg.targetHeat / 100) * 152);
        const zoneH = ((cfg.heatTolerance || 18) * 2 / 100) * 152;
        this.heatZoneRect.setPosition(0, zoneY).setSize(20, zoneH);
        this.steamEmitter.start();
      }
      if (cfg.mode === 'finish' && (cfg.vessel === 'plate' || cfg.vessel === 'mug')) {
        this.pourGroup.setVisible(true);
        this.pourFillRect.height = 2;
      }

      this.tweens.add({
        targets: this.vesselContainer,
        scale: { from: 0.78, to: 1 },
        duration: 420,
        ease: 'Back.easeOut'
      });

      if (!skipBanner) {
        this.showPhaseIntroBanner(step, cfg);
      }
    }

    this.updateProgressBar();
    this.renderDomHud();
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
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#175743',
        backgroundColor: '#EDF4F0',
        padding: { x: 10, y: 4 }
      })
      .setOrigin(0.5);

    const tTxt = this.add
      .text(width / 2, height / 2 - 24, cfg.title, {
        fontFamily: 'Playfair Display, serif',
        fontSize: '23px',
        fontStyle: 'bold',
        color: '#4B2E1E'
      })
      .setOrigin(0.5);

    const sTxt = this.add
      .text(width / 2, height / 2 + 24, cfg.instruction, {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12.5px',
        color: '#5F5044',
        align: 'center',
        wordWrap: { width: 340 }
      })
      .setOrigin(0.5);

    const cta = this.add
      .text(width / 2, height / 2 + 72, '👆 Tap to Start Now', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#FFFDF7',
        backgroundColor: '#B8522E',
        padding: { x: 16, y: 7 }
      })
      .setOrigin(0.5);

    this.ceremonyLayer.add([scrim, card, kTxt, tTxt, sTxt, cta]);
    this.ceremonyLayer.setAlpha(0);
    this.tweens.add({ targets: this.ceremonyLayer, alpha: 1, duration: 240 });

    const dismiss = () => {
      this.tweens.add({
        targets: this.ceremonyLayer,
        alpha: 0,
        duration: 220,
        onComplete: () => this.ceremonyLayer.removeAll(true)
      });
    };
    scrim.once('pointerdown', dismiss);
    this.time.delayedCall(1650, () => {
      if (this.ceremonyLayer.list.length) dismiss();
    });
  }

  private drawVessel(vessel: CookingPhaseDef['vessel'], fillColor: number, _flames: boolean): void {
    const g = this.vesselGfx;
    g.clear();
    // Drop shadow
    g.fillStyle(0x2a2018, 0.14);
    g.fillEllipse(0, 62, 180, 32);

    if (vessel === 'mug') {
      g.lineStyle(9, 0x175743, 1);
      g.strokeCircle(60, 12, 22);
      g.fillStyle(0x175743, 1);
      g.fillRoundedRect(-58, -32, 116, 92, 18);
      g.fillStyle(0xfffdf7, 1);
      g.fillEllipse(0, -32, 116, 32);
      g.fillStyle(fillColor, 0.9);
      g.fillEllipse(0, -30, 102, 24);
    } else if (vessel === 'mold') {
      g.fillStyle(0x8d7f73, 1);
      g.lineStyle(3, 0x594e45, 1);
      g.fillRoundedRect(-96, -34, 192, 106, 14);
      g.strokeRoundedRect(-96, -34, 192, 106, 14);
      for (let c = 0; c < 3; c++) {
        for (let r = 0; r < 2; r++) {
          g.fillStyle(fillColor, 1);
          g.fillRoundedRect(-80 + c * 56, -20 + r * 42, 46, 32, 5);
        }
      }
    } else if (vessel === 'pack') {
      g.fillStyle(0xfaf0da, 1);
      g.lineStyle(4, 0xb8522e, 1);
      g.fillEllipse(0, 8, 176, 86);
      g.strokeEllipse(0, 8, 176, 86);
      g.fillStyle(fillColor, 0.72);
      g.fillEllipse(0, 8, 138, 60);
    } else if (vessel === 'plate') {
      g.fillStyle(0xfffdf7, 1);
      g.lineStyle(3, 0xdfcfaf, 1);
      g.fillEllipse(0, 16, 200, 94);
      g.strokeEllipse(0, 16, 200, 94);
      g.fillStyle(0xc9b38d, 1);
      g.fillEllipse(0, 16, 152, 66);
      g.fillStyle(0xfffdf7, 1);
      g.lineStyle(3, 0xb8522e, 1);
      g.fillEllipse(0, 4, 148, 60);
      g.strokeEllipse(0, 4, 148, 60);
      g.fillStyle(fillColor, 0.85);
      g.fillEllipse(0, 4, 128, 46);
    } else {
      const isStone = vessel === 'cobek' || vessel === 'mortar';
      const isBowl = vessel === 'bowl';
      const body = isStone ? 0x594e45 : isBowl ? 0xe7d8bd : 0x312924;
      const rim = isStone ? 0x8d7f73 : isBowl ? 0xfffdf5 : 0x5a4e46;

      if (!isStone && !isBowl) {
        g.lineStyle(8, 0x5a4e46, 1);
        g.strokeCircle(-92, 6, 14);
        g.strokeCircle(92, 6, 14);
      }
      g.fillStyle(body, 1);
      g.fillEllipse(0, 26, 172, 74);
      g.fillStyle(rim, 1);
      g.lineStyle(3, isStone ? 0x3b332c : 0xb8522e, 1);
      g.fillEllipse(0, -4, 188, 64);
      g.strokeEllipse(0, -4, 188, 64);
      g.fillStyle(isBowl ? 0xfaf3e3 : 0x26201c, 0.92);
      g.fillEllipse(0, -3, 164, 48);
      g.fillStyle(fillColor, 0.6);
      g.fillEllipse(0, -2, 148, 38);
    }
  }

  private drawTool(tool: CookingPhaseDef['tool']): void {
    this.toolContainer.removeAll(true);
    const g = this.add.graphics();
    if (tool === 'pestle') {
      g.fillStyle(0x7d7065, 1);
      g.lineStyle(2, 0x494038, 1);
      g.fillRoundedRect(-8, -36, 16, 56, 8);
      g.strokeRoundedRect(-8, -36, 16, 56, 8);
      g.fillStyle(0x594e45, 1);
      g.fillEllipse(0, 22, 24, 18);
    } else if (tool === 'spatula') {
      g.fillStyle(0xb87333, 1);
      g.fillRoundedRect(-4, -40, 8, 44, 4);
      g.fillStyle(0xd49b4b, 1);
      g.fillRoundedRect(-14, 2, 28, 24, 5);
    } else if (tool === 'whisk') {
      g.fillStyle(0x175743, 1);
      g.fillRoundedRect(-5, -42, 10, 32, 5);
      g.lineStyle(2, 0x777777, 1);
      g.strokeEllipse(0, 10, 24, 34);
      g.strokeEllipse(0, 10, 12, 34);
    } else if (tool === 'strainer') {
      g.fillStyle(0xb8522e, 1);
      g.fillRoundedRect(-4, -42, 8, 32, 4);
      g.lineStyle(3, 0x7a6b60, 1);
      g.fillStyle(0xfffdf7, 0.5);
      g.fillCircle(0, 8, 20);
      g.strokeCircle(0, 8, 20);
    } else {
      g.fillStyle(0x8c5b1a, 1);
      g.fillRoundedRect(-4, -42, 8, 44, 4);
      g.fillStyle(0xc97b2e, 1);
      g.fillCircle(0, 10, 16);
      g.fillStyle(0xffe07d, 0.9);
      g.fillEllipse(0, 6, 22, 8);
    }
    this.toolContainer.add(g);
  }

  private handleArenaPointerDown(ptr: Phaser.Input.Pointer): void {
    if (this.cookStep <= 1 || this.transitioning || this.dishFinished) return;
    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;

    if (cfg.mode === 'pound') {
      this.executePoundHit();
    } else if (cfg.mode === 'stir') {
      this.isDraggingArena = true;
      this.lastPointerAngle = Math.atan2(ptr.y - this.workbenchCenter.y, ptr.x - this.workbenchCenter.x);
      this.stirAccum = 0;
      this.advanceStir(8);
    } else if (cfg.mode === 'finish') {
      if (cfg.vessel === 'plate' || cfg.vessel === 'mug') {
        this.isHoldingPour = true;
      } else {
        this.lastSwipeX = ptr.x;
        this.swipeAccum = 0;
        this.advanceFinishAction(18);
      }
    }
  }

  private handleGlobalPointerMove(ptr: Phaser.Input.Pointer): void {
    if (this.cookStep <= 1 || this.transitioning || this.dishFinished) return;
    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;

    if (cfg.mode === 'stir' && this.isDraggingArena && this.lastPointerAngle !== null) {
      const ang = Math.atan2(ptr.y - this.workbenchCenter.y, ptr.x - this.workbenchCenter.x);
      let diff = ang - this.lastPointerAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.lastPointerAngle = ang;

      this.toolOrbitAngle = ang;
      this.toolContainer.setPosition(Math.cos(ang) * 44, -46 + Math.sin(ang) * 14);
      this.toolContainer.setRotation(Math.cos(ang) * 0.25);

      this.stirAccum += Math.abs(diff);
      if (this.stirAccum >= 0.65) {
        this.stirAccum = 0;
        this.advanceStir(9);
      }
    } else if (cfg.mode === 'finish' && ptr.isDown && (cfg.vessel === 'pack' || cfg.vessel === 'mold')) {
      if (this.lastSwipeX === null) this.lastSwipeX = ptr.x;
      const dx = Math.abs(ptr.x - this.lastSwipeX);
      this.lastSwipeX = ptr.x;
      this.swipeAccum += dx;
      this.toolContainer.setPosition(Phaser.Math.Clamp(ptr.x - this.workbenchCenter.x, -48, 48), -46);
      if (this.swipeAccum >= 38) {
        this.swipeAccum = 0;
        this.advanceFinishAction(14);
      }
    }
  }

  private handleGlobalPointerUp(): void {
    this.isDraggingArena = false;
    this.lastPointerAngle = null;
    this.lastSwipeX = null;
    if (this.isHoldingPour) {
      this.releasePour();
    }
  }

  public nudgeHeat(delta: number): void {
    this.currentHeat = Phaser.Math.Clamp(this.currentHeat + delta, 5, 98);
    sfx.tone(360 + this.currentHeat * 3, 0.05, 'sine', 0.04);
  }

  public nudgeActionFallback(): void {
    if (this.cookStep === 1 || this.transitioning || this.dishFinished) return;
    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;
    if (cfg.mode === 'pound') this.executePoundHit();
    else if (cfg.mode === 'stir') this.advanceStir(16);
    else this.advanceFinishAction(24);
  }

  private executePoundHit(): void {
    const cfg = this.dish.step2;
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

    // Pestle slam animation
    this.tweens.add({
      targets: this.toolContainer,
      y: -18,
      scaleY: 1.08,
      duration: 90,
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

    // Expanding shockwave
    const wave = this.add.circle(this.workbenchCenter.x, this.workbenchCenter.y - 10, 32, 0xd98e04, 0).setStrokeStyle(3, isPerfect ? 0x2c9b76 : 0xd98e04, 0.95);
    this.tweens.add({
      targets: wave,
      scale: 2.3,
      alpha: 0,
      duration: 380,
      onComplete: () => wave.destroy()
    });

    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(isPerfect ? 14 : 7, this.workbenchCenter.x, this.workbenchCenter.y - 12);

    const inc = isPerfect ? 28 : 15;
    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    this.updateProgressBar();

    this.spawnCallout(
      isPerfect ? `🌟 PERFECT! +${inc}%` : `GOOD +${inc}%`,
      this.workbenchCenter.x,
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

    this.toolOrbitAngle += 0.9;
    this.toolContainer.setPosition(Math.cos(this.toolOrbitAngle) * 38, -46 + Math.sin(this.toolOrbitAngle) * 12);

    let mult = 1.0;
    let inSweetSpot = true;
    if (cfg.flames && cfg.targetHeat != null) {
      const tol = cfg.heatTolerance || 18;
      inSweetSpot = Math.abs(this.currentHeat - cfg.targetHeat) <= tol;
      mult = inSweetSpot ? 1.55 : 0.65;
    }

    if (this.sizzleCooldown <= 0) {
      sfx.sizzle(this.currentHeat);
      this.sizzleCooldown = 120;
    }

    const inc = Math.round(baseInc * mult);
    const prevBucket = Math.floor(this.phaseProgress / 25);
    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    const newBucket = Math.floor(this.phaseProgress / 25);

    this.tweens.add({ targets: this.vesselContainer, angle: { from: -2, to: 2 }, duration: 90, yoyo: true });
    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(inSweetSpot ? 6 : 3, this.workbenchCenter.x, this.workbenchCenter.y - 12);

    if (newBucket > prevBucket || this.phaseProgress === 100) {
      const word = inSweetSpot
        ? cfg.callouts[newBucket % cfg.callouts.length]
        : this.currentHeat < (cfg.targetHeat || 55)
        ? '❄️ BOOST HEAT!'
        : '🔥 TOO HOT!';
      this.spawnCallout(word, this.workbenchCenter.x, this.workbenchCenter.y - 78, inSweetSpot ? '#175743' : '#B8522E');
    }

    this.updateProgressBar();
    if (this.phaseProgress >= 100) {
      this.completeCurrentPhase();
    }
  }

  private releasePour(): void {
    this.isHoldingPour = false;
    const hitSweet = this.pourLevel >= 76 && this.pourLevel <= 97;
    if (hitSweet) {
      this.perfectHits++;
      this.phaseProgress = 100;
      this.updateProgressBar();
      sfx.phaseDone();
      this.spawnCallout('🌟 SPOT-ON POUR!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#175743');
      this.spiceEmitter.setParticleTint(this.dish.step4.particleColors);
      this.spiceEmitter.explode(16, this.workbenchCenter.x, this.workbenchCenter.y - 10);
      this.completeCurrentPhase();
    } else if (this.pourLevel > 97) {
      this.pourLevel = 35;
      sfx.pickWrong();
      this.spawnCallout('💦 OVERFLOW! Try Again', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#B8522E');
    } else {
      this.phaseProgress = Math.max(this.phaseProgress, Math.round(this.pourLevel));
      this.updateProgressBar();
      this.spawnCallout('Keep Holding to Gold Zone!', this.workbenchCenter.x, this.workbenchCenter.y - 78, '#D98E04');
    }
  }

  private advanceFinishAction(inc: number): void {
    const cfg = this.dish.step4;
    sfx.tone(540 + this.phaseProgress * 2.4, 0.08, 'triangle', 0.07);
    this.tweens.add({ targets: this.vesselContainer, x: this.workbenchCenter.x + 7, duration: 60, yoyo: true, repeat: 1 });
    this.spiceEmitter.setParticleTint(cfg.particleColors);
    this.spiceEmitter.explode(7, this.workbenchCenter.x, this.workbenchCenter.y - 12);

    this.phaseProgress = Math.min(100, this.phaseProgress + inc);
    this.updateProgressBar();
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
        fontFamily: 'Plus Jakarta Sans, sans-serif',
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
        fontFamily: 'Plus Jakarta Sans, sans-serif',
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
    this.spiceEmitter.setParticleTint([0xd98e04, 0x175743, 0xb8522e, 0xf7c957]);
    this.spiceEmitter.explode(28, this.workbenchCenter.x, this.workbenchCenter.y);
  }

  private finishDishVisualOnly(): void {
    this.rhythmGroup.setVisible(false);
    this.heatGaugeGroup.setVisible(false);
    this.pourGroup.setVisible(false);
    this.toolContainer.setVisible(false);
    this.flamesLayer.setVisible(false);

    const score = store.state.scoresByDish[this.dish.id];
    this.contentsLayer.removeAll(true);
    this.vesselGfx.clear();
    const glow = this.add.image(0, -10, 'tex-glow').setScale(1.45);
    this.tweens.add({ targets: glow, rotation: Math.PI * 2, duration: 7000, repeat: -1 });
    const hero = this.add.image(0, -10, this.dish.iconKey);
    hero.setScale(136 / (Math.max(hero.width, hero.height) || 120));
    this.contentsLayer.add([glow, hero]);

    this.phaseTitleText.setText(`Freshly Made ${this.dish.name}!`);
    this.phaseSubText.setText(score ? `Rank ${score.rank} • Quality Score ${score.totalScore}/100` : 'Cooking Complete!');
    this.phaseProgress = 100;
    this.updateProgressBar();
    this.renderDomHud();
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

  public update(_time: number, delta: number): void {
    if (this.sizzleCooldown > 0) this.sizzleCooldown -= delta;
    if (this.transitioning || this.dishFinished || this.ceremonyLayer.list.length > 0) return;

    const cfg = this.getActivePhaseCfg();
    if (!cfg) return;

    // Rhythm Ring Shrink Loop (Phase 2 pound)
    if (cfg.mode === 'pound') {
      this.rhythmScale -= delta * 0.00105;
      if (this.rhythmScale < 0.45) this.rhythmScale = 1.8;
      this.rhythmRing.setScale(this.rhythmScale);
      const inGreen = Math.abs(this.rhythmScale - 1.0) <= 0.28;
      this.rhythmRing.setStrokeStyle(4, inGreen ? 0x2c9b76 : 0xf7c957, 1);
    }

    // Live Stove Heat Drift & Gauge Update
    if (cfg.flames && cfg.targetHeat != null) {
      // Gentle natural drift so player actively balances burner
      this.currentHeat = Phaser.Math.Clamp(this.currentHeat - delta * 0.0038, 12, 96);
      const needleY = 76 - (this.currentHeat / 100) * 152;
      this.heatNeedle.setY(needleY);

      const diff = this.currentHeat - cfg.targetHeat;
      const inZone = Math.abs(diff) <= (cfg.heatTolerance || 18);
      this.heatFramesTotal++;
      if (inZone) this.heatFramesInZone++;

      this.heatStatusTxt.setText(inZone ? '✓ ZONE' : diff < 0 ? 'COOL ❄️' : 'HOT 🔥');
      this.heatStatusTxt.setColor(inZone ? '#0F3D2E' : '#B8522E');
      this.flamesLayer.setScale(0.75 + (this.currentHeat / 100) * 0.55);
    }

    // Hold-to-Pour Fill Loop
    if (this.isHoldingPour && cfg.mode === 'finish') {
      this.pourLevel = Math.min(100, this.pourLevel + delta * 0.055);
      this.pourFillRect.height = Math.max(2, (this.pourLevel / 100) * 156);
      const inGold = this.pourLevel >= 76 && this.pourLevel <= 97;
      this.pourFillRect.setFillStyle(inGold ? 0xd98e04 : this.pourLevel > 97 ? 0xb8522e : 0x175743);
      if (Math.random() < 0.12) sfx.pourTick(this.pourLevel);
      if (this.pourLevel >= 100) {
        this.releasePour();
      }
    }
  }

  private renderDomHud(): void {
    const overlay = document.getElementById('domOverlay');
    if (!overlay) return;
    const cfg = this.getActivePhaseCfg();
    const reqTotal = this.dish.ingredients.filter((i) => i.ok).length;

    let actionBtnText = `Cook ${this.dish.name}`;
    if (this.dishFinished) actionBtnText = `🎁 Claim Your ${this.dish.name} Reward →`;
    else if (this.cookStep === 1) actionBtnText = `Picked ${this.pickedIds.size} / ${reqTotal}`;
    else if (cfg?.mode === 'pound') actionBtnText = '🔨 Tap on Green Ring! (Space)';
    else if (cfg?.mode === 'stir') actionBtnText = '🌀 Swirl Bowl or Tap to Stir';
    else if (cfg?.vessel === 'plate' || cfg?.vessel === 'mug') actionBtnText = '🥣 HOLD & Release in Gold Zone';
    else actionBtnText = '↔️ Swipe / Tap to Finish!';

    overlay.innerHTML = `
      <div class="kitchen-hud-top">
        <div class="kitchen-pill">👨‍🍳 ${this.dish.name} • Phase ${this.cookStep}/4</div>
        <div style="display:flex; gap:8px; align-items:center;">
          ${this.combo >= 2 ? `<div class="kitchen-pill" style="background:#FDF6E4; color:#8A5800;">🔥 ${this.combo}x Combo</div>` : ''}
          <div class="kitchen-pill" style="color:${this.mistakes === 0 ? '#0F3D2E' : '#8A5800'};">
            ${this.mistakes === 0 ? '★★★ Master Pace' : `${this.mistakes} Mistake(s)`}
          </div>
        </div>
      </div>

      <div class="kitchen-hud-bottom">
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="ghost-btn" id="kBackBtn">← Map</button>
          ${this.cookStep === 1 && !this.dishFinished ? `<button class="ghost-btn" id="kHintBtn">💡 Hint</button>` : ''}
          <button class="ghost-btn" id="kSkipBtn">⚡ Quick Demo →</button>
        </div>

        <button class="primary-btn ${this.dishFinished ? 'emerald' : ''}" id="kActionBtn" ${this.cookStep === 1 && !this.dishFinished ? 'disabled' : ''}>
          ${actionBtnText}
        </button>
      </div>
    `;

    document.getElementById('kBackBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 1 } }));
    });
    document.getElementById('kHintBtn')?.addEventListener('click', () => this.hintNextPantry());
    document.getElementById('kSkipBtn')?.addEventListener('click', () => {
      store.recordDishCompletion({
        dishId: this.dish.id,
        totalScore: 95,
        stars: 3,
        rank: 'S',
        mistakes: 0,
        perfectHits: 4,
        heatAccuracyPct: 95
      });
      window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 3 } }));
    });

    const actBtn = document.getElementById('kActionBtn');
    if (actBtn) {
      if (this.dishFinished) {
        actBtn.addEventListener('click', () => {
          window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 3 } }));
        });
      } else if (cfg?.mode === 'finish' && (cfg.vessel === 'plate' || cfg.vessel === 'mug')) {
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
