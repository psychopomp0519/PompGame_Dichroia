import { create } from 'zustand';
import type { ResourceNodeInstance } from '../types/resource';

interface ResourceNodeStore {
  nodes: Map<string, ResourceNodeInstance>;

  setNodes: (nodes: ResourceNodeInstance[]) => void;
  getNode: (id: string) => ResourceNodeInstance | undefined;
  updateNode: (id: string, partial: Partial<ResourceNodeInstance>) => void;
  harvestNode: (id: string) => boolean;
}

export const useResourceNodeStore = create<ResourceNodeStore>((set, get) => ({
  nodes: new Map(),

  setNodes: (nodes) => {
    const map = new Map<string, ResourceNodeInstance>();
    for (const node of nodes) {
      map.set(node.id, node);
    }
    set({ nodes: map });
  },

  getNode: (id) => get().nodes.get(id),

  updateNode: (id, partial) =>
    set((state) => {
      const node = state.nodes.get(id);
      if (!node) return state;
      const next = new Map(state.nodes);
      next.set(id, { ...node, ...partial });
      return { nodes: next };
    }),

  harvestNode: (id) => {
    const node = get().nodes.get(id);
    if (!node || node.currentCapacity <= 0) return false;
    get().updateNode(id, {
      currentCapacity: node.currentCapacity - 1,
    });
    return true;
  },
}));
