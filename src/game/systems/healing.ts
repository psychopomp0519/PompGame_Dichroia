import { UnitState } from '../../types/unit';
import { useUnitStore } from '../../stores/useUnitStore';
import { useBuildingStore } from '../../stores/useBuildingStore';

/** Passive heal: 1 HP every 10 seconds while IDLE and satiety > 50 */
const NATURAL_HEAL_INTERVAL = 10;
const NATURAL_HEAL_AMOUNT = 1;

/** Tent rest heal: 2 HP every 5 seconds while RESTING at a tent */
const TENT_HEAL_INTERVAL = 5;
const TENT_HEAL_AMOUNT = 2;

/** Module-level timer tracking per unit */
const healTimers = new Map<string, number>();

/**
 * Process HP recovery for all alive units each tick.
 *
 * Two recovery paths:
 * 1. Natural Recovery - IDLE units with satiety > 50 recover slowly.
 * 2. Tent Rest Recovery - units assigned to a tent that are IDLE transition
 *    to RESTING and recover faster.
 */
export function processHealing(deltaTime: number): void {
  const { units, updateUnit } = useUnitStore.getState();
  const { buildings } = useBuildingStore.getState();

  for (const [id, unit] of units) {
    // Skip dead units or units already at full HP
    if (unit.state === UnitState.DEAD) continue;
    if (unit.hp >= unit.maxHp) {
      healTimers.delete(id);
      continue;
    }

    // --- Tent Rest Recovery ---
    // An IDLE unit assigned to a tent building transitions to RESTING
    if (
      unit.state === UnitState.IDLE &&
      unit.assignedBuildingId &&
      unit.hp < unit.maxHp
    ) {
      const building = buildings.get(unit.assignedBuildingId);
      if (building && building.definitionId === 'tent') {
        updateUnit(id, { state: UnitState.RESTING });
        // Will be picked up as RESTING on next tick
        continue;
      }
    }

    // RESTING at a tent: faster recovery
    if (unit.state === UnitState.RESTING && unit.assignedBuildingId) {
      const building = buildings.get(unit.assignedBuildingId);
      if (building && building.definitionId === 'tent') {
        const elapsed = (healTimers.get(id) ?? 0) + deltaTime;

        if (elapsed >= TENT_HEAL_INTERVAL) {
          healTimers.set(id, elapsed - TENT_HEAL_INTERVAL);
          const newHp = Math.min(unit.maxHp, unit.hp + TENT_HEAL_AMOUNT);
          const updates: Partial<{ hp: number; state: UnitState }> = { hp: newHp };

          // Fully healed: return to IDLE
          if (newHp >= unit.maxHp) {
            updates.state = UnitState.IDLE;
            healTimers.delete(id);
          }

          updateUnit(id, updates);
        } else {
          healTimers.set(id, elapsed);
        }
        continue;
      }
    }

    // --- Natural Recovery ---
    // IDLE units with satiety > 50 heal passively
    if (unit.state === UnitState.IDLE && unit.satiety > 50) {
      const elapsed = (healTimers.get(id) ?? 0) + deltaTime;

      if (elapsed >= NATURAL_HEAL_INTERVAL) {
        healTimers.set(id, elapsed - NATURAL_HEAL_INTERVAL);
        const newHp = Math.min(unit.maxHp, unit.hp + NATURAL_HEAL_AMOUNT);
        updateUnit(id, { hp: newHp });

        if (newHp >= unit.maxHp) {
          healTimers.delete(id);
        }
      } else {
        healTimers.set(id, elapsed);
      }
    }
  }
}
