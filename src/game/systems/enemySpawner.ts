import { TimeOfDay } from '../../types/game';
import { type EnemyInstance } from '../../types/enemy';
import { TILE_SIZE } from '../../constants/tiles';
import { generateId } from '../../utils/id';
import { randomInt } from '../../utils/math';
import { getAvailableEnemyTypes, getScaledEnemyStats, getMaxEnemyCount } from './enemyScaling';

const SPAWN_INTERVAL = 15; // seconds between spawns during night

export function shouldSpawnEnemy(
  timeOfDay: TimeOfDay,
  dayTimer: number,
  _dayCount: number,
  currentEnemyCount: number,
  lastSpawnTime: number,
): boolean {
  if (timeOfDay !== TimeOfDay.NIGHT) return false;

  const maxEnemies = getMaxEnemyCount();
  if (currentEnemyCount >= maxEnemies) return false;

  if (dayTimer - lastSpawnTime < SPAWN_INTERVAL) return false;

  return true;
}

export function createEnemy(mapSize: number): EnemyInstance {
  // Spawn at random edge tile
  const edge = randomInt(0, 3); // 0=top, 1=right, 2=bottom, 3=left
  let tileX: number;
  let tileY: number;

  switch (edge) {
    case 0: // top
      tileX = randomInt(0, mapSize - 1);
      tileY = 0;
      break;
    case 1: // right
      tileX = mapSize - 1;
      tileY = randomInt(0, mapSize - 1);
      break;
    case 2: // bottom
      tileX = randomInt(0, mapSize - 1);
      tileY = mapSize - 1;
      break;
    default: // left
      tileX = 0;
      tileY = randomInt(0, mapSize - 1);
      break;
  }

  const availableTypes = getAvailableEnemyTypes();
  const type = availableTypes[randomInt(0, availableTypes.length - 1)];
  const stats = getScaledEnemyStats(type);

  return {
    id: generateId('enemy'),
    type,
    position: {
      x: tileX * TILE_SIZE + TILE_SIZE / 2,
      y: tileY * TILE_SIZE + TILE_SIZE / 2,
    },
    targetPosition: null,
    hp: stats.hp,
    maxHp: stats.hp,
    attack: stats.attack,
  };
}
