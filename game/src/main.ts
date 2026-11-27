import './style.css';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ExploreScene } from './scenes/ExploreScene';
import { KitchenScene } from './scenes/KitchenScene';
import { RewardScene } from './scenes/RewardScene';
import { HudController } from './ui/HudController';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'phaserHost',
  width: 1160,
  height: 615,
  transparent: true,
  antialias: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, ExploreScene, KitchenScene, RewardScene]
};

const game = new Phaser.Game(config);
new HudController(game);
