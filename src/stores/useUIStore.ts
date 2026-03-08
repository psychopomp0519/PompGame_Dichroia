import { create } from 'zustand';

export interface Notification {
  id: string;
  message: string;
  timestamp: number;
}

interface UIStore {
  selectedUnitId: string | null;
  selectedBuildingId: string | null;
  inspectorOpen: boolean;
  buildMenuOpen: boolean;
  recruitmentPanelOpen: boolean;
  settingsOpen: boolean;
  notifications: Notification[];
  placingBuildingId: string | null;
  volume: number;

  selectUnit: (id: string | null) => void;
  selectBuilding: (id: string | null) => void;
  clearSelection: () => void;
  toggleBuildMenu: () => void;
  closeBuildMenu: () => void;
  toggleRecruitmentPanel: () => void;
  closeRecruitmentPanel: () => void;
  toggleSettings: () => void;
  closeSettings: () => void;
  setVolume: (v: number) => void;
  pushNotification: (message: string) => void;
  dismissNotification: (id: string) => void;
  startPlacing: (definitionId: string) => void;
  cancelPlacing: () => void;
}

let notifCounter = 0;

export const useUIStore = create<UIStore>((set) => ({
  selectedUnitId: null,
  selectedBuildingId: null,
  inspectorOpen: false,
  buildMenuOpen: false,
  recruitmentPanelOpen: false,
  settingsOpen: false,
  notifications: [],
  placingBuildingId: null,
  volume: 80,

  selectUnit: (id) =>
    set({
      selectedUnitId: id,
      selectedBuildingId: null,
      inspectorOpen: id !== null,
    }),

  selectBuilding: (id) =>
    set({
      selectedBuildingId: id,
      selectedUnitId: null,
      inspectorOpen: id !== null,
    }),

  clearSelection: () =>
    set({
      selectedUnitId: null,
      selectedBuildingId: null,
      inspectorOpen: false,
    }),

  toggleBuildMenu: () => set((state) => ({ buildMenuOpen: !state.buildMenuOpen })),
  closeBuildMenu: () => set({ buildMenuOpen: false }),
  toggleRecruitmentPanel: () =>
    set((state) => ({ recruitmentPanelOpen: !state.recruitmentPanelOpen })),
  closeRecruitmentPanel: () => set({ recruitmentPanelOpen: false }),
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
  closeSettings: () => set({ settingsOpen: false }),
  setVolume: (v) => set({ volume: Math.max(0, Math.min(100, v)) }),

  pushNotification: (message) =>
    set((state) => {
      notifCounter++;
      const notif: Notification = {
        id: `notif_${notifCounter}`,
        message,
        timestamp: Date.now(),
      };
      return { notifications: [...state.notifications.slice(-9), notif] };
    }),

  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  startPlacing: (definitionId) =>
    set({
      placingBuildingId: definitionId,
      buildMenuOpen: false,
      selectedUnitId: null,
      selectedBuildingId: null,
      inspectorOpen: false,
    }),

  cancelPlacing: () => set({ placingBuildingId: null }),
}));
