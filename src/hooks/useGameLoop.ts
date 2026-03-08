import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/useGameStore';
import { useUnitStore } from '../stores/useUnitStore';
import { useResourceNodeStore } from '../stores/useResourceNodeStore';
import { useResourceStore } from '../stores/useResourceStore';
import { useBuildingStore } from '../stores/useBuildingStore';
import { useUIStore } from '../stores/useUIStore';
import { useEnemyStore } from '../stores/useEnemyStore';
import { useRecruitmentStore } from '../stores/useRecruitmentStore';
import { updateUnitMovement } from '../game/ai/movement';
import { updateGathering } from '../game/ai/gathering';
import { updateEnemyMovement } from '../game/ai/enemyMovement';
import { processHunger } from '../game/systems/hunger';
import { processCooking } from '../game/systems/cooking';
import { shouldSpawnEnemy, createEnemy } from '../game/systems/enemySpawner';
import { processCombat } from '../game/systems/combat';
import { processHealing } from '../game/systems/healing';
import { processResourceRegen } from '../game/systems/resourceRegen';
import { processRevival } from '../game/systems/revival';
import { processTraining } from '../game/systems/training';
import { processProduction } from '../game/systems/production';
import { TimeOfDay } from '../types/game';
import { UnitState } from '../types/unit';
import { ResourceType } from '../types/resource';
import { INITIAL_MAP_SIZE } from '../constants/balance';

export function useGameLoop() {
  const lastTimeRef = useRef(0);
  const rafRef = useRef(0);
  const hungerTimersRef = useRef(new Map<string, number>());
  const hungerWarnedRef = useRef(new Set<string>());
  const combatTimersRef = useRef<Map<string, number>>(new Map());
  const lastSpawnTimeRef = useRef(0);
  const prevTimeOfDayRef = useRef<TimeOfDay>(TimeOfDay.DAY);

  useEffect(() => {
    const loop = (time: number) => {
      const { isPaused, advanceTick } = useGameStore.getState();

      if (lastTimeRef.current === 0) {
        lastTimeRef.current = time;
      }

      const delta = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      if (!isPaused && delta < 0.1) {
        advanceTick(delta);

        const { units, updateUnit } = useUnitStore.getState();
        const { getNode, harvestNode } = useResourceNodeStore.getState();
        const { addResource, removeResource } = useResourceStore.getState();
        const { buildings, updateBuilding } = useBuildingStore.getState();
        const { pushNotification } = useUIStore.getState();

        // --- Hunger system ---
        const hungerUpdates = processHunger(units, delta, hungerTimersRef.current);
        for (const update of hungerUpdates) {
          const partial: Partial<{ satiety: number; state: UnitState }> = {
            satiety: update.satiety,
          };
          if (update.state !== undefined) {
            partial.state = update.state;
          }
          updateUnit(update.unitId, partial);

          // Low satiety warning (once per unit until they eat above 20)
          if (update.satiety <= 20 && update.satiety > 0) {
            if (!hungerWarnedRef.current.has(update.unitId)) {
              const unit = units.get(update.unitId);
              const name = unit?.name ?? update.unitId;
              pushNotification(`${name} is hungry! (Satiety: ${update.satiety})`);
              hungerWarnedRef.current.add(update.unitId);
            }
          } else if (update.satiety <= 0) {
            if (!hungerWarnedRef.current.has(update.unitId)) {
              const unit = units.get(update.unitId);
              const name = unit?.name ?? update.unitId;
              pushNotification(`${name} is starving and stopped working!`);
              hungerWarnedRef.current.add(update.unitId);
            }
          } else if (update.satiety > 20) {
            // Clear warning flag when satiety recovers above 20
            hungerWarnedRef.current.delete(update.unitId);
          }
        }

        // --- Healing system ---
        processHealing(delta);

        // --- Cooking system ---
        const hasResource = (type: ResourceType) =>
          useResourceStore.getState().resources[type] > 0;
        const cookingUpdates = processCooking(
          units,
          buildings,
          delta,
          hasResource,
          removeResource,
          addResource,
        );
        for (const update of cookingUpdates) {
          updateBuilding(update.buildingId, { progress: update.progress });
          if (update.produced) {
            pushNotification('Cooked fruit produced!');
          }
        }

        // --- Enemy & Combat systems ---
        const gameState = useGameStore.getState();
        const { enemies, addEnemy, updateEnemy, removeEnemy, clearAllEnemies } = useEnemyStore.getState();

        // Clear enemies at dawn (transition from NIGHT to DAY)
        if (prevTimeOfDayRef.current === TimeOfDay.NIGHT && gameState.timeOfDay === TimeOfDay.DAY) {
          clearAllEnemies();
          combatTimersRef.current.clear();
          lastSpawnTimeRef.current = 0;
        }
        prevTimeOfDayRef.current = gameState.timeOfDay;

        // Enemy spawning during NIGHT
        if (gameState.timeOfDay === TimeOfDay.NIGHT) {
          if (shouldSpawnEnemy(
            gameState.timeOfDay,
            gameState.dayTimer,
            gameState.dayCount,
            enemies.size,
            lastSpawnTimeRef.current,
          )) {
            const enemy = createEnemy(INITIAL_MAP_SIZE);
            addEnemy(enemy);
            lastSpawnTimeRef.current = gameState.dayTimer;
          }
        }

        // Enemy movement (during NIGHT and DUSK)
        if (gameState.timeOfDay === TimeOfDay.NIGHT || gameState.timeOfDay === TimeOfDay.DUSK) {
          for (const [enemyId, enemy] of enemies) {
            const movementUpdate = updateEnemyMovement(enemy, units, delta);
            if (movementUpdate) {
              updateEnemy(enemyId, movementUpdate);
            }
          }

          // Combat processing
          const currentEnemies = useEnemyStore.getState().enemies;
          const combatUpdates = processCombat(units, currentEnemies, delta, combatTimersRef.current);

          for (const update of combatUpdates) {
            switch (update.type) {
              case 'enemy_damage':
                if (update.enemyId) {
                  updateEnemy(update.enemyId, { hp: update.remainingHp ?? 0 });
                }
                break;
              case 'enemy_killed':
                if (update.enemyId) {
                  removeEnemy(update.enemyId);
                  addResource(ResourceType.DARK_SHARD, 1);
                  pushNotification('Enemy defeated! +1 Dark Shard');
                }
                break;
              case 'unit_damage':
                if (update.unitId) {
                  updateUnit(update.unitId, {
                    hp: update.remainingHp ?? 0,
                    state: UnitState.FIGHTING,
                  });
                }
                break;
              case 'unit_killed':
                if (update.unitId) {
                  const deadUnit = useUnitStore.getState().units.get(update.unitId);
                  updateUnit(update.unitId, {
                    hp: 0,
                    state: UnitState.DEAD,
                    targetPosition: null,
                    targetNodeId: null,
                    assignedBuildingId: null,
                  });
                  // Clean up building worker assignment
                  if (deadUnit?.assignedBuildingId) {
                    useBuildingStore.getState().removeWorker(
                      deadUnit.assignedBuildingId,
                      update.unitId,
                    );
                  }
                  // Decrement population
                  const { population, setPopulation } = useGameStore.getState();
                  setPopulation(Math.max(0, population - 1));
                  pushNotification('A unit has fallen!');
                }
                break;
            }
          }
        }

        // --- Resource node regeneration ---
        processResourceRegen(delta);

        // --- Recruitment timer ---
        const { advanceTimer: advanceRecruitTimer } = useRecruitmentStore.getState();
        advanceRecruitTimer(delta);

        // --- Revival system ---
        const revivalUpdates = processRevival(
          useUnitStore.getState().units,
          useBuildingStore.getState().buildings,
          delta,
          useResourceStore.getState().removeResource,
          pushNotification,
        );
        for (const revUpdate of revivalUpdates) {
          const partial: Partial<{
            state: UnitState;
            hp: number;
            satiety: number;
            targetPosition: { x: number; y: number } | null;
          }> = { state: revUpdate.state };
          if (revUpdate.hp !== undefined) partial.hp = revUpdate.hp;
          if (revUpdate.satiety !== undefined) partial.satiety = revUpdate.satiety;
          if (revUpdate.targetPosition !== undefined) partial.targetPosition = revUpdate.targetPosition;
          updateUnit(revUpdate.unitId, partial);

          // Re-increment population when revived
          if (revUpdate.state === UnitState.IDLE && revUpdate.hp !== undefined) {
            const { population, setPopulation } = useGameStore.getState();
            setPopulation(population + 1);
          }
        }

        // --- Training system ---
        processTraining(delta);

        // --- Production system (smelter, dark extractor, etc.) ---
        processProduction(delta);

        // --- Unit loop (gathering + movement) ---
        // Re-read units since hunger/combat/revival may have updated state
        const currentUnits = useUnitStore.getState().units;
        for (const [id, unit] of currentUnits) {
          // Skip units that are resting (starving) or reviving
          if (unit.state === UnitState.RESTING || unit.state === UnitState.REVIVING) continue;

          // Dead units: only process movement (toward bonfire for revival), skip everything else
          if (unit.state === UnitState.DEAD) {
            if (unit.targetPosition) {
              const movementUpdate = updateUnitMovement(unit, delta);
              if (movementUpdate) {
                // Keep DEAD state - don't let movement set it to IDLE
                movementUpdate.state = UnitState.DEAD;
                updateUnit(id, movementUpdate);
              }
            }
            continue;
          }

          // Gathering
          if (unit.targetNodeId) {
            const node = getNode(unit.targetNodeId);
            const gatherResult = updateGathering(unit, node, delta);
            if (gatherResult) {
              updateUnit(id, gatherResult.unitUpdate);
              if (gatherResult.harvested) {
                const success = harvestNode(gatherResult.harvested.nodeId);
                if (success) {
                  addResource(gatherResult.harvested.resourceType, 1);
                }
                // Check if node is now depleted, clear target
                const updatedNode = useResourceNodeStore.getState().getNode(gatherResult.harvested.nodeId);
                if (!updatedNode || updatedNode.currentCapacity <= 0) {
                  updateUnit(id, { targetNodeId: null, gatherProgress: 0 });
                }
              }
              continue;
            }
          }

          // Assigned workers: return to building when idle
          if (unit.assignedBuildingId && unit.state === UnitState.IDLE && !unit.targetPosition) {
            const assignedBuilding = useBuildingStore.getState().getBuilding(unit.assignedBuildingId);
            if (assignedBuilding) {
              const bx = assignedBuilding.position.x + 16;
              const by = assignedBuilding.position.y + 16;
              const dist = Math.abs(unit.position.x - bx) + Math.abs(unit.position.y - by);
              if (dist > 8) {
                updateUnit(id, {
                  targetPosition: { x: bx, y: by },
                  state: UnitState.MOVING,
                });
                continue;
              }
            }
          }

          // Movement
          const movementUpdate = updateUnitMovement(unit, delta);
          if (movementUpdate) {
            updateUnit(id, movementUpdate);
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);
}
