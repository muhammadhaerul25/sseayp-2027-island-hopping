import Phaser from 'phaser';
import { DISHES, DishId } from '../data/dishes';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';

export class ExploreScene extends Phaser.Scene {
  private mapContainer!: Phaser.GameObjects.Container;
  private linesGfx!: Phaser.GameObjects.Graphics;
  private pinDots: Partial<Record<DishId, Phaser.GameObjects.Arc>> = {};
  private pinPills: Partial<Record<DishId, Phaser.GameObjects.Container>> = {};
  private pulseRing!: Phaser.GameObjects.Arc;
  private mapBounds = { w: 420, h: 480 };
  private baseCenter = { x: 285, y: 310 };
  private unsubscribe?: () => void;
  private resizeTimer?: number;
  private lastSize = { w: 0, h: 0 };

  constructor() {
    super({ key: 'ExploreScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.lastSize = { w: width, h: height };
    const isNarrow = width < 820;

    this.baseCenter = isNarrow
      ? { x: width * 0.5, y: 195 }
      : { x: width * 0.245, y: height * 0.5 };

    // Framed parchment map card backdrop drawn in Phaser
    const cardW = isNarrow ? width - 24 : width * 0.465;
    const cardH = isNarrow ? 345 : height - 24;
    const cardBg = this.add.graphics();
    cardBg.fillStyle(0xfffdf7, 0.96);
    cardBg.lineStyle(2, 0xe3d5bc, 1);
    cardBg.fillRoundedRect(this.baseCenter.x - cardW / 2, this.baseCenter.y - cardH / 2, cardW, cardH, 18);
    cardBg.strokeRoundedRect(this.baseCenter.x - cardW / 2, this.baseCenter.y - cardH / 2, cardW, cardH, 18);

    const innerW = cardW - 32;
    const innerH = cardH - 104;
    const mapCenterY = this.baseCenter.y - 2;
    const innerBg = this.add.graphics();
    innerBg.fillStyle(0xf6ecd6, 1);
    innerBg.lineStyle(1.5, 0xdfd0b2, 1);
    innerBg.fillRoundedRect(this.baseCenter.x - innerW / 2, mapCenterY - innerH / 2, innerW, innerH, 14);
    innerBg.strokeRoundedRect(this.baseCenter.x - innerW / 2, mapCenterY - innerH / 2, innerW, innerH, 14);

    // Mask inside inner map viewport so zoom stays crisply framed
    const maskShape = this.make.graphics();
    maskShape.fillStyle(0xffffff);
    maskShape.fillRoundedRect(this.baseCenter.x - innerW / 2, mapCenterY - innerH / 2, innerW, innerH, 14);
    const mask = maskShape.createGeometryMask();

    this.baseCenter.y = mapCenterY;
    this.mapContainer = this.add.container(this.baseCenter.x, this.baseCenter.y);
    this.mapContainer.setMask(mask);

    const mapImg = this.add.image(0, 0, 'sulawesi-map');
    const fitScale = Math.min((innerW * 0.88) / mapImg.width, (innerH * 0.92) / mapImg.height);
    mapImg.setScale(fitScale);
    this.mapBounds = { w: mapImg.displayWidth, h: mapImg.displayHeight };
    this.mapContainer.add(mapImg);

    this.linesGfx = this.add.graphics();
    this.mapContainer.add(this.linesGfx);

    this.pulseRing = this.add.circle(0, 0, 10, 0xd98e04, 0).setStrokeStyle(2.5, 0xb8522e, 0.9);
    this.mapContainer.add(this.pulseRing);

    this.tweens.add({
      targets: this.pulseRing,
      scale: { from: 0.75, to: 2.3 },
      alpha: { from: 0.95, to: 0 },
      duration: 1450,
      repeat: -1,
      ease: 'Cubic.easeOut'
    });

    // Interactive map pins & pills
    Object.values(DISHES).forEach((d) => {
      const px = (d.dot.x - 0.5) * this.mapBounds.w;
      const py = (d.dot.y - 0.5) * this.mapBounds.h;

      const dot = this.add.circle(px, py, 7, d.colorNum).setStrokeStyle(2.5, 0xfffdf7);
      dot.setInteractive({ useHandCursor: true });
      dot.on('pointerdown', () => this.onPinClicked(d.id));
      this.pinDots[d.id] = dot;
      this.mapContainer.add(dot);

      const lx = px + d.labelOffset.dx;
      const ly = py + d.labelOffset.dy;
      const pill = this.createPinPill(d.id, d.pinLabel, d.colorNum, lx, ly);
      this.pinPills[d.id] = pill;
      this.mapContainer.add(pill);
    });

    this.renderDomPanel();
    this.syncMapVisuals(true);

    this.unsubscribe = store.subscribe(() => {
      if (this.scene.isActive('ExploreScene')) {
        this.syncMapVisuals(false);
        this.renderDomPanel();
      }
    });

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (Math.abs(gameSize.width - this.lastSize.w) < 6 && Math.abs(gameSize.height - this.lastSize.h) < 6) return;
      if (this.resizeTimer) window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        if (this.scene.isActive('ExploreScene')) this.scene.restart();
      }, 90);
    };
    this.scale.on('resize', onResize);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      if (this.resizeTimer) window.clearTimeout(this.resizeTimer);
      if (this.unsubscribe) this.unsubscribe();
    });
  }

  private createPinPill(id: DishId, label: string, color: number, x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '11.5px',
        fontStyle: 'bold',
        color: '#FFFDF7'
      })
      .setOrigin(0.5);

    const w = txt.width + 20;
    const h = 26;
    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.lineStyle(2, 0xfffdf7, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 13);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 13);

    c.add([bg, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.07, duration: 130 }));
    c.on('pointerout', () => this.tweens.add({ targets: c, scale: store.state.selectedDishId === id ? 1.08 : 1, duration: 130 }));
    c.on('pointerdown', () => this.onPinClicked(id));
    return c;
  }

  private onPinClicked(id: DishId): void {
    store.selectDish(id, true);
    sfx.tone(store.state.isMapZoomed ? 620 : 450, 0.08, 'triangle', 0.07);
  }

  private syncMapVisuals(immediate: boolean): void {
    const active = store.state.selectedDishId;
    const zoomed = store.state.isMapZoomed;
    const activeDish = DISHES[active];

    this.linesGfx.clear();
    Object.values(DISHES).forEach((d) => {
      const px = (d.dot.x - 0.5) * this.mapBounds.w;
      const py = (d.dot.y - 0.5) * this.mapBounds.h;
      const lx = px + d.labelOffset.dx;
      const ly = py + d.labelOffset.dy;
      const isSel = d.id === active;

      this.linesGfx.lineStyle(isSel ? 2.8 : 1.5, d.colorNum, isSel ? 0.95 : 0.42);
      this.drawDashedLine(this.linesGfx, px, py, lx, ly, 5, 4);

      const dot = this.pinDots[d.id];
      const pill = this.pinPills[d.id];
      if (dot) dot.setScale(isSel ? 1.32 : 0.95);
      if (pill) {
        pill.setAlpha(isSel ? 1 : 0.85);
        pill.setScale(isSel ? 1.08 : 0.96);
        this.mapContainer.bringToTop(pill);
      }
    });

    const ax = (activeDish.dot.x - 0.5) * this.mapBounds.w;
    const ay = (activeDish.dot.y - 0.5) * this.mapBounds.h;
    this.pulseRing.setPosition(ax, ay);
    this.pulseRing.setStrokeStyle(2.5, activeDish.colorNum, 0.9);
    if (this.pinDots[active]) this.mapContainer.bringToTop(this.pinDots[active]!);

    const targetScale = zoomed ? 1.55 : 1;
    const targetX = zoomed ? this.baseCenter.x - (ax + 40) * 1.15 : this.baseCenter.x;
    const targetY = zoomed ? this.baseCenter.y - ay * 1.15 : this.baseCenter.y;

    if (immediate) {
      this.mapContainer.setScale(targetScale);
      this.mapContainer.setPosition(targetX, targetY);
    } else {
      this.tweens.add({
        targets: this.mapContainer,
        scale: targetScale,
        x: targetX,
        y: targetY,
        duration: 650,
        ease: 'Cubic.easeOut'
      });
    }
  }

  private drawDashedLine(
    gfx: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dashLen: number,
    gapLen: number
  ): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.floor(dist / (dashLen + gapLen));
    const dx = (x2 - x1) / dist;
    const dy = (y2 - y1) / dist;
    for (let i = 0; i <= steps; i++) {
      const start = i * (dashLen + gapLen);
      const end = Math.min(dist, start + dashLen);
      gfx.beginPath();
      gfx.moveTo(x1 + dx * start, y1 + dy * start);
      gfx.lineTo(x1 + dx * end, y1 + dy * end);
      gfx.strokePath();
    }
  }

  private renderDomPanel(): void {
    const overlay = document.getElementById('domOverlay');
    if (!overlay) return;
    const d = store.getDish();
    const okIngredients = d.ingredients.filter((i) => i.ok);

    overlay.innerHTML = `
      <div class="map-overlay-controls">
        <span class="badge b-green">Sulawesi Origins</span>
        <button class="ghost-btn" id="mapZoomBtn">
          ${store.state.isMapZoomed ? '🔍 Zoom Out (100%)' : '🔎 Zoom to Origin'}
        </button>
      </div>
      <div class="map-origin-pill">📍 Origin: ${d.origin}</div>

      <div class="explore-drawer">
        <div class="dish-cards-2x2">
          ${Object.values(DISHES)
            .map(
              (item) => `
            <button class="pick-card ${item.id === d.id ? 'active' : ''}" data-select-dish="${item.id}">
              <div class="pick-icon"><img src="${item.iconPath}" alt="${item.name}"/></div>
              <div>
                <div style="font-size:9.5px; font-weight:800; color:var(--emerald); text-transform:uppercase;">${item.category}</div>
                <div style="font-family:var(--font-display); font-size:14.5px; font-weight:800; color:var(--spice-brown); line-height:1.15;">${item.name}</div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>

        <div class="story-panel">
          <div class="story-hero">
            <div class="story-food-img"><img src="${d.iconPath}" alt="${d.name}"/></div>
            <div>
              <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                <span class="badge ${d.badgeClass}">${d.category}</span>
                <span class="taste-tag">${d.taste}</span>
              </div>
              <h2 style="font-family:var(--font-display); font-size:21px; color:var(--spice-brown); margin-top:4px; line-height:1.12;">${d.name}</h2>
              <p style="font-size:12px; line-height:1.42; color:var(--text-main); margin-top:4px;">${d.story}</p>
            </div>
          </div>

          <div>
            <div style="font-size:10px; font-weight:800; text-transform:uppercase; color:var(--text-muted); margin-bottom:5px;">
              📜 Key Recipe Card Ingredients (${okIngredients.length})
            </div>
            <div class="ing-chip-list">
              ${okIngredients.map((i) => `<span class="ing-chip">${i.name}</span>`).join('')}
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px;">
            <div class="wisdom-line">🌱 <strong>Food Wisdom:</strong> ${d.themeLink}</div>
            <div class="feedback-box ${d.hasWarningAllergen ? 'error' : 'success'}">${d.allergen}</div>
          </div>

          <button class="primary-btn" id="enterKitchenBtn" style="width:100%;">
            👨‍🍳 Enter Kitchen &amp; Cook ${d.name} →
          </button>
        </div>
      </div>
    `;

    overlay.querySelectorAll<HTMLButtonElement>('[data-select-dish]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.selectDish as DishId;
        store.selectDish(id, false);
        sfx.tone(520, 0.07);
      };
    });

    const zoomBtn = document.getElementById('mapZoomBtn');
    if (zoomBtn) {
      zoomBtn.onclick = () => {
        store.state.isMapZoomed = !store.state.isMapZoomed;
        sfx.tone(store.state.isMapZoomed ? 620 : 450, 0.08);
        store.notify();
      };
    }

    const enterBtn = document.getElementById('enterKitchenBtn');
    if (enterBtn) {
      enterBtn.onclick = () => {
        window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 2 } }));
      };
    }
  }
}
