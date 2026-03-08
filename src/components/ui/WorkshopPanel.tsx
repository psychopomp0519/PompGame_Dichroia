import { useResourceStore } from '../../stores/useResourceStore';
import { useToolStore } from '../../stores/useToolStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { TOOL_DEFINITIONS } from '../../constants/tools';
import { craftTool, equipTool, unequipTool } from '../../game/systems/crafting';

export function WorkshopPanel() {
  const resources = useResourceStore((s) => s.resources);
  const hasResources = useResourceStore((s) => s.hasResources);
  const tools = useToolStore((s) => s.tools);
  const units = useUnitStore((s) => s.units);

  const toolDefs = Object.values(TOOL_DEFINITIONS);
  const toolList = Array.from(tools.values());

  // Find which unit has a given tool equipped
  const getEquippedBy = (toolId: string) => {
    for (const unit of units.values()) {
      if (unit.equippedToolId === toolId) return unit;
    }
    return null;
  };

  const tierColors: Record<number, string> = {
    1: 'text-gray-300 bg-gray-700/50 border-gray-600/40',
    2: 'text-green-300 bg-green-900/30 border-green-600/30',
    3: 'text-blue-300 bg-blue-900/30 border-blue-600/30',
    4: 'text-purple-300 bg-purple-900/30 border-purple-600/30',
  };

  return (
    <div className="mt-3 border-t border-gray-700/30 pt-3 flex flex-col gap-4 overflow-y-auto">
      {/* Crafting section */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-1 h-3.5 rounded-full bg-gradient-to-b from-yellow-500 to-amber-600" />
          <p className="text-[11px] text-gray-300 font-semibold tracking-wide">도구 제작</p>
        </div>
        <div className="space-y-2 max-h-52 overflow-y-auto game-scrollbar pr-0.5">
          {toolDefs.map((def) => {
            const canAfford = hasResources(def.recipe);
            return (
              <div
                key={def.id}
                className="bg-gray-900/50 border border-gray-800/60 rounded-xl px-3 py-2.5 space-y-1.5 hover:border-gray-700/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-100 font-medium">
                    {def.name}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${tierColors[def.tier] || tierColors[1]}`}>
                    T{def.tier}
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 leading-tight">
                  {def.description}
                </p>
                <div className="flex items-center justify-between pt-0.5">
                  <div className="flex gap-1.5 flex-wrap">
                    {def.recipe.map((req) => (
                      <span
                        key={req.resource}
                        className={`text-[10px] px-1.5 py-0.5 rounded-md border ${
                          resources[req.resource] >= req.amount
                            ? 'text-emerald-300 bg-emerald-900/20 border-emerald-700/20'
                            : 'text-red-400 bg-red-900/15 border-red-700/20'
                        }`}
                      >
                        {req.resource} x{req.amount}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => craftTool(def.id)}
                    disabled={!canAfford}
                    className={`text-[10px] px-2.5 py-1 rounded-lg font-bold transition-all duration-150 ${
                      canAfford
                        ? 'bg-gradient-to-b from-yellow-600/60 to-amber-700/60 hover:from-yellow-500/70 hover:to-amber-600/70 text-yellow-200 border border-yellow-500/30 shadow-sm shadow-amber-900/20 active:scale-95'
                        : 'bg-gray-800/30 text-gray-600 border border-gray-700/20 cursor-not-allowed'
                    }`}
                  >
                    제작
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inventory section */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-1 h-3.5 rounded-full bg-gradient-to-b from-indigo-500 to-purple-600" />
          <p className="text-[11px] text-gray-300 font-semibold tracking-wide">
            보유 도구
          </p>
          <span className="text-[10px] text-gray-500 ml-auto">
            {toolList.length}개
          </span>
        </div>
        {toolList.length === 0 ? (
          <div className="text-center py-3">
            <p className="text-[11px] text-gray-600 italic">보유 도구 없음</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-44 overflow-y-auto game-scrollbar pr-0.5">
            {toolList.map((tool) => {
              const def = TOOL_DEFINITIONS[tool.definitionId];
              if (!def) return null;

              const durPercent = (tool.durability / tool.maxDurability) * 100;
              const equippedBy = getEquippedBy(tool.id);

              // Gradient color for durability bar
              const durColor =
                durPercent > 50
                  ? 'from-emerald-500 to-green-500'
                  : durPercent > 20
                    ? 'from-yellow-500 to-amber-500'
                    : 'from-red-500 to-red-600';

              return (
                <div
                  key={tool.id}
                  className="bg-gray-900/50 border border-gray-800/60 rounded-xl px-3 py-2.5 space-y-2 hover:border-gray-700/60 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-100 font-medium">{def.name}</span>
                    <span className="text-[10px] text-gray-400 tabular-nums">
                      {tool.durability}<span className="text-gray-600">/{tool.maxDurability}</span>
                    </span>
                  </div>
                  {/* Durability bar */}
                  <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${durColor} transition-all duration-300`}
                      style={{ width: `${durPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    {equippedBy ? (
                      <>
                        <span className="text-[10px] text-cyan-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
                          {equippedBy.name} 장착 중
                        </span>
                        <button
                          onClick={() => unequipTool(equippedBy.id)}
                          className="text-[10px] text-red-400 hover:text-red-300 bg-red-950/30 hover:bg-red-900/40 border border-red-800/30 rounded-lg px-2 py-0.5 transition-colors font-medium"
                        >
                          해제
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="text-[10px] text-gray-600 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-600 inline-block" />
                          미장착
                        </span>
                        <EquipDropdown toolId={tool.id} />
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function EquipDropdown({ toolId }: { toolId: string }) {
  const units = useUnitStore((s) => s.units);

  // Units that don't already have a tool equipped
  const availableUnits = Array.from(units.values()).filter(
    (u) => !u.equippedToolId && u.state !== 'DEAD',
  );

  if (availableUnits.length === 0) {
    return (
      <span className="text-[10px] text-gray-600 italic">장착 가능 유닛 없음</span>
    );
  }

  return (
    <select
      className="text-[10px] bg-gray-800/80 text-gray-200 border border-indigo-600/30 rounded-lg px-2 py-1 cursor-pointer hover:border-indigo-500/40 transition-colors focus:outline-none focus:border-indigo-500/50 appearance-none"
      defaultValue=""
      onChange={(e) => {
        if (e.target.value) {
          equipTool(e.target.value, toolId);
          e.target.value = '';
        }
      }}
    >
      <option value="" disabled>
        장착
      </option>
      {availableUnits.map((unit) => (
        <option key={unit.id} value={unit.id}>
          {unit.name}
        </option>
      ))}
    </select>
  );
}
