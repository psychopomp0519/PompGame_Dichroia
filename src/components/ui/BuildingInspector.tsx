import { useState, useEffect } from 'react';
import { useUIStore } from '../../stores/useUIStore';
import { useBuildingStore } from '../../stores/useBuildingStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { BUILDING_DEFINITIONS } from '../../constants/buildings';
import { UnitState } from '../../types/unit';
import { startTraining, cancelTraining, getTrainingSession, type TrainingMode } from '../../game/systems/training';
import { TRAINING_DURATION } from '../../constants/balance';
import { WorkshopPanel } from './WorkshopPanel';
import { AltarPanel } from './AltarPanel';

const TIER_COLORS: Record<number, string> = {
  1: 'bg-gray-600/80 text-gray-200',
  2: 'bg-green-800/70 text-green-300',
  3: 'bg-blue-800/70 text-blue-300',
  4: 'bg-purple-800/70 text-purple-300',
};

export function BuildingInspector() {
  const inspectorOpen = useUIStore((s) => s.inspectorOpen);
  const selectedBuildingId = useUIStore((s) => s.selectedBuildingId);
  const selectedUnitId = useUIStore((s) => s.selectedUnitId);
  const clearSelection = useUIStore((s) => s.clearSelection);

  const buildings = useBuildingStore((s) => s.buildings);
  const assignWorker = useBuildingStore((s) => s.assignWorker);
  const removeWorker = useBuildingStore((s) => s.removeWorker);

  const units = useUnitStore((s) => s.units);
  const updateUnit = useUnitStore((s) => s.updateUnit);

  // Training session polling
  const [trainingTick, setTrainingTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTrainingTick((t) => t + 1), 500);
    return () => clearInterval(interval);
  }, []);

  const building = selectedBuildingId ? buildings.get(selectedBuildingId) : undefined;
  const isVisible = inspectorOpen && !!building && !selectedUnitId;

  if (!isVisible || !building) return null;

  const def = BUILDING_DEFINITIONS[building.definitionId];
  if (!def) return null;

  // Get assigned worker details
  const assignedWorkers = building.assignedWorkerIds
    .map((id) => units.get(id))
    .filter(Boolean);

  // Get available units (alive, idle, not assigned to any building)
  const availableUnits = Array.from(units.values()).filter(
    (u) =>
      u.state !== UnitState.DEAD &&
      !u.assignedBuildingId &&
      !building.assignedWorkerIds.includes(u.id),
  );

  const canAssignMore = building.assignedWorkerIds.length < def.maxWorkers;

  const handleAssign = (unitId: string) => {
    assignWorker(building.id, unitId);
    updateUnit(unitId, {
      assignedBuildingId: building.id,
      targetPosition: {
        x: building.position.x + 16,
        y: building.position.y + 16,
      },
      targetNodeId: null,
      gatherProgress: 0,
      state: UnitState.MOVING,
    });
  };

  const handleUnassign = (unitId: string) => {
    removeWorker(building.id, unitId);
    updateUnit(unitId, {
      assignedBuildingId: null,
      state: UnitState.IDLE,
    });
  };

  const tierClass = TIER_COLORS[def.tier] || 'bg-gray-600/80 text-gray-200';

  return (
    <div className="absolute right-0 top-0 bottom-0 w-72 z-30 flex flex-col">
      <div className="flex flex-col h-full bg-gray-950/85 backdrop-blur-sm border-l border-purple-500/20 shadow-[-4px_0_24px_rgba(88,28,135,0.15)]">
        {/* Header */}
        <div className="px-4 pt-4 pb-3 border-b border-gray-700/40 bg-gradient-to-b from-purple-900/20 to-transparent">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-bold text-base truncate tracking-wide">
                {def.name}
              </h3>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tierClass}`}>
                  T{def.tier}
                </span>
                <span className="text-[10px] text-gray-500">
                  {def.size.width}x{def.size.height}
                </span>
              </div>
            </div>
            <button
              onClick={clearSelection}
              className="text-gray-500 hover:text-white hover:bg-gray-700/60 rounded-full w-7 h-7 flex items-center justify-center transition-all duration-200 hover:ring-1 hover:ring-gray-500/50 ml-2 flex-shrink-0"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto game-scrollbar px-4 py-3">
          {/* Description */}
          <p className="text-[11px] text-gray-400 mb-3 leading-relaxed">{def.description}</p>

          {/* Info grid */}
          {def.maxWorkers > 0 && (
            <div className="flex justify-between items-center py-1.5 border-b border-gray-800/60 mb-3">
              <span className="text-[11px] text-gray-500">작업자</span>
              <span className="text-[11px] text-gray-200 font-medium">
                {building.assignedWorkerIds.length}
                <span className="text-gray-500"> / </span>
                {def.maxWorkers}
              </span>
            </div>
          )}

          {/* Workers section - only for buildings with maxWorkers > 0 */}
          {def.maxWorkers > 0 && (
            <>
              {/* Assigned workers */}
              <div className="mb-3">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold mb-2">배정된 작업자</p>
                {assignedWorkers.length === 0 ? (
                  <p className="text-[11px] text-gray-600 italic px-1">없음</p>
                ) : (
                  <div className="space-y-1.5">
                    {assignedWorkers.map(
                      (worker) =>
                        worker && (
                          <div
                            key={worker.id}
                            className="flex items-center justify-between bg-gray-800/50 border border-gray-700/30 rounded-lg px-3 py-2"
                          >
                            <span className="text-[11px] text-gray-200 font-medium">{worker.name}</span>
                            <button
                              onClick={() => handleUnassign(worker.id)}
                              className="text-[10px] text-red-400/80 hover:text-red-300 hover:bg-red-900/20 px-2 py-0.5 rounded transition-colors"
                            >
                              해제
                            </button>
                          </div>
                        ),
                    )}
                  </div>
                )}
              </div>

              {/* Available units to assign */}
              {canAssignMore && availableUnits.length > 0 && (
                <div className="mb-3">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold mb-2">배정 가능</p>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto game-scrollbar">
                    {availableUnits.map((unit) => (
                      <button
                        key={unit.id}
                        onClick={() => handleAssign(unit.id)}
                        className="w-full flex items-center justify-between bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-700/25 hover:border-emerald-600/40 rounded-lg px-3 py-2 transition-all duration-200"
                      >
                        <span className="text-[11px] text-gray-200 font-medium">{unit.name}</span>
                        <span className="text-[10px] text-emerald-400 font-semibold">배정</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {canAssignMore && availableUnits.length === 0 && (
                <p className="text-[11px] text-gray-600 italic mb-3 px-1">배정 가능한 유닛 없음</p>
              )}
            </>
          )}

          {/* Training section - only for training_ground */}
          {building.definitionId === 'training_ground' && assignedWorkers.length > 0 && (
            <TrainingSection
              buildingId={building.id}
              workerId={assignedWorkers[0]!.id}
              workerName={assignedWorkers[0]!.name}
              tick={trainingTick}
            />
          )}

          {/* Workshop panel - only for workshop */}
          {building.definitionId === 'workshop' && (
            <WorkshopPanel />
          )}

          {/* Altar panel - only for awakening_altar */}
          {building.definitionId === 'awakening_altar' && (
            <AltarPanel />
          )}
        </div>
      </div>
    </div>
  );
}

function TrainingSection({
  buildingId,
  workerId,
  workerName,
  tick: _tick,
}: {
  buildingId: string;
  workerId: string;
  workerName: string;
  tick: number;
}) {
  const session = getTrainingSession(workerId);

  const handleStart = (mode: TrainingMode) => {
    startTraining(workerId, buildingId, mode);
  };

  const handleCancel = () => {
    cancelTraining(workerId);
  };

  const modeLabels: Record<TrainingMode, { label: string; color: string; gradient: string; glowColor: string }> = {
    R: {
      label: 'R 훈련',
      color: 'bg-red-950/40 hover:bg-red-900/50 border-red-700/30 hover:border-red-600/50',
      gradient: 'bg-gradient-to-r from-red-600 to-rose-400',
      glowColor: 'rgba(239,68,68,0.4)',
    },
    G: {
      label: 'G 훈련',
      color: 'bg-green-950/40 hover:bg-green-900/50 border-green-700/30 hover:border-green-600/50',
      gradient: 'bg-gradient-to-r from-green-600 to-emerald-400',
      glowColor: 'rgba(52,211,153,0.4)',
    },
    B: {
      label: 'B 훈련',
      color: 'bg-blue-950/40 hover:bg-blue-900/50 border-blue-700/30 hover:border-blue-600/50',
      gradient: 'bg-gradient-to-r from-blue-600 to-sky-400',
      glowColor: 'rgba(56,189,248,0.4)',
    },
  };

  return (
    <div className="mt-1 pt-3 border-t border-gray-700/40">
      <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold mb-2">
        훈련 <span className="normal-case text-gray-600">({workerName})</span>
      </p>

      {session ? (
        <div className="space-y-2.5">
          <div className="text-[11px] text-gray-300 font-medium">
            {modeLabels[session.mode].label} 진행 중
          </div>
          {/* Progress bar */}
          <div className="w-full bg-gray-800/80 rounded-full h-2.5 overflow-hidden border border-gray-700/40">
            <div
              className={`h-full rounded-full transition-all duration-300 ${modeLabels[session.mode].gradient}`}
              style={{
                width: `${Math.min(100, (session.elapsed / TRAINING_DURATION) * 100)}%`,
                boxShadow: `0 0 8px ${modeLabels[session.mode].glowColor}`,
              }}
            />
          </div>
          <div className="text-[10px] text-gray-500 text-right tabular-nums">
            {Math.floor(session.elapsed)}s / {TRAINING_DURATION}s
          </div>
          <button
            onClick={handleCancel}
            className="w-full text-[11px] text-red-400/80 hover:text-red-300 bg-red-950/20 hover:bg-red-900/30 border border-red-800/25 hover:border-red-700/40 rounded-lg px-3 py-2 transition-all duration-200"
          >
            훈련 취소
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          <p className="text-[10px] text-gray-600 mb-2">비용: 조리된 과일 1 + 나무 1</p>
          {(Object.keys(modeLabels) as TrainingMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => handleStart(mode)}
              className={`w-full text-[11px] text-gray-200 font-medium border rounded-lg px-3 py-2 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] ${modeLabels[mode].color}`}
            >
              {modeLabels[mode].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
