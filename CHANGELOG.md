# DICHROIA Changelog

All notable changes to this project will be documented in this file.

---

## [0.1.1] - 2026-03-08

### Fixed
- **Dead Unit Revival**: Dead units can now move toward bonfire for revival (previously stuck in place)
- **Tool Gather Speed**: `getToolGatherMultiplier` now properly integrated into gathering system
- **REVIVING State Label**: Added missing '부활 중' label to UnitInspector
- **Grade Colors**: Fixed grade color mapping to match actual enum values (GENESIS/HIGH_LIGHT/GENERAL/LOW_LIGHT/VOID)
- **Korean Text Rendering**: Fixed Unicode escape sequences in JSX text content (GameHUD, ControlBar)

### Changed - UI Redesign (All 14 Components)
- **LoginScreen**: Gradient background with animated purple/gold orbs, shimmer title effect, Google SVG logo, frosted glass form card
- **SaveSelect**: Staggered entry animations, visual save slot cards with time-of-day indicators
- **GameHUD**: Slim glass header bar with rounded bottom corners, colored resource dots with Korean labels, day counter badge, time-of-day color-coded badge
- **UnitInspector**: Glass panel with purple accent glow, gradient stat bars with box-shadow glow, grade/personality badge pills
- **BuildingInspector**: Consistent glass panel design, tier color badges, improved worker management cards, training progress with glow
- **BuildMenu**: Floating glass panel with slide-in animation, pill-shaped tier tabs, SVG mini-icons for population/storage bonuses
- **ControlBar**: Pill-shaped glass container, personality button with animated cooldown overlay, SVG icons for recruitment/settings
- **NotificationPanel**: Slide-in animation (notif-in), glass cards with left color accent bar
- **RecruitmentPanel**: Centered modal with scaleIn animation, RGB color gradient strips on candidates
- **SettingsPanel**: Glass modal, styled range input, keyboard-key styled badges for keybinds
- **VictoryScreen**: Golden glow animation on title, floating CSS particles, decorative corner borders, gradient button
- **TutorialOverlay**: Visual novel dialog style, improved character portrait area
- **WorkshopPanel**: Clean tool crafting cards with durability bars, styled equip dropdown
- **AltarPanel**: Purple mystical theme, styled promotion buttons with RGB totals
- **CSS**: Added 10 new animations (fadeInUp, slideIn*, scaleIn, shimmer, pulse-glow, float, notif-in, victory-glow), custom scrollbar, range input styling

---

## [0.1.0] - 2026-03-08

### Added - Full Feature Implementation (v0.1 ~ v1.0 excluding multiplayer)

- **Pixel Art 256 Asset Integration**
  - All renderers now use 256x256 animated SVG assets (4-frame loop at 6fps)
  - AnimatedPixelSprite utility for frame cycling via PixiJS ticker
  - Tiles, units, resources, buildings, enemies all use real pixel art sprites
  - Depleted resource nodes swap to depleted frame set

- **Save/Load System**
  - saveManager.ts: full serialization/deserialization of all game stores
  - supabaseSync.ts: Supabase save_slots integration (save, load, list, delete)
  - Save button in GameHUD, auto-save on menu return
  - Tool inventory included in saves

- **Resource Node Regeneration**
  - Depleted nodes gradually restore capacity over time
  - Uses existing regenTime/regenTimer fields in ResourceNodeInstance

- **Unit Revival at Bonfire**
  - Dead units auto-target nearest bonfire
  - Revival costs 1 COOKED_FRUIT, takes 60s
  - REVIVING state with population re-increment on completion

- **HP Recovery System**
  - Passive: IDLE units with satiety > 50 recover 1 HP/10s
  - Active: RESTING at tent recovers 2 HP/5s

- **T2-T4 Buildings** (12 new buildings)
  - T2: Stone Warehouse, Workshop, Training Ground, Well, Cabin
  - T3: Smelter, Dark Extractor, Watchtower, Prism Refinery
  - T4: Sun Lighthouse, Awakening Altar, Dimensional Ark (endgame)
  - Build menu with tier tabs (T1/T2/T3/T4)

- **Tool System**
  - 9 tool definitions across T1-T4 tiers
  - Tool store with CRUD and durability tracking
  - Crafting system: craft tools at workshop building
  - Tool equip/unequip per unit
  - Durability drain on use, tool breaks at 0
  - Tool attack bonus in combat, gather speed multiplier

- **Training System**
  - Training Ground building: select R/G/B training mode
  - 15s duration, +1~5 random RGB gain per session
  - Cost: 1 COOKED_FRUIT + 1 WOOD
  - Training UI with progress bar in BuildingInspector

- **Production System**
  - Smelter: IRON_ORE x2 -> IRON_INGOT x1 (10s cycle)
  - Dark Extractor: auto-produces DARK_SHARD x1 (15s cycle)
  - Requires assigned worker

- **Enemy Scaling**
  - Progress-based S-curve difficulty scaling
  - 4 enemy types unlock at thresholds: Cyan Slime, Magenta Spore, Yellow Beetle, Void Hound
  - Scaled HP/attack stats, dynamic max enemy count
  - Tool attack bonus integrated into combat

- **Unit Grade System**
  - Grade calculation from total RGB (Genesis/High Light/General/Low Light/Void)
  - Awakening Altar: General -> High Light promotion (RGB 500+, costs shards + fruit)

- **Settings Panel**
  - Volume slider, game speed (0.5x/1x/2x), keybind display
  - Game speed multiplier applied to advanceTick

- **Endgame / Victory System**
  - Dimensional Ark building triggers victory
  - Victory overlay with stats (days, units, buildings)

- **Workshop Panel UI**
  - Tool crafting list with recipe costs
  - Tool inventory with durability bars
  - Equip/unequip tools to selected unit

- **Enemy Definitions**
  - 4 enemy types with unique stats and descriptions
  - CMYK-themed enemy variety

---

## [0.0.8] - 2026-03-08

### Added
- **Epic 7: Hunger System**
  - hunger.ts: per-unit satiety drain with RGB-scaled interval
  - cooking.ts: cooking_station converts LIGHT_FRUIT -> COOKED_FRUIT (5s)
  - feedUnit action in UnitStore (LIGHT_FRUIT +20, COOKED_FRUIT +40)
  - Units enter RESTING state at 0 satiety (no game over)
  - Low satiety warning notifications (once per unit)

- **Epic 8: Day/Night + Combat**
  - useEnemyStore: enemy state management
  - combat.ts: DARK personality units fight enemies, damage formulas
  - enemySpawner.ts: CYAN_SLIME spawn at map edges during NIGHT
  - enemyMovement.ts: enemies chase nearest alive unit
  - EnemyRenderer: cyan circle sprites with HP bars
  - useEnemySync hook: enemy store-to-renderer sync
  - Night overlay: dark blue tint (alpha 0.4 NIGHT, 0.2 DUSK)
  - Enemies cleared at dawn, dark shard drops on kill

- **UI Components**
  - GameHUD enhanced: day count, time of day indicator, population, pause button
  - UnitInspector: right panel with name/grade/personality/level, HP/satiety/RGB bars, feed button
  - ControlBar: personality flip (30s dark mode + auto-revert), recruitment, settings stub
  - NotificationPanel: bottom-right notification stack with 5s auto-dismiss

- **Tutorial System (Gaon)**
  - useTutorialStore: 6-step state machine
  - TutorialOverlay: guided tutorial (WELCOME -> GATHER -> BUILD -> FEED -> COMPLETE)
  - Auto-advance on resource gather, building place, unit feed
  - On completion: Gaon removed, recruitment center spawned, new unit spawned

- **Recruitment System**
  - useRecruitmentStore: queue (max 6), 120s timer, random Korean-named candidates
  - RecruitmentPanel: modal UI for recruiting/dismissing candidates
  - Population cap check on recruit
  - Timer integrated into game loop, unlocked after tutorial

### Changed
- Initial unit is now Gaon (Genesis grade, RGB 210/160/180) instead of generic unit
- Game loop: integrated hunger, cooking, enemy spawn/movement/combat, recruitment timer
- GameWorld: added EnemyRenderer, night overlay, enemy sync, tutorial store integration
- App: all new UI components added to game screen

## [0.0.6] - 2026-03-08

### Added
- T1 Building placement system: Build menu UI with resource cost display
- BuildingRenderer: PixiJS building sprites with color-coded backgrounds, icons, and name labels
- BuildingGhost: transparent placement preview that snaps to grid, shows green (valid) or red (invalid)
- GameHUD: top resource bar (Twig/Wood/Stone/Leaf/Fruit), bottom Build button, placement mode indicator
- Grid-based placement validation: checks tile buildable/walkable, marks placed tiles as occupied
- Resource consumption on build: recipe costs deducted from player resources
- Storage bonus auto-applied when building Basket (+20 capacity)
- useBuildingSync hook: store-to-renderer synchronization for buildings
- ESC key cancels building placement mode
- Notification on successful building placement

### Changed
- UIStore: added placingBuildingId state, startPlacing/cancelPlacing actions
- GameWorld: integrated BuildingRenderer, BuildingGhost, placement interaction
- App: added GameHUD overlay to game screen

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
