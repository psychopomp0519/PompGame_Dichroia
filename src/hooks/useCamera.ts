import { useEffect, useRef } from 'react';
import { useGameCanvasStore } from '../stores/useGameCanvasStore';
import { clamp } from '../utils/math';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;

export function useCamera() {
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const { app } = useGameCanvasStore.getState();
    if (!app?.canvas) return;

    const canvas = app.canvas as HTMLCanvasElement;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const store = useGameCanvasStore.getState();
      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
      const newZoom = clamp(store.camera.zoom + delta, MIN_ZOOM, MAX_ZOOM);
      store.setCamera({ zoom: newZoom });

      if (store.worldContainer) {
        store.worldContainer.scale.set(newZoom);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        isDragging.current = true;
        lastPos.current = { x: e.clientX, y: e.clientY };
        canvas.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const store = useGameCanvasStore.getState();
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      lastPos.current = { x: e.clientX, y: e.clientY };

      const newX = store.camera.x + dx;
      const newY = store.camera.y + dy;
      store.setCamera({ x: newX, y: newY });

      if (store.worldContainer) {
        store.worldContainer.x = newX;
        store.worldContainer.y = newY;
      }
    };

    const onPointerUp = () => {
      isDragging.current = false;
      canvas.style.cursor = 'default';
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);
}
