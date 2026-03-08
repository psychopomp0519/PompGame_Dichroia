import { useUIStore } from '../../stores/useUIStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { ResourceType } from '../../types/resource';
import { Personality, UnitState } from '../../types/unit';

const STATE_LABELS: Record<UnitState, string> = {
  [UnitState.IDLE]: '대기',
  [UnitState.MOVING]: '이동',
  [UnitState.WORKING]: '작업',
  [UnitState.FIGHTING]: '전투',
  [UnitState.RESTING]: '휴식',
  [UnitState.REVIVING]: '부활 중',
  [UnitState.DEAD]: '사망',
};

const PERSONALITY_LABELS: Record<Personality, string> = {
  [Personality.LIGHT]: '빛',
  [Personality.DARK]: '어둠',
};

const GRADE_COLORS: Record<string, string> = {
  GENESIS: 'bg-amber-600/80 text-amber-100',
  HIGH_LIGHT: 'bg-purple-700/80 text-purple-200',
  GENERAL: 'bg-blue-800/80 text-blue-300',
  LOW_LIGHT: 'bg-green-800/80 text-green-300',
  VOID: 'bg-gray-700/80 text-gray-300',
};

function StatBar({ label, value, max, gradient, glowColor }: {
  label: string;
  value: number;
  max: number;
  gradient: string;
  glowColor: string;
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="mb-2">
      <div className="flex justify-between text-[10px] mb-0.5">
        <span className="text-gray-400 font-medium">{label}</span>
        <span className="text-gray-300 tabular-nums">{value}/{max}</span>
      </div>
      <div className="w-full h-2.5 bg-gray-800/80 rounded-full overflow-hidden border border-gray-700/40">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${gradient}`}
          style={{
            width: `${pct}%`,
            boxShadow: pct > 0 ? `0 0 8px ${glowColor}, 0 0 2px ${glowColor}` : 'none',
          }}
        />
      </div>
    </div>
  );
}

export function UnitInspector() {
  const inspectorOpen = useUIStore((s) => s.inspectorOpen);
  const selectedUnitId = useUIStore((s) => s.selectedUnitId);
  const clearSelection = useUIStore((s) => s.clearSelection);

  const units = useUnitStore((s) => s.units);
  const feedUnit = useUnitStore((s) => s.feedUnit);
  const resources = useResourceStore((s) => s.resources);
  const removeResource = useResourceStore((s) => s.removeResource);

  const unit = selectedUnitId ? units.get(selectedUnitId) : undefined;
  const isVisible = inspectorOpen && !!unit;

  const hasCookedFruit = resources[ResourceType.COOKED_FRUIT] > 0;
  const hasLightFruit = resources[ResourceType.LIGHT_FRUIT] > 0;
  const hasFood = hasCookedFruit || hasLightFruit;
  const isSatietyFull = unit ? unit.satiety >= unit.maxSatiety : true;
  const canFeed = hasFood && !isSatietyFull && unit?.state !== UnitState.DEAD;

  const handleFeed = () => {
    if (!unit || !canFeed) return;
    // Priority: COOKED_FRUIT first, then LIGHT_FRUIT
    const foodType = hasCookedFruit ? ResourceType.COOKED_FRUIT : ResourceType.LIGHT_FRUIT;
    feedUnit(unit.id, foodType, removeResource);
  };

  const rgbTotal = unit ? unit.rgb.r + unit.rgb.g + unit.rgb.b : 1;

  const gradeClass = unit ? (GRADE_COLORS[unit.grade] || 'bg-gray-600 text-gray-200') : '';

  return (
    <div
      className={`absolute right-0 top-0 bottom-0 w-72 z-30 flex flex-col transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Glass panel */}
      <div className="flex flex-col h-full bg-gray-950/85 backdrop-blur-sm border-l border-purple-500/20 shadow-[-4px_0_24px_rgba(88,28,135,0.15)]">
        {unit && (
          <>
            {/* Header */}
            <div className="px-4 pt-4 pb-3 border-b border-gray-700/40 bg-gradient-to-b from-purple-900/20 to-transparent">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-bold text-base truncate tracking-wide">
                    {unit.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${gradeClass}`}>
                      {unit.grade}
                    </span>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      unit.personality === Personality.LIGHT
                        ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-500/30'
                        : 'bg-purple-900/50 text-purple-300 border border-purple-500/30'
                    }`}>
                      {PERSONALITY_LABELS[unit.personality]}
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
              {/* Info section */}
              <div className="mb-4 space-y-0">
                <div className="flex justify-between items-center py-1.5 border-b border-gray-800/60">
                  <span className="text-[11px] text-gray-500">레벨</span>
                  <span className="text-[11px] text-gray-200 font-medium">Lv.{unit.level}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-gray-800/60">
                  <span className="text-[11px] text-gray-500">상태</span>
                  <span className={`text-[11px] font-medium ${
                    unit.state === UnitState.DEAD ? 'text-red-400' :
                    unit.state === UnitState.FIGHTING ? 'text-orange-400' :
                    unit.state === UnitState.WORKING ? 'text-blue-400' :
                    'text-gray-200'
                  }`}>
                    {STATE_LABELS[unit.state]}
                  </span>
                </div>
              </div>

              {/* HP */}
              <StatBar
                label="HP"
                value={unit.hp}
                max={unit.maxHp}
                gradient="bg-gradient-to-r from-red-600 to-red-400"
                glowColor="rgba(239,68,68,0.4)"
              />

              {/* Satiety */}
              <StatBar
                label="포만감"
                value={unit.satiety}
                max={unit.maxSatiety}
                gradient="bg-gradient-to-r from-amber-600 to-yellow-400"
                glowColor="rgba(245,158,11,0.4)"
              />

              {/* RGB Stats */}
              <div className="mt-3 mb-1">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold mb-2">RGB 스탯</p>
                <StatBar
                  label="R"
                  value={unit.rgb.r}
                  max={Math.max(rgbTotal, 100)}
                  gradient="bg-gradient-to-r from-red-700 to-rose-400"
                  glowColor="rgba(244,63,94,0.35)"
                />
                <StatBar
                  label="G"
                  value={unit.rgb.g}
                  max={Math.max(rgbTotal, 100)}
                  gradient="bg-gradient-to-r from-green-700 to-emerald-400"
                  glowColor="rgba(52,211,153,0.35)"
                />
                <StatBar
                  label="B"
                  value={unit.rgb.b}
                  max={Math.max(rgbTotal, 100)}
                  gradient="bg-gradient-to-r from-blue-700 to-sky-400"
                  glowColor="rgba(56,189,248,0.35)"
                />
              </div>
            </div>

            {/* Feed button */}
            <div className="px-4 pb-4 pt-2 border-t border-gray-800/50">
              <button
                onClick={handleFeed}
                disabled={!canFeed}
                className={`w-full py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                  canFeed
                    ? 'bg-gradient-to-r from-orange-700 to-amber-600 hover:from-orange-600 hover:to-amber-500 text-white shadow-md shadow-orange-900/30 hover:shadow-orange-800/40 hover:scale-[1.02] active:scale-[0.98] border border-orange-500/30'
                    : 'bg-gray-800/60 text-gray-600 border border-gray-700/30 cursor-not-allowed'
                }`}
              >
                먹이기
                {hasCookedFruit && canFeed && <span className="text-[10px] ml-1.5 opacity-80">(조리됨 +40)</span>}
                {!hasCookedFruit && hasLightFruit && canFeed && <span className="text-[10px] ml-1.5 opacity-80">(생과일 +20)</span>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
