import { UnitState, type UnitInstance } from '../../types/unit';
import { type BuildingInstance } from '../../types/building';
import { ResourceType } from '../../types/resource';

const COOKING_DURATION = 5; // seconds to cook one fruit

export interface CookingUpdate {
  unitId: string;
  buildingId: string;
  progress: number;
  produced?: boolean;
}

/**
 * Process cooking for all cooking_station buildings with assigned workers.
 * Converts LIGHT_FRUIT -> COOKED_FRUIT over 5 seconds.
 */
export function processCooking(
  units: Map<string, UnitInstance>,
  buildings: Map<string, BuildingInstance>,
  delta: number,
  hasResource: (type: ResourceType) => boolean,
  removeResource: (type: ResourceType, amount: number) => boolean,
  addResource: (type: ResourceType, amount: number) => void,
): CookingUpdate[] {
  const updates: CookingUpdate[] = [];

  for (const [buildingId, building] of buildings) {
    // Only process cooking stations
    if (building.definitionId !== 'cooking_station') continue;
    if (!building.isActive) continue;
    if (building.assignedWorkerIds.length === 0) continue;

    // Check if the assigned worker is alive and working/idle
    const workerId = building.assignedWorkerIds[0];
    const worker = units.get(workerId);
    if (!worker) continue;
    if (worker.state === UnitState.DEAD || worker.state === UnitState.RESTING) continue;

    // If progress is 0 (starting new cook), check for ingredients
    if (building.progress === 0) {
      if (!hasResource(ResourceType.LIGHT_FRUIT)) continue;
      // Consume ingredient at start of cooking
      const consumed = removeResource(ResourceType.LIGHT_FRUIT, 1);
      if (!consumed) continue;
    }

    const newProgress = building.progress + delta;

    if (newProgress >= COOKING_DURATION) {
      // Cooking complete - produce COOKED_FRUIT
      addResource(ResourceType.COOKED_FRUIT, 1);
      updates.push({
        unitId: workerId,
        buildingId,
        progress: 0, // Reset for next cycle
        produced: true,
      });
    } else {
      updates.push({
        unitId: workerId,
        buildingId,
        progress: newProgress,
      });
    }
  }

  return updates;
}
