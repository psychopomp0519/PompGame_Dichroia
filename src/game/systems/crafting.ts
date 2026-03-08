import { useResourceStore } from '../../stores/useResourceStore';
import { useToolStore } from '../../stores/useToolStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useUIStore } from '../../stores/useUIStore';
import { TOOL_DEFINITIONS } from '../../constants/tools';
import { generateId } from '../../utils/id';

export function craftTool(definitionId: string): boolean {
  const def = TOOL_DEFINITIONS[definitionId];
  if (!def) return false;

  const consumed = useResourceStore.getState().consumeResources(def.recipe);
  if (!consumed) return false;

  const tool = {
    id: generateId('tool'),
    definitionId,
    durability: def.maxDurability,
    maxDurability: def.maxDurability,
  };

  useToolStore.getState().addTool(tool);
  useUIStore.getState().pushNotification(`${def.name} 제작 완료!`);
  return true;
}

export function equipTool(unitId: string, toolId: string): void {
  const unit = useUnitStore.getState().units.get(unitId);
  if (!unit) return;
  useUnitStore.getState().updateUnit(unitId, { equippedToolId: toolId });
}

export function unequipTool(unitId: string): void {
  const unit = useUnitStore.getState().units.get(unitId);
  if (!unit || !unit.equippedToolId) return;
  useUnitStore.getState().updateUnit(unitId, { equippedToolId: null });
}
