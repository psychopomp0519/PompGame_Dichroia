import { useEffect } from 'react';
import { useUnitStore } from '../stores/useUnitStore';
import type { UnitRenderer } from '../components/canvas/UnitRenderer';

export function useUnitSync(rendererRef: React.RefObject<UnitRenderer | null>) {
  useEffect(() => {
    const unsub = useUnitStore.subscribe((state) => {
      const renderer = rendererRef.current;
      if (!renderer) return;

      for (const [, unit] of state.units) {
        renderer.updateUnit(unit);
      }
    });

    return unsub;
  }, [rendererRef]);
}
