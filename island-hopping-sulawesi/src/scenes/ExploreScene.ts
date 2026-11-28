import Phaser from 'phaser';
import { DISHES, DishId } from '../data/dishes';
import { store } from '../state/GameStore';
import { sfx } from '../audio/SoundManager';
import { bgm } from '../audio/SulawesiMusic';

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

    // Draw regional provincial boundaries & labels directly onto Sulawesi landmass
    this.drawSulawesiProvinces();

    // Non-interactive culinary showcase pins enriching North, Gorontalo, Central & Southeast Sulawesi
    this.drawShowcaseDishes();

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
    Object.values(DISHES).forEach((d) => {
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
          fontFamily: 'Plus Jakarta Sans, sans-serif',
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

  private drawShowcaseDishes(): void {
    const showcases: Array<{
      name: string;
      texKey: string;
      x: number;
      y: number;
      dx: number;
      dy: number;
    }> = [
      { name: 'Tinutuan', texKey: 'show-tinutuan', x: 0.82, y: 0.12, dx: -16, dy: -28 },
      { name: 'Binte Biluhuta', texKey: 'show-binte', x: 0.49, y: 0.155, dx: -10, dy: -28 },
      { name: 'Kaledo', texKey: 'show-kaledo', x: 0.25, y: 0.34, dx: -68, dy: -6 },
      { name: 'Sinonggi', texKey: 'show-sinonggi', x: 0.63, y: 0.78, dx: 6, dy: 24 }
    ];

    const lineGfx = this.add.graphics();
    lineGfx.lineStyle(1.3, 0xa39171, 0.55);
    this.mapContainer.add(lineGfx);

    showcases.forEach((s) => {
      const px = (s.x - 0.5) * this.mapBounds.w;
      const py = (s.y - 0.5) * this.mapBounds.h;
      const lx = px + s.dx;
      const ly = py + s.dy;

      this.drawDashedLine(lineGfx, px, py, lx, ly, 3, 3);

      // Display-only parchment medallion (never interactive)
      const marker = this.add.container(px, py);
      const bg = this.add.graphics();
      bg.fillStyle(0x2a1a0e, 0.14);
      bg.fillCircle(0, 1.5, 14.5);
      bg.fillStyle(0xf9f1df, 0.96);
      bg.lineStyle(1.8, 0xb89c70, 0.92);
      bg.fillCircle(0, 0, 14);
      bg.strokeCircle(0, 0, 14);

      const img = this.add.image(0, 0, s.texKey);
      const maxDim = Math.max(img.width, img.height) || 120;
      img.setScale(21 / maxDim);
      marker.add([bg, img]);
      this.mapContainer.add(marker);

      // Display-only muted regional dish tag
      const lbl = this.add
        .text(0, 0, s.name, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '9.5px',
          fontStyle: 'bold',
          color: '#5A4938'
        })
        .setOrigin(0.5);
      const pw = lbl.width + 14;
      const ph = 18;
      const pBg = this.add.graphics();
      pBg.fillStyle(0xfff9ec, 0.92);
      pBg.lineStyle(1.2, 0xc8b48e, 0.9);
      pBg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 9);
      pBg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 9);

      const pill = this.add.container(lx, ly, [pBg, lbl]);
      this.mapContainer.add(pill);
    });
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
        fontFamily: 'Plus Jakarta Sans, sans-serif',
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
      window.dispatchEvent(new CustomEvent('sulawesi:segment-start', { detail: { stage: 1 } }));
    }
    if (store.state.isMapZoomed) sfx.zoomIn();
    else sfx.zoomOut();
  }

  private syncMapVisuals(immediate: boolean): void {
    const active = store.state.selectedDishId;
    const zoomed = store.state.isMapZoomed && active !== null;
    const activeDish = active ? DISHES[active] : null;

    this.linesGfx.clear();
    Object.values(DISHES).forEach((d) => {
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

    if (!hasStarted) {
      this.lastRenderedDishId = null;
      this.activeCalloutId = null;
      this.zoomedCalloutId = null;

      overlay.innerHTML = `
        <div class="map-overlay-controls">
          <div class="map-header-center">
            <h2 class="map-card-title">Sulawesi</h2>
            <span class="map-card-sub">Culinary Heritage Map</span>
          </div>
        </div>
        <div class="map-origin-pill">🗺️ 6 Provinces • 4 Signature Interactive Dishes + Regional Showcase</div>

        <div class="explore-drawer">
          <div class="explore-welcome-card">
            <span class="badge b-gold">SSEAYP 2027 - Peer Learning Seminar</span>
            <img
              src="assets/kitchen/host-${this.hostPose}.png"
              alt="Sulawesi Culinary Host"
              class="host-welcome-figure"
              id="welcomeHostImg"
              title="Tap me to wave & react!"
            />
            <div class="host-welcome-bubble" id="welcomeHostBubble">
              🙏 Welcome to Dis(h)cover Indonesia — Sulawesi! Let's explore our heritage dishes.
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; gap:2px;">
              <h2 style="font-family:var(--font-display); font-size:26px; color:var(--spice-brown); line-height:1.1;">
                Dis(h)cover Indonesia
              </h2>
              <span style="font-family:var(--font-display); font-size:17px; font-weight:800; color:var(--emerald); letter-spacing:0.4px;">
                Sulawesi
              </span>
            </div>
            <p style="font-size:12.5px; line-height:1.45; color:var(--text-muted); max-width:430px;">
              Discover the origins, stories, and authentic spices across Sulawesi, then step into our interactive kitchen to cook them!
            </p>
            <button class="primary-btn emerald tap-start-cta" id="tapStartExploreBtn">
              👆 Tap to Start Exploring
            </button>
            <span style="font-size:11px; font-weight:700; color:var(--emerald);">
              ⏱ The 3-minute Explore timer starts automatically once you begin
            </span>
          </div>
        </div>
      `;

      const wHost = document.getElementById('welcomeHostImg') as HTMLImageElement | null;
      const wBubble = document.getElementById('welcomeHostBubble');
      if (wHost) {
        wHost.addEventListener('click', () => {
          sfx.pickCorrect(1);
          const seq: Array<'welcome' | 'wave' | 'thumbs' | 'point'> = ['welcome', 'wave', 'thumbs', 'point'];
          const msgs = [
            '🙏 Welcome to Dis(h)cover Indonesia — Sulawesi! Let’s explore our heritage dishes.',
            '👋 Hello SSEAYP delegates! Press Tap to Start to begin your culinary journey!',
            '👍 Ready to cook Coto Makassar, Sarabba, Kacang Disko & Coklat Macoa?',
            '👉 Hit the green button below to unlock the Sulawesi Culinary Map!'
          ];
          this.hostQuoteIdx = (this.hostQuoteIdx + 1) % seq.length;
          this.hostPose = seq[this.hostQuoteIdx];
          wHost.src = `assets/kitchen/host-${this.hostPose}.png`;
          wHost.classList.remove('pop');
          void wHost.offsetWidth;
          wHost.classList.add('pop');
          if (wBubble) wBubble.textContent = msgs[this.hostQuoteIdx];
        });
      }

      document.getElementById('tapStartExploreBtn')?.addEventListener('click', () => {
        sfx.tabSwitch();
        bgm.unlockAndStart();
        this.hostPose = 'point';
        store.startExploring();
        window.dispatchEvent(new CustomEvent('sulawesi:segment-start', { detail: { stage: 1 } }));
      });
      return;
    }

    if (!selectedId) {
      this.lastRenderedDishId = null;
      this.activeCalloutId = null;
      this.zoomedCalloutId = null;
      if (this.hostPose === 'welcome') this.hostPose = 'point';

      overlay.innerHTML = `
        <div class="map-overlay-controls">
          <div class="map-header-center">
            <h2 class="map-card-title">Sulawesi</h2>
            <span class="map-card-sub">Culinary Heritage Map</span>
          </div>
        </div>
        <div class="map-origin-pill">👆 Click any dish photo on the map to view its story</div>

        <div class="explore-drawer">
          <div class="dish-cards-2x2" role="tablist" aria-label="Select Sulawesi Dish">
            ${Object.values(DISHES)
              .map(
                (item) => `
              <button class="pick-card" role="tab" aria-selected="false" data-select-dish="${item.id}" data-sfx="custom">
                <div class="pick-icon"><img src="${item.iconPath}" alt="${item.name}"/></div>
                <div style="min-width:0;">
                  <div style="font-size:7.5px; letter-spacing:-0.015em; font-weight:800; color:var(--emerald); text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.category}</div>
                  <div style="font-family:var(--font-display); font-size:11.8px; font-weight:800; color:var(--spice-brown); line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.name}</div>
                </div>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="explore-welcome-card" style="padding:22px 22px;">
            <img
              src="assets/kitchen/host-${this.hostPose}.png"
              alt="Sulawesi Culinary Guide"
              class="host-welcome-figure"
              style="height:142px;"
              id="promptHostImg"
              title="Tap me for a tip!"
            />
            <h3 style="font-family:var(--font-display); font-size:21px; color:var(--spice-brown);">
              Choose Your First Sulawesi Dish
            </h3>
            <p id="promptHostText" style="font-size:12.5px; line-height:1.45; color:var(--text-muted); max-width:420px;">
              No dish selected yet! Click any <strong>dish photo on the Sulawesi Map (left)</strong> or pick one of the <strong>cards above</strong> to explore its story before cooking.
            </p>
          </div>
        </div>
      `;

      const pHost = document.getElementById('promptHostImg') as HTMLImageElement | null;
      const pTxt = document.getElementById('promptHostText');
      if (pHost) {
        pHost.addEventListener('click', () => {
          sfx.uiTap();
          this.hostPose = this.hostPose === 'point' ? 'wave' : 'point';
          pHost.src = `assets/kitchen/host-${this.hostPose}.png`;
          pHost.classList.remove('pop');
          void pHost.offsetWidth;
          pHost.classList.add('pop');
          if (pTxt) {
            pTxt.innerHTML =
              '✨ Tip: Try clicking <strong>Coto Makassar</strong> or <strong>Coklat Macoa</strong> right on the Sulawesi map to zoom in!';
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
      return;
    }

    const d = DISHES[selectedId];
    const okIngredients = d.ingredients.filter((i) => i.ok);

    if (this.lastRenderedDishId !== d.id) {
      this.zoomedCalloutId = null;
      this.activeCalloutId = d.callouts[0]?.id || null;
      this.lastRenderedDishId = d.id;
    } else if (!this.activeCalloutId || !d.callouts.some((c) => c.id === this.activeCalloutId)) {
      this.activeCalloutId = d.callouts[0]?.id || null;
      this.zoomedCalloutId = null;
    }
    const activeCallout = d.callouts.find((c) => c.id === this.activeCalloutId) || d.callouts[0];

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
        <div class="map-header-center">
          <h2 class="map-card-title">Sulawesi</h2>
          <span class="map-card-sub">Culinary Heritage Map</span>
        </div>
        <div class="map-header-right">
          <button class="ghost-btn" id="mapZoomBtn" data-sfx="custom">
            ${store.state.isMapZoomed ? '🔍 Zoom Out (100%)' : '🔎 Zoom Map'}
          </button>
        </div>
      </div>
      <div class="map-origin-pill">📍 ${d.origin}</div>

      <div class="explore-drawer">
        <div class="dish-cards-2x2" role="tablist" aria-label="Select Sulawesi Dish">
          ${Object.values(DISHES)
            .map(
              (item) => `
            <button class="pick-card ${item.id === d.id ? 'active' : ''}" role="tab" aria-selected="${item.id === d.id}" data-select-dish="${item.id}" data-sfx="custom">
              <div class="pick-icon"><img src="${item.iconPath}" alt="${item.name}"/></div>
              <div style="min-width:0;">
                <div style="font-size:7.5px; letter-spacing:-0.015em; font-weight:800; color:var(--emerald); text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.category}</div>
                <div style="font-family:var(--font-display); font-size:11.8px; font-weight:800; color:var(--spice-brown); line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.name}</div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>

        <div class="story-panel">
          <div class="story-header-compact">
            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; justify-content:space-between;">
              <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                <h2 style="font-family:var(--font-display); font-size:21px; color:var(--spice-brown); line-height:1.1;">${d.name}</h2>
                <span class="badge ${d.badgeClass}">${d.category}</span>
                <span class="taste-tag">${d.taste}</span>
              </div>
              <span id="anatomyHintLabel" style="font-size:10px; font-weight:700; color:var(--terracotta);">
                ${this.zoomedCalloutId ? '🔍 Tap again or background to zoom out' : '👆 Tap labels or dots to zoom in'}
              </span>
            </div>
            <p style="font-size:11.6px; line-height:1.38; color:var(--text-main);">${d.story}</p>
          </div>

          <div class="dish-anatomy-stage ${this.zoomedCalloutId ? 'is-zoomed' : ''}" id="dishAnatomyStage">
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
              🔍 Zoom Out (1x)
            </button>
          </div>

          <div class="anatomy-detail-box" id="anatomyDetailBox">
            <strong>🔍 ${activeCallout?.label}:</strong> ${activeCallout?.desc}
          </div>

          <div style="display:flex; flex-direction:column; gap:5px;">
            <div class="ing-chip-list">
              ${okIngredients.map((i) => `<span class="ing-chip">${i.name}</span>`).join('')}
            </div>
            <div class="feedback-box ${d.hasWarningAllergen ? 'error' : 'success'}" style="padding:5px 10px; font-size:11px;">
              ${d.allergen}
            </div>
          </div>

          <button class="primary-btn" id="enterKitchenBtn" style="width:100%;">
            👨‍🍳 Enter Kitchen &amp; Cook ${d.name} →
          </button>
        </div>

        <div class="explore-host-dock" id="exploreHostDock">
          <button type="button" class="host-avatar-btn" id="exploreHostAvatarBtn" title="Tap me for animations & culinary facts!">
            <img src="assets/kitchen/host-${this.hostPose}.png" alt="Sulawesi Host" class="host-avatar-anim" id="exploreHostAvatarImg" />
          </button>
          <div style="min-width:0; flex:1;">
            <div style="font-size:9.5px; font-weight:800; color:var(--emerald); text-transform:uppercase; letter-spacing:0.4px;">
              🎙️ Sulawesi Culinary Host • Tap Avatar!
            </div>
            <div id="exploreHostSpeech" style="font-size:11.6px; font-weight:700; color:var(--spice-brown); line-height:1.3;">
              Great pick! ${d.name} hails from ${d.origin}. Tap ingredient labels to zoom in or enter the kitchen!
            </div>
          </div>
        </div>
      </div>
    `;

    const eHostBtn = document.getElementById('exploreHostAvatarBtn');
    const eHostImg = document.getElementById('exploreHostAvatarImg') as HTMLImageElement | null;
    const eHostSpeech = document.getElementById('exploreHostSpeech');
    if (eHostBtn && eHostImg) {
      eHostBtn.addEventListener('click', () => {
        sfx.pickCorrect(1);
        const poses: Array<'thumbs' | 'wave' | 'welcome' | 'point'> = ['thumbs', 'wave', 'welcome', 'point'];
        const nextPose = poses[(poses.indexOf(this.hostPose) + 1) % poses.length];
        this.hostPose = nextPose;
        eHostImg.src = `assets/kitchen/host-${nextPose}.png`;
        eHostBtn.classList.remove('pop');
        void eHostBtn.offsetWidth;
        eHostBtn.classList.add('pop');
        const notes = [
          `👍 ${d.name} brings a "${d.taste}" flavor profile — let’s cook it together!`,
          `👋 ${d.themeLink}`,
          `🙏 Every ingredient in ${d.name} celebrates authentic local spices from Sulawesi!`,
          `👉 Click the “Enter Kitchen” button above whenever you’re ready to cook!`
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
        hintEl.textContent = target
          ? '🔍 Tap again or background to zoom out'
          : '👆 Tap labels or dots to zoom in';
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
        detail.innerHTML = `<strong>🔍 ${found.label}:</strong> ${found.desc}`;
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
      anatomyStageEl.addEventListener('click', (e) => {
        if (this.zoomedCalloutId && e.target === anatomyStageEl) {
          sfx.zoomOut();
          applyZoomState(null);
        }
      });
    }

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
    if (this.zoomedCalloutId) {
      const target = d.callouts.find((c) => c.id === this.zoomedCalloutId);
      const rig = document.getElementById('dishCameraRig');
      if (target && rig) {
        const txPct = -(target.dot.x - 50) * 1.38;
        const tyPct = -(target.dot.y - 50) * 1.28;
        rig.style.transform = `translate(${txPct.toFixed(1)}%, ${tyPct.toFixed(1)}%) scale(1.68)`;
      }
    }

    const redrawNow = () => this.drawAnatomyLines(this.activeCalloutId);
    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener('load', redrawNow, { once: true });
    }
    if (this.anatomyObserver) this.anatomyObserver.disconnect();
    const anatomyStage = document.getElementById('dishAnatomyStage');
    if (anatomyStage && typeof ResizeObserver !== 'undefined') {
      this.anatomyObserver = new ResizeObserver(() => redrawNow());
      this.anatomyObserver.observe(anatomyStage);
      if (heroWrap) this.anatomyObserver.observe(heroWrap);
    }
    requestAnimationFrame(redrawNow);
    setTimeout(redrawNow, 120);
    setTimeout(redrawNow, 380);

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
        window.dispatchEvent(new CustomEvent('sulawesi:navigate', { detail: { stage: 2 } }));
      };
    }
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
