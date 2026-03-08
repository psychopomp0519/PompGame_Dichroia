import { EnemyType, type EnemyDefinition } from '../types/enemy';

export const ENEMY_DEFINITIONS: Record<EnemyType, EnemyDefinition> = {
  [EnemyType.CYAN_SLIME]: {
    type: EnemyType.CYAN_SLIME,
    name: '시안 슬라임',
    hp: 30,
    attack: 5,
    speed: 0.5,
    description: '기본 적. 느리지만 꾸준히 접근.',
  },
  [EnemyType.MAGENTA_SPORE]: {
    type: EnemyType.MAGENTA_SPORE,
    name: '마젠타 포자',
    hp: 20,
    attack: 3,
    speed: 0.8,
    description: '빠르고 약한 적. 독 공격 (DoT).',
  },
  [EnemyType.YELLOW_BEETLE]: {
    type: EnemyType.YELLOW_BEETLE,
    name: '옐로 비틀',
    hp: 50,
    attack: 8,
    speed: 0.3,
    description: '느리지만 강한 적. 높은 체력.',
  },
  [EnemyType.VOID_HOUND]: {
    type: EnemyType.VOID_HOUND,
    name: '공허의 사냥개',
    hp: 80,
    attack: 12,
    speed: 0.7,
    description: '빠르고 강력한 보스급 적.',
  },
};
