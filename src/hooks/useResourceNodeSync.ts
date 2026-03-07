import { useEffect } from 'react';
import { useResourceNodeStore } from '../stores/useResourceNodeStore';
import type { ResourceNodeRenderer } from '../game/world/resourceNodes';

export function useResourceNodeSync(rendererRef: React.RefObject<ResourceNodeRenderer | null>) {
  useEffect(() => {
    const unsub = useResourceNodeStore.subscribe((state) => {
      const renderer = rendererRef.current;
      if (!renderer) return;

      for (const [, node] of state.nodes) {
        renderer.updateNode(node);
      }
    });

    return unsub;
  }, [rendererRef]);
}
