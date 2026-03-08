import { create } from 'zustand';

export const TutorialStep = {
  WELCOME: 'WELCOME',
  GATHER: 'GATHER',
  BUILD: 'BUILD',
  FEED: 'FEED',
  COMPLETE: 'COMPLETE',
  FINISHED: 'FINISHED',
} as const;
export type TutorialStep = (typeof TutorialStep)[keyof typeof TutorialStep];

const STEP_ORDER: TutorialStep[] = [
  TutorialStep.WELCOME,
  TutorialStep.GATHER,
  TutorialStep.BUILD,
  TutorialStep.FEED,
  TutorialStep.COMPLETE,
  TutorialStep.FINISHED,
];

interface TutorialStore {
  currentStep: TutorialStep;
  isActive: boolean;
  gaonId: string | null;

  setStep: (step: TutorialStep) => void;
  advanceStep: () => void;
  completeTutorial: () => void;
  setGaonId: (id: string) => void;
}

export const useTutorialStore = create<TutorialStore>((set, get) => ({
  currentStep: TutorialStep.WELCOME,
  isActive: true,
  gaonId: null,

  setStep: (step) => set({ currentStep: step }),

  advanceStep: () => {
    const { currentStep } = get();
    const currentIndex = STEP_ORDER.indexOf(currentStep);
    if (currentIndex < STEP_ORDER.length - 1) {
      set({ currentStep: STEP_ORDER[currentIndex + 1] });
    }
  },

  completeTutorial: () =>
    set({
      isActive: false,
      currentStep: TutorialStep.FINISHED,
    }),

  setGaonId: (id) => set({ gaonId: id }),
}));
