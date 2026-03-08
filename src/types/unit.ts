export const UnitGrade = {
  GENESIS: 'GENESIS',
  HIGH_LIGHT: 'HIGH_LIGHT',
  GENERAL: 'GENERAL',
  LOW_LIGHT: 'LOW_LIGHT',
  VOID: 'VOID',
} as const;
export type UnitGrade = (typeof UnitGrade)[keyof typeof UnitGrade];

export const Personality = {
  LIGHT: 'LIGHT',
  DARK: 'DARK',
} as const;
export type Personality = (typeof Personality)[keyof typeof Personality];

export const UnitState = {
  IDLE: 'IDLE',
  MOVING: 'MOVING',
  WORKING: 'WORKING',
  FIGHTING: 'FIGHTING',
  RESTING: 'RESTING',
  REVIVING: 'REVIVING',
  DEAD: 'DEAD',
} as const;
export type UnitState = (typeof UnitState)[keyof typeof UnitState];

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface UnitInstance {
  id: string;
  name: string;
  rgb: RGB;
  grade: UnitGrade;
  level: number;
  personality: Personality;
  state: UnitState;
  position: { x: number; y: number };
  targetPosition: { x: number; y: number } | null;
  assignedBuildingId: string | null;
  equippedToolId: string | null;
  targetNodeId: string | null;
  gatherProgress: number;
  satiety: number;
  maxSatiety: number;
  hp: number;
  maxHp: number;
  description: string;
}
