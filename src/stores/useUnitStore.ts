import { create } from 'zustand';
import { Personality, UnitState, type UnitInstance } from '../types/unit';

interface UnitStore {
  units: Map<string, UnitInstance>;

  addUnit: (unit: UnitInstance) => void;
  removeUnit: (id: string) => void;
  updateUnit: (id: string, partial: Partial<UnitInstance>) => void;
  getUnit: (id: string) => UnitInstance | undefined;
  getAliveUnits: () => UnitInstance[];
  flipAllPersonality: () => void;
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
    Array.from(get().units.values()).filter((u) => u.state !== UnitState.DEAD),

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
}));
