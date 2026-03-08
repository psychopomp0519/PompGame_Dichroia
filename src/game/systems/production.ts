import { useBuildingStore } from '../../stores/useBuildingStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { useUIStore } from '../../stores/useUIStore';
import { ResourceType } from '../../types/resource';

const PRODUCTION_INTERVAL = 10; // seconds between each production cycle
const productionTimers = new Map<string, number>();

interface ProductionRecipe {
  input: { resource: ResourceType; amount: number }[];
  output: { resource: ResourceType; amount: number };
  duration: number; // seconds
}

const BUILDING_PRODUCTION: Record<string, ProductionRecipe> = {
  smelter: {
    input: [{ resource: ResourceType.IRON_ORE, amount: 2 }],
    output: { resource: ResourceType.IRON_INGOT, amount: 1 },
    duration: PRODUCTION_INTERVAL,
  },
  dark_extractor: {
    input: [],
    output: { resource: ResourceType.DARK_SHARD, amount: 1 },
    duration: 15,
  },
};

export function processProduction(deltaTime: number): void {
  const buildings = useBuildingStore.getState().buildings;

  for (const [id, building] of buildings) {
    if (!building.isActive) continue;

    const recipe = BUILDING_PRODUCTION[building.definitionId];
    if (!recipe) continue;

    // Needs at least 1 assigned worker
    if (building.assignedWorkerIds.length === 0) continue;

    const timer = (productionTimers.get(id) ?? 0) + deltaTime;

    if (timer >= recipe.duration) {
      productionTimers.set(id, 0);

      // Check/consume inputs
      if (recipe.input.length > 0) {
        const consumed = useResourceStore.getState().consumeResources(recipe.input);
        if (!consumed) continue;
      }

      // Produce output
      useResourceStore.getState().addResource(recipe.output.resource, recipe.output.amount);
    } else {
      productionTimers.set(id, timer);
    }
  }
}

export function clearProductionTimers(): void {
  productionTimers.clear();
}
