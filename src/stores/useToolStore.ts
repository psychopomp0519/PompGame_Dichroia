import { create } from 'zustand';
import type { ToolInstance } from '../types/tool';

interface ToolStore {
  tools: Map<string, ToolInstance>;
  addTool: (tool: ToolInstance) => void;
  removeTool: (id: string) => void;
  updateTool: (id: string, updates: Partial<ToolInstance>) => void;
  getTool: (id: string) => ToolInstance | undefined;
  decrementDurability: (id: string) => boolean; // returns false if tool breaks
  clearAll: () => void;
}

export const useToolStore = create<ToolStore>((set, get) => ({
  tools: new Map(),

  addTool: (tool) =>
    set((state) => {
      const next = new Map(state.tools);
      next.set(tool.id, tool);
      return { tools: next };
    }),

  removeTool: (id) =>
    set((state) => {
      const next = new Map(state.tools);
      next.delete(id);
      return { tools: next };
    }),

  updateTool: (id, updates) =>
    set((state) => {
      const tool = state.tools.get(id);
      if (!tool) return state;
      const next = new Map(state.tools);
      next.set(id, { ...tool, ...updates });
      return { tools: next };
    }),

  getTool: (id) => get().tools.get(id),

  decrementDurability: (id) => {
    const tool = get().tools.get(id);
    if (!tool) return false;
    const newDurability = tool.durability - 1;
    if (newDurability <= 0) {
      get().removeTool(id);
      return false;
    }
    get().updateTool(id, { durability: newDurability });
    return true;
  },

  clearAll: () => set({ tools: new Map() }),
}));
