import { UnitState, type UnitInstance } from '../../types/unit';
import { type BuildingInstance } from '../../types/building';
import { ResourceType } from '../../types/resource';
import { REVIVAL_DURATION, REVIVAL_SATIETY_RESTORE } from '../../constants/balance';

const TILE_SIZE = 32;
const BONFIRE_RANGE_TILES = 2;

/** Module-level map tracking revival progress per unit (in seconds). */
const revivalTimers = new Map<string, number>();

export interface RevivalUpdate {
  unitId: string;
  state: UnitState;
  hp?: number;
  satiety?: number;
  targetPosition?: { x: number; y: number } | null;
}

/**
 * Find the nearest bonfire building from the given buildings map.
 */
function findNearestBonfire(
  position: { x: number; y: number },
  buildings: Map<string, BuildingInstance>,
): BuildingInstance | null {
  let nearest: BuildingInstance | null = null;
  let minDist = Infinity;

  for (const [, building] of buildings) {
    if (building.definitionId !== 'bonfire') continue;
    const dx = position.x - (building.position.x + 16);
    const dy = position.y - (building.position.y + 16);
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < minDist) {
      minDist = dist;
      nearest = building;
    }
  }

  return nearest;
}

/**
 * Check if a unit is within range of a bonfire (within BONFIRE_RANGE_TILES tiles).
 */
function isNearBonfire(
  unit: UnitInstance,
  bonfire: BuildingInstance,
): boolean {
  const bx = bonfire.position.x + 16;
  const by = bonfire.position.y + 16;
  const dx = Math.abs(unit.position.x - bx);
  const dy = Math.abs(unit.position.y - by);
  const range = BONFIRE_RANGE_TILES * TILE_SIZE;
  return dx <= range && dy <= range;
}

/**
 * Process revival for dead/reviving units each tick.
 * Returns an array of updates to apply to units.
 *
 * @param units - Current unit map
 * @param buildings - Current building map
 * @param delta - Delta time in seconds
 * @param hasResource - Check if a resource is available
 * @param removeResource - Consume a resource (returns true if successful)
 * @param pushNotification - Send a UI notification
 */
export function processRevival(
  units: Map<string, UnitInstance>,
  buildings: Map<string, BuildingInstance>,
  delta: number,
  removeResource: (type: ResourceType, amount: number) => boolean,
  pushNotification: (message: string) => void,
): RevivalUpdate[] {
  const updates: RevivalUpdate[] = [];

  for (const [id, unit] of units) {
    if (unit.state !== UnitState.DEAD && unit.state !== UnitState.REVIVING) {
      // Clean up timer if unit is alive
      revivalTimers.delete(id);
      continue;
    }

    const bonfire = findNearestBonfire(unit.position, buildings);

    // No bonfire placed at all — nothing to do
    if (!bonfire) {
      revivalTimers.delete(id);
      continue;
    }

    // DEAD unit not near bonfire: set target toward bonfire so movement can carry it
    if (unit.state === UnitState.DEAD && !isNearBonfire(unit, bonfire)) {
      const bx = bonfire.position.x + 16;
      const by = bonfire.position.y + 16;
      // Only set target if not already heading there
      if (
        !unit.targetPosition ||
        unit.targetPosition.x !== bx ||
        unit.targetPosition.y !== by
      ) {
        updates.push({
          unitId: id,
          state: UnitState.DEAD,
          targetPosition: { x: bx, y: by },
        });
      }
      continue;
    }

    // Unit is near bonfire — start or continue revival
    if (!revivalTimers.has(id)) {
      // Try to consume COOKED_FRUIT to start revival
      const consumed = removeResource(ResourceType.COOKED_FRUIT, 1);
      if (!consumed) continue;

      revivalTimers.set(id, 0);
      updates.push({
        unitId: id,
        state: UnitState.REVIVING,
        targetPosition: null,
      });
      continue;
    }

    // Accumulate revival time
    const elapsed = (revivalTimers.get(id) ?? 0) + delta;

    if (elapsed >= REVIVAL_DURATION) {
      // Revival complete
      revivalTimers.delete(id);
      pushNotification(`${unit.name} has been revived!`);
      updates.push({
        unitId: id,
        state: UnitState.IDLE,
        hp: unit.maxHp,
        satiety: REVIVAL_SATIETY_RESTORE,
      });
    } else {
      revivalTimers.set(id, elapsed);
      // Ensure state is REVIVING (in case it was DEAD and just entered range)
      if (unit.state !== UnitState.REVIVING) {
        updates.push({
          unitId: id,
          state: UnitState.REVIVING,
          targetPosition: null,
        });
      }
    }
  }

  return updates;
}

/**
 * Clear all revival timers (e.g., on game reset).
 */
export function clearRevivalTimers(): void {
  revivalTimers.clear();
}
