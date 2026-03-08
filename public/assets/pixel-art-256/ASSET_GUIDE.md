# Pixel Art 256 Asset Guide

This document describes the full `public/assets/pixel-art-256` asset set in detail.
It is intended as a production-facing reference for art direction, animation handling, naming, and renderer integration.

## 1. Overview

This asset pack is the `256-based` pixel-art direction chosen after comparing `128x128` and `256x256` character studies.
The pack is designed for a dark fantasy village simulation with readable silhouettes, low-frame animation, and consistent tile-based scaling.

Core goals:
- Preserve strong readability at gameplay distance.
- Support subtle motion without requiring dense frame counts.
- Keep a clear contrast between warm light elements and cool night/dark elements.
- Allow future conversion to sprite sheets if needed.
- Make frame naming predictable for PixiJS or any custom loader.

## 2. Folder Structure

Root folder:
- `/home/user/dichroia/public/assets/pixel-art-256`

Subfolders:
- `tiles/` : terrain tiles and floor surfaces
- `units/` : unit sprites
- `resources/` : gatherable node sprites and depleted variants
- `buildings/` : placeable structure sprites
- `enemies/` : hostile creature sprites
- `ui/` : overlay and placement feedback assets

Reference files:
- [README.md](/home/user/dichroia/public/assets/pixel-art-256/README.md)
- [manifest.json](/home/user/dichroia/public/assets/pixel-art-256/manifest.json)
- [ASSET_GUIDE.md](/home/user/dichroia/public/assets/pixel-art-256/ASSET_GUIDE.md)

## 3. Resolution Rules

Base resolution rules:
- Single-tile asset: `256x256`
- `2x1` asset: `512x256`
- `2x2` asset: `512x512`
- `3x2` asset: `768x512`

These sizes are not intended for direct 1:1 on-screen display.
They are source-resolution art assets meant to be scaled down for gameplay presentation.

Practical interpretation:
- A `256x256` tile asset represents one logical game tile.
- A `512x512` building occupies a `2x2` logical footprint.
- A `768x512` building occupies a `3x2` logical footprint.

## 4. Animation Rules

All assets use a `4-frame` loop.

Naming pattern:
- `name-0.svg`
- `name-1.svg`
- `name-2.svg`
- `name-3.svg`

Recommended playback:
- Default: `6 fps`
- Looping: `true`
- Playback mode: `0 -> 1 -> 2 -> 3 -> 0`

Animation philosophy:
- Motion should be readable, not noisy.
- Frame-to-frame changes are intentionally small.
- Most assets rely on vertical bob, sway, squash/stretch, glow pulse, or shimmer offsets.
- This is closer to classic low-frame idle animation than fluid cartoon animation.

## 5. Visual Direction

### 5.1 Tone

The pack targets a dark fantasy village atmosphere.
That means:
- Earthy browns for wood, dirt, tents, baskets, trunks
- Mossy and muted greens for foliage and natural village materials
- Cold blues for water and night overlays
- Warm yellows and oranges for fire, sacred light, and fruit glow
- Purple/gold contrast for high-grade or mythical units

### 5.2 Shape Language

General shape rules:
- Terrain remains broad and patterned.
- Units are vertically centered and iconic.
- Resource nodes use distinct top silhouettes to stay recognizable when scaled down.
- Buildings emphasize roofline, entrance, banner, or flame to communicate function.
- Enemies exaggerate squash/stretch for character.

### 5.3 Readability

Even though the source art is large, silhouettes are still deliberately blocky.
Small gameplay readability remains more important than micro-detail.
The extra resolution is used for:
- Better color separation
- Cleaner internal shape layering
- More convincing idle motion
- Easier future export to spritesheets

## 6. Manifest Semantics

The manifest file is:
- [manifest.json](/home/user/dichroia/public/assets/pixel-art-256/manifest.json)

It declares:
- frame sequence format
- frame count
- default fps
- group membership by category

Current assumptions from the manifest:
- Every listed asset has exactly 4 frames.
- The renderer can derive a full animation by concatenating `name-{index}.svg`.
- Depleted states are treated as separate animations, not palette swaps.

## 7. Asset Group Details

## 7.1 Tiles

Tiles are environmental foundations. Their motion is intentionally subtle because they may appear in large repeated counts on screen.
Excessive motion in terrain creates visual noise, so tile animation is restrained.

### Grass
Files:
- [grass-0.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/grass-0.svg)
- [grass-1.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/grass-1.svg)
- [grass-2.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/grass-2.svg)
- [grass-3.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/grass-3.svg)

Role:
- Standard living ground tile.
- Main default terrain in buildable and walkable zones.

Visual structure:
- Very dark border frame to contain the tile.
- Deep olive base field.
- Multiple clumps of grass with alternating greens.
- Bright yellow-green sparkle accents to suggest moisture or moonlit sheen.

Animation logic:
- Several grass clusters shift vertically by a few pixels.
- Highlight specks drift slightly to simulate light catching on blades.
- Motion reads as wind passing over low vegetation.

Intended feeling:
- Calm, organic, alive.
- Not cheerful farmland grass; instead slightly damp, twilight village grass.

### Dirt
Files:
- [dirt-0.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/dirt-0.svg)
- [dirt-1.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/dirt-1.svg)
- [dirt-2.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/dirt-2.svg)
- [dirt-3.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/dirt-3.svg)

Role:
- Path tile, central settlement ground, worn travel lane.

Visual structure:
- Dark brown frame.
- Medium earth body with lighter packed-soil patches.
- Sparse reflective flecks for dry clay and compacted grit.

Animation logic:
- Tiny shimmer offsets in lighter highlights.
- The dirt does not physically move; only surface glints shift.

Intended feeling:
- Walked-on, practical, slightly dusty.
- Ground that has been used by villagers repeatedly.

### Water
Files:
- [water-0.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/water-0.svg)
- [water-1.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/water-1.svg)
- [water-2.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/water-2.svg)
- [water-3.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/water-3.svg)

Role:
- Non-walkable map edge water or pond tile.

Visual structure:
- Dark navy frame.
- Mid-blue water body.
- Wave bands in alternating cyan-blue layers.
- Light crest strips to imply reflected sky or moonlight.

Animation logic:
- Horizontal and vertical offsets on wave bands.
- Bands move in staggered directions so the water does not look like a single sliding sheet.

Intended feeling:
- Slow magical current.
- Slightly cold and night-inflected rather than tropical or bright.

### Stone Floor
Files:
- [stone-floor-0.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/stone-floor-0.svg)
- [stone-floor-1.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/stone-floor-1.svg)
- [stone-floor-2.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/stone-floor-2.svg)
- [stone-floor-3.svg](/home/user/dichroia/public/assets/pixel-art-256/tiles/stone-floor-3.svg)

Role:
- Crafted floor surface, shrine-like or settlement interior/exterior paving.

Visual structure:
- Large slab segmentation.
- Cool grays with alternating slab brightness.
- Hard divider lines between blocks.
- Small polished highlights.

Animation logic:
- Only highlight shimmer moves.
- Stone itself remains rigid.

Intended feeling:
- Deliberate, human-made, stable.
- Good candidate for sacred, built, or late-stage village areas.

## 7.2 Units

Unit sprites are designed as idle loops, not directional walk cycles.
They can serve as a neutral base for MVP integration and later be extended to directional variants.

### General Base
Files:
- [general-base-0.svg](/home/user/dichroia/public/assets/pixel-art-256/units/general-base-0.svg)
- [general-base-1.svg](/home/user/dichroia/public/assets/pixel-art-256/units/general-base-1.svg)
- [general-base-2.svg](/home/user/dichroia/public/assets/pixel-art-256/units/general-base-2.svg)
- [general-base-3.svg](/home/user/dichroia/public/assets/pixel-art-256/units/general-base-3.svg)

Role:
- Default humanoid village unit base.
- Intended for General and adjacent grade classes when no unique species-specific sprite exists.

Visual structure:
- Brown hair block with darker side masses.
- Warm skin tones layered in three bands.
- Dark eyes and small mouth line for a compact face read.
- Light tunic or work robe as body mass.
- Blue-gray side accents that can read as sleeves, satchel straps, or small equipment.
- Central brown section that implies belt, apron, or layered cloth.
- Brown boots grounded by dark sole pixels.

Animation logic:
- Full-body vertical bob to keep the sprite alive at idle.
- Lower garment foot placement shifts slightly between sides.
- The result suggests breathing and weight shifting rather than walking.

Readability notes:
- The face remains in the upper-mid region for quick recognition.
- Torso mass is broad enough to survive aggressive downscaling.
- Accent pixels remain sparse to avoid becoming noisy at reduced size.

### Genesis Base
Files:
- [genesis-base-0.svg](/home/user/dichroia/public/assets/pixel-art-256/units/genesis-base-0.svg)
- [genesis-base-1.svg](/home/user/dichroia/public/assets/pixel-art-256/units/genesis-base-1.svg)
- [genesis-base-2.svg](/home/user/dichroia/public/assets/pixel-art-256/units/genesis-base-2.svg)
- [genesis-base-3.svg](/home/user/dichroia/public/assets/pixel-art-256/units/genesis-base-3.svg)

Role:
- Mythic or special-grade humanoid unit.
- Used for Gaon or any chosen Genesis-grade character base depending on game logic.

Visual structure:
- Pale radiant crown/halo strip at the top.
- Lavender and gold costume palette.
- More symmetrical silhouette than the General unit.
- Purple side drapes and brighter chest band to signal higher grade.
- Floating aura blocks placed around the figure.

Animation logic:
- Same gentle vertical bob as the General unit.
- Aura blocks expand and contract.
- Halo width changes slightly between frames.
- Motion emphasizes a sacred charged stillness rather than physical exertion.

Readability notes:
- The purple/gold contrast is the main class read.
- The aura is deliberately separated from the body so the unit feels elevated in status.

## 7.3 Resource Nodes

Resource nodes are animated as idle environmental objects.
Their loops should remain visible enough for life, but not so strong that they distract from unit movement.

### Twig
Files:
- [twig-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-0.svg)
- [twig-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-1.svg)
- [twig-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-2.svg)
- [twig-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-3.svg)

Role:
- Small branch cluster.
- Early gatherable for primitive construction and fire-starting recipes.

Visual structure:
- Horizontal branch bed.
- Vertical branch offshoots.
- Sparse green leaf tips to keep it visually distinct from pure wood.

Animation logic:
- Minor lateral sway in branch tips.
- Leaf tips shift slightly between frames.

Depleted version:
- [twig-depleted-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-depleted-0.svg)
- [twig-depleted-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-depleted-1.svg)
- [twig-depleted-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-depleted-2.svg)
- [twig-depleted-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/twig-depleted-3.svg)

Depleted meaning:
- Desaturated branch remains.
- No fresh green tips.
- Still readable as the same node family.

### Wood
Files:
- [wood-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-0.svg)
- [wood-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-1.svg)
- [wood-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-2.svg)
- [wood-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-3.svg)

Role:
- Main wood-bearing node.
- Reads as trunk + canopy mass rather than a full scenic tree.

Visual structure:
- Central trunk column.
- Root/log base spread.
- Left and right canopy blocks in two green values.
- Small crown accent near the top.

Animation logic:
- Foliage masses sway slightly in opposite directions.
- Trunk remains fixed to keep it grounded.

Depleted version:
- [wood-depleted-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-depleted-0.svg)
- [wood-depleted-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-depleted-1.svg)
- [wood-depleted-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-depleted-2.svg)
- [wood-depleted-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/wood-depleted-3.svg)

Depleted meaning:
- No foliage.
- Remaining stump/log structure only.
- Grayed palette with preserved silhouette.

### Stone
Files:
- [stone-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-0.svg)
- [stone-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-1.svg)
- [stone-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-2.svg)
- [stone-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-3.svg)

Role:
- Rock outcrop / quarry node.

Visual structure:
- Large multi-tier rock mass.
- Distinct top, middle, and base planes.
- Cool gray palette with bright edge highlights.

Animation logic:
- Only reflective highlights shift.
- The rock body does not move.

Depleted version:
- [stone-depleted-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-depleted-0.svg)
- [stone-depleted-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-depleted-1.svg)
- [stone-depleted-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-depleted-2.svg)
- [stone-depleted-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/stone-depleted-3.svg)

Depleted meaning:
- Flatter values.
- Weaker highlight contrast.
- Same silhouette, lower vitality.

### Leaf
Files:
- [leaf-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-0.svg)
- [leaf-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-1.svg)
- [leaf-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-2.svg)
- [leaf-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-3.svg)

Role:
- Bush / leaf cluster resource.

Visual structure:
- Large central foliage block.
- Upper lighter canopy layer.
- Thin trunk/stem anchor.
- Bright leaf spark pixels.

Animation logic:
- Top and middle foliage masses shift independently.
- Leaf sparkle points drift to reinforce living plant motion.

Depleted version:
- [leaf-depleted-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-depleted-0.svg)
- [leaf-depleted-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-depleted-1.svg)
- [leaf-depleted-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-depleted-2.svg)
- [leaf-depleted-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/leaf-depleted-3.svg)

Depleted meaning:
- Faded bush mass.
- Reduced highlight life.
- A dry and exhausted state.

### Light Fruit
Files:
- [light-fruit-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-0.svg)
- [light-fruit-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-1.svg)
- [light-fruit-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-2.svg)
- [light-fruit-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-3.svg)

Role:
- Special glowing fruit node.
- Higher-value magical food source.

Visual structure:
- Bush/tree base similar to a sacred shrub.
- Multiple fruit bulbs with warm yellow and pale cream cores.
- Broad glow halos separated from the fruit bodies.

Animation logic:
- Glow halos pulse outward and inward.
- Fruit remains anchored while aura expands.

Intended feeling:
- Nourishing, rare, magical, safe-light aligned.

Depleted version:
- [light-fruit-depleted-0.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-depleted-0.svg)
- [light-fruit-depleted-1.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-depleted-1.svg)
- [light-fruit-depleted-2.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-depleted-2.svg)
- [light-fruit-depleted-3.svg](/home/user/dichroia/public/assets/pixel-art-256/resources/light-fruit-depleted-3.svg)

Depleted meaning:
- Light extinguished.
- Fruit bodies remain but look cold and exhausted.
- Important visual signal that the node is currently spent.

## 7.4 Buildings

Buildings use broader motion than resources because they are focal landmarks.
Still, the animation remains restrained and loop-safe.

### Bonfire
Files:
- [bonfire-0.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/bonfire-0.svg)
- [bonfire-1.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/bonfire-1.svg)
- [bonfire-2.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/bonfire-2.svg)
- [bonfire-3.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/bonfire-3.svg)

Footprint:
- `2x2`
- Source viewBox: `512x512`

Role:
- Settlement core flame.
- Revive point, communal anchor, sacred village center.

Visual structure:
- Stone ring base.
- Wooden supports/logs.
- Multi-layered flame mass.
- Separate glow clouds on both sides.

Animation logic:
- Fire column changes height.
- Inner bright flame pulses independently from outer orange flame.
- Side glow clouds expand slightly.

Intended feeling:
- Warm, alive, central, protective.

### Tent
Files:
- [tent-0.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/tent-0.svg)
- [tent-1.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/tent-1.svg)
- [tent-2.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/tent-2.svg)
- [tent-3.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/tent-3.svg)

Footprint:
- `2x2`
- Source viewBox: `512x512`

Role:
- Rest shelter / low-tier housing.

Visual structure:
- Leaf roof in two green bands.
- Wooden support frame.
- Warm brown sleeping chamber / covered interior.
- Small vertical accent on roof edge.

Animation logic:
- Roofline shifts slightly as if moved by breeze.
- A hanging leaf/banner accent sways.

Intended feeling:
- Improvised but livable.
- Organic shelter rather than military canvas tent.

### Cooking Station
Files:
- [cooking-station-0.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/cooking-station-0.svg)
- [cooking-station-1.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/cooking-station-1.svg)
- [cooking-station-2.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/cooking-station-2.svg)
- [cooking-station-3.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/cooking-station-3.svg)

Footprint:
- `2x1`
- Source viewBox: `512x256`

Role:
- Food processing station.

Visual structure:
- Stone slab top.
- Fire understructure.
- Symmetrical heat sources under the central top surface.

Animation logic:
- Flame pillars pulse vertically.
- Heat glow appears stronger in frames with taller center flame.

Intended feeling:
- Compact, utilitarian, early-village workshop.

### Basket
Files:
- [basket-0.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/basket-0.svg)
- [basket-1.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/basket-1.svg)
- [basket-2.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/basket-2.svg)
- [basket-3.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/basket-3.svg)

Footprint:
- `1x1`
- Source viewBox: `256x256`

Role:
- Simple storage object.

Visual structure:
- Rounded woven top band.
- Wide basket body.
- Vertical weave strips.
- Dark base shadow.

Animation logic:
- Slight vertical settling/bob.
- Minimal motion so it still feels like a solid container.

Intended feeling:
- Lightweight handmade village storage.

### Recruitment Center
Files:
- [recruitment-center-0.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/recruitment-center-0.svg)
- [recruitment-center-1.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/recruitment-center-1.svg)
- [recruitment-center-2.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/recruitment-center-2.svg)
- [recruitment-center-3.svg](/home/user/dichroia/public/assets/pixel-art-256/buildings/recruitment-center-3.svg)

Footprint:
- `3x2`
- Source viewBox: `768x512`

Role:
- Major civic building.
- Character arrival and village growth landmark.

Visual structure:
- Large wooden hall body.
- Central dark entrance.
- Two pale window/opening blocks.
- Roof greenery strip.
- Tall banner pole with dual-color emblem plates.

Animation logic:
- Banner/emblem shifts horizontally to imply cloth or hanging motion.
- Building body remains stable.

Intended feeling:
- Administrative but still rustic.
- Should feel like a meaningful upgrade over tents and baskets.

## 7.5 Enemy

### Cyan Slime
Files:
- [cyan-slime-0.svg](/home/user/dichroia/public/assets/pixel-art-256/enemies/cyan-slime-0.svg)
- [cyan-slime-1.svg](/home/user/dichroia/public/assets/pixel-art-256/enemies/cyan-slime-1.svg)
- [cyan-slime-2.svg](/home/user/dichroia/public/assets/pixel-art-256/enemies/cyan-slime-2.svg)
- [cyan-slime-3.svg](/home/user/dichroia/public/assets/pixel-art-256/enemies/cyan-slime-3.svg)

Role:
- Intro enemy.
- Night-time hostile creature.

Visual structure:
- Bright cyan jelly body.
- Lighter top cap.
- White crest highlight.
- Dark eye blocks.
- Lower darker lip/shadow.

Animation logic:
- Squash/stretch cycle.
- Body height changes while width and eye position keep identity consistent.
- Motion simulates bouncing gelatin mass.

Intended feeling:
- Cute but hostile.
- Appropriate as a first enemy before more complex CMYK-themed threats exist.

## 7.6 UI

UI assets are not world props in the same sense as terrain or units, but they still follow the 4-frame animation rule.

### Night Overlay
Files:
- [night-overlay-0.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/night-overlay-0.svg)
- [night-overlay-1.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/night-overlay-1.svg)
- [night-overlay-2.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/night-overlay-2.svg)
- [night-overlay-3.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/night-overlay-3.svg)

Role:
- Full-scene tint layer for night state.

Visual structure:
- Dark navy transparent field.
- Lighter cool-toned cloud bands.

Animation logic:
- Internal cloud bands drift slightly.
- The base darkness remains stable.

Use note:
- This should normally be stretched over the viewport or world layer rather than treated as a tile sprite.

### Building Ghost Valid
Files:
- [building-ghost-valid-0.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-valid-0.svg)
- [building-ghost-valid-1.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-valid-1.svg)
- [building-ghost-valid-2.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-valid-2.svg)
- [building-ghost-valid-3.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-valid-3.svg)

Role:
- Placement preview when building position is valid.

Visual structure:
- Green translucent fill.
- Bright mint border.

Animation logic:
- Border intensity pulses slightly.

Use note:
- Scale by building footprint.
- Tile-accurate snapping should happen outside the art asset itself.

### Building Ghost Invalid
Files:
- [building-ghost-invalid-0.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-invalid-0.svg)
- [building-ghost-invalid-1.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-invalid-1.svg)
- [building-ghost-invalid-2.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-invalid-2.svg)
- [building-ghost-invalid-3.svg](/home/user/dichroia/public/assets/pixel-art-256/ui/building-ghost-invalid-3.svg)

Role:
- Placement preview when building position is invalid.

Visual structure:
- Red translucent fill.
- Pink-red border.

Animation logic:
- Border pulse matches the valid version but reads as warning instead of approval.

## 8. Motion Summary by Category

Quick summary of what moves:
- `grass`: blade sway + highlight drift
- `dirt`: surface shimmer only
- `water`: wave band drift
- `stone-floor`: polished reflection shimmer only
- `general-base`: idle bob
- `genesis-base`: idle bob + aura pulse
- `twig`: branch/leaf sway
- `wood`: canopy sway
- `stone`: highlight shimmer only
- `leaf`: bush sway
- `light-fruit`: glow pulse
- `bonfire`: flame flicker + glow pulse
- `tent`: roof sway + hanging accent sway
- `cooking-station`: fire flicker
- `basket`: subtle idle settle
- `recruitment-center`: banner sway
- `cyan-slime`: squash/stretch bounce
- `night-overlay`: cloud drift
- `building ghost`: border pulse

## 9. Integration Recommendations

Renderer integration suggestions:
- Preload frame sequences into arrays.
- Build a small animation descriptor per asset key.
- Share one global timer or ticker-driven frame index where possible.
- Use the same fps per asset initially, then specialize only if needed.

Suggested runtime shape:
```ts
interface AnimatedAsset {
  key: string;
  frames: string[];
  fps: number;
  loop: boolean;
}
```

Suggested asset naming lookup:
```ts
const generalBaseFrames = [0, 1, 2, 3].map(
  (i) => `/assets/pixel-art-256/units/general-base-${i}.svg`
);
```

Gameplay scaling recommendation:
- Source art is intentionally much larger than gameplay tile size.
- For MVP readability, scale down consistently and enable nearest-neighbor sampling.
- Keep anchors centered for units and enemies.
- For buildings, use top-left placement if the game grid logic expects footprint origin alignment.

## 10. Future Extensions

Natural follow-up work:
- Directional walk cycles for units
- Working-specific loops for gather/cook/build states
- Attack and hit frames for enemies and units
- Additional enemy families using CMYK palette themes
- Sprite-sheet export from the current per-frame SVG source
- Dedicated rare/elite building variants

## 11. Limitations

Current limitations of this pack:
- No directional movement variants
- No attack animations
- No damage/death states
- No dedicated frame timing differences per asset
- Several categories still share a single idle-like loop rather than state-specific loops

That said, the current structure is strong enough for MVP world rendering and immediate animation tests.

## 12. Canonical Asset List

### Tiles
- grass
- dirt
- water
- stone-floor

### Units
- general-base
- genesis-base

### Resources
- twig
- twig-depleted
- wood
- wood-depleted
- stone
- stone-depleted
- leaf
- leaf-depleted
- light-fruit
- light-fruit-depleted

### Buildings
- bonfire
- tent
- cooking-station
- basket
- recruitment-center

### Enemies
- cyan-slime

### UI
- night-overlay
- building-ghost-valid
- building-ghost-invalid
