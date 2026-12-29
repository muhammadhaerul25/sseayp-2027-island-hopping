import Phaser from 'phaser';
import { DishId } from '../islands/types';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/RegionalMusic';
import { uiIcon } from '../ui/icons';

export class ExploreScene extends Phaser.Scene {
  private mapContainer!: Phaser.GameObjects.Container;
  private linesGfx!: Phaser.GameObjects.Graphics;
  private pinMarkers: Partial<Record<DishId, Phaser.GameObjects.Container>> = {};
  private pinPills: Partial<Record<DishId, Phaser.GameObjects.Container>> = {};
  private pulseRing!: Phaser.GameObjects.Arc;
  private mapBounds = { w: 420, h: 480 };
  private baseCenter = { x: 285, y: 310 };
  private unsubscribe?: () => void;
  private resizeTimer?: number;
  private lastSize = { w: 0, h: 0 };
  private activeCalloutId: string | null = null;
  private zoomedCalloutId: string | null = null;
  private lastRenderedDishId: DishId | null = null;
  private lineAnimRaf: number | null = null;
  private anatomyObserver?: ResizeObserver;
  private hostPose: 'welcome' | 'point' | 'thumbs' | 'wave' = 'welcome';
  private hostQuoteIdx = 0;
  private activeHeritageId: string | null = null;
  private dishViewMode: 'illustration' | 'photo' = 'illustration';
  private photoZoomed = false;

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

    this.pinMarkers = {};
    this.pinPills = {};
    const island = store.getIsland();
    const dishes = store.getDishes();

    const mapImg = this.add.image(0, 0, island.mapKey);
    const fitScale = Math.min((innerW * 0.88) / mapImg.width, (innerH * 0.92) / mapImg.height);
    mapImg.setScale(fitScale);
    mapImg.setInteractive();
    mapImg.on('pointerdown', () => {
      if (store.state.isMapZoomed) {
        store.state.isMapZoomed = false;
        sfx.zoomOut();
        store.notify();
      }
    });
    this.mapBounds = { w: mapImg.displayWidth, h: mapImg.displayHeight };
    this.mapContainer.add(mapImg);

    if (island.drawSulawesiProvinces) {
      this.drawSulawesiProvinces();
    }

    this.linesGfx = this.add.graphics();
    this.mapContainer.add(this.linesGfx);

    this.pulseRing = this.add.circle(0, 0, 21, 0xd98e04, 0).setStrokeStyle(3, 0xb8522e, 0.9);
    this.mapContainer.add(this.pulseRing);

    this.tweens.add({
      targets: this.pulseRing,
      scale: { from: 0.85, to: 1.8 },
      alpha: { from: 0.95, to: 0 },
      duration: 1450,
      repeat: -1,
      ease: 'Cubic.easeOut'
    });

    // Interactive map photo markers & pills
    Object.values(dishes).forEach((d) => {
      const px = (d.dot.x - 0.5) * this.mapBounds.w;
      const py = (d.dot.y - 0.5) * this.mapBounds.h;

      const marker = this.createPhotoPin(d.id, d.iconKey, d.colorNum, px, py);
      this.pinMarkers[d.id] = marker;
      this.mapContainer.add(marker);

      const lx = px + d.labelOffset.dx;
      const ly = py + d.labelOffset.dy;
      const pill = this.createPinPill(d.id, d.name, d.colorNum, lx, ly);
      this.pinPills[d.id] = pill;
      this.mapContainer.add(pill);
    });

    // Interactive Endemic Flora & Fauna Map Hotspots (Guardians of Nusantara)
    island.heritage?.hotspots.forEach((bio, idx) => {
      const bx = (bio.mapPos.x - 0.5) * this.mapBounds.w;
      const by = (bio.mapPos.y - 0.5) * this.mapBounds.h;
      const bioPin = this.createBioHotspot(bio.id, bio.texKey, bio.name, bio.kind, bx, by, idx);
      this.mapContainer.add(bioPin);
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
      if (this.lineAnimRaf !== null) {
        cancelAnimationFrame(this.lineAnimRaf);
        this.lineAnimRaf = null;
      }
      if (this.anatomyObserver) {
        this.anatomyObserver.disconnect();
        this.anatomyObserver = undefined;
      }
      if (this.unsubscribe) this.unsubscribe();
    });
  }

  private drawSulawesiProvinces(): void {
    const borderGfx = this.add.graphics();
    borderGfx.lineStyle(1.6, 0xfff8e6, 0.68);

    const toLocal = (nx: number, ny: number): [number, number] => [
      (nx - 0.5) * this.mapBounds.w,
      (ny - 0.5) * this.mapBounds.h
    ];

    // Provincial boundary segments across Sulawesi island
    const segments: Array<Array<[number, number]>> = [
      // North Sulawesi <-> Gorontalo
      [[0.61, 0.14], [0.60, 0.23]],
      // Gorontalo <-> Central Sulawesi
      [[0.36, 0.21], [0.35, 0.30]],
      // Central Sulawesi <-> West Sulawesi
      [[0.19, 0.43], [0.26, 0.49], [0.30, 0.56]],
      // West Sulawesi <-> South Sulawesi
      [[0.18, 0.61], [0.24, 0.59], [0.30, 0.56]],
      // Central Sulawesi <-> South Sulawesi
      [[0.30, 0.56], [0.39, 0.58]],
      // Central Sulawesi <-> Southeast Sulawesi
      [[0.42, 0.54], [0.49, 0.56], [0.57, 0.58]]
    ];

    segments.forEach((pts) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = toLocal(pts[i][0], pts[i][1]);
        const [x2, y2] = toLocal(pts[i + 1][0], pts[i + 1][1]);
        this.drawDashedLine(borderGfx, x1, y1, x2, y2, 4, 3);
      }
    });
    this.mapContainer.add(borderGfx);

    const provinces: Array<{ name: string; x: number; y: number }> = [
      { name: 'NORTH\nSULAWESI', x: 0.77, y: 0.17 },
      { name: 'GORONTALO', x: 0.48, y: 0.21 },
      { name: 'CENTRAL\nSULAWESI', x: 0.44, y: 0.39 },
      { name: 'WEST\nSULAWESI', x: 0.21, y: 0.47 },
      { name: 'SOUTH\nSULAWESI', x: 0.21, y: 0.69 },
      { name: 'SOUTHEAST\nSULAWESI', x: 0.54, y: 0.72 }
    ];

    provinces.forEach((p) => {
      const [px, py] = toLocal(p.x, p.y);
      const lbl = this.add
        .text(px, py, p.name, {
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '8.5px',
          fontStyle: 'bold',
          color: '#FFF8E1',
          stroke: '#0F3D2E',
          strokeThickness: 2.5,
          align: 'center'
        })
        .setResolution(2)
        .setOrigin(0.5)
        .setAlpha(0.88);
      this.mapContainer.add(lbl);
    });
  }

  private createBioHotspot(
    id: string,
    texKey: string,
    label: string,
    kind: 'flora' | 'fauna',
    x: number,
    y: number,
    idx: number
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const accent = kind === 'fauna' ? 0x123b5d : 0x176b52;

    const halo = this.add.circle(0, 0, 17, 0xd9a441, 0.14).setStrokeStyle(1.8, 0xd9a441, 0.85);
    this.tweens.add({
      targets: halo,
      scale: { from: 0.92, to: 1.26 },
      alpha: { from: 0.88, to: 0.12 },
      duration: 1650 + idx * 180,
      repeat: -1,
      ease: 'Sine.easeOut'
    });

    const ring = this.add.graphics();
    ring.fillStyle(0x2a1a0e, 0.2);
    ring.fillCircle(0, 2, 14.5);
    ring.fillStyle(0xfffdf7, 0.98);
    ring.lineStyle(2, accent, 1);
    ring.fillCircle(0, 0, 14);
    ring.strokeCircle(0, 0, 14);

    const img = this.add.image(0, 0, texKey);
    const maxDim = Math.max(img.width, img.height) || 64;
    img.setScale(21 / maxDim);

    const tagTxt = this.add
      .text(0, 21, label, {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '8.5px',
        fontStyle: 'bold',
        color: '#123B5D',
        backgroundColor: '#FFF9EA',
        padding: { x: 5, y: 1.5 }
      })
      .setResolution(2)
      .setOrigin(0.5);

    c.add([halo, ring, img, tagTxt]);
    c.setSize(36, 36);
    c.setInteractive({ useHandCursor: true });

    // Subtle floating idle motion so wildlife & botanical hotspots feel alive
    this.tweens.add({
      targets: c,
      y: { from: y, to: y - 3.5 },
      duration: 1800 + idx * 240,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    c.on('pointerover', () => {
      this.tweens.add({ targets: c, scale: 1.18, duration: 130 });
    });
    c.on('pointerout', () => {
      this.tweens.add({ targets: c, scale: 1, duration: 130 });
    });
    c.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      sfx.tabSwitch();
      this.activeHeritageId = id;
      this.renderHeritageModal();
    });
    return c;
  }

  private renderHeritageModal(): void {
    const modal = document.getElementById('islandHeritageModal');
    const island = store.getIsland();
    const heritage = island.heritage;
    if (!modal || !heritage) return;

    if (!this.activeHeritageId) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      return;
    }

    const isWastra = this.activeHeritageId === 'wastra';
    const bio = heritage.hotspots.find((h) => h.id === this.activeHeritageId) || heritage.hotspots[0];

    const tabsHtml = [
      `<button type="button" class="heritage-tab ${isWastra ? 'active' : ''}" data-htab="wastra">🧵 ${heritage.wastraName}</button>`,
      ...heritage.hotspots.map(
        (h) =>
          `<button type="button" class="heritage-tab ${!isWastra && bio?.id === h.id ? 'active' : ''}" data-htab="${h.id}">${
            h.kind === 'fauna' ? '🦜' : '🌿'
          } ${h.name}</button>`
      )
    ].join('');

    modal.innerHTML = `
      <div class="heritage-modal-card" role="dialog" aria-label="${island.name} Cultural & Ecological Heritage">
        <div class="heritage-modal-head" style="background: linear-gradient(135deg, #0E2F4B 0%, ${island.accentHex} 100%);">
          <div>
            <div style="font-size:9.5px; font-weight:800; letter-spacing:0.9px; color:#F7C957; text-transform:uppercase;">
              GUARDIANS OF NUSANTARA • ${island.name.toUpperCase()}
            </div>
            <h3 style="font-family:var(--font-display); font-size:20px; color:#FFFFFF; line-height:1.15;">
              ${isWastra ? heritage.wastraName : bio.name}
            </h3>
          </div>
          <button type="button" class="passport-close-btn" id="closeHeritageModalBtn" aria-label="Close">✕</button>
        </div>

        <img src="${heritage.ribbonPath}" alt="${heritage.wastraName}" class="heritage-modal-ribbon" />

        <div class="heritage-tabs-row">${tabsHtml}</div>

        <div class="heritage-modal-body" style="background-image:linear-gradient(rgba(255,253,247,0.88), rgba(255,253,247,0.9)), url('${heritage.watermarkPath}');">
          ${
            isWastra
              ? `<div class="heritage-wastra-showcase">
                  <img src="${heritage.ribbonPath}" alt="${heritage.wastraName}" class="heritage-wastra-full" />
                  <img src="${heritage.watermarkPath}" alt="${heritage.wastraName} Motif" class="heritage-wastra-motif" />
                </div>`
              : `<div class="heritage-bio-plate">
                  <img src="${bio.imagePath}" alt="${bio.name}" />
                </div>`
          }
          <div class="heritage-info-col">
            <span class="badge ${isWastra ? 'b-gold' : bio.kind === 'fauna' ? 'b-terra' : 'b-green'}">
              ${isWastra ? `Traditional Wastra • ${heritage.wastraOrigin}` : `${bio.kind === 'fauna' ? 'Endemic Fauna' : 'Endemic Flora'} • ${bio.region}`}
            </span>
            <div class="heritage-latin">${isWastra ? heritage.wastraName : `${bio.name} — <em>${bio.latinName}</em>`}</div>
            <p class="heritage-fact">${isWastra ? heritage.wastraFact : bio.fact}</p>
            <button type="button" class="primary-btn emerald" id="backFromHeritageBtn" style="align-self:flex-start; padding:8px 16px; font-size:12px;">
              ← Back to ${island.shortName} Map
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');

    const close = () => {
      this.activeHeritageId = null;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    };
    document.getElementById('closeHeritageModalBtn')?.addEventListener('click', close);
    document.getElementById('backFromHeritageBtn')?.addEventListener('click', close);
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
    modal.querySelectorAll<HTMLButtonElement>('[data-htab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.tabSwitch();
        this.activeHeritageId = btn.dataset.htab || 'wastra';
        this.renderHeritageModal();
      });
    });
  }

  private buildHeritageStripHtml(): string {
    const island = store.getIsland();
    const h = island.heritage;
    if (!h) return '';
    return `
      <div class="island-heritage-strip">
        <button type="button" class="heritage-chip wastra" data-open-heritage="wastra" title="Discover ${h.wastraName}">
          <img src="${h.ribbonPath}" alt="${h.wastraName}" class="heritage-chip-ribbon" />
          <span>${h.wastraName}</span>
        </button>
        ${h.hotspots
          .map(
            (b) => `
          <button type="button" class="heritage-chip ${b.kind}" data-open-heritage="${b.id}" title="Discover ${b.name} (${b.latinName})">
            <img src="${b.imagePath}" alt="${b.name}" class="heritage-chip-icon" />
            <span>${b.name}</span>
          </button>
        `
          )
          .join('')}
      </div>
    `;
  }

  private bindHeritageStrip(overlay: HTMLElement): void {
    overlay.querySelectorAll<HTMLButtonElement>('[data-open-heritage]').forEach((btn) => {
      btn.onclick = () => {
        sfx.tabSwitch();
        this.activeHeritageId = btn.dataset.openHeritage || 'wastra';
        this.renderHeritageModal();
      };
    });
    if (this.activeHeritageId) this.renderHeritageModal();
  }

  private createPhotoPin(id: DishId, texKey: string, color: number, x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const ring = this.add.graphics();
    ring.fillStyle(0x2a1a0e, 0.22);
    ring.fillCircle(0, 2, 18);
    ring.fillStyle(0xfffdf7, 1);
    ring.lineStyle(2.5, color, 1);
    ring.fillCircle(0, 0, 17);
    ring.strokeCircle(0, 0, 17);

    const img = this.add.image(0, 0, texKey);
    const maxDim = Math.max(img.width, img.height) || 64;
    img.setScale(25 / maxDim);

    c.add([ring, img]);
    c.setSize(38, 38);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.24, duration: 130 }));
    c.on('pointerout', () =>
      this.tweens.add({ targets: c, scale: store.state.selectedDishId === id ? 1.2 : 1, duration: 130 })
    );
    c.on('pointerdown', () => this.onPinClicked(id));
    return c;
  }

  private createPinPill(id: DishId, label: string, color: number, x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FFFDF7'
      })
      .setOrigin(0.5);

    const w = txt.width + 18;
    const h = 24;
    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.lineStyle(2, 0xfffdf7, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);

    c.add([bg, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.07, duration: 130 }));
    c.on('pointerout', () => this.tweens.add({ targets: c, scale: store.state.selectedDishId === id ? 1.08 : 1, duration: 130 }));
    c.on('pointerdown', () => this.onPinClicked(id));
    return c;
  }

  private onPinClicked(id: DishId): void {
    const firstStart = !store.state.hasStarted;
    store.selectDish(id, true);
    bgm.unlockAndStart();
    if (firstStart) {
      window.dispatchEvent(new CustomEvent('nusantara:segment-start', { detail: { stage: 1 } }));
    }
    if (store.state.isMapZoomed) sfx.zoomIn();
    else sfx.zoomOut();
  }

  private syncMapVisuals(immediate: boolean): void {
    const active = store.state.selectedDishId;
    const zoomed = store.state.isMapZoomed && active !== null;
    const dishes = store.getDishes();
    const activeDish = active ? dishes[active] : null;

    this.linesGfx.clear();
    Object.values(dishes).forEach((d) => {
      const px = (d.dot.x - 0.5) * this.mapBounds.w;
      const py = (d.dot.y - 0.5) * this.mapBounds.h;
      const lx = px + d.labelOffset.dx;
      const ly = py + d.labelOffset.dy;
      const isSel = d.id === active;

      this.linesGfx.lineStyle(isSel ? 2.8 : 1.6, d.colorNum, active === null ? 0.72 : isSel ? 0.95 : 0.42);
      this.drawDashedLine(this.linesGfx, px, py, lx, ly, 5, 4);

      const marker = this.pinMarkers[d.id];
      const pill = this.pinPills[d.id];
      if (marker) {
        marker.setScale(active === null ? 1 : isSel ? 1.2 : 0.92);
        marker.setAlpha(active === null ? 1 : isSel ? 1 : 0.86);
        this.mapContainer.bringToTop(marker);
      }
      if (pill) {
        pill.setAlpha(active === null ? 0.96 : isSel ? 1 : 0.82);
        pill.setScale(isSel ? 1.08 : 0.96);
        this.mapContainer.bringToTop(pill);
      }
    });

    let targetX = this.baseCenter.x;
    let targetY = this.baseCenter.y;
    const targetScale = zoomed ? 1.62 : 1;

    if (activeDish) {
      const ax = (activeDish.dot.x - 0.5) * this.mapBounds.w;
      const ay = (activeDish.dot.y - 0.5) * this.mapBounds.h;
      this.pulseRing.setVisible(true);
      this.pulseRing.setPosition(ax, ay);
      this.pulseRing.setStrokeStyle(2.5, activeDish.colorNum, 0.9);
      if (this.pinMarkers[activeDish.id]) this.mapContainer.bringToTop(this.pinMarkers[activeDish.id]!);
      if (zoomed) {
        targetX = this.baseCenter.x - (ax + 44) * 1.25;
        targetY = this.baseCenter.y - ay * 1.28;
      }
    } else {
      this.pulseRing.setVisible(false);
    }

    this.tweens.killTweensOf(this.mapContainer);
    if (immediate) {
      this.mapContainer.setScale(targetScale);
      this.mapContainer.setPosition(targetX, targetY);
    } else {
      this.tweens.add({
        targets: this.mapContainer,
        scale: targetScale,
        x: targetX,
        y: targetY,
        duration: 620,
        ease: 'Cubic.easeInOut'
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

    const selectedId = store.state.selectedDishId;
    const hasStarted = store.state.hasStarted;

    const island = store.getIsland();
    const dishes = store.getDishes();
    const dishValues = Object.values(dishes);
    const tabCols = Math.min(5, Math.max(1, dishValues.length));

    if (!hasStarted) {
      this.lastRenderedDishId = null;
      this.activeCalloutId = null;
      this.zoomedCalloutId = null;

      overlay.innerHTML = `
        <div class="map-overlay-controls">
          <div class="map-header-left">
            <button type="button" class="home-pill-btn" data-go-islands="1" title="Return to Indonesia 5-Island Home Map">
              ← All Islands
            </button>
          </div>
          <div class="map-header-center">
            <h2 class="map-card-title">${island.name}</h2>
            <span class="map-card-sub">Culinary Heritage Map</span>
          </div>
        </div>

        <div class="explore-drawer">
          <div class="explore-welcome-card" ${island.heritage ? `style="background-image:linear-gradient(rgba(255,253,247,0.93), rgba(255,253,247,0.94)), url('${island.heritage.watermarkPath}'); background-size:cover; background-position:center;"` : ''}>
            ${island.heritage ? `<img src="${island.heritage.ribbonPath}" alt="${island.heritage.wastraName}" class="welcome-wastra-ribbon" />` : ''}
            <span class="badge b-gold">SSEAYP 2027 - Peer Learning Seminar</span>
            <img
              src="${island.avatarBasePath}/host-${this.hostPose}.png"
              alt="${island.hostName} — ${island.name} Culinary Host"
              class="host-welcome-figure"
              id="welcomeHostImg"
              title="Tap ${island.hostName} to wave & react!"
            />
            <div class="host-nameplate">${island.hostName} <span class="host-origin-sep">• ${island.hostOrigin}</span></div>
            <div class="host-welcome-bubble" id="welcomeHostBubble">
              ${uiIcon('sparkle', 13)} Hi, I’m <strong>${island.hostName}</strong>! Welcome to Dis(h)cover Indonesia — ${island.name}! Let's explore our heritage dishes.
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; gap:2px;">
              <h2 style="font-family:var(--font-display); font-size:26px; color:var(--spice-brown); line-height:1.1;">
                Dis(h)cover Indonesia
              </h2>
              <span style="font-family:var(--font-display); font-size:17px; font-weight:800; color:var(--emerald); letter-spacing:0.4px;">
                ${island.name}
              </span>
            </div>
            <p style="font-size:12.5px; line-height:1.45; color:var(--text-muted); max-width:460px;">
              Discover the origins, stories, and authentic spices across ${island.name}, then step into our interactive kitchen to cook them!
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; max-width:460px;">
              ${dishValues.map((item) => `<span class="ing-chip">${item.name}</span>`).join('')}
            </div>
            ${this.buildHeritageStripHtml()}
            <button class="primary-btn emerald tap-start-cta" id="tapStartExploreBtn">
              ${uiIcon('touch', 16)} Tap to Start Exploring
            </button>
            <span style="font-size:11px; font-weight:700; color:var(--emerald);">
              ${uiIcon('clock', 12)} The 3-minute Explore timer starts automatically once you begin
            </span>
          </div>
        </div>
        <div class="passport-modal-backdrop" id="islandHeritageModal" aria-hidden="true"></div>
      `;

      const wHost = document.getElementById('welcomeHostImg') as HTMLImageElement | null;
      const wBubble = document.getElementById('welcomeHostBubble');
      if (wHost) {
        wHost.addEventListener('click', () => {
          sfx.avatarCheer();
          const seq: Array<'welcome' | 'wave' | 'thumbs' | 'point'> = ['welcome', 'wave', 'thumbs', 'point'];
          const dishNames = dishValues.map((x) => x.name).join(', ');
          const msgs = [
            `${uiIcon('sparkle', 13)} Hi, I’m <strong>${island.hostName}</strong>! Welcome to Dis(h)cover Indonesia — ${island.name}!`,
            `${uiIcon('compass', 13)} Hello SSEAYP delegates! Press Tap to Start to begin your culinary journey with ${island.hostName}!`,
            `${uiIcon('chef', 13)} Ready to cook ${dishNames} together?`,
            `${uiIcon('touch', 13)} Hit the green button below to unlock the ${island.name} Culinary Map!`
          ];
          this.hostQuoteIdx = (this.hostQuoteIdx + 1) % seq.length;
          this.hostPose = seq[this.hostQuoteIdx];
          wHost.src = `${island.avatarBasePath}/host-${this.hostPose}.png`;
          wHost.classList.remove('pop');
          void wHost.offsetWidth;
          wHost.classList.add('pop');
          if (wBubble) wBubble.innerHTML = msgs[this.hostQuoteIdx];
        });
      }

      document.getElementById('tapStartExploreBtn')?.addEventListener('click', () => {
        sfx.tabSwitch();
        bgm.unlockAndStart();
        this.hostPose = 'point';
        store.startExploring();
        window.dispatchEvent(new CustomEvent('nusantara:segment-start', { detail: { stage: 1 } }));
      });
      overlay.querySelectorAll<HTMLButtonElement>('[data-go-islands]').forEach((b) => {
        b.onclick = () => {
          sfx.tabSwitch();
          window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 0 } }));
        };
      });
      this.bindHeritageStrip(overlay);
      return;
    }

    const doneSet = store.state.completedByIsland[island.id] || new Set();
    if (!selectedId) {
      this.lastRenderedDishId = null;
      this.activeCalloutId = null;
      this.zoomedCalloutId = null;
      if (this.hostPose === 'welcome') this.hostPose = 'point';

      overlay.innerHTML = `
        <div class="map-overlay-controls">
          <div class="map-header-left">
            <button type="button" class="home-pill-btn" data-go-islands="1" title="Return to Indonesia 5-Island Home Map">
              ← All Islands
            </button>
          </div>
          <div class="map-header-center">
            <h2 class="map-card-title">${island.name}</h2>
            <span class="map-card-sub">Culinary Heritage Map</span>
          </div>
        </div>
        <div class="map-origin-pill">${uiIcon('touch', 13)} Click any dish photo on the map to view its story</div>

        <div class="explore-drawer">
          <div class="dish-cards-2x2" style="grid-template-columns: repeat(${tabCols}, minmax(0, 1fr));" role="tablist" aria-label="Select ${island.name} Dish">
            ${dishValues
              .map(
                (item) => `
              <button class="pick-card ${doneSet.has(item.id) ? 'cooked' : ''}" role="tab" aria-selected="false" data-select-dish="${item.id}" data-sfx="custom" title="${item.name} (${item.category})">
                <div class="pick-icon"><img src="${item.iconPath}" alt="${item.name}"/></div>
                <div class="pick-meta">
                  <div class="pick-cat">${doneSet.has(item.id) ? '✓ Cooked' : item.category}</div>
                  <div class="pick-name">${item.name}</div>
                </div>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="explore-welcome-card" style="padding:22px 22px;">
            <img
              src="${island.avatarBasePath}/host-${this.hostPose}.png"
              alt="${island.hostName} — ${island.name} Culinary Guide"
              class="host-welcome-figure"
              style="height:136px;"
              id="promptHostImg"
              title="Tap ${island.hostName} for a tip!"
            />
            <div class="host-nameplate">${island.hostName} <span class="host-origin-sep">• ${island.hostOrigin}</span></div>
            <h3 style="font-family:var(--font-display); font-size:21px; color:var(--spice-brown);">
              Choose Your First ${island.name} Dish
            </h3>
            <p id="promptHostText" style="font-size:12.5px; line-height:1.45; color:var(--text-muted); max-width:420px;">
              No dish selected yet! Click any <strong>dish photo or Flora/Fauna badge on the ${island.name} Map (left)</strong> or pick one of the <strong>cards above</strong>.
            </p>
            ${this.buildHeritageStripHtml()}
          </div>
        </div>
        <div class="passport-modal-backdrop" id="islandHeritageModal" aria-hidden="true"></div>
      `;

      const pHost = document.getElementById('promptHostImg') as HTMLImageElement | null;
      const pTxt = document.getElementById('promptHostText');
      if (pHost) {
        pHost.addEventListener('click', () => {
          sfx.avatarCheer();
          this.hostPose = this.hostPose === 'point' ? 'wave' : 'point';
          pHost.src = `${island.avatarBasePath}/host-${this.hostPose}.png`;
          pHost.classList.remove('pop');
          void pHost.offsetWidth;
          pHost.classList.add('pop');
          if (pTxt) {
            const firstTwo = dishValues.slice(0, 2).map((x) => `<strong>${x.name}</strong>`).join(' or ');
            pTxt.innerHTML =
              `${uiIcon('sparkle', 13)} Tip: Try clicking ${firstTwo} right on the ${island.name} map to zoom in!`;
          }
        });
      }

      overlay.querySelectorAll<HTMLButtonElement>('[data-select-dish]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.selectDish as DishId;
          this.activeCalloutId = null;
          this.zoomedCalloutId = null;
          this.hostPose = 'thumbs';
          store.selectDish(id, true);
          sfx.zoomIn();
        };
      });
      overlay.querySelectorAll<HTMLButtonElement>('[data-go-islands]').forEach((b) => {
        b.onclick = () => {
          sfx.tabSwitch();
          window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 0 } }));
        };
      });
      this.bindHeritageStrip(overlay);
      return;
    }

    const d = dishes[selectedId] || dishes[island.defaultDishId];
    const okIngredients = d.ingredients.filter((i) => i.ok);

    if (this.lastRenderedDishId !== d.id) {
      this.zoomedCalloutId = null;
      this.photoZoomed = false;
      this.activeCalloutId = d.callouts[0]?.id || null;
      this.lastRenderedDishId = d.id;
    } else if (!this.activeCalloutId || !d.callouts.some((c) => c.id === this.activeCalloutId)) {
      this.activeCalloutId = d.callouts[0]?.id || null;
      this.zoomedCalloutId = null;
    }
    const activeCallout = d.callouts.find((c) => c.id === this.activeCalloutId) || d.callouts[0];
    const hasRealPhoto = Boolean(d.realPhotoPath);
    const activeViewMode: 'illustration' | 'photo' = hasRealPhoto ? this.dishViewMode : 'illustration';

    const fxHtml =
      d.motionType === 'steam'
        ? `<div class="dish-steam-layer">
             <span class="steam-curl" style="left:41%; top:20%; animation-delay:0s;"></span>
             <span class="steam-curl" style="left:48%; top:14%; animation-delay:0.6s;"></span>
             <span class="steam-curl" style="left:55%; top:22%; animation-delay:1.25s;"></span>
             <span class="steam-curl" style="left:45%; top:10%; animation-delay:1.85s;"></span>
           </div>`
        : d.motionType === 'crunch'
        ? `<span class="dish-sparkle" style="left:36%; top:22%; animation-delay:0s;"></span>
           <span class="dish-sparkle" style="left:61%; top:26%; animation-delay:0.55s;"></span>
           <span class="dish-sparkle" style="left:44%; top:64%; animation-delay:1.1s;"></span>
           <span class="dish-sparkle" style="left:64%; top:68%; animation-delay:1.6s;"></span>`
        : `<div class="dish-sheen-overlay"></div>
           <span class="dish-sparkle" style="left:38%; top:34%; animation-delay:0.2s;"></span>
           <span class="dish-sparkle" style="left:58%; top:56%; animation-delay:0.95s;"></span>`;

    overlay.innerHTML = `
      <div class="map-overlay-controls">
        <div class="map-header-left">
          <button type="button" class="home-pill-btn" data-go-islands="1" title="Return to Indonesia 5-Island Home Map">
            ← All Islands
          </button>
        </div>
        <div class="map-header-center">
          <h2 class="map-card-title">${island.name}</h2>
          <span class="map-card-sub">Culinary Heritage Map</span>
        </div>
        <div class="map-header-right">
          <button class="ghost-btn" id="mapZoomBtn" data-sfx="custom">
            ${store.state.isMapZoomed ? `${uiIcon('zoomOut', 13)} Zoom Out (100%)` : `${uiIcon('zoomIn', 13)} Zoom Map`}
          </button>
        </div>
      </div>
      <div class="map-origin-pill">${uiIcon('pin', 13)} ${d.origin}</div>

      <div class="explore-drawer">
        <div class="dish-cards-2x2" style="grid-template-columns: repeat(${tabCols}, minmax(0, 1fr));" role="tablist" aria-label="Select ${island.name} Dish">
          ${dishValues
            .map(
              (item) => `
            <button class="pick-card ${item.id === d.id ? 'active' : ''} ${doneSet.has(item.id) ? 'cooked' : ''}" role="tab" aria-selected="${item.id === d.id}" data-select-dish="${item.id}" data-sfx="custom" title="${item.name} (${item.category})">
              <div class="pick-icon"><img src="${item.iconPath}" alt="${item.name}"/></div>
              <div class="pick-meta">
                <div class="pick-cat">${doneSet.has(item.id) ? '✓ Cooked' : item.category}</div>
                <div class="pick-name">${item.name}</div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>

        <div class="story-panel" ${island.heritage ? `style="background-image:linear-gradient(rgba(255,253,247,0.95), rgba(255,253,247,0.96)), url('${island.heritage.watermarkPath}'); background-size:cover; background-position:center;"` : ''}>
          ${island.heritage ? `<img src="${island.heritage.ribbonPath}" alt="${island.heritage.wastraName}" class="story-wastra-ribbon" />` : ''}
          <div class="story-header-compact">
            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; justify-content:space-between;">
              <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                <h2 style="font-family:var(--font-display); font-size:21px; color:var(--spice-brown); line-height:1.1;">${d.name}</h2>
                <span class="badge ${d.badgeClass}">${d.category}</span>
                <span class="taste-tag">${d.taste}</span>
              </div>
              ${
                hasRealPhoto
                  ? `<div class="dish-view-toggle" role="tablist" aria-label="Dish Visual Mode">
                      <button type="button" class="dish-view-btn ${activeViewMode === 'illustration' ? 'active' : ''}" data-dish-view="illustration" data-sfx="custom" role="tab" aria-selected="${activeViewMode === 'illustration'}">
                        ${uiIcon('sparkle', 12)} Animated
                      </button>
                      <button type="button" class="dish-view-btn ${activeViewMode === 'photo' ? 'active' : ''}" data-dish-view="photo" data-sfx="custom" role="tab" aria-selected="${activeViewMode === 'photo'}">
                        ${uiIcon('camera', 12)} Real Photo
                      </button>
                    </div>`
                  : `<span id="anatomyHintLabel" style="font-size:10px; font-weight:700; color:var(--terracotta);">
                      ${this.zoomedCalloutId ? `${uiIcon('zoomOut', 12)} Tap again or background to zoom out` : `${uiIcon('touch', 12)} Tap labels or dots to zoom in`}
                    </span>`
              }
            </div>
            <p style="font-size:11.6px; line-height:1.38; color:var(--text-main);">${d.story}</p>
          </div>

          ${
            activeViewMode === 'photo' && d.realPhotoPath
              ? `<div class="dish-anatomy-stage mode-photo ${this.photoZoomed ? 'is-photo-zoomed' : ''}" id="dishAnatomyStage" title="Tap photo to zoom in or out">
                  <div class="dish-real-photo-wrap">
                    <img src="${d.realPhotoPath}" alt="Authentic ${d.name}" class="dish-real-photo-img" id="dishRealPhotoImg" />
                  </div>
                  <div class="dish-real-photo-caption">
                    <span class="dish-real-photo-pill">${uiIcon('camera', 11)} Real Dish • ${d.name}</span>
                    <span class="dish-real-photo-zoom-hint">${
                      this.photoZoomed
                        ? `${uiIcon('zoomOut', 11)} Tap to reset`
                        : `${uiIcon('zoomIn', 11)} Tap photo to zoom`
                    }</span>
                  </div>
                </div>

                <div class="anatomy-detail-box anatomy-detail-row" id="anatomyDetailBox">
                  <span><strong>${uiIcon('camera', 12)} Authentic Real Dish:</strong> Served fresh as <em>${d.name}</em> (${d.origin}).</span>
                  <button type="button" class="detail-switch-link" data-dish-view="illustration" data-sfx="custom">
                    ${uiIcon('sparkle', 11)} Interactive Anatomy →
                  </button>
                </div>`
              : `<div class="dish-anatomy-stage ${this.zoomedCalloutId ? 'is-zoomed' : ''}" id="dishAnatomyStage">
                  <svg class="anatomy-lines-svg" id="anatomyLinesSvg"></svg>
                  ${fxHtml}
                  <div class="dish-camera-rig" id="dishCameraRig">
                    <div class="dish-img-wrap motion-${d.motionType}" id="dishHeroImgWrap" title="Tap dish or part to zoom in">
                      <img src="${d.iconPath}" alt="${d.name}" id="dishHeroImg"/>
                      ${d.callouts
                        .map(
                          (c) => `
                        <button
                          class="anatomy-dot ${c.id === activeCallout?.id ? 'active' : ''}"
                          data-callout-dot="${c.id}"
                          data-sfx="custom"
                          style="left:${c.dot.x}%; top:${c.dot.y}%;"
                          aria-label="${c.label}"
                        ></button>
                      `
                        )
                        .join('')}
                    </div>
                  </div>

                  ${d.callouts
                    .map(
                      (c) => `
                    <button
                      class="anatomy-pill ${c.id === activeCallout?.id ? 'active' : ''}"
                      data-callout-pill="${c.id}"
                      data-sfx="custom"
                      data-align="${c.pill.align}"
                      style="left:${c.pill.x}%; top:${c.pill.y}%; margin-left:${c.pill.align === 'right' ? '-1px' : '0'}; transform: translate(${c.pill.align === 'right' ? '-100%' : '0%'}, -50%);"
                    >
                      ${c.label}
                    </button>
                  `
                    )
                    .join('')}

                  <button class="anatomy-zoom-reset ${this.zoomedCalloutId ? 'visible' : ''}" id="anatomyZoomResetBtn" data-sfx="custom" type="button">
                    ${uiIcon('zoomOut', 12)} Zoom Out (1x)
                  </button>
                </div>

                <div class="anatomy-detail-box anatomy-detail-row" id="anatomyDetailBox">
                  <span><strong>${uiIcon('zoomIn', 12)} ${activeCallout?.label}:</strong> ${activeCallout?.desc}</span>
                  ${
                    hasRealPhoto
                      ? `<button type="button" class="detail-switch-link" data-dish-view="photo" data-sfx="custom">
                          ${uiIcon('camera', 11)} See Real Dish →
                        </button>`
                      : ''
                  }
                </div>`
          }

          <div style="display:flex; flex-direction:column; gap:5px; flex-shrink:0;">
            <div class="ing-chip-list">
              ${okIngredients.map((i) => `<span class="ing-chip">${i.name}</span>`).join('')}
            </div>
            <div class="theme-wisdom-pill">
              ${uiIcon('sparkle', 12)} <span><strong>Culinary Wisdom:</strong> ${d.themeLink}</span>
            </div>
            <div class="feedback-box ${d.hasWarningAllergen ? 'error' : 'success'}" style="padding:5px 10px; font-size:11px;">
              ${uiIcon(d.hasWarningAllergen ? 'alert' : 'check', 12)} ${d.allergen}
            </div>
          </div>
        </div>

        <button class="primary-btn" id="enterKitchenBtn" style="width:100%; flex-shrink:0;">
          ${uiIcon('chef', 15)} Enter Kitchen &amp; Cook ${d.name} →
        </button>

        <div class="explore-host-dock" id="exploreHostDock">
          <button type="button" class="host-avatar-btn" id="exploreHostAvatarBtn" title="Tap me for animations & culinary facts!">
            <img src="${island.avatarBasePath}/host-${this.hostPose}.png" alt="${island.name} Host" class="host-avatar-anim" id="exploreHostAvatarImg" />
          </button>
          <div style="min-width:0; flex:1;">
            <div style="font-size:9.5px; font-weight:800; color:var(--emerald); text-transform:uppercase; letter-spacing:0.4px;">
              ${uiIcon('mic', 11)} ${island.hostName} • ${island.name} Host • Tap Avatar!
            </div>
            <div id="exploreHostSpeech" style="font-size:11.6px; font-weight:700; color:var(--spice-brown); line-height:1.3;">
              Great pick! ${d.name} hails from ${d.origin}. Tap ingredient labels or Flora/Fauna badges on the map!
            </div>
          </div>
          ${
            island.heritage
              ? `<button type="button" class="host-heritage-btn" data-open-heritage="wastra" title="Explore ${island.name} Batik, Flora & Fauna">
                  🌿 Heritage
                </button>`
              : ''
          }
        </div>
      </div>
      <div class="passport-modal-backdrop" id="islandHeritageModal" aria-hidden="true"></div>
    `;

    const eHostBtn = document.getElementById('exploreHostAvatarBtn');
    const eHostImg = document.getElementById('exploreHostAvatarImg') as HTMLImageElement | null;
    const eHostSpeech = document.getElementById('exploreHostSpeech');
    if (eHostBtn && eHostImg) {
      eHostBtn.addEventListener('click', () => {
        sfx.avatarCheer();
        const poses: Array<'thumbs' | 'wave' | 'welcome' | 'point'> = ['thumbs', 'wave', 'welcome', 'point'];
        const nextPose = poses[(poses.indexOf(this.hostPose) + 1) % poses.length];
        this.hostPose = nextPose;
        eHostImg.src = `${island.avatarBasePath}/host-${nextPose}.png`;
        eHostBtn.classList.remove('pop');
        void eHostBtn.offsetWidth;
        eHostBtn.classList.add('pop');
        const notes = [
          `${d.name} brings a “${d.taste}” flavor profile — let’s cook it together!`,
          `${d.themeLink}`,
          `Every ingredient in ${d.name} celebrates authentic local spices from ${island.name}!`,
          `Click “Enter Kitchen” above whenever you’re ready to start cooking!`
        ];
        this.hostQuoteIdx = (this.hostQuoteIdx + 1) % notes.length;
        if (eHostSpeech) eHostSpeech.textContent = notes[this.hostQuoteIdx];
      });
    }

    const applyZoomState = (zoomCid: string | null) => {
      this.zoomedCalloutId = zoomCid;
      const stage = document.getElementById('dishAnatomyStage');
      const rig = document.getElementById('dishCameraRig');
      const resetBtn = document.getElementById('anatomyZoomResetBtn');
      const hintEl = document.getElementById('anatomyHintLabel');
      const target = zoomCid ? d.callouts.find((c) => c.id === zoomCid) : null;

      if (stage) stage.classList.toggle('is-zoomed', Boolean(target));
      if (resetBtn) resetBtn.classList.toggle('visible', Boolean(target));
      if (hintEl) {
        hintEl.innerHTML = target
          ? `${uiIcon('zoomOut', 12)} Tap again or background to zoom out`
          : `${uiIcon('touch', 12)} Tap labels or dots to zoom in`;
      }
      if (rig) {
        if (target) {
          const txPct = -(target.dot.x - 50) * 1.38;
          const tyPct = -(target.dot.y - 50) * 1.28;
          rig.style.transform = `translate(${txPct.toFixed(1)}%, ${tyPct.toFixed(1)}%) scale(1.68)`;
        } else {
          rig.style.transform = 'translate(0%, 0%) scale(1)';
        }
      }
      this.startLineTrackingLoop(580);
    };

    const selectCallout = (cid: string, playAudio = true, toggleZoom = false) => {
      const nextZoom = toggleZoom ? (this.zoomedCalloutId === cid ? null : cid) : this.zoomedCalloutId;
      this.activeCalloutId = cid;
      const found = d.callouts.find((c) => c.id === cid);
      if (!found) return;

      if (playAudio) {
        if (toggleZoom && nextZoom === null) sfx.zoomOut();
        else if (toggleZoom) sfx.zoomIn();
        else sfx.uiTap();
      }

      overlay.querySelectorAll<HTMLElement>('[data-callout-dot]').forEach((el) => {
        el.classList.toggle('active', el.dataset.calloutDot === cid);
      });
      overlay.querySelectorAll<HTMLElement>('[data-callout-pill]').forEach((el) => {
        el.classList.toggle('active', el.dataset.calloutPill === cid);
      });
      const detail = document.getElementById('anatomyDetailBox');
      if (detail) {
        detail.innerHTML = `<span><strong>${uiIcon('zoomIn', 12)} ${found.label}:</strong> ${found.desc}</span>${
          hasRealPhoto
            ? `<button type="button" class="detail-switch-link" data-dish-view="photo" data-sfx="custom">${uiIcon('camera', 11)} See Real Dish →</button>`
            : ''
        }`;
        detail.querySelectorAll<HTMLButtonElement>('[data-dish-view]').forEach((btn) => {
          btn.onclick = (ev) => {
            ev.stopPropagation();
            const mode = btn.dataset.dishView as 'illustration' | 'photo';
            if (mode && mode !== this.dishViewMode) {
              sfx.tabSwitch();
              this.dishViewMode = mode;
              this.zoomedCalloutId = null;
              this.photoZoomed = false;
              this.renderDomPanel();
            }
          };
        });
      }

      if (toggleZoom) {
        applyZoomState(nextZoom);
      } else {
        this.drawAnatomyLines(cid);
      }
    };

    overlay.querySelectorAll<HTMLElement>('[data-callout-dot]').forEach((el) => {
      const cid = el.dataset.calloutDot!;
      el.addEventListener('mouseenter', () => {
        if (!this.zoomedCalloutId) selectCallout(cid, false, false);
      });
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        selectCallout(cid, true, true);
      });
    });
    overlay.querySelectorAll<HTMLElement>('[data-callout-pill]').forEach((el) => {
      const cid = el.dataset.calloutPill!;
      el.addEventListener('mouseenter', () => {
        if (!this.zoomedCalloutId) selectCallout(cid, false, false);
      });
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        selectCallout(cid, true, true);
      });
    });

    const zoomResetBtn = document.getElementById('anatomyZoomResetBtn');
    if (zoomResetBtn) {
      zoomResetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sfx.zoomOut();
        applyZoomState(null);
      });
    }

    const anatomyStageEl = document.getElementById('dishAnatomyStage');
    if (anatomyStageEl) {
      if (activeViewMode === 'photo') {
        anatomyStageEl.addEventListener('click', () => {
          this.photoZoomed = !this.photoZoomed;
          if (this.photoZoomed) sfx.zoomIn();
          else sfx.zoomOut();
          anatomyStageEl.classList.toggle('is-photo-zoomed', this.photoZoomed);
          const hint = anatomyStageEl.querySelector('.dish-real-photo-zoom-hint');
          if (hint) {
            hint.innerHTML = this.photoZoomed
              ? `${uiIcon('zoomOut', 11)} Tap to reset`
              : `${uiIcon('zoomIn', 11)} Tap photo to zoom`;
          }
        });
      } else {
        anatomyStageEl.addEventListener('click', (e) => {
          if (this.zoomedCalloutId && e.target === anatomyStageEl) {
            sfx.zoomOut();
            applyZoomState(null);
          }
        });
      }
    }

    overlay.querySelectorAll<HTMLButtonElement>('[data-dish-view]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const mode = btn.dataset.dishView as 'illustration' | 'photo';
        if (mode && mode !== this.dishViewMode) {
          sfx.tabSwitch();
          this.dishViewMode = mode;
          this.zoomedCalloutId = null;
          this.photoZoomed = false;
          this.renderDomPanel();
        }
      };
    });

    const heroWrap = document.getElementById('dishHeroImgWrap');
    const heroImg = document.getElementById('dishHeroImg') as HTMLImageElement | null;
    if (heroWrap) {
      heroWrap.addEventListener('click', (e) => {
        e.stopPropagation();
        sfx.zoomIn();
        heroWrap.classList.add('pop-tap');
        setTimeout(() => heroWrap.classList.remove('pop-tap'), 180);
        // Cycle to next part callout and smoothly zoom onto it
        const idx = d.callouts.findIndex((c) => c.id === this.activeCalloutId);
        const next = d.callouts[(idx + 1) % d.callouts.length];
        if (next) {
          this.zoomedCalloutId = null; // Ensure next call zooms into `next` cleanly
          selectCallout(next.id, false, true);
        }
      });
    }

    // Re-apply zoom transform if DOM re-rendered while zoomed (e.g. timer tick)
    if (activeViewMode === 'illustration' && this.zoomedCalloutId) {
      const target = d.callouts.find((c) => c.id === this.zoomedCalloutId);
      const rig = document.getElementById('dishCameraRig');
      if (target && rig) {
        const txPct = -(target.dot.x - 50) * 1.38;
        const tyPct = -(target.dot.y - 50) * 1.28;
        rig.style.transform = `translate(${txPct.toFixed(1)}%, ${tyPct.toFixed(1)}%) scale(1.68)`;
      }
    }

    if (this.anatomyObserver) this.anatomyObserver.disconnect();
    if (activeViewMode === 'illustration') {
      const redrawNow = () => this.drawAnatomyLines(this.activeCalloutId);
      if (heroImg && !heroImg.complete) {
        heroImg.addEventListener('load', redrawNow, { once: true });
      }
      const anatomyStage = document.getElementById('dishAnatomyStage');
      if (anatomyStage && typeof ResizeObserver !== 'undefined') {
        this.anatomyObserver = new ResizeObserver(() => redrawNow());
        this.anatomyObserver.observe(anatomyStage);
        if (heroWrap) this.anatomyObserver.observe(heroWrap);
      }
      requestAnimationFrame(redrawNow);
      setTimeout(redrawNow, 120);
      setTimeout(redrawNow, 380);
    }

    overlay.querySelectorAll<HTMLButtonElement>('[data-select-dish]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.selectDish as DishId;
        this.activeCalloutId = null;
        this.zoomedCalloutId = null;
        store.selectDish(id, true);
        if (store.state.isMapZoomed) sfx.zoomIn();
        else sfx.zoomOut();
      };
    });

    const zoomBtn = document.getElementById('mapZoomBtn');
    if (zoomBtn) {
      zoomBtn.onclick = () => {
        store.state.isMapZoomed = !store.state.isMapZoomed;
        if (store.state.isMapZoomed) sfx.zoomIn();
        else sfx.zoomOut();
        store.notify();
      };
    }

    const enterBtn = document.getElementById('enterKitchenBtn');
    if (enterBtn) {
      enterBtn.onclick = () => {
        window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 2 } }));
      };
    }

    overlay.querySelectorAll<HTMLButtonElement>('[data-go-islands]').forEach((b) => {
      b.onclick = () => {
        sfx.tabSwitch();
        window.dispatchEvent(new CustomEvent('nusantara:navigate', { detail: { stage: 0 } }));
      };
    });
    this.bindHeritageStrip(overlay);
  }

  private startLineTrackingLoop(durationMs = 580): void {
    if (this.lineAnimRaf !== null) {
      cancelAnimationFrame(this.lineAnimRaf);
      this.lineAnimRaf = null;
    }
    const start = performance.now();
    const tick = (now: number) => {
      if (!this.scene.isActive('ExploreScene')) {
        this.lineAnimRaf = null;
        return;
      }
      this.drawAnatomyLines(this.activeCalloutId);
      if (now - start < durationMs) {
        this.lineAnimRaf = requestAnimationFrame(tick);
      } else {
        this.lineAnimRaf = null;
        this.drawAnatomyLines(this.activeCalloutId);
      }
    };
    this.lineAnimRaf = requestAnimationFrame(tick);
  }

  private drawAnatomyLines(activeId: string | null): void {
    const stage = document.getElementById('dishAnatomyStage');
    const svg = document.getElementById('anatomyLinesSvg');
    if (!stage || !svg) return;

    const sr = stage.getBoundingClientRect();
    if (sr.width === 0 || sr.height === 0) return;

    svg.setAttribute('viewBox', `0 0 ${sr.width.toFixed(1)} ${sr.height.toFixed(1)}`);

    let paths = '';
    stage.querySelectorAll<HTMLElement>('[data-callout-dot]').forEach((dotEl) => {
      const cid = dotEl.dataset.calloutDot!;
      const pillEl = stage.querySelector<HTMLElement>(`[data-callout-pill="${cid}"]`);
      if (!pillEl) return;

      const dr = dotEl.getBoundingClientRect();
      const pr = pillEl.getBoundingClientRect();

      const dx = dr.left + dr.width / 2 - sr.left;
      const dy = dr.top + dr.height / 2 - sr.top;

      const isRight = pillEl.dataset.align === 'right';
      const px = (isRight ? pr.left : pr.right) - sr.left;
      const py = pr.top + pr.height / 2 - sr.top;

      // Crisp elbow bend from pill edge toward dish dot
      const elbowX = px + (isRight ? -12 : 12);
      const isActive = cid === activeId;
      paths += `<polyline class="anatomy-line ${isActive ? 'active' : ''}" points="${px.toFixed(1)},${py.toFixed(1)} ${elbowX.toFixed(1)},${py.toFixed(1)} ${dx.toFixed(1)},${dy.toFixed(1)}" />`;
    });

    svg.innerHTML = paths;
  }
}
