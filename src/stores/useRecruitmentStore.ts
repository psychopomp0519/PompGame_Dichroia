import { create } from 'zustand';
import {
  UnitGrade,
  Personality,
  UnitState,
  type UnitInstance,
} from '../types/unit';
import { RECRUIT_INTERVAL, RECRUIT_QUEUE_MAX } from '../constants/balance';

// Korean name pool for random unit generation
const KOREAN_NAMES = [
  '하늘', '별이', '나래', '소리', '가온',
  '다온', '이슬', '한울', '보미', '새벽',
  '노을', '봄이', '여름', '겨울', '바다',
  '구름', '달빛', '솔잎', '은비', '초롱',
  '아라', '미르', '세라', '두리', '하린',
];

let recruitIdCounter = 0;

export function createRandomCandidate(): UnitInstance {
  recruitIdCounter++;
  const name = KOREAN_NAMES[Math.floor(Math.random() * KOREAN_NAMES.length)];
  return {
    id: `recruit_${Date.now()}_${recruitIdCounter}`,
    name,
    rgb: {
      r: Math.floor(Math.random() * 171) + 30, // 30-200
      g: Math.floor(Math.random() * 171) + 30,
      b: Math.floor(Math.random() * 171) + 30,
    },
    grade: UnitGrade.GENERAL,
    level: 1,
    personality: Personality.LIGHT,
    state: UnitState.IDLE,
    position: { x: 0, y: 0 },
    targetPosition: null,
    assignedBuildingId: null,
    equippedToolId: null,
    targetNodeId: null,
    gatherProgress: 0,
    satiety: 100,
    maxSatiety: 100,
    hp: 100,
    maxHp: 100,
    description: '',
  };
}

interface RecruitmentStore {
  queue: UnitInstance[];
  timer: number;
  isUnlocked: boolean;

  unlock: () => void;
  addToQueue: (unit: UnitInstance) => void;
  removeFromQueue: (id: string) => void;
  recruitUnit: (id: string) => UnitInstance | null;
  dismissUnit: (id: string) => void;
  advanceTimer: (delta: number) => boolean;
  resetTimer: () => void;
}

export const useRecruitmentStore = create<RecruitmentStore>((set, get) => ({
  queue: [],
  timer: RECRUIT_INTERVAL,
  isUnlocked: false,

  unlock: () => set({ isUnlocked: true }),

  addToQueue: (unit) =>
    set((state) => {
      if (state.queue.length >= RECRUIT_QUEUE_MAX) return state;
      return { queue: [...state.queue, unit] };
    }),

  removeFromQueue: (id) =>
    set((state) => ({
      queue: state.queue.filter((u) => u.id !== id),
    })),

  recruitUnit: (id) => {
    const state = get();
    const unit = state.queue.find((u) => u.id === id);
    if (!unit) return null;
    set({ queue: state.queue.filter((u) => u.id !== id) });
    return unit;
  },

  dismissUnit: (id) =>
    set((state) => ({
      queue: state.queue.filter((u) => u.id !== id),
    })),

  advanceTimer: (delta) => {
    const state = get();
    if (!state.isUnlocked) return false;
    if (state.queue.length >= RECRUIT_QUEUE_MAX) return false;

    const newTimer = state.timer - delta;
    if (newTimer <= 0) {
      const candidate = createRandomCandidate();
      set({
        timer: RECRUIT_INTERVAL,
        queue: [...state.queue, candidate],
      });
      return true;
    }

    set({ timer: newTimer });
    return false;
  },

  resetTimer: () => set({ timer: RECRUIT_INTERVAL }),
}));
