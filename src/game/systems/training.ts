import { useUnitStore } from '../../stores/useUnitStore';
import { useBuildingStore } from '../../stores/useBuildingStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { useUIStore } from '../../stores/useUIStore';
import { ResourceType } from '../../types/resource';
import { UnitState } from '../../types/unit';
import { TRAINING_DURATION, TRAINING_MIN_GAIN, TRAINING_MAX_GAIN } from '../../constants/balance';

export type TrainingMode = 'R' | 'G' | 'B';

interface TrainingSession {
  unitId: string;
  buildingId: string;
  mode: TrainingMode;
  elapsed: number;
}

const activeSessions = new Map<string, TrainingSession>();

export function getTrainingSession(unitId: string): TrainingSession | undefined {
  return activeSessions.get(unitId);
}

export function startTraining(unitId: string, buildingId: string, mode: TrainingMode): boolean {
  const unit = useUnitStore.getState().units.get(unitId);
  if (!unit || unit.state === UnitState.DEAD) return false;

  const building = useBuildingStore.getState().getBuilding(buildingId);
  if (!building || building.definitionId !== 'training_ground') return false;

  // Cost: 1 COOKED_FRUIT + 1 WOOD
  const consumed = useResourceStore.getState().consumeResources([
    { resource: ResourceType.COOKED_FRUIT, amount: 1 },
    { resource: ResourceType.WOOD, amount: 1 },
  ]);
  if (!consumed) return false;

  useUnitStore.getState().updateUnit(unitId, { state: UnitState.WORKING });
  activeSessions.set(unitId, { unitId, buildingId, mode, elapsed: 0 });
  return true;
}

export function cancelTraining(unitId: string): void {
  activeSessions.delete(unitId);
  const unit = useUnitStore.getState().units.get(unitId);
  if (unit && unit.state === UnitState.WORKING) {
    useUnitStore.getState().updateUnit(unitId, { state: UnitState.IDLE });
  }
}

export function processTraining(deltaTime: number): void {
  const toRemove: string[] = [];

  for (const [unitId, session] of activeSessions) {
    const unit = useUnitStore.getState().units.get(unitId);
    if (!unit || unit.state === UnitState.DEAD) {
      toRemove.push(unitId);
      continue;
    }

    session.elapsed += deltaTime;

    if (session.elapsed >= TRAINING_DURATION) {
      // Training complete - apply random RGB gain
      const gain = TRAINING_MIN_GAIN + Math.floor(Math.random() * (TRAINING_MAX_GAIN - TRAINING_MIN_GAIN + 1));
      const newRgb = { ...unit.rgb };

      switch (session.mode) {
        case 'R':
          newRgb.r = Math.min(255, newRgb.r + gain);
          break;
        case 'G':
          newRgb.g = Math.min(255, newRgb.g + gain);
          break;
        case 'B':
          newRgb.b = Math.min(255, newRgb.b + gain);
          break;
      }

      useUnitStore.getState().updateUnit(unitId, {
        rgb: newRgb,
        state: UnitState.IDLE,
      });

      useUIStore.getState().pushNotification(
        `${unit.name} 훈련 완료! ${session.mode} +${gain}`,
      );

      toRemove.push(unitId);
    }
  }

  for (const id of toRemove) {
    activeSessions.delete(id);
  }
}
