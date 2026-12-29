import Phaser from 'phaser';
import { ISLANDS, LIVE_ISLANDS } from '../islands';
import { DishId, IslandId, StageId } from '../islands/types';
import { store } from '../state/GameStore';
import { bgm } from '../audio/RegionalMusic';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;

    const panel = this.add.graphics();
    panel.fillStyle(0x123b5d, 0.08);
    panel.fillRoundedRect(width / 2 - 180, height / 2 - 36, 360, 72, 16);

    const barBg = this.add.rectangle(width / 2, height / 2 + 12, 260, 12, 0xe2e8f0).setOrigin(0.5);
    barBg.setStrokeStyle(1.5, 0x123b5d);
    const barFill = this.add.rectangle(width / 2 - 128, height / 2 + 12, 4, 8, 0xd71920).setOrigin(0, 0.5);

    this.add
      .text(width / 2, height / 2 - 14, 'Garuda 50 • Preparing Nusantara Kitchen...', {
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#123B5D'
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(8, 256 * val);
    });

    // Shared Archipelago & Kitchen assets
    this.load.image('indonesia-map', 'assets/shared/indonesia-map.png');
    this.load.image('eq-cobek', 'assets/shared/kitchen/cobek.png');
    this.load.image('eq-wok', 'assets/shared/kitchen/wok.png');
    this.load.image('eq-stove', 'assets/shared/kitchen/stove.png');
    this.load.image('eq-bowl', 'assets/shared/kitchen/bowl.png');
    this.load.image('kitchen-bg', 'assets/shared/kitchen/kitchen-bg.jpg');

    // Shared Spice & Ingredient icons
    const spiceImages: Record<string, string> = {
      'ing-shallot': 'assets/shared/spices/shallot.png',
      'ing-garlic': 'assets/shared/spices/garlic.png',
      'ing-candlenut': 'assets/shared/spices/candlenut.png',
      'ing-lemongrass': 'assets/shared/spices/lemongrass.png',
      'ing-warmspices': 'assets/shared/spices/warmspices.png',
      'ing-peanuts': 'assets/shared/spices/peanuts.png',
      'ing-turmeric': 'assets/shared/spices/turmeric.png',
      'ing-ginger': 'assets/shared/spices/ginger.png',
      'ing-palmsugar': 'assets/shared/spices/palmsugar.png',
      'ing-coconutmilk': 'assets/shared/spices/coconutmilk.png',
      'ing-chili': 'assets/shared/spices/chili.png',
      'ing-flour': 'assets/shared/spices/flour.png',
      'ing-cacaobean': 'assets/shared/spices/cacaobean.png',
      'ing-sugar': 'assets/shared/spices/sugar.png',
      'ing-butter': 'assets/shared/spices/butter.png',
      'ing-limeleaf': 'assets/shared/spices/limeleaf.png',
      'ing-fishbone': 'assets/shared/spices/fishbone.png',
      'ing-eggwater': 'assets/shared/spices/eggwater.png',
      'ing-tamarind': 'assets/shared/spices/tamarind.png',
      'ing-banana': 'assets/shared/spices/banana.png',
      'ing-baksopaste': 'assets/shared/spices/baksopaste.png',
      'ing-corn': 'assets/shared/spices/corn.png',
      'ing-sago': 'assets/shared/spices/sago.png',
      'ing-taro': 'assets/shared/spices/taro.png',
      'ing-crab': 'assets/shared/spices/crab.png',
      'ing-bajakah': 'assets/shared/spices/bajakah.png',
      'ing-mantau': 'assets/shared/spices/mantau.png',
      'ing-seasalt': 'assets/shared/spices/seasalt.png',
      'ing-honey': 'assets/shared/spices/honey.png',
      'ing-tunafloss': 'assets/shared/spices/tunafloss.png'
    };
    Object.entries(spiceImages).forEach(([key, path]) => {
      this.load.image(key, path);
    });

    // Dynamically load every LIVE island's map, dishes, and prefixed chef/host sprites
    const avatarNames = [
      'host-welcome',
      'host-point',
      'host-thumbs',
      'host-wave',
      'host-gift',
      'host-gift-cheer',
      'chef-guide',
      'chef-happy',
      'chef-cook',
      'chef-oops'
    ];
    LIVE_ISLANDS.forEach((island) => {
      if (island.mapPath) {
        this.load.image(island.mapKey, island.mapPath);
      }
      Object.values(island.dishes).forEach((d) => {
        this.load.image(d.iconKey, d.iconPath);
      });
      island.heritage?.hotspots.forEach((h) => {
        this.load.image(h.texKey, h.imagePath);
      });
      avatarNames.forEach((a) => {
        this.load.image(`${island.avatarKeyPrefix}-${a}`, `${island.avatarBasePath}/${a}.png`);
      });
    });
  }

  public create(): void {
    this.generateProceduralTextures();

    const params = new URLSearchParams(window.location.search);
    const uIsland = params.get('island') as IslandId | null;
    const uDish = params.get('dish') as DishId | null;
    const uStageRaw = params.get('stage');
    const uStage = (uStageRaw !== null ? Number(uStageRaw) : 0) as StageId;

    if (uIsland && ISLANDS[uIsland] && ISLANDS[uIsland].status === 'live') {
      store.selectIsland(uIsland);
    }
    const island = store.getIsland();
    if (uDish && island.dishes[uDish]) {
      store.state.selectedDishId = uDish;
      store.state.hasStarted = true;
    }
    if ([0, 1, 2, 3].includes(uStage)) {
      store.state.currentStage = uStage;
      if (uStage >= 2) {
        store.state.hasStarted = true;
        if (!store.state.selectedDishId) store.state.selectedDishId = island.defaultDishId;
      }
    }
    if (store.state.currentStage === 0) {
      bgm.setNusantaraHub();
    } else {
      bgm.setIsland(store.getIsland());
    }
    if (params.get('zoom') === '1') {
      store.state.isMapZoomed = true;
    }
    if (uStage === 3) {
      const targetId = store.getDish().id;
      store.state.claimedRewards.add(targetId);
      store.state.scoresByDish[targetId] = {
        dishId: targetId,
        totalScore: 96,
        stars: 3,
        rank: 'S',
        mistakes: 0,
        perfectHits: 4,
        heatAccuracyPct: 95
      };
    }
    if (params.get('gift') === '1') {
      store.state.giftClaimedView = true;
    }

    store.notify();
    if (store.state.currentStage >= 1 && store.state.hasStarted) {
      window.dispatchEvent(new CustomEvent('nusantara:segment-start', { detail: { stage: store.state.currentStage } }));
    }

    const targetScene =
      store.state.currentStage === 0
        ? 'IslandSelectScene'
        : store.state.currentStage === 1
        ? 'ExploreScene'
        : store.state.currentStage === 2
        ? 'KitchenScene'
        : 'RewardScene';

    this.scene.start(targetScene);
  }

  private createCanvasTex(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): void {
    if (this.textures.exists(key)) return;
    const tex = this.textures.createCanvas(key, w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
    tex.refresh();
  }

  private generateProceduralTextures(): void {
    this.createCanvasTex('tex-particle', 16, 16, (ctx) => {
      const g = ctx.createRadialGradient(8, 8, 1, 8, 8, 8);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.6, 'rgba(255,255,255,0.8)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 16, 16);
    });

    this.createCanvasTex('tex-steam', 32, 32, (ctx) => {
      const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
      g.addColorStop(0, 'rgba(255,253,247,0.75)');
      g.addColorStop(1, 'rgba(255,253,247,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 32, 32);
    });

    this.createCanvasTex('tex-confetti', 12, 16, (ctx) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 2, 8, 12);
    });

    // Missing procedural textures referenced by KitchenScene (boiling bubbles, stove flame halo, finished dish golden aura)
    this.createCanvasTex('tex-bubble', 20, 20, (ctx) => {
      const g = ctx.createRadialGradient(7, 7, 1, 10, 10, 9);
      g.addColorStop(0, 'rgba(255,253,247,0.92)');
      g.addColorStop(0.55, 'rgba(255,236,184,0.45)');
      g.addColorStop(0.85, 'rgba(217,164,65,0.65)');
      g.addColorStop(1, 'rgba(217,164,65,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(10, 10, 9, 0, Math.PI * 2);
      ctx.fill();
    });

    this.createCanvasTex('tex-flame-halo', 180, 76, (ctx) => {
      ctx.save();
      ctx.scale(1, 76 / 180);
      const g = ctx.createRadialGradient(90, 90, 8, 90, 90, 86);
      g.addColorStop(0, 'rgba(255,180,52,0.88)');
      g.addColorStop(0.45, 'rgba(255,104,36,0.48)');
      g.addColorStop(0.75, 'rgba(29,140,255,0.22)');
      g.addColorStop(1, 'rgba(255,104,36,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 180, 180);
      ctx.restore();
    });

    this.createCanvasTex('tex-glow', 220, 220, (ctx) => {
      const g = ctx.createRadialGradient(110, 110, 12, 110, 110, 106);
      g.addColorStop(0, 'rgba(255,244,196,0.92)');
      g.addColorStop(0.42, 'rgba(247,201,87,0.52)');
      g.addColorStop(0.75, 'rgba(217,164,65,0.18)');
      g.addColorStop(1, 'rgba(217,164,65,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 220, 220);
      // Soft radiating sun-rays for finished dish celebration
      ctx.save();
      ctx.translate(110, 110);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        const rg = ctx.createLinearGradient(0, 0, 0, -104);
        rg.addColorStop(0, 'rgba(255,246,204,0.34)');
        rg.addColorStop(1, 'rgba(255,246,204,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(7, 0);
        ctx.lineTo(18, -104);
        ctx.lineTo(-18, -104);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });
  }
}
