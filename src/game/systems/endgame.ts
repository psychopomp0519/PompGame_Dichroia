import { useBuildingStore } from '../../stores/useBuildingStore';

const DIMENSIONAL_ARK_ID = 'dimensional_ark';

/**
 * Check if the endgame condition is met.
 * The game is won when a dimensional_ark building exists.
 */
export function checkEndgame(): boolean {
  const buildings = useBuildingStore.getState().buildings;
  for (const building of buildings.values()) {
    if (building.definitionId === DIMENSIONAL_ARK_ID) {
      return true;
    }
  }
  return false;
}
