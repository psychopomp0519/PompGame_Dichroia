import { create } from 'zustand';
import type { Application, Container } from 'pixi.js';

interface GameCanvasStore {
  app: Application | null;
  worldContainer: Container | null;
  camera: { x: number; y: number; zoom: number };

  setApp: (app: Application | null) => void;
  setWorldContainer: (container: Container | null) => void;
  setCamera: (camera: Partial<{ x: number; y: number; zoom: number }>) => void;
}

export const useGameCanvasStore = create<GameCanvasStore>((set) => ({
  app: null,
  worldContainer: null,
  camera: { x: 0, y: 0, zoom: 1 },

  setApp: (app) => set({ app }),
  setWorldContainer: (container) => set({ worldContainer: container }),
  setCamera: (partial) =>
    set((state) => ({
      camera: { ...state.camera, ...partial },
    })),
}));
