import './style.css';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ExploreScene } from './scenes/ExploreScene';
import { KitchenScene } from './scenes/KitchenScene';
import { RewardScene } from './scenes/RewardScene';
import { HudController } from './ui/HudController';
import { sfx } from './audio/SoundManager';
import { bgm } from './audio/SulawesiMusic';

sfx.attachGlobalUiInteractions(() => {
  bgm.unlockAndStart();
});

const host = document.getElementById('phaserHost');
const initW = host?.clientWidth || 1280;
const initH = host?.clientHeight || 620;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'phaserHost',
  width: initW,
  height: initH,
  transparent: true,
  antialias: true,
  render: {
    antialias: true,
    antialiasGL: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, ExploreScene, KitchenScene, RewardScene]
};

const game = new Phaser.Game(config);
new HudController(game);
