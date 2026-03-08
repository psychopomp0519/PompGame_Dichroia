import { useToolStore } from '../../stores/useToolStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useUIStore } from '../../stores/useUIStore';
import { TOOL_DEFINITIONS } from '../../constants/tools';

/** Call this when a unit uses their equipped tool (gather, craft, attack). Returns false if tool broke. */
export function useEquippedTool(unitId: string): boolean {
  const unit = useUnitStore.getState().units.get(unitId);
  if (!unit || !unit.equippedToolId) return true; // no tool = no durability loss

  const survived = useToolStore.getState().decrementDurability(unit.equippedToolId);
  if (!survived) {
    const tool = useToolStore.getState().getTool(unit.equippedToolId);
    const def = tool ? TOOL_DEFINITIONS[tool.definitionId] : null;
    const toolName = def?.name ?? '도구';
    useUnitStore.getState().updateUnit(unitId, { equippedToolId: null });
    useUIStore.getState().pushNotification(`${unit.name}의 ${toolName} 파손!`);
    return false;
  }
  return true;
}

/** Get tool attack bonus for a unit. */
export function getToolAtkBonus(unitId: string): number {
  const unit = useUnitStore.getState().units.get(unitId);
  if (!unit?.equippedToolId) return 0;

  const tool = useToolStore.getState().getTool(unit.equippedToolId);
  if (!tool) return 0;

  const def = TOOL_DEFINITIONS[tool.definitionId];
  if (!def) return 0;

  // Parse dark effect for atk bonus: e.g. "atk_bonus_3" -> 3
  const match = def.darkEffect.match(/atk_bonus_(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

/** Get gather speed multiplier from tool. */
export function getToolGatherMultiplier(unitId: string): number {
  const unit = useUnitStore.getState().units.get(unitId);
  if (!unit?.equippedToolId) return 1;

  const tool = useToolStore.getState().getTool(unit.equippedToolId);
  if (!tool) return 1;

  const def = TOOL_DEFINITIONS[tool.definitionId];
  if (!def) return 1;

  // Parse light effect: e.g. "gather_speed_1.3" -> 1.3
  const match = def.lightEffect.match(/(?:gather|mining)_speed_([\d.]+)/);
  return match ? parseFloat(match[1]) : 1;
}
