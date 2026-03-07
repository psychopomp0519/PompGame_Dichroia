import { useEffect, useRef } from 'react';
import { Application } from 'pixi.js';
import { useGameCanvasStore } from '../../stores/useGameCanvasStore';

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const app = new Application();

    const init = async () => {
      await app.init({
        resizeTo: containerRef.current!,
        backgroundColor: 0x2d5a1e,
        antialias: false,
        resolution: 1,
      });

      containerRef.current!.appendChild(app.canvas as HTMLCanvasElement);
      appRef.current = app;
      useGameCanvasStore.getState().setApp(app);
    };

    init();

    return () => {
      useGameCanvasStore.getState().setApp(null);
      app.destroy(true, { children: true });
      appRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex-1 w-full h-full"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
