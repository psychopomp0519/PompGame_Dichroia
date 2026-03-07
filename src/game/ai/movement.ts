import { UnitState, type UnitInstance } from '../../types/unit';
import { distance } from '../../utils/math';
import { UNIT_SPEED } from '../../constants/balance';
import { TILE_SIZE } from '../../constants/tiles';

const ARRIVAL_THRESHOLD = 2;

export function updateUnitMovement(unit: UnitInstance, delta: number): Partial<UnitInstance> | null {
  if (unit.state === UnitState.DEAD) return null;
  if (!unit.targetPosition) return null;
  if (unit.state === UnitState.WORKING || unit.state === UnitState.FIGHTING) return null;

  const dist = distance(
    unit.position.x,
    unit.position.y,
    unit.targetPosition.x,
    unit.targetPosition.y,
  );

  if (dist < ARRIVAL_THRESHOLD) {
    return {
      position: { ...unit.targetPosition },
      targetPosition: null,
      state: UnitState.IDLE,
    };
  }

  const speed = UNIT_SPEED * TILE_SIZE * delta;
  const dx = unit.targetPosition.x - unit.position.x;
  const dy = unit.targetPosition.y - unit.position.y;
  const nx = dx / dist;
  const ny = dy / dist;

  return {
    position: {
      x: unit.position.x + nx * speed,
      y: unit.position.y + ny * speed,
    },
    state: UnitState.MOVING,
  };
}
