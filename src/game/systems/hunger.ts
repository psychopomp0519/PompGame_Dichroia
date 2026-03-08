import { UnitState, type UnitInstance } from '../../types/unit';
import { BASE_UPKEEP_INTERVAL, UPKEEP_AMOUNT } from '../../constants/balance';

export interface HungerUpdate {
  unitId: string;
  satiety: number;
  state?: UnitState;
}

/**
 * Calculate the upkeep interval for a unit based on its RGB stats.
 * Higher total RGB = slower hunger (longer interval).
 */
function getUpkeepInterval(unit: UnitInstance): number {
  const totalRGB = unit.rgb.r + unit.rgb.g + unit.rgb.b;
  return BASE_UPKEEP_INTERVAL * (1 + totalRGB / 900);
}

/**
 * Process hunger drain for all alive units each tick.
 * Returns an array of updates to apply.
 */
export function processHunger(
  units: Map<string, UnitInstance>,
  delta: number,
  hungerTimers: Map<string, number>,
): HungerUpdate[] {
  const updates: HungerUpdate[] = [];

  for (const [id, unit] of units) {
    // Skip dead or reviving units
    if (unit.state === UnitState.DEAD || unit.state === UnitState.REVIVING) continue;

    // Accumulate time
    const currentTimer = (hungerTimers.get(id) ?? 0) + delta;
    const interval = getUpkeepInterval(unit);

    // RESTING units (tent rest) drain satiety at half the normal rate
    const effectiveInterval = unit.state === UnitState.RESTING ? interval * 2 : interval;

    if (currentTimer >= effectiveInterval) {
      // Reset timer (carry over remainder)
      hungerTimers.set(id, currentTimer - effectiveInterval);

      const newSatiety = Math.max(0, unit.satiety - UPKEEP_AMOUNT);
      const update: HungerUpdate = {
        unitId: id,
        satiety: newSatiety,
      };

      // If satiety hits 0, unit enters RESTING (stops working)
      if (newSatiety <= 0 && unit.state !== UnitState.RESTING) {
        update.state = UnitState.RESTING;
      }

      updates.push(update);
    } else {
      hungerTimers.set(id, currentTimer);
    }
  }

  return updates;
}
