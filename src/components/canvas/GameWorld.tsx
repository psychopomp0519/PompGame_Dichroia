import { useEffect, useRef } from 'react';
import { Container } from 'pixi.js';
import { useGameCanvasStore } from '../../stores/useGameCanvasStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useUIStore } from '../../stores/useUIStore';
import { useResourceNodeStore } from '../../stores/useResourceNodeStore';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useCamera } from '../../hooks/useCamera';
import { useUnitSync } from '../../hooks/useUnitSync';
import { useResourceNodeSync } from '../../hooks/useResourceNodeSync';
import { TileMap } from '../../game/world/tilemap';
import { ResourceNodeRenderer } from '../../game/world/resourceNodes';
import { UnitRenderer } from './UnitRenderer';
import { generateMap } from '../../game/world/mapGenerator';
import { INITIAL_MAP_SIZE } from '../../constants/balance';
import { TILE_SIZE } from '../../constants/tiles';
import { generateId } from '../../utils/id';
import { UnitGrade, Personality, UnitState } from '../../types/unit';
import { randomInt } from '../../utils/math';

export function GameWorld() {
  const tileMapRef = useRef<TileMap | null>(null);
  const unitRendererRef = useRef<UnitRenderer | null>(null);
  const resourceRendererRef = useRef<ResourceNodeRenderer | null>(null);

  useGameLoop();
  useCamera();
  useUnitSync(unitRendererRef);
  useResourceNodeSync(resourceRendererRef);

  useEffect(() => {
    const checkApp = setInterval(() => {
      const { app } = useGameCanvasStore.getState();
      if (!app?.stage) return;

      clearInterval(checkApp);

      const worldContainer = new Container();
      worldContainer.label = 'world';
      app.stage.addChild(worldContainer);
      useGameCanvasStore.getState().setWorldContainer(worldContainer);

      // TileMap
      const tileMap = new TileMap(INITIAL_MAP_SIZE, INITIAL_MAP_SIZE);
      worldContainer.addChild(tileMap.container);
      tileMapRef.current = tileMap;

      // Resource nodes
      const resourceRenderer = new ResourceNodeRenderer();
      worldContainer.addChild(resourceRenderer.container);
      resourceRendererRef.current = resourceRenderer;

      const mapResult = generateMap({ mapSize: INITIAL_MAP_SIZE });
      for (const node of mapResult.resourceNodes) {
        resourceRenderer.addNode(node);
      }
      useResourceNodeStore.getState().setNodes(mapResult.resourceNodes);

      // Unit renderer
      const unitRenderer = new UnitRenderer();
      worldContainer.addChild(unitRenderer.container);
      unitRendererRef.current = unitRenderer;

      // Spawn initial test unit at map center
      const center = Math.floor(INITIAL_MAP_SIZE / 2);
      const startUnit = {
        id: generateId('unit'),
        name: '첫째',
        rgb: { r: randomInt(50, 200), g: randomInt(50, 200), b: randomInt(50, 200) },
        grade: UnitGrade.GENERAL,
        level: 1,
        personality: Personality.LIGHT,
        state: UnitState.IDLE,
        position: {
          x: center * TILE_SIZE + TILE_SIZE / 2,
          y: center * TILE_SIZE + TILE_SIZE / 2,
        },
        targetPosition: null,
        assignedBuildingId: null,
        equippedToolId: null,
        targetNodeId: null,
        gatherProgress: 0,
        satiety: 100,
        maxSatiety: 100,
        hp: 100,
        maxHp: 100,
        description: '마을의 첫 번째 주민',
      };

      useUnitStore.getState().addUnit(startUnit);
      unitRenderer.addUnit(startUnit);

      // Center camera on map
      const mapPixelSize = INITIAL_MAP_SIZE * TILE_SIZE;
      const centerX = (app.canvas.width - mapPixelSize) / 2;
      const centerY = (app.canvas.height - mapPixelSize) / 2;
      worldContainer.x = centerX;
      worldContainer.y = centerY;
      useGameCanvasStore.getState().setCamera({ x: centerX, y: centerY });

      // Click-to-move / click-to-gather interaction
      worldContainer.eventMode = 'static';
      worldContainer.hitArea = { contains: () => true };

      worldContainer.on('pointerdown', (event) => {
        const { selectedUnitId } = useUIStore.getState();
        if (!selectedUnitId) return;

        const local = worldContainer.toLocal(event.global);
        const targetX = local.x;
        const targetY = local.y;

        // Bounds check
        if (targetX < 0 || targetY < 0 ||
            targetX >= INITIAL_MAP_SIZE * TILE_SIZE ||
            targetY >= INITIAL_MAP_SIZE * TILE_SIZE) return;

        useUnitStore.getState().updateUnit(selectedUnitId, {
          targetPosition: { x: targetX, y: targetY },
          targetNodeId: null,
          gatherProgress: 0,
          state: UnitState.MOVING,
        });
      });

      // Click on resource node to gather
      resourceRenderer.container.eventMode = 'static';
      resourceRenderer.container.on('pointerdown', (event) => {
        event.stopPropagation();
        const { selectedUnitId } = useUIStore.getState();
        if (!selectedUnitId) return;

        const target = event.target as Container;
        let current: Container | null = target;
        while (current && current !== resourceRenderer.container) {
          const nodeId = current.label;
          if (nodeId && nodeId.startsWith('rn_')) {
            const node = useResourceNodeStore.getState().getNode(nodeId);
            if (node && node.currentCapacity > 0) {
              useUnitStore.getState().updateUnit(selectedUnitId, {
                targetPosition: { x: node.position.x, y: node.position.y },
                targetNodeId: nodeId,
                gatherProgress: 0,
                state: UnitState.MOVING,
              });
            }
            return;
          }
          current = current.parent as Container;
        }
      });

      // Click on unit to select
      unitRenderer.container.eventMode = 'static';
      unitRenderer.container.on('pointerdown', (event) => {
        event.stopPropagation();
        const target = event.target as Container;
        let current: Container | null = target;
        while (current && current !== unitRenderer.container) {
          const unitId = current.label;
          if (unitId && unitId.startsWith('unit_')) {
            useUIStore.getState().selectUnit(unitId);
            return;
          }
          current = current.parent as Container;
        }
      });
    }, 50);

    return () => {
      clearInterval(checkApp);
      if (tileMapRef.current) {
        tileMapRef.current.destroy();
        tileMapRef.current = null;
      }
      if (unitRendererRef.current) {
        unitRendererRef.current.destroy();
        unitRendererRef.current = null;
      }
      if (resourceRendererRef.current) {
        resourceRendererRef.current.destroy();
        resourceRendererRef.current = null;
      }
      const { worldContainer } = useGameCanvasStore.getState();
      if (worldContainer) {
        worldContainer.destroy({ children: true });
        useGameCanvasStore.getState().setWorldContainer(null);
      }
    };
  }, []);

  return null;
}
