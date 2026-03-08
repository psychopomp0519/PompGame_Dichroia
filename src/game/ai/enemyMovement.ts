import type { EnemyInstance } from '../../types/enemy';
import type { UnitInstance } from '../../types/unit';
import { UnitState } from '../../types/unit';
import { distance } from '../../utils/math';
import { ENEMY_SPEED } from '../../constants/balance';
import { TILE_SIZE } from '../../constants/tiles';

const COMBAT_RANGE = 40;

export function updateEnemyMovement(
  enemy: EnemyInstance,
  units: Map<string, UnitInstance>,
  delta: number,
): Partial<EnemyInstance> | null {
  if (enemy.hp <= 0) return null;

  // Find nearest alive unit
  let nearestUnit: UnitInstance | null = null;
  let nearestDist = Infinity;

  for (const [, unit] of units) {
    if (unit.state === UnitState.DEAD) continue;
    if (unit.hp <= 0) continue;

    const dist = distance(
      enemy.position.x,
      enemy.position.y,
      unit.position.x,
      unit.position.y,
    );

    if (dist < nearestDist) {
      nearestDist = dist;
      nearestUnit = unit;
    }
  }

  if (!nearestUnit) return null;

  // Stop if within combat range
  if (nearestDist <= COMBAT_RANGE) return null;

  // Move toward nearest unit
  const speed = ENEMY_SPEED * TILE_SIZE * delta;
  const dx = nearestUnit.position.x - enemy.position.x;
  const dy = nearestUnit.position.y - enemy.position.y;
  const nx = dx / nearestDist;
  const ny = dy / nearestDist;

  return {
    position: {
      x: enemy.position.x + nx * speed,
      y: enemy.position.y + ny * speed,
    },
  };
}
