import { useGameStore } from '../../stores/useGameStore';
import { useBuildingStore } from '../../stores/useBuildingStore';
import { EnemyType } from '../../types/enemy';
import { ENEMY_DEFINITIONS } from '../../constants/enemies';

/** Calculate player progress score for enemy scaling (S-curve). */
function getProgressScore(): number {
  const { population, dayCount } = useGameStore.getState();
  const buildingCount = useBuildingStore.getState().buildings.size;
  return population * 10 + buildingCount * 5 + dayCount * 2;
}

/** S-curve scaling factor: starts slow, ramps, then plateaus. */
function scalingFactor(score: number): number {
  // S-curve: 1 / (1 + e^(-k(x-x0)))
  // Peaks at ~3x around score 200
  const k = 0.03;
  const x0 = 100;
  const base = 1;
  const maxMultiplier = 3;
  return base + (maxMultiplier - base) / (1 + Math.exp(-k * (score - x0)));
}

/** Get enemy types available at current progress. */
export function getAvailableEnemyTypes(): EnemyType[] {
  const score = getProgressScore();
  const types: EnemyType[] = [EnemyType.CYAN_SLIME];

  if (score >= 50) types.push(EnemyType.MAGENTA_SPORE);
  if (score >= 120) types.push(EnemyType.YELLOW_BEETLE);
  if (score >= 200) types.push(EnemyType.VOID_HOUND);

  return types;
}

/** Get scaled enemy stats for a given type. */
export function getScaledEnemyStats(type: EnemyType): { hp: number; attack: number; speed: number } {
  const def = ENEMY_DEFINITIONS[type];
  const factor = scalingFactor(getProgressScore());

  return {
    hp: Math.round(def.hp * factor),
    attack: Math.round(def.attack * factor),
    speed: def.speed, // speed doesn't scale
  };
}

/** Get max enemy count for current night. */
export function getMaxEnemyCount(): number {
  const score = getProgressScore();
  return Math.min(2 + Math.floor(score / 30), 15);
}
