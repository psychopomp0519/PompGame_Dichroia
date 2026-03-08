import { Container, Graphics, Text, Ticker } from 'pixi.js';
import { TILE_SIZE } from '../../constants/tiles';
import { BUILDING_DEFINITIONS } from '../../constants/buildings';
import { BUILDING_FRAMES, UI_FRAMES } from '../../constants/pixelArtAssets';
import { AnimatedPixelSprite } from '../../utils/animatedPixelArt';
import type { BuildingInstance } from '../../types/building';

export class BuildingRenderer {
  readonly container: Container;
  private sprites: Map<string, Container> = new Map();
  private animSprites: Map<string, AnimatedPixelSprite> = new Map();
  private ticker: Ticker | null = null;

  constructor() {
    this.container = new Container();
    this.container.label = 'buildings';
  }

  setTicker(ticker: Ticker): void {
    this.ticker = ticker;
    for (const anim of this.animSprites.values()) {
      anim.startAnimation(ticker);
    }
  }

  addBuilding(building: BuildingInstance) {
    const def = BUILDING_DEFINITIONS[building.definitionId];
    if (!def) return;

    const wrapper = new Container();
    wrapper.label = building.id;
    wrapper.x = building.position.x;
    wrapper.y = building.position.y;

    const w = def.size.width * TILE_SIZE;
    const h = def.size.height * TILE_SIZE;

    const frames = BUILDING_FRAMES[building.definitionId];
    if (frames) {
      const anim = new AnimatedPixelSprite(frames, w, h);
      wrapper.addChild(anim.container);
      this.animSprites.set(building.id, anim);
      if (this.ticker) anim.startAnimation(this.ticker);
    }

    // Name label below building
    const label = new Text({
      text: def.name,
      style: { fontSize: 8, fontFamily: 'monospace', fill: 0xffffff },
    });
    label.anchor.set(0.5, 0);
    label.x = w / 2;
    label.y = h + 2;
    wrapper.addChild(label);

    this.container.addChild(wrapper);
    this.sprites.set(building.id, wrapper);
  }

  removeBuilding(id: string) {
    const sprite = this.sprites.get(id);
    if (sprite) {
      sprite.destroy({ children: true });
      this.sprites.delete(id);
    }
    const anim = this.animSprites.get(id);
    if (anim) {
      if (this.ticker) anim.stopAnimation(this.ticker);
      this.animSprites.delete(id);
    }
  }

  getSprite(id: string): Container | undefined {
    return this.sprites.get(id);
  }

  destroy() {
    if (this.ticker) {
      for (const anim of this.animSprites.values()) {
        anim.stopAnimation(this.ticker);
      }
    }
    this.container.destroy({ children: true });
    this.sprites.clear();
    this.animSprites.clear();
  }
}

// Ghost preview for placement mode
export class BuildingGhost {
  readonly container: Container;
  private anim: AnimatedPixelSprite | null = null;
  private currentDefId: string | null = null;
  private ticker: Ticker | null = null;

  constructor() {
    this.container = new Container();
    this.container.label = 'building-ghost';
    this.container.alpha = 0.6;
    this.container.visible = false;
  }

  setTicker(ticker: Ticker): void {
    this.ticker = ticker;
    if (this.anim) this.anim.startAnimation(ticker);
  }

  show(definitionId: string) {
    if (this.currentDefId === definitionId) return;
    this.clear();

    const def = BUILDING_DEFINITIONS[definitionId];
    if (!def) return;

    const w = def.size.width * TILE_SIZE;
    const h = def.size.height * TILE_SIZE;

    this.anim = new AnimatedPixelSprite(UI_FRAMES.buildingGhostValid, w, h);
    this.container.addChild(this.anim.container);
    if (this.ticker) this.anim.startAnimation(this.ticker);
    this.container.visible = true;
    this.currentDefId = definitionId;
  }

  showInvalid(definitionId: string) {
    this.clear();
    const def = BUILDING_DEFINITIONS[definitionId];
    if (!def) return;

    const w = def.size.width * TILE_SIZE;
    const h = def.size.height * TILE_SIZE;

    this.anim = new AnimatedPixelSprite(UI_FRAMES.buildingGhostInvalid, w, h);
    this.container.addChild(this.anim.container);
    if (this.ticker) this.anim.startAnimation(this.ticker);
    this.container.visible = true;
    this.currentDefId = definitionId + '_invalid';
  }

  moveTo(x: number, y: number) {
    this.container.x = x;
    this.container.y = y;
  }

  hide() {
    this.container.visible = false;
    this.clear();
  }

  private clear() {
    if (this.anim) {
      if (this.ticker) this.anim.stopAnimation(this.ticker);
      this.anim.destroy();
      this.anim = null;
    }
    this.currentDefId = null;
  }

  destroy() {
    this.clear();
    this.container.destroy({ children: true });
  }
}
