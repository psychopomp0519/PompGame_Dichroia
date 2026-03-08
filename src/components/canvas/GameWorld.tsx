import { useEffect, useRef } from 'react';
import { Container, Graphics } from 'pixi.js';
import { useGameCanvasStore } from '../../stores/useGameCanvasStore';
import { useGameStore } from '../../stores/useGameStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useUIStore } from '../../stores/useUIStore';
import { useResourceNodeStore } from '../../stores/useResourceNodeStore';
import { useBuildingStore } from '../../stores/useBuildingStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useCamera } from '../../hooks/useCamera';
import { useUnitSync } from '../../hooks/useUnitSync';
import { useResourceNodeSync } from '../../hooks/useResourceNodeSync';
import { useBuildingSync } from '../../hooks/useBuildingSync';
import { useEnemySync } from '../../hooks/useEnemySync';
import { TileMap } from '../../game/world/tilemap';
import { ResourceNodeRenderer } from '../../game/world/resourceNodes';
import { BuildingRenderer, BuildingGhost } from '../../game/world/buildingRenderer';
import { EnemyRenderer } from '../../game/world/enemyRenderer';
import { UnitRenderer } from './UnitRenderer';
import { generateMap } from '../../game/world/mapGenerator';
import { BUILDING_DEFINITIONS } from '../../constants/buildings';
import { INITIAL_MAP_SIZE } from '../../constants/balance';
import { TILE_SIZE } from '../../constants/tiles';
import { generateId } from '../../utils/id';
import { UnitGrade, Personality, UnitState } from '../../types/unit';
import { TimeOfDay } from '../../types/game';
import { useTutorialStore } from '../../stores/useTutorialStore';

interface GameWorldProps {
  isNewGame: boolean;
}

export function GameWorld({ isNewGame }: GameWorldProps) {
  const tileMapRef = useRef<TileMap | null>(null);
  const unitRendererRef = useRef<UnitRenderer | null>(null);
  const resourceRendererRef = useRef<ResourceNodeRenderer | null>(null);
  const buildingRendererRef = useRef<BuildingRenderer | null>(null);
  const buildingGhostRef = useRef<BuildingGhost | null>(null);
  const enemyRendererRef = useRef<EnemyRenderer | null>(null);
  const nightOverlayRef = useRef<Graphics | null>(null);

  useGameLoop();
  useCamera();
  useUnitSync(unitRendererRef);
  useResourceNodeSync(resourceRendererRef);
  useBuildingSync(buildingRendererRef);
  useEnemySync(enemyRendererRef);

  // ESC to cancel placement
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const { placingBuildingId } = useUIStore.getState();
        if (placingBuildingId) {
          useUIStore.getState().cancelPlacing();
          if (buildingGhostRef.current) buildingGhostRef.current.hide();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let unsubNight: (() => void) | null = null;
    let unsubBuildings: (() => void) | null = null;

    const checkApp = setInterval(() => {
      const { app } = useGameCanvasStore.getState();
      if (!app?.stage) return;

      clearInterval(checkApp);

      const worldContainer = new Container();
      worldContainer.label = 'world';
      app.stage.addChild(worldContainer);
      useGameCanvasStore.getState().setWorldContainer(worldContainer);

      const ticker = app.ticker;

      // TileMap
      const tileMap = new TileMap(INITIAL_MAP_SIZE, INITIAL_MAP_SIZE);
      tileMap.setTicker(ticker);
      worldContainer.addChild(tileMap.container);
      tileMapRef.current = tileMap;

      // Helper: check if building can be placed at tile position
      const canPlaceBuilding = (tileX: number, tileY: number, w: number, h: number): boolean => {
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const tile = tileMap.getTile(tileX + dx, tileY + dy);
            if (!tile || !tile.buildable || !tile.walkable) return false;
          }
        }
        return true;
      };

      // Resource nodes
      const resourceRenderer = new ResourceNodeRenderer();
      resourceRenderer.setTicker(ticker);
      worldContainer.addChild(resourceRenderer.container);
      resourceRendererRef.current = resourceRenderer;

      // Building renderer
      const buildingRenderer = new BuildingRenderer();
      buildingRenderer.setTicker(ticker);
      worldContainer.addChild(buildingRenderer.container);
      buildingRendererRef.current = buildingRenderer;

      // Unit renderer
      const unitRenderer = new UnitRenderer();
      unitRenderer.setTicker(ticker);
      worldContainer.addChild(unitRenderer.container);
      unitRendererRef.current = unitRenderer;

      // Enemy renderer
      const enemyRenderer = new EnemyRenderer();
      enemyRenderer.setTicker(ticker);
      worldContainer.addChild(enemyRenderer.container);
      enemyRendererRef.current = enemyRenderer;

      // Night overlay
      const mapPixelSizeForOverlay = INITIAL_MAP_SIZE * TILE_SIZE;
      const nightOverlay = new Graphics();
      nightOverlay.label = 'night-overlay';
      nightOverlay.rect(0, 0, mapPixelSizeForOverlay, mapPixelSizeForOverlay);
      nightOverlay.fill({ color: 0x000033 });
      nightOverlay.alpha = 0;
      nightOverlay.eventMode = 'none';
      worldContainer.addChild(nightOverlay);
      nightOverlayRef.current = nightOverlay;

      // Building ghost (placement preview) - on top
      const buildingGhost = new BuildingGhost();
      buildingGhost.setTicker(ticker);
      worldContainer.addChild(buildingGhost.container);
      buildingGhostRef.current = buildingGhost;

      if (isNewGame) {
        // ── Fresh game: generate map and spawn initial unit ──

        const mapResult = generateMap({ mapSize: INITIAL_MAP_SIZE });
        for (const node of mapResult.resourceNodes) {
          resourceRenderer.addNode(node);
        }
        useResourceNodeStore.getState().setNodes(mapResult.resourceNodes);

        // Spawn 가온 (tutorial character) at map center
        const center = Math.floor(INITIAL_MAP_SIZE / 2);
        const startUnit = {
          id: generateId('unit'),
          name: '가온',
          rgb: { r: 210, g: 160, b: 180 },
          grade: UnitGrade.GENESIS,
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
          description: '마을의 시작을 이끄는 창세 등급 유닛',
        };

        useUnitStore.getState().addUnit(startUnit);
        unitRenderer.addUnit(startUnit);
        useTutorialStore.getState().setGaonId(startUnit.id);

        // Initialize population
        useGameStore.getState().setPopulation(1);
        useGameStore.getState().addPopulationCapacity(1); // Gaon counts as 1 max pop
      } else {
        // ── Loaded game: populate renderers from deserialized store state ──

        // Resource nodes already in store from deserialize
        const existingNodes = Array.from(useResourceNodeStore.getState().nodes.values());
        for (const node of existingNodes) {
          resourceRenderer.addNode(node);
        }

        // Units already in store from deserialize
        const existingUnits = Array.from(useUnitStore.getState().units.values());
        for (const unit of existingUnits) {
          unitRenderer.addUnit(unit);
        }

        // Buildings already in store from deserialize - sync hooks will handle rendering
        // but we need to mark tiles as non-buildable for existing buildings
        const existingBuildings = Array.from(useBuildingStore.getState().buildings.values());
        for (const building of existingBuildings) {
          const bDef = BUILDING_DEFINITIONS[building.definitionId];
          if (!bDef) continue;
          const bTileX = Math.floor(building.position.x / TILE_SIZE);
          const bTileY = Math.floor(building.position.y / TILE_SIZE);
          for (let dy = 0; dy < bDef.size.height; dy++) {
            for (let dx = 0; dx < bDef.size.width; dx++) {
              const t = tileMap.getTile(bTileX + dx, bTileY + dy);
              if (t) t.buildable = false;
            }
          }
        }

        // Apply night overlay for current time of day
        const { timeOfDay: currentTimeOfDay } = useGameStore.getState();
        switch (currentTimeOfDay) {
          case TimeOfDay.DAY:
            nightOverlay.alpha = 0;
            break;
          case TimeOfDay.DUSK:
            nightOverlay.alpha = 0.2;
            break;
          case TimeOfDay.NIGHT:
            nightOverlay.alpha = 0.4;
            break;
        }
      }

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

      // Ghost preview on mouse move
      worldContainer.on('pointermove', (event) => {
        const ghost = buildingGhostRef.current;
        if (!ghost) return;
        const { placingBuildingId } = useUIStore.getState();
        if (!placingBuildingId) {
          ghost.hide();
          return;
        }

        const def = BUILDING_DEFINITIONS[placingBuildingId];
        if (!def) return;

        const local = worldContainer.toLocal(event.global);
        const tileX = Math.floor(local.x / TILE_SIZE);
        const tileY = Math.floor(local.y / TILE_SIZE);
        const snapX = tileX * TILE_SIZE;
        const snapY = tileY * TILE_SIZE;

        const canPlace = canPlaceBuilding(tileX, tileY, def.size.width, def.size.height);
        if (canPlace) {
          ghost.show(placingBuildingId);
        } else {
          ghost.showInvalid(placingBuildingId);
        }
        ghost.moveTo(snapX, snapY);
      });

      worldContainer.on('pointerdown', (event) => {
        const { placingBuildingId } = useUIStore.getState();

        // Building placement mode
        if (placingBuildingId) {
          const def = BUILDING_DEFINITIONS[placingBuildingId];
          if (!def) return;

          const local = worldContainer.toLocal(event.global);
          const tileX = Math.floor(local.x / TILE_SIZE);
          const tileY = Math.floor(local.y / TILE_SIZE);

          if (!canPlaceBuilding(tileX, tileY, def.size.width, def.size.height)) return;

          // Consume resources
          const consumed = useResourceStore.getState().consumeResources(def.recipe);
          if (!consumed) return;

          // Create building instance
          const building = {
            id: generateId('bld'),
            definitionId: placingBuildingId,
            position: { x: tileX * TILE_SIZE, y: tileY * TILE_SIZE },
            assignedWorkerIds: [],
            isActive: true,
            progress: 0,
          };

          useBuildingStore.getState().addBuilding(building);
          // Tile marking + population bonus handled by building subscription

          // Apply storage bonus
          if (def.storageBonus > 0) {
            useResourceStore.getState().addStorageCapacity(def.storageBonus);
          }

          useUIStore.getState().cancelPlacing();
          useUIStore.getState().pushNotification(`${def.name} built!`);
          if (buildingGhostRef.current) buildingGhostRef.current.hide();
          return;
        }

        // Normal click-to-move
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

      // Mark tiles as occupied when buildings are added externally (e.g. tutorial)
      unsubBuildings = useBuildingStore.subscribe((state, prev) => {
        for (const [id, building] of state.buildings) {
          if (!prev.buildings.has(id)) {
            const bDef = BUILDING_DEFINITIONS[building.definitionId];
            if (!bDef) continue;
            const bTileX = Math.floor(building.position.x / TILE_SIZE);
            const bTileY = Math.floor(building.position.y / TILE_SIZE);
            for (let dy = 0; dy < bDef.size.height; dy++) {
              for (let dx = 0; dx < bDef.size.width; dx++) {
                const t = tileMap.getTile(bTileX + dx, bTileY + dy);
                if (t) t.buildable = false;
              }
            }
            // Apply population bonus
            if (bDef.populationBonus > 0) {
              useGameStore.getState().addPopulationCapacity(bDef.populationBonus);
            }
          }
        }
      });

      // Click on building to select/inspect
      buildingRenderer.container.eventMode = 'static';
      buildingRenderer.container.on('pointerdown', (event) => {
        event.stopPropagation();
        const target = event.target as Container;
        let current: Container | null = target;
        while (current && current !== buildingRenderer.container) {
          const bldId = current.label;
          if (bldId && bldId.startsWith('bld_')) {
            useUIStore.getState().selectBuilding(bldId);
            return;
          }
          current = current.parent as Container;
        }
      });

      // Night overlay update subscription
      unsubNight = useGameStore.subscribe((state) => {
        const overlay = nightOverlayRef.current;
        if (!overlay) return;

        switch (state.timeOfDay) {
          case TimeOfDay.DAY:
            overlay.alpha = 0;
            break;
          case TimeOfDay.DUSK:
            overlay.alpha = 0.2;
            break;
          case TimeOfDay.NIGHT:
            overlay.alpha = 0.4;
            break;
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
      if (unsubNight) unsubNight();
      if (unsubBuildings) unsubBuildings();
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
      if (buildingRendererRef.current) {
        buildingRendererRef.current.destroy();
        buildingRendererRef.current = null;
      }
      if (buildingGhostRef.current) {
        buildingGhostRef.current.destroy();
        buildingGhostRef.current = null;
      }
      if (enemyRendererRef.current) {
        enemyRendererRef.current.destroy();
        enemyRendererRef.current = null;
      }
      if (nightOverlayRef.current) {
        nightOverlayRef.current.destroy();
        nightOverlayRef.current = null;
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
