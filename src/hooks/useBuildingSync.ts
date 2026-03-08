import { useEffect, type RefObject } from 'react';
import { useBuildingStore } from '../stores/useBuildingStore';
import type { BuildingRenderer } from '../game/world/buildingRenderer';

export function useBuildingSync(rendererRef: RefObject<BuildingRenderer | null>) {
  useEffect(() => {
    const unsub = useBuildingStore.subscribe((state, prev) => {
      const renderer = rendererRef.current;
      if (!renderer) return;

      // Detect added buildings
      for (const [id, building] of state.buildings) {
        if (!prev.buildings.has(id)) {
          renderer.addBuilding(building);
        }
      }

      // Detect removed buildings
      for (const id of prev.buildings.keys()) {
        if (!state.buildings.has(id)) {
          renderer.removeBuilding(id);
        }
      }
    });

    return unsub;
  }, [rendererRef]);
}
