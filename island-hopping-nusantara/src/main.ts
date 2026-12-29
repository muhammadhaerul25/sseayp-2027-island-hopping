import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/playfair-display/600.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/800.css';
import './style.css';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { IslandSelectScene } from './scenes/IslandSelectScene';
import { ExploreScene } from './scenes/ExploreScene';
import { KitchenScene } from './scenes/KitchenScene';
import { RewardScene } from './scenes/RewardScene';
import { HudController } from './ui/HudController';
import { sfx } from './audio/SoundManager';
import { bgm } from './audio/RegionalMusic';

sfx.attachGlobalUiInteractions(() => {
  bgm.unlockAndStart();
});
bgm.tryAutoplayOnBoot();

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
  scene: [BootScene, IslandSelectScene, ExploreScene, KitchenScene, RewardScene]
};

const game = new Phaser.Game(config);
new HudController(game);
