import { useUIStore } from '../../stores/useUIStore';
import { useBuildingStore } from '../../stores/useBuildingStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { canPromote, getPromotionRgb, calculateGrade } from '../../game/systems/unitGrading';
import { ResourceType } from '../../types/resource';
import { UnitState } from '../../types/unit';

const PROMOTION_COST = [
  { resource: ResourceType.DARK_SHARD, amount: 5 },
  { resource: ResourceType.LIGHT_FRUIT, amount: 3 },
];

export function AltarPanel() {
  const selectedBuildingId = useUIStore((s) => s.selectedBuildingId);
  const building = useBuildingStore((s) =>
    selectedBuildingId ? s.buildings.get(selectedBuildingId) : undefined,
  );
  const units = useUnitStore((s) => s.units);
  const updateUnit = useUnitStore((s) => s.updateUnit);
  const hasResources = useResourceStore((s) => s.hasResources);
  const consumeResources = useResourceStore((s) => s.consumeResources);
  const pushNotification = useUIStore((s) => s.pushNotification);

  if (!building || building.definitionId !== 'awakening_altar') return null;

  // Find promotable units (General grade with total RGB >= 500)
  const promotable = Array.from(units.values()).filter(
    (u) => u.state !== UnitState.DEAD && canPromote(u.rgb),
  );

  const canAffordCost = hasResources(PROMOTION_COST);

  const handlePromote = (unitId: string) => {
    const unit = units.get(unitId);
    if (!unit || !canPromote(unit.rgb)) return;

    const consumed = consumeResources(PROMOTION_COST);
    if (!consumed) return;

    const newRgb = getPromotionRgb(unit.rgb);
    const newGrade = calculateGrade(newRgb);

    updateUnit(unitId, { rgb: newRgb, grade: newGrade });
    pushNotification(`${unit.name} 승급! → ${newGrade}`);
  };

  return (
    <div className="mt-3 border-t border-purple-500/15 pt-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2.5">
        <div className="w-1 h-3.5 rounded-full bg-gradient-to-b from-purple-400 to-violet-600" />
        <p className="text-[11px] text-purple-300 font-bold tracking-wide">
          등급 승급
        </p>
      </div>

      {/* Description & Cost */}
      <div className="bg-purple-950/20 border border-purple-500/15 rounded-xl px-3 py-2.5 mb-3">
        <p className="text-[10px] text-gray-400 mb-2">
          General → High Light (총 RGB 500+)
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-500">비용:</span>
          {PROMOTION_COST.map((cost) => (
            <span
              key={cost.resource}
              className="text-[10px] px-2 py-0.5 rounded-md border bg-purple-900/20 border-purple-600/20 text-purple-300 font-medium"
            >
              {cost.resource} x{cost.amount}
            </span>
          ))}
        </div>
      </div>

      {/* Promotable units */}
      {promotable.length === 0 ? (
        <div className="text-center py-3">
          <div className="text-gray-700 text-lg mb-1">&#x2726;</div>
          <p className="text-[11px] text-gray-600 italic">승급 가능한 유닛 없음</p>
        </div>
      ) : (
        <div className="space-y-1.5 max-h-36 overflow-y-auto game-scrollbar pr-0.5">
          {promotable.map((unit) => {
            const rgbTotal = unit.rgb.r + unit.rgb.g + unit.rgb.b;
            return (
              <button
                key={unit.id}
                onClick={() => handlePromote(unit.id)}
                disabled={!canAffordCost}
                className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-all duration-150 flex items-center gap-2.5 group ${
                  canAffordCost
                    ? 'border-purple-500/30 bg-purple-950/30 hover:bg-purple-900/30 hover:border-purple-400/40 text-white active:scale-[0.98]'
                    : 'border-gray-700/30 bg-gray-900/20 opacity-50 text-gray-400 cursor-not-allowed'
                }`}
              >
                {/* RGB mini gradient */}
                <div
                  className="w-7 h-7 rounded-lg shrink-0 border border-gray-700/40"
                  style={{
                    background: `linear-gradient(135deg,
                      rgb(${unit.rgb.r}, ${Math.floor(unit.rgb.r * 0.15)}, ${Math.floor(unit.rgb.r * 0.15)}) 0%,
                      rgb(${Math.floor(unit.rgb.g * 0.15)}, ${unit.rgb.g}, ${Math.floor(unit.rgb.g * 0.15)}) 50%,
                      rgb(${Math.floor(unit.rgb.b * 0.15)}, ${Math.floor(unit.rgb.b * 0.15)}, ${unit.rgb.b}) 100%)`,
                  }}
                />

                {/* Name */}
                <span className="font-bold flex-1 truncate">{unit.name}</span>

                {/* RGB total badge */}
                <span className={`text-[10px] px-2 py-0.5 rounded-md border tabular-nums font-bold ${
                  canAffordCost
                    ? 'bg-purple-900/30 border-purple-600/25 text-purple-300'
                    : 'bg-gray-800/30 border-gray-700/20 text-gray-500'
                }`}>
                  RGB {rgbTotal}
                </span>

                {/* Arrow indicator */}
                {canAffordCost && (
                  <span className="text-purple-500 group-hover:text-purple-300 transition-colors text-[10px]">
                    &#x25B6;
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
