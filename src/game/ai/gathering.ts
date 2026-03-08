import { UnitState, type UnitInstance } from '../../types/unit';
import type { ResourceNodeInstance } from '../../types/resource';
import { distance } from '../../utils/math';
import { BASE_GATHER_DURATION } from '../../constants/balance';
import { getToolGatherMultiplier } from '../systems/durability';

const GATHER_RANGE = 20;

export interface GatherResult {
  unitUpdate: Partial<UnitInstance>;
  harvested?: { nodeId: string; resourceType: ResourceNodeInstance['type'] };
}

export function updateGathering(
  unit: UnitInstance,
  node: ResourceNodeInstance | undefined,
  delta: number,
): GatherResult | null {
  if (unit.state === UnitState.DEAD) return null;
  if (!unit.targetNodeId) return null;

  // Node doesn't exist or is depleted
  if (!node || node.currentCapacity <= 0) {
    return {
      unitUpdate: {
        targetNodeId: null,
        gatherProgress: 0,
        state: UnitState.IDLE,
      },
    };
  }

  const dist = distance(
    unit.position.x,
    unit.position.y,
    node.position.x,
    node.position.y,
  );

  // Not close enough yet - movement system handles approach
  if (dist > GATHER_RANGE) {
    return null;
  }

  // In range - start/continue working
  const gatherMultiplier = getToolGatherMultiplier(unit.id);
  const gatherDuration = BASE_GATHER_DURATION / gatherMultiplier;
  const newProgress = unit.gatherProgress + delta;

  if (newProgress >= gatherDuration) {
    // Gathering complete
    return {
      unitUpdate: {
        gatherProgress: 0,
        state: UnitState.IDLE,
        // Keep targetNodeId so unit continues gathering if node has capacity
      },
      harvested: { nodeId: node.id, resourceType: node.type },
    };
  }

  // Still gathering
  return {
    unitUpdate: {
      gatherProgress: newProgress,
      state: UnitState.WORKING,
    },
  };
}
