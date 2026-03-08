import { create } from 'zustand';
import { GamePhase, TimeOfDay } from '../types/game';
import { DAY_DURATION, DUSK_DURATION, NIGHT_DURATION } from '../constants/balance';

interface GameStore {
  tick: number;
  phase: GamePhase;
  timeOfDay: TimeOfDay;
  dayTimer: number;
  dayCount: number;
  isPaused: boolean;
  coreLevel: number;
  population: number;
  maxPopulation: number;
  gameSpeed: number;
  isVictory: boolean;

  advanceTick: (delta: number) => void;
  pause: () => void;
  resume: () => void;
  togglePause: () => void;
  addPopulationCapacity: (amount: number) => void;
  setPopulation: (count: number) => void;
  setCoreLevel: (level: number) => void;
  setGameSpeed: (speed: number) => void;
  setVictory: (v: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  tick: 0,
  phase: GamePhase.DAWN,
  timeOfDay: TimeOfDay.DAY,
  dayTimer: 0,
  dayCount: 1,
  isPaused: false,
  coreLevel: 1,
  population: 0,
  maxPopulation: 0,
  gameSpeed: 1,
  isVictory: false,

  advanceTick: (delta) =>
    set((state) => {
      const scaledDelta = delta * state.gameSpeed;
      const newTimer = state.dayTimer + scaledDelta;
      let timeOfDay = state.timeOfDay;
      let dayTimer = newTimer;
      let dayCount = state.dayCount;

      if (timeOfDay === TimeOfDay.DAY && dayTimer >= DAY_DURATION) {
        timeOfDay = TimeOfDay.DUSK;
        dayTimer = 0;
      } else if (timeOfDay === TimeOfDay.DUSK && dayTimer >= DUSK_DURATION) {
        timeOfDay = TimeOfDay.NIGHT;
        dayTimer = 0;
      } else if (timeOfDay === TimeOfDay.NIGHT && dayTimer >= NIGHT_DURATION) {
        timeOfDay = TimeOfDay.DAY;
        dayTimer = 0;
        dayCount += 1;
      }

      return {
        tick: state.tick + 1,
        dayTimer,
        timeOfDay,
        dayCount,
      };
    }),

  pause: () => set({ isPaused: true }),
  resume: () => set({ isPaused: false }),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  addPopulationCapacity: (amount) =>
    set((state) => ({ maxPopulation: state.maxPopulation + amount })),

  setPopulation: (count) => set({ population: count }),
  setCoreLevel: (level) => set({ coreLevel: level }),
  setGameSpeed: (speed) => set({ gameSpeed: speed }),
  setVictory: (v) => set({ isVictory: v }),
}));
