export const TILE_SIZE = 32;

export enum TileType {
  GRASS = 'GRASS',
  DIRT = 'DIRT',
  WATER = 'WATER',
  STONE_FLOOR = 'STONE_FLOOR',
}

// Placeholder colors for tiles (will be replaced with pixel art sprites)
export const TILE_COLORS: Record<TileType, number> = {
  [TileType.GRASS]: 0x4a7c3f,
  [TileType.DIRT]: 0x8b7355,
  [TileType.WATER]: 0x3a6ea5,
  [TileType.STONE_FLOOR]: 0x808080,
};
