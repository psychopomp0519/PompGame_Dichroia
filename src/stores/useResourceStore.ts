import { create } from 'zustand';
import { ResourceType } from '../types/resource';
import { BASE_RESOURCE_CAP } from '../constants/balance';

type ResourceCounts = Record<ResourceType, number>;

interface ResourceStore {
  resources: ResourceCounts;
  storageBonusCapacity: number;

  addResource: (type: ResourceType, amount: number) => void;
  removeResource: (type: ResourceType, amount: number) => boolean;
  hasResources: (requirements: { resource: ResourceType; amount: number }[]) => boolean;
  consumeResources: (requirements: { resource: ResourceType; amount: number }[]) => boolean;
  getCapacity: () => number;
  addStorageCapacity: (amount: number) => void;
}

const initialResources: ResourceCounts = Object.values(ResourceType).reduce(
  (acc, type) => ({ ...acc, [type]: 0 }),
  {} as ResourceCounts,
);

export const useResourceStore = create<ResourceStore>((set, get) => ({
  resources: { ...initialResources },
  storageBonusCapacity: 0,

  addResource: (type, amount) =>
    set((state) => {
      const cap = get().getCapacity();
      const current = state.resources[type];
      const newAmount = Math.min(current + amount, cap);
      return {
        resources: { ...state.resources, [type]: newAmount },
      };
    }),

  removeResource: (type, amount) => {
    const state = get();
    if (state.resources[type] < amount) return false;
    set({
      resources: { ...state.resources, [type]: state.resources[type] - amount },
    });
    return true;
  },

  hasResources: (requirements) => {
    const { resources } = get();
    return requirements.every((req) => resources[req.resource] >= req.amount);
  },

  consumeResources: (requirements) => {
    const state = get();
    if (!state.hasResources(requirements)) return false;
    const updated = { ...state.resources };
    for (const req of requirements) {
      updated[req.resource] -= req.amount;
    }
    set({ resources: updated });
    return true;
  },

  getCapacity: () => BASE_RESOURCE_CAP + get().storageBonusCapacity,

  addStorageCapacity: (amount) =>
    set((state) => ({ storageBonusCapacity: state.storageBonusCapacity + amount })),
}));
