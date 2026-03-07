# DICHROIA MVP - Development Progress

## Current Status
- **Phase**: Epic 5 완료 (자원 채집 시스템)
- **Last Updated**: 2026-03-07

## Completed Tasks

### Epic 1: Project Setup
- [x] 1.1 Install dependencies (pixi.js, zustand, tailwindcss, @supabase/supabase-js)
- [x] 1.2 Configure Tailwind CSS
- [x] 1.3 Folder structure
- [x] 1.4 Type definitions (game, unit, resource, building, tool, enemy)
- [x] 1.5 Utils (math, id, color)
- [x] 1.6 Constants (balance, tiles, buildings)
- [x] 1.7 Supabase client + .env
- [x] 1.8 App shell (login -> save select -> game)
- [x] 1.9 LoginScreen (Google OAuth + 이메일/비밀번호)
- [x] 1.10 SaveSelect (3 slots, new/continue/delete)

### Epic 2: Zustand Stores
- [x] 2.1 useGameStore (tick, day/night cycle, pause, population)
- [x] 2.2 useUnitStore (CRUD, personality flip)
- [x] 2.3 useResourceStore (add/remove/consume, capacity)
- [x] 2.4 useBuildingStore (CRUD, worker assignment)
- [x] 2.5 useUIStore (selection, build menu, notifications)
- [x] 2.6 useGameCanvasStore (pixi app, world container, camera)

### Epic 3: PixiJS Canvas + Tilemap
- [x] 3.1 GameCanvas component (PixiJS Application mount)
- [x] 3.2 TileMap class (generate + render 24x24 grid)
- [x] 3.3 GameWorld component (tilemap + world container init)
- [x] 3.4 Camera hook (zoom wheel + shift-drag pan)
- [x] 3.5 Game loop hook (rAF + delta time)

### Epic 4: Character Rendering + Movement
- [x] 4.1 UnitRenderer class (PixiJS sprite with body, grade dot, name label)
- [x] 4.2 ResourceNodeRenderer class (emoji label + capacity counter)
- [x] 4.3 Map generator (ring-based resource placement)
- [x] 4.4 Movement AI (linear movement toward target, arrival detection)
- [x] 4.5 Wire renderers into GameWorld (unit + resource nodes on map)
- [x] 4.6 Game loop movement processing (updateUnitMovement each frame)
- [x] 4.7 Click-to-select unit + click-to-move interaction
- [x] 4.8 Unit sync hook (store -> renderer visual updates)

### Epic 5: Resource Gathering
- [x] 5.1 useResourceNodeStore (node CRUD, harvest logic)
- [x] 5.2 Gathering AI (range check, progress timer, harvest on complete)
- [x] 5.3 Game loop gathering processing (gather + movement integrated)
- [x] 5.4 Click resource node to command unit to gather
- [x] 5.5 Gather progress bar on unit sprite
- [x] 5.6 Resource node sync hook (store -> renderer visual updates)
- [x] 5.7 UnitInstance type: added targetNodeId, gatherProgress fields

### Supabase
- [x] .env created with project URL + anon key
- [x] save_slots table + RLS policies created

### Auth Updates
- [x] GitHub OAuth 제거
- [x] 이메일/비밀번호 회원가입 + 로그인 추가

## All TypeScript type checks passing

## Next Steps
1. Epic 6: T1 건물 배치 (건설 메뉴 UI -> 그리드 배치)
2. Epic 7: 포만감 시스템
3. Epic 8: 밤/낮 + 전투
4. UI: HeaderBar, UnitInspector, ControlBar, NotificationPanel
5. 튜토리얼 (가온)
6. 모집소 패널

## Backlog (나중에 개발할 기능)
- 회원가입 시 비밀번호 확인란 추가
- 비밀번호 입력 시 내용 확인 토글 버튼 (눈 아이콘)
- Google 로그인 버튼에 Google 로고 아이콘 추가

## Files Created
- `src/types/` -- game.ts, unit.ts, resource.ts, building.ts, tool.ts, enemy.ts
- `src/utils/` -- math.ts, id.ts, color.ts
- `src/constants/` -- balance.ts, tiles.ts, buildings.ts
- `src/lib/supabase.ts`
- `src/stores/` -- useGameStore, useUnitStore, useResourceStore, useBuildingStore, useUIStore, useGameCanvasStore, useResourceNodeStore
- `src/components/auth/LoginScreen.tsx`
- `src/components/save/SaveSelect.tsx`
- `src/components/canvas/GameCanvas.tsx`, GameWorld.tsx, UnitRenderer.ts
- `src/game/world/tilemap.ts`, mapGenerator.ts, resourceNodes.ts
- `src/game/ai/movement.ts`, gathering.ts
- `src/hooks/useCamera.ts`, useGameLoop.ts, useUnitSync.ts, useResourceNodeSync.ts
- `.env`, `.env.example`
- `CHANGELOG.md`
