import { create } from 'zustand';
import type { EnemyInstance } from '../types/enemy';

interface EnemyStore {
  enemies: Map<string, EnemyInstance>;

  addEnemy: (enemy: EnemyInstance) => void;
  removeEnemy: (id: string) => void;
  updateEnemy: (id: string, partial: Partial<EnemyInstance>) => void;
  getEnemy: (id: string) => EnemyInstance | undefined;
  clearAllEnemies: () => void;
}

export const useEnemyStore = create<EnemyStore>((set, get) => ({
  enemies: new Map(),

  addEnemy: (enemy) =>
    set((state) => {
      const next = new Map(state.enemies);
      next.set(enemy.id, enemy);
      return { enemies: next };
    }),

  removeEnemy: (id) =>
    set((state) => {
      const next = new Map(state.enemies);
      next.delete(id);
      return { enemies: next };
    }),

  updateEnemy: (id, partial) =>
    set((state) => {
      const enemy = state.enemies.get(id);
      if (!enemy) return state;
      const next = new Map(state.enemies);
      next.set(id, { ...enemy, ...partial });
      return { enemies: next };
    }),

  getEnemy: (id) => get().enemies.get(id),

  clearAllEnemies: () => set({ enemies: new Map() }),
}));
