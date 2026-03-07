import { useEffect, useRef } from 'react';
import { useUnitStore } from '../stores/useUnitStore';
import type { UnitRenderer } from '../components/canvas/UnitRenderer';

export function useUnitSync(rendererRef: React.RefObject<UnitRenderer | null>) {
  const prevUnitsRef = useRef<Map<string, any>>(new Map());

  useEffect(() => {
    const unsub = useUnitStore.subscribe((state) => {
      const renderer = rendererRef.current;
      if (!renderer) return;

      for (const [id, unit] of state.units) {
        renderer.updateUnit(unit);
      }
    });

    return unsub;
  }, [rendererRef]);
}
