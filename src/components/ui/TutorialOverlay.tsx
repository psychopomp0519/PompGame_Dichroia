import { useEffect, useRef } from 'react';
import { useTutorialStore, TutorialStep } from '../../stores/useTutorialStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { useBuildingStore } from '../../stores/useBuildingStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useUIStore } from '../../stores/useUIStore';
import { useRecruitmentStore } from '../../stores/useRecruitmentStore';
import { useGameStore } from '../../stores/useGameStore';
import { BUILDING_DEFINITIONS } from '../../constants/buildings';
import { INITIAL_MAP_SIZE } from '../../constants/balance';
import { TILE_SIZE } from '../../constants/tiles';
import { generateId } from '../../utils/id';
import { UnitGrade, Personality, UnitState } from '../../types/unit';
import { randomInt } from '../../utils/math';

const STEP_MESSAGES: Record<
  Exclude<TutorialStep, TutorialStep.FINISHED>,
  { text: string; buttonLabel?: string; skippable?: boolean }
> = {
  [TutorialStep.WELCOME]: {
    text: '안녕! 나는 가온이야. 이 마을의 첫 번째 주민이지. 함께 마을을 세워보자!',
    buttonLabel: '다음',
  },
  [TutorialStep.GATHER]: {
    text: '자원 노드를 클릭해서 자원을 모아봐! 나를 선택한 뒤, 나무나 돌을 클릭해.',
  },
  [TutorialStep.BUILD]: {
    text: "자원을 모았으니 건물을 지어봐! 상단의 '건설' 버튼을 눌러봐.",
  },
  [TutorialStep.FEED]: {
    text: "배고플 때는 열매를 먹여줘야 해. 유닛을 선택하고 '먹이기' 버튼을 눌러봐.",
    skippable: true,
  },
  [TutorialStep.COMPLETE]: {
    text: '잘했어! 이제 혼자서도 잘 할 수 있을 거야. 나는 잠시 떠나지만... 언젠가 다시 만나자!',
    buttonLabel: '안녕, 가온',
  },
};

export function TutorialOverlay() {
  const { currentStep, isActive, gaonId, advanceStep, completeTutorial } =
    useTutorialStore();

  // Track previous resource totals and building count for auto-advance
  const prevResourceTotal = useRef<number | null>(null);
  const prevBuildingCount = useRef<number | null>(null);

  // Auto-advance: GATHER step - watch for any resource increase
  useEffect(() => {
    if (!isActive || currentStep !== TutorialStep.GATHER) return;

    // Initialize baseline
    const resources = useResourceStore.getState().resources;
    prevResourceTotal.current = Object.values(resources).reduce(
      (sum, v) => sum + v,
      0,
    );

    const unsub = useResourceStore.subscribe((state) => {
      const total = Object.values(state.resources).reduce(
        (sum, v) => sum + v,
        0,
      );
      if (
        prevResourceTotal.current !== null &&
        total > prevResourceTotal.current
      ) {
        advanceStep();
      }
      prevResourceTotal.current = total;
    });

    return () => unsub();
  }, [isActive, currentStep, advanceStep]);

  // Auto-advance: BUILD step - watch for any building placed
  useEffect(() => {
    if (!isActive || currentStep !== TutorialStep.BUILD) return;

    prevBuildingCount.current = useBuildingStore.getState().buildings.size;

    const unsub = useBuildingStore.subscribe((state) => {
      if (
        prevBuildingCount.current !== null &&
        state.buildings.size > prevBuildingCount.current
      ) {
        advanceStep();
      }
      prevBuildingCount.current = state.buildings.size;
    });

    return () => unsub();
  }, [isActive, currentStep, advanceStep]);

  // Auto-advance: FEED step - watch for satiety increase on any unit
  useEffect(() => {
    if (!isActive || currentStep !== TutorialStep.FEED) return;

    // Snapshot current satiety values
    const units = useUnitStore.getState().units;
    const satietyMap = new Map<string, number>();
    for (const [id, unit] of units) {
      satietyMap.set(id, unit.satiety);
    }

    const unsub = useUnitStore.subscribe((state) => {
      for (const [id, unit] of state.units) {
        const prev = satietyMap.get(id);
        if (prev !== undefined && unit.satiety > prev) {
          advanceStep();
          return;
        }
      }
    });

    return () => unsub();
  }, [isActive, currentStep, advanceStep]);

  if (!isActive || currentStep === TutorialStep.FINISHED) return null;

  const stepConfig = STEP_MESSAGES[currentStep];

  const handleButtonClick = () => {
    if (currentStep === TutorialStep.COMPLETE) {
      // Tutorial completion: remove Gaon, spawn recruitment center + new unit
      handleTutorialComplete();
    } else {
      advanceStep();
    }
  };

  const handleSkip = () => {
    advanceStep();
  };

  const handleTutorialComplete = () => {
    // Remove Gaon
    if (gaonId) {
      useUnitStore.getState().removeUnit(gaonId);
    }

    // Spawn recruitment_center near map center
    const center = Math.floor(INITIAL_MAP_SIZE / 2);
    const def = BUILDING_DEFINITIONS['recruitment_center'];
    if (def) {
      const rcBuilding = {
        id: generateId('bld'),
        definitionId: 'recruitment_center',
        position: {
          x: (center - 1) * TILE_SIZE,
          y: (center + 2) * TILE_SIZE,
        },
        assignedWorkerIds: [],
        isActive: true,
        progress: 0,
      };
      useBuildingStore.getState().addBuilding(rcBuilding);
    }

    // Spawn a new basic unit to replace Gaon
    const newUnit = {
      id: generateId('unit'),
      name: '첫째',
      rgb: { r: randomInt(50, 200), g: randomInt(50, 200), b: randomInt(50, 200) },
      grade: UnitGrade.GENERAL,
      level: 1,
      personality: Personality.LIGHT,
      state: UnitState.IDLE,
      position: {
        x: center * TILE_SIZE + TILE_SIZE / 2,
        y: center * TILE_SIZE + TILE_SIZE / 2,
      },
      targetPosition: null,
      assignedBuildingId: null,
      equippedToolId: null,
      targetNodeId: null,
      gatherProgress: 0,
      satiety: 100,
      maxSatiety: 100,
      hp: 100,
      maxHp: 100,
      description: '마을의 첫 번째 주민',
    };
    useUnitStore.getState().addUnit(newUnit);

    // Unlock recruitment
    useRecruitmentStore.getState().unlock();

    // Push notification
    useUIStore.getState().pushNotification(
      '모집소가 열렸습니다! 새로운 유닛을 모집하세요.',
    );

    // Complete tutorial
    completeTutorial();
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-end justify-center pb-6">
      <div
        className="pointer-events-auto max-w-xl w-full mx-4 relative"
        style={{ animation: 'slideInUp 0.35s ease-out' }}
      >
        {/* Dialog box */}
        <div className="relative bg-gray-950/90 backdrop-blur-sm border border-purple-500/25 rounded-2xl overflow-hidden shadow-2xl shadow-purple-900/20">
          {/* Top accent */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-400/50 to-transparent" />

          {/* Inner glow */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-16 opacity-10 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse, rgba(168, 85, 247, 0.8) 0%, transparent 70%)',
            }}
          />

          <div className="relative px-6 py-5">
            {/* Character info */}
            <div className="flex items-center gap-3 mb-4">
              {/* Portrait */}
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center border-2 border-purple-400/40 shadow-lg shadow-purple-900/30">
                  <span className="text-white font-bold text-sm">가온</span>
                </div>
                {/* Online indicator */}
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-gray-950" />
              </div>
              <div>
                <span className="text-purple-300 font-bold text-sm block">
                  가온
                </span>
                <span className="text-gray-500 text-[11px]">Genesis Guide</span>
              </div>

              {/* Step indicator */}
              <div className="ml-auto flex gap-1">
                {[TutorialStep.WELCOME, TutorialStep.GATHER, TutorialStep.BUILD, TutorialStep.FEED, TutorialStep.COMPLETE].map((step, i) => (
                  <div
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      step === currentStep
                        ? 'bg-purple-400'
                        : step < currentStep
                          ? 'bg-purple-700'
                          : 'bg-gray-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Message */}
            <p className="text-gray-200 text-[15px] leading-relaxed mb-5 pl-1">
              {stepConfig.text}
            </p>

            {/* Buttons */}
            <div className="flex justify-end gap-2.5">
              {stepConfig.skippable && (
                <button
                  onClick={handleSkip}
                  className="px-4 py-2 text-sm text-gray-500 hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-800/40"
                >
                  건너뛰기
                </button>
              )}
              {stepConfig.buttonLabel && (
                <button
                  onClick={handleButtonClick}
                  className="px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200
                    bg-gradient-to-b from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600
                    text-white border border-purple-500/40
                    shadow-lg shadow-purple-900/30 hover:shadow-purple-800/40
                    active:scale-[0.97]"
                >
                  {stepConfig.buttonLabel}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Speech bubble tail */}
        <div className="absolute -bottom-2 left-16 w-4 h-4 rotate-45 bg-gray-950/90 border-r border-b border-purple-500/25" />
      </div>
    </div>
  );
}
