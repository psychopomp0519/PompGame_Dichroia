export const EnemyType = {
  CYAN_SLIME: 'CYAN_SLIME',
  MAGENTA_SPORE: 'MAGENTA_SPORE',
  YELLOW_BEETLE: 'YELLOW_BEETLE',
  VOID_HOUND: 'VOID_HOUND',
} as const;
export type EnemyType = (typeof EnemyType)[keyof typeof EnemyType];

export interface EnemyDefinition {
  type: EnemyType;
  name: string;
  hp: number;
  attack: number;
  speed: number;
  description: string;
}

export interface EnemyInstance {
  id: string;
  type: EnemyType;
  position: { x: number; y: number };
  targetPosition: { x: number; y: number } | null;
  hp: number;
  maxHp: number;
  attack: number;
}
