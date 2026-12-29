import { IslandConfig, IslandId } from './types';
import { SULAWESI_ISLAND } from './sulawesi';
import { SUMATRA_ISLAND } from './sumatra';
import { JAVA_ISLAND } from './java';
import { KALIMANTAN_ISLAND } from './kalimantan';
import { EAST_INDONESIA_ISLAND } from './east-indonesia';

export const ISLAND_ORDER: IslandId[] = ['sumatra', 'java', 'kalimantan', 'sulawesi', 'east-indonesia'];

export const ISLANDS: Record<IslandId, IslandConfig> = {
  sumatra: SUMATRA_ISLAND,
  java: JAVA_ISLAND,
  kalimantan: KALIMANTAN_ISLAND,
  sulawesi: SULAWESI_ISLAND,
  'east-indonesia': EAST_INDONESIA_ISLAND
};

export const LIVE_ISLANDS: IslandConfig[] = ISLAND_ORDER.map((id) => ISLANDS[id]).filter((i) => i.status === 'live');
