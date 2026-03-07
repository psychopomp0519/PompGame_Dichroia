# DICHROIA Changelog

All notable changes to this project will be documented in this file.

---

## [0.0.5] - 2026-03-07

### Added
- Resource gathering system: units walk to resource nodes and collect resources
- Gathering AI: range detection, progress timer (5s), auto-harvest on completion
- Gather progress bar displayed above unit during gathering
- useResourceNodeStore: dedicated store for resource node state management
- Resource node sync hook: node capacity changes reflected in renderer (depleted nodes fade)
- Click resource node with selected unit to start gathering command
- Harvested resources added to player's resource store

### Changed
- UnitInstance type: added targetNodeId and gatherProgress fields
- Game loop: integrated gathering processing alongside movement

## [0.0.4] - 2026-03-07

### Added
- UnitRenderer: PixiJS unit sprites with body, grade dot, name label
- ResourceNodeRenderer: resource node sprites with emoji labels, capacity counter
- Map generator: ring-based procedural resource node placement
- Movement AI: linear pathfinding toward target position
- GameWorld wiring: units + resources rendered on tilemap
- Click-to-select units, click-to-move commands
- Unit sync hook: store changes reflected in renderer
- Initial unit spawns at map center on game start
- Email/password login and signup

### Changed
- Game loop now processes unit movement each frame
- LoginScreen: removed GitHub OAuth, added email/password auth with signup toggle

## [0.0.3] - 2026-03-07

### Added
- Zustand stores: game, unit, resource, building, UI, canvas (6 stores)
- PixiJS GameCanvas component with auto-resize
- TileMap class with procedural 24x24 grid generation
- GameWorld component wiring tilemap to PixiJS stage
- Camera system: mouse wheel zoom + shift-drag panning
- Game loop hook with delta time (rAF-based)
- Supabase save_slots table + RLS policies
- .env configured with project credentials

## [0.0.2] - 2026-03-07

### Added
- Core dependencies installed (pixi.js, zustand, tailwindcss, @supabase/supabase-js)
- Tailwind CSS configured (vite plugin)
- Full type system: game, unit, resource, building, tool, enemy
- Utility functions: math (clamp, lerp, distance), id generator, color (RGB/grade)
- Game constants: balance values, tile config, T1 building definitions
- Supabase client setup (lib/supabase.ts)
- Login screen (Google + GitHub OAuth)
- Save slot selection screen (3 slots, new game / continue / delete)
- App shell with screen flow: login -> save select -> game

### Removed
- Default Vite template (App.css, counter demo)

## [0.0.1] - 2026-03-07

### Added
- Project initialized (Vite + React 19 + TypeScript)
- Development plan documents created (dev/active/dichroia-mvp/)
- .claude/ agents and skills configured

### Design Decisions
- Genre: Village management simulation (pixel art, 32x32 tiles)
- Auth: Supabase Auth (social login)
- Save: Cloud save, 3 slots, new game / continue
- Camera: Zoom + Pan
- No game over - always recoverable
- Characters walk and interact autonomously
- Enemy scaling based on progress score
