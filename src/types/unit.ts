export enum UnitGrade {
  GENESIS = 'GENESIS',
  HIGH_LIGHT = 'HIGH_LIGHT',
  GENERAL = 'GENERAL',
  LOW_LIGHT = 'LOW_LIGHT',
  VOID = 'VOID',
}

export enum Personality {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

export enum UnitState {
  IDLE = 'IDLE',
  MOVING = 'MOVING',
  WORKING = 'WORKING',
  FIGHTING = 'FIGHTING',
  RESTING = 'RESTING',
  REVIVING = 'REVIVING',
  DEAD = 'DEAD',
}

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
