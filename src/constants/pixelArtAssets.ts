import { EnemyType } from '../types/enemy';
import { ResourceType } from '../types/resource';
import { UnitGrade } from '../types/unit';
import { TileType } from './tiles';

const BASE = '/assets/pixel-art-256';
const FRAME_COUNT = 4;
const DEFAULT_FPS = 6;

export { FRAME_COUNT, DEFAULT_FPS };

/** Generate frame paths for an animated asset: name-0.svg, name-1.svg, ... */
export function framePaths(folder: string, name: string): string[] {
  return Array.from({ length: FRAME_COUNT }, (_, i) => `${BASE}/${folder}/${name}-${i}.svg`);
}

export const TILE_FRAMES: Record<TileType, string[]> = {
  [TileType.GRASS]: framePaths('tiles', 'grass'),
  [TileType.DIRT]: framePaths('tiles', 'dirt'),
  [TileType.WATER]: framePaths('tiles', 'water'),
  [TileType.STONE_FLOOR]: framePaths('tiles', 'stone-floor'),
};

// Keep single-frame paths for backward compat (frame 0)
export const TILE_ASSET_PATHS: Record<TileType, string> = {
  [TileType.GRASS]: `${BASE}/tiles/grass-0.svg`,
  [TileType.DIRT]: `${BASE}/tiles/dirt-0.svg`,
  [TileType.WATER]: `${BASE}/tiles/water-0.svg`,
  [TileType.STONE_FLOOR]: `${BASE}/tiles/stone-floor-0.svg`,
};

export const UNIT_FRAMES: Record<UnitGrade, string[]> = {
  [UnitGrade.GENESIS]: framePaths('units', 'genesis-base'),
  [UnitGrade.HIGH_LIGHT]: framePaths('units', 'general-base'),
  [UnitGrade.GENERAL]: framePaths('units', 'general-base'),
  [UnitGrade.LOW_LIGHT]: framePaths('units', 'general-base'),
  [UnitGrade.VOID]: framePaths('units', 'general-base'),
};

export const UNIT_ASSET_PATHS: Record<UnitGrade, string> = {
  [UnitGrade.GENESIS]: `${BASE}/units/genesis-base-0.svg`,
  [UnitGrade.HIGH_LIGHT]: `${BASE}/units/general-base-0.svg`,
  [UnitGrade.GENERAL]: `${BASE}/units/general-base-0.svg`,
  [UnitGrade.LOW_LIGHT]: `${BASE}/units/general-base-0.svg`,
  [UnitGrade.VOID]: `${BASE}/units/general-base-0.svg`,
};

export const RESOURCE_FRAMES: Record<ResourceType, string[]> = {
  [ResourceType.WOOD]: framePaths('resources', 'wood'),
  [ResourceType.STONE]: framePaths('resources', 'stone'),
  [ResourceType.LEAF]: framePaths('resources', 'leaf'),
  [ResourceType.VINE]: framePaths('resources', 'leaf'),
  [ResourceType.TWIG]: framePaths('resources', 'twig'),
  [ResourceType.LIGHT_FRUIT]: framePaths('resources', 'light-fruit'),
  [ResourceType.COOKED_FRUIT]: framePaths('resources', 'light-fruit'),
  [ResourceType.DARK_SHARD]: framePaths('resources', 'stone'),
  [ResourceType.IRON_ORE]: framePaths('resources', 'stone'),
  [ResourceType.IRON_INGOT]: framePaths('resources', 'stone'),
  [ResourceType.CLOTH]: framePaths('resources', 'leaf'),
  [ResourceType.LEATHER]: framePaths('resources', 'wood'),
};

export const RESOURCE_ASSET_PATHS: Record<ResourceType, string> = {
  [ResourceType.WOOD]: `${BASE}/resources/wood-0.svg`,
  [ResourceType.STONE]: `${BASE}/resources/stone-0.svg`,
  [ResourceType.LEAF]: `${BASE}/resources/leaf-0.svg`,
  [ResourceType.VINE]: `${BASE}/resources/leaf-0.svg`,
  [ResourceType.TWIG]: `${BASE}/resources/twig-0.svg`,
  [ResourceType.LIGHT_FRUIT]: `${BASE}/resources/light-fruit-0.svg`,
  [ResourceType.COOKED_FRUIT]: `${BASE}/resources/light-fruit-0.svg`,
  [ResourceType.DARK_SHARD]: `${BASE}/resources/stone-0.svg`,
  [ResourceType.IRON_ORE]: `${BASE}/resources/stone-0.svg`,
  [ResourceType.IRON_INGOT]: `${BASE}/resources/stone-0.svg`,
  [ResourceType.CLOTH]: `${BASE}/resources/leaf-0.svg`,
  [ResourceType.LEATHER]: `${BASE}/resources/wood-0.svg`,
};

export const DEPLETED_RESOURCE_FRAMES: Partial<Record<ResourceType, string[]>> = {
  [ResourceType.WOOD]: framePaths('resources', 'wood-depleted'),
  [ResourceType.STONE]: framePaths('resources', 'stone-depleted'),
  [ResourceType.LEAF]: framePaths('resources', 'leaf-depleted'),
  [ResourceType.VINE]: framePaths('resources', 'leaf-depleted'),
  [ResourceType.TWIG]: framePaths('resources', 'twig-depleted'),
  [ResourceType.LIGHT_FRUIT]: framePaths('resources', 'light-fruit-depleted'),
  [ResourceType.COOKED_FRUIT]: framePaths('resources', 'light-fruit-depleted'),
};

export const DEPLETED_RESOURCE_ASSET_PATHS: Partial<Record<ResourceType, string>> = {
  [ResourceType.WOOD]: `${BASE}/resources/wood-depleted-0.svg`,
  [ResourceType.STONE]: `${BASE}/resources/stone-depleted-0.svg`,
  [ResourceType.LEAF]: `${BASE}/resources/leaf-depleted-0.svg`,
  [ResourceType.VINE]: `${BASE}/resources/leaf-depleted-0.svg`,
  [ResourceType.TWIG]: `${BASE}/resources/twig-depleted-0.svg`,
  [ResourceType.LIGHT_FRUIT]: `${BASE}/resources/light-fruit-depleted-0.svg`,
  [ResourceType.COOKED_FRUIT]: `${BASE}/resources/light-fruit-depleted-0.svg`,
};

export const BUILDING_FRAMES: Record<string, string[]> = {
  bonfire: framePaths('buildings', 'bonfire'),
  tent: framePaths('buildings', 'tent'),
  cooking_station: framePaths('buildings', 'cooking-station'),
  basket: framePaths('buildings', 'basket'),
  recruitment_center: framePaths('buildings', 'recruitment-center'),
};

export const BUILDING_ASSET_PATHS: Record<string, string> = {
  bonfire: `${BASE}/buildings/bonfire-0.svg`,
  tent: `${BASE}/buildings/tent-0.svg`,
  cooking_station: `${BASE}/buildings/cooking-station-0.svg`,
  basket: `${BASE}/buildings/basket-0.svg`,
  recruitment_center: `${BASE}/buildings/recruitment-center-0.svg`,
};

export const ENEMY_FRAMES: Record<EnemyType, string[]> = {
  [EnemyType.CYAN_SLIME]: framePaths('enemies', 'cyan-slime'),
  [EnemyType.MAGENTA_SPORE]: framePaths('enemies', 'cyan-slime'),
  [EnemyType.YELLOW_BEETLE]: framePaths('enemies', 'cyan-slime'),
  [EnemyType.VOID_HOUND]: framePaths('enemies', 'cyan-slime'),
};

export const ENEMY_ASSET_PATHS: Record<EnemyType, string> = {
  [EnemyType.CYAN_SLIME]: `${BASE}/enemies/cyan-slime-0.svg`,
  [EnemyType.MAGENTA_SPORE]: `${BASE}/enemies/cyan-slime-0.svg`,
  [EnemyType.YELLOW_BEETLE]: `${BASE}/enemies/cyan-slime-0.svg`,
  [EnemyType.VOID_HOUND]: `${BASE}/enemies/cyan-slime-0.svg`,
};

export const UI_ASSET_PATHS = {
  buildingGhostValid: `${BASE}/ui/building-ghost-valid-0.svg`,
  buildingGhostInvalid: `${BASE}/ui/building-ghost-invalid-0.svg`,
  nightOverlay: `${BASE}/ui/night-overlay-0.svg`,
} as const;

export const UI_FRAMES = {
  buildingGhostValid: framePaths('ui', 'building-ghost-valid'),
  buildingGhostInvalid: framePaths('ui', 'building-ghost-invalid'),
  nightOverlay: framePaths('ui', 'night-overlay'),
} as const;
