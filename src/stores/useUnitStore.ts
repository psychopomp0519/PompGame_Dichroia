import { create } from 'zustand';
import { Personality, UnitState, type UnitInstance } from '../types/unit';
import { ResourceType } from '../types/resource';
import { RAW_FRUIT_RESTORE, COOKED_FRUIT_RESTORE } from '../constants/balance';

interface UnitStore {
  units: Map<string, UnitInstance>;

  addUnit: (unit: UnitInstance) => void;
  removeUnit: (id: string) => void;
  updateUnit: (id: string, partial: Partial<UnitInstance>) => void;
  getUnit: (id: string) => UnitInstance | undefined;
  getAliveUnits: () => UnitInstance[];
  flipAllPersonality: () => void;
  feedUnit: (
    id: string,
    foodType: ResourceType,
    removeResource: (type: ResourceType, amount: number) => boolean,
  ) => boolean;
}

export const useUnitStore = create<UnitStore>((set, get) => ({
  units: new Map(),

  addUnit: (unit) =>
    set((state) => {
      const next = new Map(state.units);
      next.set(unit.id, unit);
      return { units: next };
    }),

  removeUnit: (id) =>
    set((state) => {
      const next = new Map(state.units);
      next.delete(id);
      return { units: next };
    }),

  updateUnit: (id, partial) =>
    set((state) => {
      const unit = state.units.get(id);
      if (!unit) return state;
      const next = new Map(state.units);
      next.set(id, { ...unit, ...partial });
      return { units: next };
    }),

  getUnit: (id) => get().units.get(id),

  getAliveUnits: () =>
    Array.from(get().units.values()).filter((u) => u.state !== UnitState.DEAD && u.state !== UnitState.REVIVING),

  flipAllPersonality: () =>
    set((state) => {
      const next = new Map(state.units);
      for (const [id, unit] of next) {
        if (unit.state !== UnitState.DEAD) {
          next.set(id, {
            ...unit,
            personality:
              unit.personality === Personality.LIGHT
                ? Personality.DARK
                : Personality.LIGHT,
          });
        }
      }
      return { units: next };
    }),

  feedUnit: (id, foodType, removeResource) => {
    const unit = get().units.get(id);
    if (!unit) return false;
    if (unit.state === UnitState.DEAD) return false;

    // Determine restore amount based on food type
    let restoreAmount = 0;
    if (foodType === ResourceType.LIGHT_FRUIT) {
      restoreAmount = RAW_FRUIT_RESTORE;
    } else if (foodType === ResourceType.COOKED_FRUIT) {
      restoreAmount = COOKED_FRUIT_RESTORE;
    } else {
      return false; // Not a valid food type
    }

    // Try to consume the food resource
    const consumed = removeResource(foodType, 1);
    if (!consumed) return false;

    // Apply satiety restore
    const newSatiety = Math.min(unit.maxSatiety, unit.satiety + restoreAmount);
    const updates: Partial<UnitInstance> = { satiety: newSatiety };

    // If unit was RESTING due to starvation, set back to IDLE
    if (unit.state === UnitState.RESTING && newSatiety > 0) {
      updates.state = UnitState.IDLE;
    }

    set((state) => {
      const next = new Map(state.units);
      next.set(id, { ...unit, ...updates });
      return { units: next };
    });

    return true;
  },
}));
