import { useEffect, type RefObject } from 'react';
import { useEnemyStore } from '../stores/useEnemyStore';
import type { EnemyRenderer } from '../game/world/enemyRenderer';

export function useEnemySync(rendererRef: RefObject<EnemyRenderer | null>) {
  useEffect(() => {
    const unsub = useEnemyStore.subscribe((state, prev) => {
      const renderer = rendererRef.current;
      if (!renderer) return;

      // Detect added enemies and update existing
      for (const [id, enemy] of state.enemies) {
        if (!prev.enemies.has(id)) {
          renderer.addEnemy(enemy);
        } else {
          renderer.updateEnemy(id, enemy);
        }
      }

      // Detect removed enemies
      for (const id of prev.enemies.keys()) {
        if (!state.enemies.has(id)) {
          renderer.removeEnemy(id);
        }
      }
    });

    return unsub;
  }, [rendererRef]);
}
