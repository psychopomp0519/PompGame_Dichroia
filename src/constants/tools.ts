import { BuildingTier } from '../types/building';
import { ResourceType } from '../types/resource';
import type { ToolDefinition } from '../types/tool';
import { TOOL_DURABILITY } from './balance';

export const TOOL_DEFINITIONS: Record<string, ToolDefinition> = {
  // T1 Tools
  stone_axe: {
    id: 'stone_axe',
    name: '돌 도끼',
    tier: BuildingTier.T1,
    recipe: [
      { resource: ResourceType.TWIG, amount: 2 },
      { resource: ResourceType.STONE, amount: 2 },
    ],
    maxDurability: TOOL_DURABILITY.T1,
    lightEffect: 'gather_speed_1.3',
    darkEffect: 'atk_bonus_3',
    description: '기본 채집/전투 도구. 빛: 채집 속도 +30%, 어둠: 공격력 +3',
  },
  stone_pickaxe: {
    id: 'stone_pickaxe',
    name: '돌 곡괭이',
    tier: BuildingTier.T1,
    recipe: [
      { resource: ResourceType.WOOD, amount: 1 },
      { resource: ResourceType.STONE, amount: 3 },
    ],
    maxDurability: TOOL_DURABILITY.T1,
    lightEffect: 'mining_speed_1.5',
    darkEffect: 'atk_bonus_2',
    description: '광물 채집 특화. 빛: 석재 채집 +50%, 어둠: 공격력 +2',
  },

  // T2 Tools
  iron_axe: {
    id: 'iron_axe',
    name: '철 도끼',
    tier: BuildingTier.T2,
    recipe: [
      { resource: ResourceType.WOOD, amount: 1 },
      { resource: ResourceType.IRON_INGOT, amount: 2 },
    ],
    maxDurability: TOOL_DURABILITY.T2,
    lightEffect: 'gather_speed_1.5',
    darkEffect: 'atk_bonus_6',
    description: '강화된 채집/전투 도구. 빛: 채집 +50%, 어둠: 공격력 +6',
  },
  iron_pickaxe: {
    id: 'iron_pickaxe',
    name: '철 곡괭이',
    tier: BuildingTier.T2,
    recipe: [
      { resource: ResourceType.WOOD, amount: 1 },
      { resource: ResourceType.IRON_INGOT, amount: 3 },
    ],
    maxDurability: TOOL_DURABILITY.T2,
    lightEffect: 'mining_speed_2.0',
    darkEffect: 'atk_bonus_4',
    description: '강화 광물 채집. 빛: 석재 채집 +100%, 어둠: 공격력 +4',
  },
  prism_lens: {
    id: 'prism_lens',
    name: '프리즘 렌즈',
    tier: BuildingTier.T2,
    recipe: [
      { resource: ResourceType.STONE, amount: 2 },
      { resource: ResourceType.LIGHT_FRUIT, amount: 2 },
    ],
    maxDurability: TOOL_DURABILITY.T2,
    lightEffect: 'research_speed_1.2',
    darkEffect: 'ranged_atk_5',
    description: '연구/원거리 도구. 빛: 연구 +20%, 어둠: 원거리 공격 5',
  },

  // T3 Tools
  reinforced_shield: {
    id: 'reinforced_shield',
    name: '강화 방패',
    tier: BuildingTier.T3,
    recipe: [
      { resource: ResourceType.IRON_INGOT, amount: 3 },
      { resource: ResourceType.LEATHER, amount: 2 },
    ],
    maxDurability: TOOL_DURABILITY.T3,
    lightEffect: 'defense_1.5',
    darkEffect: 'block_chance_0.3',
    description: '방어 특화. 빛: 방어력 +50%, 어둠: 30% 피격 무효',
  },
  shadow_catalyst: {
    id: 'shadow_catalyst',
    name: '그림자 촉매',
    tier: BuildingTier.T3,
    recipe: [
      { resource: ResourceType.DARK_SHARD, amount: 5 },
      { resource: ResourceType.IRON_INGOT, amount: 1 },
    ],
    maxDurability: TOOL_DURABILITY.T3,
    lightEffect: 'dark_shard_gather_2.0',
    darkEffect: 'infinite_dark_mode',
    description: '어둠 특화. 빛: 파편 채집 2배, 어둠: 무한 다크 모드',
  },

  // T4 Tools
  genesis_sword: {
    id: 'genesis_sword',
    name: '창세의 검',
    tier: BuildingTier.T4,
    recipe: [
      { resource: ResourceType.DARK_SHARD, amount: 10 },
      { resource: ResourceType.IRON_INGOT, amount: 5 },
      { resource: ResourceType.LIGHT_FRUIT, amount: 5 },
    ],
    maxDurability: TOOL_DURABILITY.T4,
    lightEffect: 'all_stats_1.5',
    darkEffect: 'ignore_enemy_defense',
    description: '궁극 무기. 빛: 전 스탯 +50%, 어둠: 적 방어 무시',
  },
  void_compass: {
    id: 'void_compass',
    name: '공허의 나침반',
    tier: BuildingTier.T4,
    recipe: [
      { resource: ResourceType.DARK_SHARD, amount: 8 },
      { resource: ResourceType.STONE, amount: 5 },
    ],
    maxDurability: TOOL_DURABILITY.T4,
    lightEffect: 'resource_detect',
    darkEffect: 'enemy_predict',
    description: '탐색 특화. 빛: 자원 탐지, 어둠: 적 예측',
  },
};
