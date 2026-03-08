import type { UnitInstance } from '../../types/unit';
import type { EnemyInstance } from '../../types/enemy';
import { Personality, UnitState } from '../../types/unit';
import { distance } from '../../utils/math';
import { BASE_ATK } from '../../constants/balance';
import { getToolAtkBonus, useEquippedTool } from './durability';

const COMBAT_RANGE = 40;
const ATTACK_INTERVAL = 1; // seconds

export interface CombatUpdate {
  type: 'unit_damage' | 'enemy_damage' | 'enemy_killed' | 'unit_killed';
  unitId?: string;
  enemyId?: string;
  damage?: number;
  remainingHp?: number;
}

export function processCombat(
  units: Map<string, UnitInstance>,
  enemies: Map<string, EnemyInstance>,
  delta: number,
  combatTimers: Map<string, number>,
): CombatUpdate[] {
  const updates: CombatUpdate[] = [];

  for (const [enemyId, enemy] of enemies) {
    if (enemy.hp <= 0) continue;

    for (const [unitId, unit] of units) {
      if (unit.state === UnitState.DEAD) continue;
      if (unit.hp <= 0) continue;

      const dist = distance(
        unit.position.x,
        unit.position.y,
        enemy.position.x,
        enemy.position.y,
      );

      if (dist > COMBAT_RANGE) continue;

      // Unit attacks enemy (only DARK personality fights)
      if (unit.personality === Personality.DARK) {
        const unitTimerKey = `unit_${unitId}_${enemyId}`;
        const unitTimer = (combatTimers.get(unitTimerKey) ?? ATTACK_INTERVAL) + delta;

        if (unitTimer >= ATTACK_INTERVAL) {
          const toolATK = getToolAtkBonus(unitId);
          const unitDamage = Math.floor((BASE_ATK + toolATK) * (1 + unit.rgb.r / 255));

          const newEnemyHp = enemy.hp - unitDamage;

          if (newEnemyHp <= 0) {
            updates.push({
              type: 'enemy_killed',
              unitId,
              enemyId,
              damage: unitDamage,
              remainingHp: 0,
            });
          } else {
            updates.push({
              type: 'enemy_damage',
              unitId,
              enemyId,
              damage: unitDamage,
              remainingHp: newEnemyHp,
            });
          }

          useEquippedTool(unitId);
          combatTimers.set(unitTimerKey, 0);
        } else {
          combatTimers.set(unitTimerKey, unitTimer);
        }
      }

      // Enemy attacks unit (always attacks if in range)
      const enemyTimerKey = `enemy_${enemyId}_${unitId}`;
      const enemyTimer = (combatTimers.get(enemyTimerKey) ?? ATTACK_INTERVAL) + delta;

      if (enemyTimer >= ATTACK_INTERVAL) {
        const enemyDamage = enemy.attack;
        const newUnitHp = unit.hp - enemyDamage;

        if (newUnitHp <= 0) {
          updates.push({
            type: 'unit_killed',
            unitId,
            enemyId,
            damage: enemyDamage,
            remainingHp: 0,
          });
        } else {
          updates.push({
            type: 'unit_damage',
            unitId,
            enemyId,
            damage: enemyDamage,
            remainingHp: newUnitHp,
          });
        }

        combatTimers.set(enemyTimerKey, 0);
      } else {
        combatTimers.set(enemyTimerKey, enemyTimer);
      }
    }
  }

  return updates;
}
