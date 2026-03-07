export enum GamePhase {
  DAWN = 'DAWN',
  SPECTRUM = 'SPECTRUM',
  INDUSTRIAL = 'INDUSTRIAL',
  DICHROIA = 'DICHROIA',
}

export enum TimeOfDay {
  DAY = 'DAY',
  DUSK = 'DUSK',
  NIGHT = 'NIGHT',
}

export interface GameState {
  tick: number;
  phase: GamePhase;
  timeOfDay: TimeOfDay;
  dayTimer: number;
  isPaused: boolean;
  coreLevel: number;
  population: number;
  maxPopulation: number;
}

export interface SaveSlot {
  id: string;
  slotIndex: number;
  userId: string;
  gameState: GameState;
  createdAt: string;
  updatedAt: string;
}
