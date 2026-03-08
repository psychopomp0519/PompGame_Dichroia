import type { ResourceType } from './resource';

export const BuildingTier = {
  T1: 1,
  T2: 2,
  T3: 3,
  T4: 4,
} as const;
export type BuildingTier = (typeof BuildingTier)[keyof typeof BuildingTier];

export interface Recipe {
  resource: ResourceType;
  amount: number;
}

export interface BuildingDefinition {
  id: string;
  name: string;
  tier: BuildingTier;
  recipe: Recipe[];
  size: { width: number; height: number };
  maxWorkers: number;
  populationBonus: number;
  storageBonus: number;
  description: string;
}

export interface BuildingInstance {
  id: string;
  definitionId: string;
  position: { x: number; y: number };
  assignedWorkerIds: string[];
  isActive: boolean;
  progress: number;
}
