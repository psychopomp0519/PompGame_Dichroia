export const ResourceType = {
  WOOD: 'WOOD',
  STONE: 'STONE',
  LEAF: 'LEAF',
  VINE: 'VINE',
  TWIG: 'TWIG',
  LIGHT_FRUIT: 'LIGHT_FRUIT',
  COOKED_FRUIT: 'COOKED_FRUIT',
  DARK_SHARD: 'DARK_SHARD',
  IRON_ORE: 'IRON_ORE',
  IRON_INGOT: 'IRON_INGOT',
  CLOTH: 'CLOTH',
  LEATHER: 'LEATHER',
} as const;
export type ResourceType = (typeof ResourceType)[keyof typeof ResourceType];

export interface ResourceNodeDefinition {
  type: ResourceType;
  gatherDuration: number;
  yield: number;
  regenTime: number;
  maxCapacity: number;
}

export interface ResourceNodeInstance {
  id: string;
  type: ResourceType;
  position: { x: number; y: number };
  currentCapacity: number;
  maxCapacity: number;
  isRegenerating: boolean;
  regenTimer: number;
  regenTime: number;
}
