import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/useGameStore';
import { useUnitStore } from '../stores/useUnitStore';
import { useResourceNodeStore } from '../stores/useResourceNodeStore';
import { useResourceStore } from '../stores/useResourceStore';
import { updateUnitMovement } from '../game/ai/movement';
import { updateGathering } from '../game/ai/gathering';

export function useGameLoop() {
  const lastTimeRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    const loop = (time: number) => {
      const { isPaused, advanceTick } = useGameStore.getState();

      if (lastTimeRef.current === 0) {
        lastTimeRef.current = time;
      }

      const delta = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      if (!isPaused && delta < 0.1) {
        advanceTick(delta);

        const { units, updateUnit } = useUnitStore.getState();
        const { getNode, harvestNode } = useResourceNodeStore.getState();
        const { addResource } = useResourceStore.getState();

        for (const [id, unit] of units) {
          // Gathering
          if (unit.targetNodeId) {
            const node = getNode(unit.targetNodeId);
            const gatherResult = updateGathering(unit, node, delta);
            if (gatherResult) {
              updateUnit(id, gatherResult.unitUpdate);
              if (gatherResult.harvested) {
                const success = harvestNode(gatherResult.harvested.nodeId);
                if (success) {
                  addResource(gatherResult.harvested.resourceType, 1);
                }
                // Check if node is now depleted, clear target
                const updatedNode = useResourceNodeStore.getState().getNode(gatherResult.harvested.nodeId);
                if (!updatedNode || updatedNode.currentCapacity <= 0) {
                  updateUnit(id, { targetNodeId: null, gatherProgress: 0 });
                }
              }
              continue;
            }
          }

          // Movement
          const movementUpdate = updateUnitMovement(unit, delta);
          if (movementUpdate) {
            updateUnit(id, movementUpdate);
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);
}
