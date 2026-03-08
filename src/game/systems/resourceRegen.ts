import { useResourceNodeStore } from '../../stores/useResourceNodeStore';

/**
 * Processes resource node regeneration each tick.
 * Depleted nodes gradually restore capacity over time.
 */
export function processResourceRegen(deltaTime: number): void {
  const { nodes, updateNode } = useResourceNodeStore.getState();

  for (const [id, node] of nodes) {
    if (node.currentCapacity >= node.maxCapacity) continue;

    if (!node.isRegenerating) {
      // Start regeneration
      updateNode(id, { isRegenerating: true, regenTimer: 0 });
      continue;
    }

    const newTimer = node.regenTimer + deltaTime;

    if (newTimer >= node.regenTime) {
      const newCapacity = node.currentCapacity + 1;
      const isFull = newCapacity >= node.maxCapacity;
      updateNode(id, {
        currentCapacity: newCapacity,
        regenTimer: 0,
        isRegenerating: !isFull,
      });
    } else {
      updateNode(id, { regenTimer: newTimer });
    }
  }
}
