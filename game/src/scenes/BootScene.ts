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

    // Spice PNGs
    const spiceImages: Record<string, string> = {
      'ing-shallot': 'assets/spices/shallot.png',
      'ing-garlic': 'assets/spices/garlic.png',
      'ing-candlenut': 'assets/spices/candlenut.png',
      'ing-lemongrass': 'assets/spices/lemongrass.png',
      'ing-warmspices': 'assets/spices/warmspices.png',
      'ing-peanuts': 'assets/spices/peanuts.png',
      'ing-turmeric': 'assets/spices/turmeric.png'
    };
    Object.entries(spiceImages).forEach(([key, path]) => {
      this.load.image(key, path);
    });
  }

  public create(): void {
    this.generateProceduralTextures();

    // Support URL params (?dish=coto&stage=1|2|3)
    const params = new URLSearchParams(window.location.search);
    const uDish = params.get('dish') as DishId | null;
    const uStage = Number(params.get('stage') || '1') as StageId;

    if (uDish && DISHES[uDish]) {
      store.state.selectedDishId = uDish;
    }
    if ([1, 2, 3].includes(uStage)) {
      store.state.currentStage = uStage;
    }
    if (params.get('zoom') === '1') {
      store.state.isMapZoomed = true;
    }
    if (uStage === 3) {
      store.state.claimedRewards.add(store.state.selectedDishId);
      store.state.scoresByDish[store.state.selectedDishId] = {
        dishId: store.state.selectedDishId,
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

    // Confetti rectangle
    this.createCanvasTex('tex-confetti', 16, 22, (ctx) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(2, 2, 12, 18);
    });

    // Custom drawn ingredient icons (for non-PNG ingredients)
    this.createCanvasTex('ing-ginger', 96, 96, (ctx) => {
      ctx.fillStyle = '#D49B4B';
      ctx.strokeStyle = '#8C5B1A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(42, 52, 22, 15, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(60, 42, 16, 12, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F7D57A';
      ctx.beginPath();
      ctx.ellipse(66, 56, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    this.createCanvasTex('ing-palmsugar', 96, 96, (ctx) => {
      ctx.fillStyle = '#7D431D';
      ctx.strokeStyle = '#4B2E1E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(40, 58, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A65D2E';
      ctx.beginPath();
      ctx.ellipse(40, 46, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8C4B22';
      ctx.beginPath();
      ctx.ellipse(62, 62, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    this.createCanvasTex('ing-coconutmilk', 96, 96, (ctx) => {
      ctx.fillStyle = '#175743';
      ctx.strokeStyle = '#0F3D2E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(26, 26, 44, 52, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.ellipse(48, 26, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(48, 54, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6B3F24';
      ctx.beginPath();
      ctx.arc(48, 54, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    this.createCanvasTex('ing-chili', 96, 96, (ctx) => {
      ctx.strokeStyle = '#175743';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(64, 26);
      ctx.quadraticCurveTo(72, 16, 78, 18);
      ctx.stroke();
      ctx.fillStyle = '#D9381E';
      ctx.beginPath();
      ctx.moveTo(66, 26);
      ctx.quadraticCurveTo(60, 62, 22, 74);
      ctx.quadraticCurveTo(44, 52, 58, 24);
      ctx.closePath();
      ctx.fill();
    });

    this.createCanvasTex('ing-flour', 96, 96, (ctx) => {
      ctx.fillStyle = '#B8522E';
      ctx.beginPath();
      ctx.arc(48, 58, 26, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFDF7';
      ctx.strokeStyle = '#D9C9AD';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(22, 58);
      ctx.quadraticCurveTo(48, 28, 74, 58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    this.createCanvasTex('ing-cacaobean', 96, 96, (ctx) => {
      ctx.save();
      ctx.translate(48, 48);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#7A3E1D';
      ctx.strokeStyle = '#4B2E1E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -26);
      ctx.quadraticCurveTo(2, 0, -4, 26);
      ctx.moveTo(6, -26);
      ctx.quadraticCurveTo(10, 0, 5, 26);
      ctx.stroke();
      ctx.restore();
    });

    this.createCanvasTex('ing-sugar', 96, 96, (ctx) => {
      ctx.fillStyle = '#FFFDF7';
      ctx.strokeStyle = '#D8C9AD';
      ctx.lineWidth = 2.5;
      [
        [28, 46],
        [48, 52],
        [38, 28]
      ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.roundRect(x, y, 22, 22, 4);
        ctx.fill();
        ctx.stroke();
      });
    });

    this.createCanvasTex('ing-butter', 96, 96, (ctx) => {
      ctx.fillStyle = '#FFE07D';
      ctx.strokeStyle = '#C98E04';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(22, 50);
      ctx.lineTo(58, 32);
      ctx.lineTo(76, 44);
      ctx.lineTo(40, 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E8B432';
      ctx.beginPath();
      ctx.moveTo(22, 50);
      ctx.lineTo(40, 62);
      ctx.lineTo(40, 76);
      ctx.lineTo(22, 64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D99B16';
      ctx.beginPath();
      ctx.moveTo(40, 62);
      ctx.lineTo(76, 44);
      ctx.lineTo(76, 58);
      ctx.lineTo(40, 76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }
}
