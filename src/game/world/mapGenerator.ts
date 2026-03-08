import { ResourceType, type ResourceNodeInstance } from '../../types/resource';
import { TILE_SIZE } from '../../constants/tiles';
import { RESOURCE_REGEN_TIME } from '../../constants/balance';
import { generateId } from '../../utils/id';
import { randomInt } from '../../utils/math';

interface MapGenConfig {
  mapSize: number;
}

interface MapGenResult {
  resourceNodes: ResourceNodeInstance[];
}

const RESOURCE_PLACEMENT_RULES = [
  { type: ResourceType.WOOD, count: 8, minDist: 3, maxDist: 10, capacity: 5, label: 'wood' },
  { type: ResourceType.STONE, count: 5, minDist: 4, maxDist: 10, capacity: 4, label: 'stone' },
  { type: ResourceType.LEAF, count: 4, minDist: 3, maxDist: 8, capacity: 6, label: 'leaf' },
  { type: ResourceType.TWIG, count: 6, minDist: 2, maxDist: 8, capacity: 5, label: 'twig' },
  { type: ResourceType.LIGHT_FRUIT, count: 3, minDist: 4, maxDist: 9, capacity: 3, label: 'fruit' },
];

export function generateMap(config: MapGenConfig): MapGenResult {
  const { mapSize } = config;
  const center = Math.floor(mapSize / 2);
  const resourceNodes: ResourceNodeInstance[] = [];
  const occupied = new Set<string>();

  // Reserve center area (for bonfire)
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      occupied.add(`${center + dx},${center + dy}`);
    }
  }

  for (const rule of RESOURCE_PLACEMENT_RULES) {
    let placed = 0;
    let attempts = 0;

    while (placed < rule.count && attempts < 100) {
      attempts++;

      const angle = Math.random() * Math.PI * 2;
      const dist = randomInt(rule.minDist, rule.maxDist);
      const tx = center + Math.round(Math.cos(angle) * dist);
      const ty = center + Math.round(Math.sin(angle) * dist);

      const key = `${tx},${ty}`;
      if (tx < 1 || ty < 1 || tx >= mapSize - 1 || ty >= mapSize - 1) continue;
      if (occupied.has(key)) continue;

      occupied.add(key);

      resourceNodes.push({
        id: generateId('rn'),
        type: rule.type,
        position: {
          x: tx * TILE_SIZE + TILE_SIZE / 2,
          y: ty * TILE_SIZE + TILE_SIZE / 2,
        },
        currentCapacity: rule.capacity,
        maxCapacity: rule.capacity,
        isRegenerating: false,
        regenTimer: 0,
        regenTime: RESOURCE_REGEN_TIME[rule.type] ?? 30,
      });

      placed++;
    }
  }

  return { resourceNodes };
}
