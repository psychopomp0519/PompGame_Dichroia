import { BuildingTier, type BuildingDefinition } from '../types/building';
import { ResourceType } from '../types/resource';

export const BUILDING_DEFINITIONS: Record<string, BuildingDefinition> = {
  bonfire: {
    id: 'bonfire',
    name: '빛의 모닥불',
    tier: BuildingTier.T1,
    recipe: [
      { resource: ResourceType.TWIG, amount: 3 },
      { resource: ResourceType.STONE, amount: 1 },
    ],
    size: { width: 2, height: 2 },
    maxWorkers: 1,
    populationBonus: 0,
    storageBonus: 0,
    description: '거점 코어. 1차 가공 및 유닛 부활 가능.',
  },
  tent: {
    id: 'tent',
    name: '나뭇가지 텐트',
    tier: BuildingTier.T1,
    recipe: [
      { resource: ResourceType.WOOD, amount: 2 },
      { resource: ResourceType.LEAF, amount: 2 },
    ],
    size: { width: 2, height: 2 },
    maxWorkers: 0,
    populationBonus: 1,
    storageBonus: 0,
    description: '인구 한도 +1. 유닛 휴식 장소.',
  },
  cooking_station: {
    id: 'cooking_station',
    name: '간이 조리터',
    tier: BuildingTier.T1,
    recipe: [
      { resource: ResourceType.STONE, amount: 2 },
      { resource: ResourceType.TWIG, amount: 1 },
    ],
    size: { width: 2, height: 1 },
    maxWorkers: 1,
    populationBonus: 0,
    storageBonus: 0,
    description: '빛의 열매를 구운 열매(식량)로 가공.',
  },
  basket: {
    id: 'basket',
    name: '나무 바구니',
    tier: BuildingTier.T1,
    recipe: [
      { resource: ResourceType.WOOD, amount: 2 },
    ],
    size: { width: 1, height: 1 },
    maxWorkers: 0,
    populationBonus: 0,
    storageBonus: 20,
    description: '자원 보관 용량 +20.',
  },
  recruitment_center: {
    id: 'recruitment_center',
    name: '모집소',
    tier: BuildingTier.T1,
    recipe: [],
    size: { width: 3, height: 2 },
    maxWorkers: 0,
    populationBonus: 0,
    storageBonus: 0,
    description: '24시간마다 새 인물 자동 등장. 최대 6명 대기.',
  },
};
