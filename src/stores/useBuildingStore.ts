import { create } from 'zustand';
import { type BuildingInstance } from '../types/building';

interface BuildingStore {
  buildings: Map<string, BuildingInstance>;

  addBuilding: (building: BuildingInstance) => void;
  removeBuilding: (id: string) => void;
  updateBuilding: (id: string, partial: Partial<BuildingInstance>) => void;
  getBuilding: (id: string) => BuildingInstance | undefined;
  getAllBuildings: () => BuildingInstance[];
  assignWorker: (buildingId: string, unitId: string) => void;
  removeWorker: (buildingId: string, unitId: string) => void;
}

export const useBuildingStore = create<BuildingStore>((set, get) => ({
  buildings: new Map(),

  addBuilding: (building) =>
    set((state) => {
      const next = new Map(state.buildings);
      next.set(building.id, building);
      return { buildings: next };
    }),

  removeBuilding: (id) =>
    set((state) => {
      const next = new Map(state.buildings);
      next.delete(id);
      return { buildings: next };
    }),

  updateBuilding: (id, partial) =>
    set((state) => {
      const building = state.buildings.get(id);
      if (!building) return state;
      const next = new Map(state.buildings);
      next.set(id, { ...building, ...partial });
      return { buildings: next };
    }),

  getBuilding: (id) => get().buildings.get(id),

  getAllBuildings: () => Array.from(get().buildings.values()),

  assignWorker: (buildingId, unitId) =>
    set((state) => {
      const building = state.buildings.get(buildingId);
      if (!building) return state;
      if (building.assignedWorkerIds.includes(unitId)) return state;
      const next = new Map(state.buildings);
      next.set(buildingId, {
        ...building,
        assignedWorkerIds: [...building.assignedWorkerIds, unitId],
      });
      return { buildings: next };
    }),

  removeWorker: (buildingId, unitId) =>
    set((state) => {
      const building = state.buildings.get(buildingId);
      if (!building) return state;
      const next = new Map(state.buildings);
      next.set(buildingId, {
        ...building,
        assignedWorkerIds: building.assignedWorkerIds.filter((id) => id !== unitId),
      });
      return { buildings: next };
    }),
}));
