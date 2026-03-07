import { BuildingTier } from './building';
import { ResourceType } from './resource';

export interface ToolDefinition {
  id: string;
  name: string;
  tier: BuildingTier;
  recipe: { resource: ResourceType; amount: number }[];
  maxDurability: number;
  lightEffect: string;
  darkEffect: string;
  description: string;
}

export interface ToolInstance {
  id: string;
  definitionId: string;
  durability: number;
  maxDurability: number;
}
