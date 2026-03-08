# DICHROIA MVP - Development Progress

## Current Status
- **Phase**: Full feature implementation (v0.1.0) + UI redesign + bug fixes
- **Version**: v0.1.1
- **Last Updated**: 2026-03-08

## v0.1.1 Changes (UI Redesign + Bug Fixes)

### Bug Fixes
- [x] Fixed dead unit movement to bonfire (revival system was broken because DEAD units were skipped in movement loop)
- [x] Fixed movement.ts to allow DEAD units to move toward bonfire while preserving DEAD state
- [x] Integrated getToolGatherMultiplier into gathering.ts (tool gather speed bonus was defined but never used)
- [x] Added REVIVING state label to UnitInspector STATE_LABELS
- [x] Fixed GRADE_COLORS in UnitInspector to match actual grade enum values (GENESIS/HIGH_LIGHT/GENERAL/LOW_LIGHT/VOID)
- [x] Fixed Unicode escape sequences in JSX text content (GameHUD, ControlBar) that would render as literal \uXXXX

### UI Redesign (All 14 UI Components)
- [x] **LoginScreen**: Gradient background, shimmer title, Google logo SVG, frosted glass form card
- [x] **SaveSelect**: Staggered animations, visual slot cards, time-of-day color coding
- [x] **GameHUD**: Slim glass bar, colored resource dots, Korean labels, day counter badge, time-of-day badge
- [x] **UnitInspector**: Glass panel with purple accent, gradient stat bars with glow, grade/personality badges
- [x] **BuildingInspector**: Consistent glass panel, tier badges, improved worker management UI, training progress
- [x] **BuildMenu**: Floating glass panel, pill-shaped tier tabs, SVG icons for bonuses
- [x] **ControlBar**: Pill-shaped glass container, personality button with cooldown overlay, SVG icons
- [x] **NotificationPanel**: Slide-in animation, glass cards with left accent bar
- [x] **RecruitmentPanel**: Centered modal with scaleIn animation, RGB gradient strips
- [x] **SettingsPanel**: Glass modal, styled sections, keyboard-key badges
- [x] **VictoryScreen**: Golden glow animation, floating particles, decorative corner borders
- [x] **TutorialOverlay**: Visual novel dialog style, character portrait area
- [x] **WorkshopPanel**: Clean tool cards, styled durability bars, recipe costs
- [x] **AltarPanel**: Purple mystical theme, styled promotion UI

### CSS Additions (index.css)
- [x] Added animations: fadeInUp, slideInRight, slideInLeft, slideInUp, scaleIn, shimmer, pulse-glow, float, notif-in, victory-glow
- [x] Custom game-scrollbar styling
- [x] Custom range input styling (volume slider)

## Completed Features (v0.1.0)

### Core Systems
- [x] Movement AI (linear pathfinding)
- [x] Gathering system (range detection, progress timer, resource collection)
- [x] Hunger system (satiety drain with RGB-scaled interval)
- [x] Cooking system (LIGHT_FRUIT -> COOKED_FRUIT at cooking_station)
- [x] Day/Night cycle (120s day, 10s dusk, 60s night)
- [x] Combat system (DARK personality fights, damage formulas, tool ATK bonus)
- [x] Enemy spawning (edge spawn during NIGHT, scaling by progress)
- [x] Healing system (natural: 1 HP/10s idle, tent: 2 HP/5s resting)
- [x] Resource regeneration (depleted nodes restore over time)
- [x] Revival system (dead units -> bonfire, 60s + 1 COOKED_FRUIT)
- [x] Training system (R/G/B mode, 15s, +1-5 random gain)
- [x] Production system (smelter: iron ore -> ingot, dark extractor: auto dark shards)
- [x] Tool durability (T1=20, T2=40, T3=80, T4=200 uses)
- [x] Unit grading (Genesis/High Light/General/Low Light/Void by RGB total)
- [x] Enemy scaling (S-curve based on progress score)
- [x] Endgame (build Dimensional Ark to win)

### Buildings (17 total)
- [x] T1: Bonfire, Tent, Cooking Station, Basket, Recruitment Center
- [x] T2: Stone Warehouse, Workshop, Training Ground, Well, Cabin
- [x] T3: Smelter, Dark Extractor, Watchtower, Prism Refinery
- [x] T4: Sun Lighthouse, Awakening Altar, Dimensional Ark

### Tools (9 total)
- [x] T1: Stone Axe, Stone Pickaxe
- [x] T2: Iron Axe, Iron Pickaxe, Prism Lens
- [x] T3: Reinforced Shield, Shadow Catalyst
- [x] T4: Genesis Sword, Void Compass

### Enemies (4 types)
- [x] Cyan Slime (basic), Magenta Spore (fast), Yellow Beetle (tanky), Void Hound (boss)

### Save/Load
- [x] Full serialization of all stores
- [x] Supabase cloud saves (3 slots)
- [x] Manual save + auto-save on menu return

### UI Components (14 total)
- [x] GameHUD, UnitInspector, BuildingInspector, BuildMenu
- [x] ControlBar, NotificationPanel, RecruitmentPanel, TutorialOverlay
- [x] SettingsPanel, VictoryScreen, WorkshopPanel, AltarPanel
- [x] LoginScreen, SaveSelect

### Pixel Art Assets
- [x] 256x256 animated SVG assets (4-frame loop at 6fps)
- [x] AnimatedPixelSprite utility for all renderers

## Known Minor Issues
- Module-level timers (revival, training, production, healing) not serialized in saves - restart from 0 on load
- Chunk size warning (780KB main bundle) - could benefit from code splitting
- Well and Watchtower buildings defined but effects not fully implemented

## Backlog
- Sound/music system
- Multiplayer (Supabase, shared board, boss co-op) - v0.8
- Password confirm field on signup
- Password visibility toggle (eye icon)
- Performance tuning with many units/buildings
- Gaon return quest line (endgame content)
