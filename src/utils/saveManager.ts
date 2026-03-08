import { useGameStore } from '../stores/useGameStore';
import { useUnitStore } from '../stores/useUnitStore';
import { useResourceStore } from '../stores/useResourceStore';
import { useResourceNodeStore } from '../stores/useResourceNodeStore';
import { useBuildingStore } from '../stores/useBuildingStore';
import { useRecruitmentStore } from '../stores/useRecruitmentStore';
import { useTutorialStore, TutorialStep } from '../stores/useTutorialStore';
import { useEnemyStore } from '../stores/useEnemyStore';
import { useToolStore } from '../stores/useToolStore';
import type { GamePhase, TimeOfDay } from '../types/game';
import type { UnitInstance } from '../types/unit';
import type { ResourceNodeInstance, ResourceType } from '../types/resource';
import type { BuildingInstance } from '../types/building';
import type { ToolInstance } from '../types/tool';

/** Version tag for forward-compatible schema evolution */
const SAVE_VERSION = 1;

// ── Serialized shapes ──────────────────────────────────────────────

export interface GameSaveData {
  version: number;
  savedAt: string;

  game: {
    tick: number;
    phase: GamePhase;
    timeOfDay: TimeOfDay;
    dayTimer: number;
    dayCount: number;
    isPaused: boolean;
    coreLevel: number;
    population: number;
    maxPopulation: number;
  };

  units: UnitInstance[];

  resources: {
    counts: Record<ResourceType, number>;
    storageBonusCapacity: number;
  };

  resourceNodes: ResourceNodeInstance[];

  buildings: BuildingInstance[];

  recruitment: {
    queue: UnitInstance[];
    timer: number;
    isUnlocked: boolean;
  };

  tutorial: {
    currentStep: TutorialStep;
    isActive: boolean;
    gaonId: string | null;
  };

  tools: ToolInstance[];
}

// ── Serialize ──────────────────────────────────────────────────────

export function serializeGameState(): GameSaveData {
  const game = useGameStore.getState();
  const units = useUnitStore.getState();
  const resources = useResourceStore.getState();
  const nodes = useResourceNodeStore.getState();
  const buildings = useBuildingStore.getState();
  const recruitment = useRecruitmentStore.getState();
  const tutorial = useTutorialStore.getState();
  const tools = useToolStore.getState();

  return {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),

    game: {
      tick: game.tick,
      phase: game.phase,
      timeOfDay: game.timeOfDay,
      dayTimer: game.dayTimer,
      dayCount: game.dayCount,
      isPaused: game.isPaused,
      coreLevel: game.coreLevel,
      population: game.population,
      maxPopulation: game.maxPopulation,
    },

    units: Array.from(units.units.values()),

    resources: {
      counts: { ...resources.resources },
      storageBonusCapacity: resources.storageBonusCapacity,
    },

    resourceNodes: Array.from(nodes.nodes.values()),

    buildings: Array.from(buildings.buildings.values()),

    recruitment: {
      queue: [...recruitment.queue],
      timer: recruitment.timer,
      isUnlocked: recruitment.isUnlocked,
    },

    tutorial: {
      currentStep: tutorial.currentStep,
      isActive: tutorial.isActive,
      gaonId: tutorial.gaonId,
    },

    tools: Array.from(tools.tools.values()),
  };
}

// ── Deserialize ────────────────────────────────────────────────────

export function deserializeGameState(data: GameSaveData): void {
  // 1. Clear enemies (they respawn each night)
  useEnemyStore.getState().clearAllEnemies();

  // 2. Restore game state
  useGameStore.setState({
    tick: data.game.tick,
    phase: data.game.phase,
    timeOfDay: data.game.timeOfDay,
    dayTimer: data.game.dayTimer,
    dayCount: data.game.dayCount,
    isPaused: true, // always start paused so player can orient
    coreLevel: data.game.coreLevel,
    population: data.game.population,
    maxPopulation: data.game.maxPopulation,
  });

  // 3. Restore units (clear then re-add)
  useUnitStore.setState({ units: new Map() });
  const unitMap = new Map<string, UnitInstance>();
  for (const unit of data.units) {
    unitMap.set(unit.id, unit);
  }
  useUnitStore.setState({ units: unitMap });

  // 4. Restore resources
  useResourceStore.setState({
    resources: { ...data.resources.counts },
    storageBonusCapacity: data.resources.storageBonusCapacity,
  });

  // 5. Restore resource nodes
  useResourceNodeStore.getState().setNodes(data.resourceNodes);

  // 6. Restore buildings (clear then re-add)
  useBuildingStore.setState({ buildings: new Map() });
  const bldMap = new Map<string, BuildingInstance>();
  for (const bld of data.buildings) {
    bldMap.set(bld.id, bld);
  }
  useBuildingStore.setState({ buildings: bldMap });

  // 7. Restore recruitment
  useRecruitmentStore.setState({
    queue: data.recruitment.queue,
    timer: data.recruitment.timer,
    isUnlocked: data.recruitment.isUnlocked,
  });

  // 8. Restore tutorial
  useTutorialStore.setState({
    currentStep: data.tutorial.currentStep,
    isActive: data.tutorial.isActive,
    gaonId: data.tutorial.gaonId,
  });

  // 9. Restore tools
  if (data.tools) {
    const toolMap = new Map<string, ToolInstance>();
    for (const tool of data.tools) {
      toolMap.set(tool.id, tool);
    }
    useToolStore.setState({ tools: toolMap });
  }
}
