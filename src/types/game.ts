export const GamePhase = {
  DAWN: 'DAWN',
  SPECTRUM: 'SPECTRUM',
  INDUSTRIAL: 'INDUSTRIAL',
  DICHROIA: 'DICHROIA',
} as const;
export type GamePhase = (typeof GamePhase)[keyof typeof GamePhase];

export const TimeOfDay = {
  DAY: 'DAY',
  DUSK: 'DUSK',
  NIGHT: 'NIGHT',
} as const;
export type TimeOfDay = (typeof TimeOfDay)[keyof typeof TimeOfDay];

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
