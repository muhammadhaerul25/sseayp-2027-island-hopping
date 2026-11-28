import Phaser from 'phaser';
import { DISHES, DishId, StageId } from '../data/dishes';
import { store } from '../state/GameStore';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;

    // Clean Sulawesi loading bar
    const panel = this.add.graphics();
    panel.fillStyle(0x0f3d2e, 0.08);
    panel.fillRoundedRect(width / 2 - 170, height / 2 - 36, 340, 72, 16);

    const barBg = this.add.rectangle(width / 2, height / 2 + 12, 260, 12, 0xe3d5bc).setOrigin(0.5);
    barBg.setStrokeStyle(1.5, 0xc8b48e);
    const barFill = this.add.rectangle(width / 2 - 128, height / 2 + 12, 4, 8, 0x175743).setOrigin(0, 0.5);

    this.add
      .text(width / 2, height / 2 - 14, 'Preparing Sulawesi Kitchen...', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#4B2E1E'
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(8, 256 * val);
    });

    // Core visual assets
    this.load.image('sulawesi-map', 'assets/sulawesi-map-clean.png');
    Object.values(DISHES).forEach((d) => {
      this.load.image(d.iconKey, d.iconPath);
    });

    // All 15 Spice & Ingredient PNGs (matching editorial botanical style)
    const spiceImages: Record<string, string> = {
      'ing-shallot': 'assets/spices/shallot.png',
      'ing-garlic': 'assets/spices/garlic.png',
      'ing-candlenut': 'assets/spices/candlenut.png',
      'ing-lemongrass': 'assets/spices/lemongrass.png',
      'ing-warmspices': 'assets/spices/warmspices.png',
      'ing-peanuts': 'assets/spices/peanuts.png',
      'ing-turmeric': 'assets/spices/turmeric.png',
      'ing-ginger': 'assets/spices/ginger.png',
      'ing-palmsugar': 'assets/spices/palmsugar.png',
      'ing-coconutmilk': 'assets/spices/coconutmilk.png',
      'ing-chili': 'assets/spices/chili.png',
      'ing-flour': 'assets/spices/flour.png',
      'ing-cacaobean': 'assets/spices/cacaobean.png',
      'ing-sugar': 'assets/spices/sugar.png',
      'ing-butter': 'assets/spices/butter.png'
    };
    Object.entries(spiceImages).forEach(([key, path]) => {
      this.load.image(key, path);
    });

    // 3D-shaded Indonesian kitchen cookware & stovetop assets
    this.load.image('eq-cobek', 'assets/kitchen/cobek.png');
    this.load.image('eq-wok', 'assets/kitchen/wok.png');
    this.load.image('eq-stove', 'assets/kitchen/stove.png');
    this.load.image('eq-bowl', 'assets/kitchen/bowl.png');

    // Regional culinary showcase dishes (map display-only decorations)
    this.load.image('show-tinutuan', 'assets/showcase/tinutuan.png');
    this.load.image('show-binte', 'assets/showcase/binte-biluhuta.png');
    this.load.image('show-kaledo', 'assets/showcase/kaledo.png');
    this.load.image('show-sinonggi', 'assets/showcase/sinonggi.png');

    // Warung Sulawesi cooking game backdrop & animated persona sprites
    this.load.image('kitchen-bg', 'assets/kitchen/kitchen-bg.jpg');
    this.load.image('host-welcome', 'assets/kitchen/host-welcome.png');
    this.load.image('host-point', 'assets/kitchen/host-point.png');
    this.load.image('host-thumbs', 'assets/kitchen/host-thumbs.png');
    this.load.image('host-wave', 'assets/kitchen/host-wave.png');
    this.load.image('chef-guide', 'assets/kitchen/chef-guide.png');
    this.load.image('chef-happy', 'assets/kitchen/chef-happy.png');
    this.load.image('chef-cook', 'assets/kitchen/chef-cook.png');
    this.load.image('chef-oops', 'assets/kitchen/chef-oops.png');
  }

  public create(): void {
    this.generateProceduralTextures();

    // Support URL params (?dish=coto&stage=1|2|3)
    const params = new URLSearchParams(window.location.search);
    const uDish = params.get('dish') as DishId | null;
    const uStage = Number(params.get('stage') || '1') as StageId;

    if (uDish && DISHES[uDish]) {
      store.state.selectedDishId = uDish;
      store.state.hasStarted = true;
    }
    if ([1, 2, 3].includes(uStage)) {
      store.state.currentStage = uStage;
      if (uStage >= 2) {
        store.state.hasStarted = true;
        if (!store.state.selectedDishId) store.state.selectedDishId = 'coto';
      }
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
    if (store.state.hasStarted) {
      window.dispatchEvent(new CustomEvent('sulawesi:segment-start', { detail: { stage: store.state.currentStage } }));
    }

    const targetScene =
      store.state.currentStage === 1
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
    draw(ctx);
    tex.refresh();
  }

  private generateProceduralTextures(): void {
    // Soft circular particle dot
    this.createCanvasTex('tex-particle', 24, 24, (ctx) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(12, 12, 9, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft steam puff
    this.createCanvasTex('tex-steam', 48, 48, (ctx) => {
      const grad = ctx.createRadialGradient(24, 24, 2, 24, 24, 22);
      grad.addColorStop(0, 'rgba(255,255,255,0.65)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 48, 48);
    });

    // Golden glow halo
    this.createCanvasTex('tex-glow', 160, 160, (ctx) => {
      const grad = ctx.createRadialGradient(80, 80, 10, 80, 80, 78);
      grad.addColorStop(0, 'rgba(247, 201, 87, 0.72)');
      grad.addColorStop(0.5, 'rgba(217, 142, 4, 0.25)');
      grad.addColorStop(1, 'rgba(217, 142, 4, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 160, 160);
    });

    // Simmer bubble texture
    this.createCanvasTex('tex-bubble', 32, 32, (ctx) => {
      const grad = ctx.createRadialGradient(13, 12, 2, 16, 16, 14);
      grad.addColorStop(0, 'rgba(255, 253, 247, 0.92)');
      grad.addColorStop(0.55, 'rgba(255, 232, 179, 0.42)');
      grad.addColorStop(1, 'rgba(255, 232, 179, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(16, 16, 14, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gas stove blue-amber radial flame glow
    this.createCanvasTex('tex-flame-halo', 180, 110, (ctx) => {
      const grad = ctx.createRadialGradient(90, 55, 6, 90, 55, 84);
      grad.addColorStop(0, 'rgba(66, 179, 255, 0.72)');
      grad.addColorStop(0.45, 'rgba(255, 136, 36, 0.45)');
      grad.addColorStop(1, 'rgba(255, 120, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 180, 110);
    });

    // Confetti rectangle
    this.createCanvasTex('tex-confetti', 16, 22, (ctx) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(2, 2, 12, 18);
    });
  }
}
